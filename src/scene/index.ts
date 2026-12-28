/** The picture of the whole game. It follows the rules and never changes them. See README.md beside this file. */
import { Scene as Space, Vector3, type Camera, type Mesh, type Object3D, type Material, Texture } from "three";
import type { CreateScene, GameState, LevelSetup, MuseumView, ScenePart, Tier, WorldSpec } from "../contract.ts";
import { WORLDS } from "../worlds/index.ts";
import { createFollow } from "./camera.ts";
import { createContact } from "./contact.ts";
import { arrive, createStill, LONG } from "./enter.ts";
import { createAside } from "./aside.ts";
import { createShots } from "./shots.ts";
import { calm, look } from "./kit.ts";
import { ENDING } from "./museum/ending-times.ts";
import { NEWS } from "./museum/news-times.ts";
import { createMuseum, SPACE, THROUGH, type Museum } from "./museum/index.ts";
import { makeBoss, makeCast, makeFx } from "./parts.ts";
import { createPicture } from "./picture.ts";
import { loadWorld } from "./worlds/index.ts";
import type { WorldPicture } from "./worlds/types.ts";

/** Lets the browser breathe between two pieces of work. It also runs in a hidden tab. */
const breathe = () => new Promise<void>((done) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); done(); }; c.port2.postMessage(0); });
/** A piece of work for each picture, so that loading in play never costs a long frame. A hidden tab draws none. */
const pause = () => new Promise<void>((done) => { const t = setTimeout(done, 60); requestAnimationFrame(() => { clearTimeout(t); setTimeout(done); }); });
/** Glow on the high tier. */
const GLOW = 0.12;
type Level = { setup: LevelSetup; spec: WorldSpec; space: Space; world: WorldPicture; parts: ScenePart[]; /** The player has been in it. */ played: boolean };

/** For the test page only: the camera and the drawing machine of the last scene. */
export const bench: { follow?: ReturnType<typeof createFollow>; picture?: ReturnType<typeof createPicture>; bytes?: () => number; museum?: () => Museum | null; space?: () => Space | undefined; /** The state as it was drawn. */ drawn?: GameState } = {};

export const createScene: CreateScene = (canvas, firstTier) => {
  const picture = createPicture(canvas, firstTier), { renderer } = picture;
  let tier: Tier = firstTier, level: Level | null = null, museum: Museum | null = null, wish: [MuseumView, "title" | "gallery"] | null = null, time = 0;
  /** The jump through the canvas while it runs. */
  let jump: { t: number; end(): void; still: ReturnType<typeof createStill> | null } | null = null;
  /** The ending while it runs. */
  let ending: { t: number; end(): void; photo: ((file: string) => void) | null } | null = null;
  /** The plane with new pictures while it flies. `age`: seconds since the parcels were opened, below 0 not yet. `told`: the number is there. */
  let news: { t: number; age: number; told: boolean; on(what: "sign" | "open"): void; end(): void } | null = null;
  const NONE = { t: -1, age: -1, space: SPACE };
  /** What was drawn last. Each place writes its own light into `look`. */
  let shown: "museum" | "level" | null = null;
  const follow = createFollow(() => level?.spec ?? null, 32), contact = createContact(), shots = createShots(), aside = createAside();
  Object.assign(bench, { follow, picture, bytes: () => (level?.world.bytes ?? 0) + (museum?.bytes ?? 0), museum: () => museum, space: () => level?.space });
  /** Seconds that closed parcels wait for a picture on a slow line. */
  const PATIENCE = 5, v = new Vector3(); let width = 1, height = 1, fresh = true;

  function picturesOf(root: Object3D): Set<Texture> {
    const pictures = new Set<Texture>();
    root.traverse((o) => {
      for (const m of [(o as Mesh).material ?? []].flat() as Material[]) for (const x of [...Object.values(m), ...Object.values((m as { uniforms?: Record<string, { value: unknown }> }).uniforms ?? {}).map((u) => u?.value)]) if (x instanceof Texture && !("isRenderTargetTexture" in x && x.isRenderTargetTexture)) pictures.add(x);
    });
    return pictures;
  }
  /** Compiles and uploads everything below a space, also what is hidden now. */
  async function warm(space: Space, camera: Camera): Promise<void> {
    const hidden: Object3D[] = [], culled: Object3D[] = [];
    space.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    for (const p of picturesOf(space)) { if (p.image) renderer.initTexture(p); await breathe(); }
    await renderer.compileAsync(space, camera); picture.draw(space, camera);
    for (const o of hidden) o.visible = false; for (const o of culled) o.frustumCulled = true; await breathe();
  }
  function dropLevel(): void {
    if (!level) return; aside.clear(); for (const p of level.parts) p.clear(); level.space.remove(contact.root); level.world.dispose(); level = null;
  }
  /** `seen`: the state as it is drawn. In the jump the heroes are elsewhere, and the camera already waits at their place. */
  function drawLevel(dt: number, state: GameState, events: Parameters<ReturnType<CreateScene>["frame"]>[2], alpha: number, seen = state): void {
    if (!level) return; if (shown !== "level") { shown = "level"; level.world.light(); picture.glow = level.world.glow ?? GLOW; follow.free = !!level.world.opens; follow.jailFree = !!level.world.jailOpens; }
    follow.frame(dt, state, events, alpha); const h = follow.hero; look.uSee.value.set(h.x, h.y + 0.8, h.z, 1.9); const b = follow.show; look.uSeeBoss.value.set(b.x, b.y + 1.3, b.z, follow.fight * 2.3);
    // In a fixed view nothing stands before the camera, so nothing needs a hole.
    const fixed = shots.frame(dt, state, level.spec, follow.camera); if (fixed) { seen = fixed; events = [...events, ...shots.events]; look.uSee.value.w = look.uSeeBoss.value.w = 0; } else if (seen === state) seen = aside.frame(dt, state, follow.camera.position.toArray()); bench.drawn = seen;
    level.world.frame(dt, seen, events, alpha, time, follow.camera.position); for (const p of level.parts) p.frame(dt, seen, events, alpha, time);
    contact.frame(seen, alpha); picture.draw(level.space, follow.camera);
  }
  function drawMuseum(dt: number): void {
    if (!museum) return; if (shown !== "museum") { shown = "museum"; museum.light(); picture.glow = GLOW; }
    museum.frame(dt, time); picture.draw(museum.space, museum.camera);
  }
  /** One frame of the ending. In the moment of the flash the heroes hold still, and what is drawn becomes the photo. */
  function drawEnding(dt: number): void {
    const e = ending!, m = museum; if (!m || e.t >= m.endingDuration) { stopEnding(); drawMuseum(dt); return; }
    m.ending(e.t); if (e.photo && e.t >= ENDING.flash) { const keep = e.photo; e.photo = null; m.frame(0, time); keep(m.shoot(time, (lens) => picture.draw(m.space, lens), canvas)); }
    drawMuseum(dt); e.t += Math.min(dt, 0.1); // Real time also at 10 frames a second: every picture of the show follows from its second.
  }
  function stopEnding(): void { const e = ending; if (!e) return; ending = null; museum?.endEnding(); e.end(); }
  /** One frame of the plane. It waits a little for pictures that are still on their way, but not for ever. */
  function drawNews(dt: number): void {
    const n = news!, m = museum; if (!m || n.age > NEWS.look) { stopNews(); drawMuseum(dt); return; }
    if (!n.told && n.t >= NEWS.sign) { n.told = true; n.on("sign"); } if (n.age < 0 && n.t >= NEWS.sign + NEWS.wait && (m.newsReady() || n.t > NEWS.sign + NEWS.wait + PATIENCE)) unwrap();
    m.news(n.t, n.age); drawMuseum(dt); const step = Math.min(dt, 0.1); n.t += step; if (n.age >= 0) n.age += step;
  }
  function unwrap(): void { const n = news; if (n && n.age < 0) { n.age = 0; n.on("open"); } }
  function stopNews(): void { const n = news; if (!n) return; news = null; museum?.endNews(); n.end(); }
  /** Compiling draws the museum once. Only one pixel of that reaches the page. */
  async function warmHidden(m: Museum): Promise<void> { renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true); try { await warm(m.space, m.camera); } finally { renderer.setScissorTest(false); } shown = null; }
  function endJump(): void { const j = jump; if (!j) return; jump = null; j.still?.dispose(); museum?.close(); level?.world.arrive?.(1); j.end(); }

  /** One thing is built at a time. A newer wish for a level stops the older one at its next pause. */
  let line: Promise<unknown> = Promise.resolve(), newest = 0;
  function next<T>(work: () => Promise<T>): Promise<T> { const now = line.then(work); line = now.catch(() => {}); return now; }

  async function buildMuseum(progress?: (p: number) => void): Promise<void> {
    await breathe(); /* The heroes of the ending go with the old room: the graphics card was lost. The app starts it again. */ stopEnding(); stopNews(); museum?.dispose(); museum = null;
    const made = await createMuseum(tier, (t) => renderer.initTexture(t), (k) => { progress?.(k); return breathe(); }); made.resize(width, height); made.frame(0, 0); made.light(); shown = "museum";
    await warm(made.space, made.camera); museum = made; if (wish) made.show(...wish); progress?.(1);
  }
  async function buildLevel(mine: number, setup: LevelSetup, progress?: (p: number) => void): Promise<void> {
    const spec = WORLDS[setup.world], say = (k: number) => { if (mine !== newest) throw new Error("A newer level was asked for"); progress?.(k); return breathe(); };
    if (!spec) throw new Error(`No world ${setup.world}`);
    await say(0); dropLevel(); const wide = picture.wide; picture.setTier(tier, true);
    const [module, ...found] = await Promise.all([loadWorld(setup.world), makeCast(), makeFx(), makeBoss(spec.boss)]), parts = found.filter((p) => p !== null), space = new Space();
    let world: WorldPicture | null = null;
    try {
      world = await module.createWorld({ renderer, tier, spec, setup, rest: (k) => say(k * 0.7) }); for (const p of parts) { await p.prepare(setup, spec, tier); await say(0.75); }
      space.add(world.root, contact.root, ...parts.map((p) => p.root as Object3D)); shown = null; world.light();
      follow.look(spec.heroStart); await warm(space, follow.camera); if (wide !== picture.wide && museum) { shown = null; museum.light(); await warm(museum.space, museum.camera); } await say(0.98);
    } catch (e) { space.remove(contact.root); for (const p of parts) p.clear(); world?.dispose(); shown = null; throw e; }
    level = { setup, spec, space, world, parts, played: false }; fresh = true; shown = null; progress?.(1);
  }

  return {
    resize(w, h, dpr) { width = w; height = h; picture.resize(w, h, dpr); follow.resize(w, h); museum?.resize(w, h); },
    setTier(t) { tier = t; picture.setTier(t, !level && !museum); level?.world.setTier(t); },
    showMuseum(view, mode) { wish = [view, mode]; if (level?.played) dropLevel(); museum?.show(view, mode); },
    prepareMuseum: (progress) => next(() => buildMuseum(progress)),
    prepareEnding: (room, progress, finale) => next(async () => {
      if (!museum) await buildMuseum(progress); const m = museum!; dropLevel(); await m.prepareEnding(room, finale); progress?.(0.6); await warmHidden(m); progress?.(1);
    }),
    playEnding(photo) { stopEnding(); return new Promise<void>((end) => { ending = { t: 0, end, photo }; }); },
    ending: () => ending?.t ?? -1,
    async playNews(places, on) {
      stopNews(); await next(async () => { if (!museum) await buildMuseum(); museum!.prepareNews(places); });
      return new Promise<void>((end) => { news = { t: calm() ? NEWS.sign : 0, age: -1, told: false, on, end }; });
    },
    news: () => (news ? { t: news.t, age: news.age, space: SPACE } : NONE),
    async later(others = true) {
      const l = level, m = museum;
      for (const p of l?.parts ?? []) if (p.late) { await p.late(); if (l !== level) return; for (const x of picturesOf(p.root as Object3D)) { await pause(); if (l !== level) return; if (x.image) renderer.initTexture(x); } }
      if (others) await m?.later();
    },
    prepareLevel(setup, progress) { const mine = ++newest; return next(() => buildLevel(mine, setup, progress)); },
    enter() { endJump(); return new Promise<void>((end) => { jump = { t: 0, end, still: null }; }); },
    skip() { if (jump) jump.t = LONG; if (ending && ending.t > ENDING.skip && ending.t < ENDING.flash) ending.t = ENDING.flash;
      if (!news) return; if (news.age >= 0) { if (news.age > NEWS.open) news.age = NEWS.look + 0.01; } else if (news.t < NEWS.sign) { if (news.t > NEWS.skip) news.t = NEWS.sign; } else if (news.t > NEWS.sign + NEWS.skip) unwrap();
    },
    frame(dt, state, events, alpha) {
      time += dt; look.uTime.value = time;
      if (state && level) {
        if (fresh) { fresh = false; level.played = true; follow.cut(state); if (!jump) level.world.arrive?.(1); }
        if (!jump) { drawLevel(dt, state, events, alpha); return; }
        // The first view of the level, still without the heroes, becomes the picture on the canvas.
        if (!jump.still && museum) { level.world.arrive?.(0); drawLevel(0.5, state, events, 1, arrive(state, follow.camera, -1)); jump.still = createStill(renderer); museum.open(jump.still.view); if (calm()) jump.t = THROUGH; else { drawMuseum(0); return; } }
        jump.t += Math.min(dt, 0.05);
        if (jump.t >= LONG || !museum) { endJump(); drawLevel(dt, state, events, alpha); }
        else if (jump.t < THROUGH) { museum.jump(jump.t); drawMuseum(dt); }
        else { const k = (jump.t - THROUGH) / (LONG - THROUGH); level.world.arrive?.(k); drawLevel(dt, state, events, alpha, arrive(state, follow.camera, k)); }
      } else if (ending) drawEnding(dt); else if (news) drawNews(dt); else drawMuseum(dt);
    },
    camera: () => follow.heading,
    eye: () => follow.camera.position.toArray(),
    project(p) { v.fromArray(p).project(follow.camera); return { x: (v.x + 1) / 2 * width, y: (1 - v.y) / 2 * height, seen: v.z < 1 && Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 }; },
    dispose() { newest++; endJump(); stopEnding(); stopNews(); dropLevel(); museum?.dispose(); contact.dispose(); picture.dispose(); },
  };
};
