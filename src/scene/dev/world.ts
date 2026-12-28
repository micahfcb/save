/**
 * Test page of the picture. It stages moments of the game without the rules and sends pictures to the dev server.
 * Address: ?world=painting&tier=low|mid|high&w=1280&h=800, &round=2|3 for later rounds, and &plain=1 for stand-ins, &boxes=1 for boxes in place of the parts of a boss, &team=lamine,octopus for the heroes who fly along. In the console: `await shot("hero", "name")`.
 */
import { BoxGeometry, InstancedMesh, InstancedBufferGeometry, Mesh, MeshBasicMaterial, Raycaster, Texture, Vector3, type Object3D, type ShaderMaterial } from "three";
import { HERO_H, type GameEvent, type GameState, type LevelSetup, type MuseumView, type StarKind, type Tier, type Unit, type V3, type WorldId } from "../../contract.ts";
import { createGame } from "../../sim/index.ts";
import { EASY, HOT } from "../camera.ts";
import { PLAYERS } from "../../sim/players/index.ts";
import { COMING, LEVELS, WORLDS } from "../../worlds/index.ts";
import { photoSlot, slotOf } from "../../worlds/slots.ts";
import { bench, createScene } from "../index.ts";
import { look } from "../kit.ts";
import { along, dotsOf } from "../../sim/bosses/scribble-lines.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 1280), H = Number(q.get("h") ?? 800), tier = (q.get("tier") ?? "high") as Tier;
canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
// A world that is not finished yet hangs in this museum already.
const world = (q.get("world") ?? "painting") as WorldId; if (!LEVELS.some((l) => l.world === world)) { LEVELS.push({ world, round: 1 }); if (COMING.includes(world)) COMING.splice(COMING.indexOf(world), 1); }
// A layout that the game does not know yet.
if (world === "felt") WORLDS.felt ??= (await import("../../worlds/felt.ts")).felt;
const scene = createScene(canvas, tier), mine = LEVELS.findIndex((l) => l.world === world), setup: LevelSetup = { world, round: Number(q.get("round") ?? 1) as LevelSetup["round"], seed: 1, pals: Number(q.get("pals") ?? 3), losses: 0, help: 0, ...(q.get("team") && { team: q.get("team")!.split(",") as StarKind[] }) };
scene.resize(W, H, Number(q.get("dpr") ?? 1));

const unit = (id: number, side: Unit["side"], kind: Unit["kind"], pos: V3, heading: number, act: Unit["act"], more: Partial<Unit> = {}): Unit => ({ id, side, kind, pos, vel: [0, 0, 0], heading, act, t: 0.35, dur: 0, look: id, ...more });
function base(at: V3, heading: number): GameState {
  const spec = WORLDS[setup.world]!, kinds: Unit["kind"][] = setup.team ?? ["lamine", "sprinkle"], who = (i: number) => kinds[i] ?? "pal";
  return {
    setup, phase: "wave", time: 10, phaseT: 5, wave: 1, waves: 3, active: 1, partner: 2, ball: { pos: at, vel: [0, 0, 0], state: "ready", back: 1 }, bombs: [], patches: [], bombBack: 1, aim: null, button: "kick", target: null, warnings: [],
    units: [unit(1, "hero", who(0), at, heading, "idle"), unit(2, "hero", who(1), [3.3, 0.9, -13.2], 2.9, "idle"), unit(3, "hero", who(2), [-4, 0.9, 1], 0.6, "idle"), unit(4, "hero", who(3), [5, 0.9, -7], -0.6, "cheer"), unit(5, "crook", "sneak", [-2.6, 0, -6], 2.4, "flee"), unit(6, "crook", "dasher", [-6, 0, -10], 0.4, "flee"), unit(7, "crook", "grabber", [8, 0, -3], 3.4, "hunt")],
    props: spec.props.map((p) => ({ id: p.id, on: p.kind === "lantern" || p.start ? 1 : 0, left: 1 })), boss: null, jail: { inside: 1, door: 1 }, left: 3, score: { stars: 0, tricks: 0, turned: 0, caught: 0 }, hint: null, events: [],
  };
}
/** Named moments: where the hero is, where he looks, and what else changes. */
const SCENES: Record<string, () => GameState> = {
  hero() { const s = base([-3.4, 0.9, 1.6], 0.03); s.units[0].act = "spin"; s.units[0].t = 0.9; s.units[0].carries = 6; const v = s.units[5]; v.act = "carried"; v.carriedBy = 1; v.pos = [-3.4, 2.7, 1.6]; s.units[2].pos = [-6.5, 0.9, -6]; s.button = "toss"; return s; },
  photo() { const s = base([-2.5, 0.9, 6.5], 0.02); s.units = [{ ...s.units[0], pos: [-2.5, 0.9, 6.5] }]; s.jail.door = 0; s.jail.inside = 0; return s; },
  /** The end of a level, staged: everybody stands before the jail and the boss sits in it. */
  poster() { const s = SCENES.boss(); s.phase = "won"; s.jail.door = 0; Object.assign(s.boss!, { act: "jailed", size: 0.35, pos: WORLDS[setup.world]!.jail.pos }); return s; },
  /** World 4: every state of a wall of card at once. The fourth is burned, and the third burns. */
  cards() { const s = base([0, 0.9, 10.5], 0), props = s.props; s.units = s.units.slice(0, 1); s.units[0].pos = [0, 0.9, 10.5]; [0, 1, 2, 2, 0].forEach((lava, i) => { props[i].lava = lava; props[i].on = i < 4 ? 1 : 0; }); return s; },
  /** The start of the fight, when the boss of this world has no rules yet: he only stands there. */
  boss() { const s = base([0, 0.9, 14], 0), spec = WORLDS[setup.world]!; s.boss = { id: spec.boss, pos: spec.bossStart, vel: [0, 0, 0], heading: Math.PI, stage: 1, act: "still", t: 0.4, dur: 2, size: 1, solid: 1, x: {} }; s.units = s.units.filter((u) => u.side === "hero"); s.units[1].pos = [2.6, 0.9, 11]; s.units[2].pos = [-7, 0.9, 6]; s.units[3].pos = [8.4, 0.9, 1.6]; return s; },
  /** World 5: the sock is hungry at a hole, three crooks run, and a pepper hangs beside the hero. */
  sock() { const s = base([-1.6, 0.9, 7.4], 0.22); s.phase = "boss"; s.boss = { id: "sock", pos: WORLDS.felt!.bossStart, vel: [0, 0, 0], heading: Math.PI + 0.35, stage: 1, act: q.get("act") ?? "hungry", t: 0.4, dur: 2, size: 1, solid: 1, x: {} }; s.units[1].pos = [-3.9, 0.9, 3.8]; s.units[2].pos = [8.2, 0.9, 2.6]; s.units[3].pos = [-7.4, 0.9, -1.6]; s.units[4].pos = [-1.4, 0, 0.6]; s.units[5].pos = [2.2, 0, 1.6]; s.units[6].pos = [-0.4, 0, -6]; s.jail.door = 1; return s; },
  /** World 5: crooks in all their colors, on the checked patches and in front of the orange ball of yarn. */
  crooks() { const s = base([-5.6, 0.9, 10], 0.02), kinds = ["sneak", "dasher", "grabber"] as const, crook = (i: number, x: number, z: number) => unit(20 + i, "crook", kinds[i % 3], [x, 0, z], 3.1, i % 3 === 2 ? "hunt" : "flee", { look: i % 3 === 0 ? i / 3 : i }), pal = (i: number, x: number, z: number) => unit(40 + i, "hero", "pal", [x, 0.5, z], 3.1, "idle", { look: i }); s.units = [s.units[0], crook(3, -6.6, 2.5), crook(4, -5.5, 2.7), crook(5, -4.4, 2.5), crook(6, -9.2, 3.2), crook(7, -10.4, 4), crook(8, -8.3, 4.4), crook(9, -2.4, 4.6), crook(10, -1, 3.4), crook(11, 0.4, 4.4), pal(0, -12, 0.6), pal(1, -11.6, 6), pal(2, -9.6, 1), pal(3, -2.6, 0.6)]; return s; },
  /** The same on one checked patch, from near. */
  checked() { const s = SCENES.crooks(), at: [number, number][] = [[-9.7, -0.6], [-8.5, -0.3], [-7.3, -0.6], [-9.4, -2.6], [-8.2, -2.4], [-7, -2.8]]; s.units = [{ ...s.units[0], pos: [-7.6, 0.9, 3.6], heading: -0.08 }, ...s.units.slice(1, 7).map((u, i) => ({ ...u, pos: [at[i][0], 0, at[i][1]] as V3 })), ...s.units.slice(-4).map((u, i) => ({ ...u, pos: [-10.4 + i * 1.3, 0.5, -4.3] as V3 }))]; return s; },
  /** World 8: the dragon warns, crooks run over the great sheet. */
  origami() { const s = base([-2.6, 0, 9.4], 0.08), v = s.units; s.phase = "boss"; s.boss = { id: "dragon", pos: [2.2, 0, -4.6], vel: [0, 0, 0], heading: Math.PI + 0.35, stage: 1, act: "still", t: 0.4, dur: 2, size: 1, solid: 1, x: {} }; v[1].pos = [4.6, 0, 6.6]; v[1].heading = -0.3; v[2].pos = [-7.2, 0, 3.4]; v[3].pos = [10.4, 0, 4.4]; v[4].pos = [-5.4, 0, -0.6]; v[5].pos = [-2.6, 0, -3.4]; v[6].pos = [8, 0, -1.4]; s.warnings = [{ id: 1, shape: { kind: "line", to: [-7.6, 0, 3.6], w: 1.3 }, pos: [0.6, 0, -1.6], t: 0.6, dur: 0.9 }, { id: 2, shape: { kind: "ring", r: 1.5 }, pos: [3, 0, 2.6], t: 0.5, dur: 0.9 }]; return s; },
  /** World 7: the vacuum eats the line of the hero, which leads around a peg. Crooks run between the drawings. */
  chalk() {
    const s = base([-2.7, 0, 9.7], 0.13), v = s.units, way: [number, number][] = [[4.4, 1.8], [4.3, 3.2], [3.9, 4.8], [3.2, 6.4], [2.1, 7.6], [0.8, 8.5], [-0.7, 9.0], [-1.8, 9.4], [-2.7, 9.7]]; s.phase = "boss";
    s.boss = { id: "vacuum", pos: [4.6, 0, -0.6], vel: [0, 0, 1.6], heading: Math.PI + Number(q.get("turn") ?? 0.1), stage: 1, act: q.get("act") ?? "follow", t: 1, dur: 9, size: 1, solid: 1, x: { sx: 6.5, sz: -12, n: 0, long: 17, tight: 0.25, tx: 3.4, tz: 3.5, far: 8, wide: 3 }, parts: way.map((p, i) => ({ id: "line", act: "none", heading: 0, t: 1.6 - i * 0.2, dur: 6, pos: [p[0], 0, p[1]] as V3 })) };
    v[0].act = "move"; v[0].vel = [-2, 0, 0.6]; v[1].pos = [6.4, 0, 8]; v[1].heading = -0.5; v[2].pos = [-11, 0, 4]; v[3].pos = [12, 0, 4]; v[4].pos = [-3.6, 0, 1.2]; v[5].pos = [-1.6, 0, -4]; v[6].pos = [9.6, 0, -5.4];
    s.warnings = [{ id: 1, shape: { kind: "line", to: [-10.5, 0, 6], w: 1.2 }, pos: [-4.4, 0, 1.8], t: 0.6, dur: 0.9 }]; return s;
  },
  /** World 9: a picture of the boss lies on the floor. &pic=1 to 5, &drawn, &turn, &far: how far the hero stands from its middle. &rub=1: he has run through it and stands at the other side of the smear. &pair=1: two at once. */
  crayon() {
    const get = (name: string, other: number) => Number(q.get(name) ?? other), turn = get("turn", 0), far = get("far", 12.5), pair = get("pair", 0), size = pair ? 0.72 : get("size", 1), out = (x: number, z: number): V3 => [x * Math.cos(turn) - z * Math.sin(turn), 0, x * Math.sin(turn) + z * Math.cos(turn)], s = base(out(get("side", 0), far), turn + get("look", 0)), v = s.units, pic = get("pic", 1), drawn = get("drawn", 1), rub = get("rub", 0); s.phase = "boss";
    const tip = along(pic - 1, drawn), dot = (at: V3, t: number) => ({ id: "dot", act: "none", heading: turn - 0.2, t, dur: 1, pos: at });
    s.boss = { id: "scribble", pos: out(tip[0] * size + 1, tip[1] * size - 1), vel: [0, 0, 0], heading: Math.PI + turn, stage: 1, act: "draw", t: 1, dur: 7, size: 1, solid: 1, x: { pic0: pic, px0: out(pair ? -5.4 : 0, 0)[0], pz0: out(pair ? -5.4 : 0, 0)[2], turn0: turn, size0: size, drawn0: drawn, ...(pair && { pic1: 4, px1: out(5.4, 0)[0], pz1: out(5.4, 0)[2], turn1: turn, size1: size, drawn1: drawn }) },
      // The way of the feet: a slanted line through the picture, wide as a hero.
      parts: dotsOf(pic - 1).map(([x, z]) => dot(out(x * size + (pair ? -5.4 : 0), z * size), rub && z < 6 && z > rub && Math.abs(x + 1.4 + (z - 6) * 0.14) < 1.1 ? 1 : 0)) };
    if (rub) { v[0].pos = out(-0.4 - (rub - 6) * 0.14 - 0.9, rub - 0.6); }
    v[1].pos = out(7.6, 9); v[2].pos = out(-9.4, 4); v[3].pos = out(9.6, -2); v[4].pos = out(-7.4, -4.4); v[5].pos = out(6.6, -7.6); v[6].pos = out(-3, -10); return s;
  },
  start: () => base([0, 0.9, 14], 0), jail: () => base([0, 0.9, -8], 0), west: () => base([-8, 0.9, 0], -1.4), east: () => base([8, 0.9, 0], 1.4), south: () => base([1, 0.9, 4], Math.PI), dark() { const s = base([0, 0.9, 10], 0); s.props.forEach((p) => { p.on = 0; }); s.jail.door = 0; return s; }, lane: () => base([-13, 0.9, 13], 0.7), doors() { const s = base([-4.5, 0.9, 8.5], -0.35); s.props.forEach((p, i) => { p.on = i % 2; }); s.prop = s.props[2]?.id; return s; }, corner: () => base([15, 0.9, 13], -0.8),
};
/** Later worlds bring their own moments: `scenes` in `scene/worlds/<world>/scenes.ts`, made from `base(at, heading)`. The game never loads that file. */
const OWN = import.meta.glob<{ scenes: Record<string, (make: typeof base) => GameState> }>("../worlds/*/scenes.ts")[`../worlds/${world}/scenes.ts`];
if (OWN) for (const [name, make] of Object.entries((await OWN()).scenes)) SCENES[name] = () => make(base);
/** Every kind of warning at one place, to see whether it stands out from the ground there. */
function danger(x: number, z: number): GameState {
  const s = base([x, 0.9, z + 3.2], 0), warn = (id: number, shape: GameState["warnings"][number]["shape"], at: V3) => ({ id, shape, pos: at, t: 0.6, dur: 0.9 });
  s.warnings = [warn(1, { kind: "ring", r: 1.6 }, [x + 2.2, 0, z]), warn(2, { kind: "line", to: [x - 1, 0, z + 1.5], w: 1 }, [x - 3.6, 0, z - 3.4]), warn(3, { kind: "ring", r: 0.6 }, [x + 0.2, 0, z - 1.6])];
  s.patches = [{ id: 9, pos: [x - 3, 0, z + 1.6], r: 1.1, t: 1, dur: 5 }]; const u = s.units[6]; u.pos = [x - 3.6, 0, z - 3.4]; u.act = "windup"; u.heading = 2.6; s.units[5] = { ...s.units[5], pos: [x + 3, 0, z - 3], act: "dizzy" }; return s;
}
async function send(name: string): Promise<string> { const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), "image/jpeg", 0.93)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
let last: GameState | null = null;
/** The boss has come. The game loads him after the start, and a picture needs him now. */
let whole = false;
/** Lets a moment stand for a while and takes a picture. `heading` turns the view. */
async function shot(which: string, name: string, heading?: number, seconds = 1.2): Promise<string> {
  if (!bench.space!()) await scene.prepareLevel(setup); if (!whole) { whole = true; await scene.later!(); }
  const s = which.startsWith("warn") ? danger(...(which.slice(5).split(",").map(Number) as [number, number])) : SCENES[which](); s.units[0].heading = heading ?? s.units[0].heading; const v = s.units[0].heading; s.units[0].vel = [0, 0, 0]; last = s;
  // The first picture of a level puts the camera at its start, so the heading comes after it.
  scene.frame(0, s, [], 1); bench.follow!.cut(s); bench.follow!.heading = v; bench.follow!.still = which !== "hero"; for (let t = 0; t < seconds; t += 1 / 30) scene.frame(1 / 30, s, [], 1);
  return send(name);
}
/** Where the photo of a world is taken, when it is not the view behind the hero: eye and aim. */
const PHOTO: Partial<Record<WorldId, [V3, V3]>> = { tin: [[1.6, 6.2, 16.5], [1.5, 2.7, -8]], comic: [[3, 17, 22], [0.3, 0, -4]], popup: [[0, 6.2, 17.5], [0, 2.1, -4]], felt: [[-2.6, 6.8, 18.5], [0.9, 2.0, -6]], mosaic: [[-5, 6.4, 15.5], [0.4, 2.9, -8]], chalk: [[-3.6, 6.6, 17.5], [0.6, 2.5, -9]], origami: [[2.4, 4.8, 12.5], [-1.3, 4.1, -9]], crayon: [[7.5, 10.5, 22.5], [-3.2, 0.4, -5]] };
/** The photo of this world for its frame in the museum. It is written as view-<world>.png. Then: `cwebp -m 6 -sharp_yuv -q 76 view-<world>.png -o public/models/world/view-<world>.webp`. */
async function photo(): Promise<string> {
  await scene.prepareLevel(setup); const s = SCENES.photo(); last = s; bench.follow!.cut(s); bench.follow!.still = true; s.units = []; for (let i = 0; i < 30; i++) scene.frame(1 / 30, s, [], 1);
  const from = WORLDS[world]?.photo ?? PHOTO[world]; if (from) { const eye = bench.follow!.camera; eye.position.set(...from[0]); eye.lookAt(...from[1]); eye.updateMatrixWorld(); look.uSee.value.w = look.uSeeBoss.value.w = 0; look.uHaze.value.z = 0; bench.picture!.draw(bench.space!()!, eye); }
  const small = document.createElement("canvas"); small.width = 960; small.height = 600; small.getContext("2d")!.drawImage(canvas, 0, 0, 960, 600);
  const blob = await new Promise<Blob>((r) => small.toBlob((b) => r(b!), "image/png")); await fetch(`/__save/view-${s.setup.world}.png`, { method: "POST", body: blob }); return `${blob.size} bytes`;
}
/** The last picture in gray and blurred: does the hero still win? */
async function squint(name: string): Promise<string> {
  const c = document.createElement("canvas"); c.width = W / 2; c.height = H / 2; const g = c.getContext("2d")!; g.filter = "grayscale(1) blur(5px)"; scene.frame(0, last, [], 1); g.drawImage(canvas, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return name;
}
const view = (level = mine): MuseumView => ({ selected: slotOf(level), unlocked: LEVELS.length, stars: [2], pals: 3 });
/** The museum: which mode, which artwork, and how many seconds after it begins. */
async function room(mode: "title" | "gallery", name: string, selected = mine, seconds = 1.2): Promise<string> { scene.showMuseum(view(selected), mode); for (let t = 0; t < seconds; t += 1 / 30) scene.frame(1 / 30, null, [], 1); return send(name); }
/** The party of the first room, as pictures at these seconds. The photo is written as <name>-photo.jpg. `skip`: somebody presses at this second. */
async function finale(name: string, at: number[], skip = -1, stop = -1): Promise<string> {
  scene.showMuseum(view(0), "gallery"); const begun = performance.now(); await scene.prepareEnding!(0); const ready = Math.round(performance.now() - begun), info = bench.picture!.renderer.info, before = `${info.memory.textures}/${info.memory.geometries}/${info.programs!.length}`; let photo = "", ended = false, during = "", held = "", before8 = "", calls = 0, triangles = 0, peak = 0, flash = 0;
  void scene.playEnding!((file) => { photo = file; flash = scene.ending!(); during = `${info.memory.textures}/${info.memory.geometries}/${info.programs!.length}`; held = memory(); }).then(() => { ended = true; }); let k = 0;
  for (let i = 0; i < 1200 && !ended; i++) { const t = scene.ending!(); if (skip >= 0 && t >= skip) { scene.skip(); skip = -1; } scene.frame(1 / 60, null, [], 1); if (info.render.calls > calls) { calls = info.render.calls; peak = +t.toFixed(1); } triangles = Math.max(triangles, info.render.triangles); if (stop >= 0 && t >= stop) return `stopped at ${t}`; if (t < 8.9 && t > 8.8) before8 = `${info.memory.textures}/${info.memory.geometries}/${info.programs!.length}`; while (k < at.length && t >= at[k]) await send(`${name}-${k++}`); if (i % 20 === 0) await Promise.resolve(); if (i % 60 === 0) await new Promise((r) => setTimeout(r)); }
   await fetch(`/__save/${name}-photo.jpg`, { method: "POST", body: await (await fetch(photo)).blob() });
  scene.showMuseum({ ...view(), selected: photoSlot(1), photos: [null, photo] }, "gallery"); for (let i = 0; i < 60; i++) scene.frame(1 / 60, null, [], 1); await send(`${name}-after`);
  return `ended ${ended}, ready ${ready} ms, flash at ${flash}, photo ${Math.round(photo.length / 1024)} kB, most calls ${calls} at ${peak} s, triangles ${triangles}, textures/geometries/programs before ${before} at 8.8 s ${before8} at the flash ${during} after ${info.memory.textures}/${info.memory.geometries}/${info.programs!.length}, ${held}, later ${memory()}, gl ${bench.picture!.renderer.getContext().getError()}`;
}
/** The jump, as a row of pictures. */
async function leap(name: string, at = [0.3, 0.5, 0.7, 0.9, 0.97, 1, 1.2, 1.4]): Promise<string> {
  await scene.prepareLevel(setup); const s = SCENES.start(); s.jail.door = 0; last = s; bench.follow!.still = false; scene.showMuseum(view(), "title"); for (let i = 0; i < 40; i++) scene.frame(1 / 30, null, [], 1); let ended = false; void scene.enter().then(() => { ended = true; }); scene.frame(0, s, [], 1); let t = 0;
  for (const [i, goal] of at.entries()) { while (t < goal) { scene.frame(1 / 60, s, [], 1); t += 1 / 60; } await send(`${name}-${i}`); }
  for (let i = 0; i < 60 && !ended; i++) { scene.frame(1 / 60, s, [], 1); await Promise.resolve(); } return `${ended}, gl error ${bench.picture!.renderer.getContext().getError()}`;
}
/** Notes the triangles of every mesh that is really drawn. The answer lists them, the heaviest first. */
function watchMeshes(drawn: Record<string, number>): () => string {
  bench.space!()!.traverse((o) => { const m = o as Mesh & { count?: number }; if (!m.isMesh) return; const before = m.onBeforeRender; m.onBeforeRender = (...a) => { before.apply(m, a); const g = a[3], own = Math.min((g.index ?? g.getAttribute("position")).count, g.drawRange.count) / 3 * ((g as InstancedBufferGeometry).isInstancedBufferGeometry ? (g as InstancedBufferGeometry).instanceCount : 1), name = m.name || (m.geometry.name || "cast"); drawn[name] = (drawn[name] ?? 0) + own * (m.count ?? 1); }; });
  return () => Object.entries(drawn).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${Math.round(n)}`).join(", ");
}
type Box = { pos: V3; turn: number; h: number; w: number; d: number };
/** Is one of these boxes between the eye and this place? */
function behind(boxes: Box[], at: V3): boolean {
  const eye = bench.follow!.camera.position;
  for (let k = 0.04; k < 0.97; k += 0.02) {
    const x = eye.x + (at[0] - eye.x) * k, y = eye.y + (at[1] - eye.y) * k, z = eye.z + (at[2] - eye.z) * k;
    for (const b of boxes) { const dx = x - b.pos[0], dz = z - b.pos[2], c = Math.cos(b.turn), n = Math.sin(b.turn); if (y > b.pos[1] && y < b.pos[1] + b.h && Math.abs(dx * c + dz * n) < b.w / 2 && Math.abs(dz * c - dx * n) < b.d / 2) return true; }
  }
  return false;
}
const GRID = Array.from({ length: 96 }, (_, i): [number, number] => [((i % 12) + 0.5) / 6 - 1, (Math.floor(i / 12) + 0.5) / 4 - 1]), RAY = new Vector3();
/** Which part of the picture is filled by houses, trees and walls nearer than `far` meters? 0 to 1. */
function crowded(far: number): number {
  const eye = bench.follow!.camera, spec = WORLDS[setup.world]!, boxes = spec.solids.filter((o) => o.h > 1).map((o): Box => ({ pos: o.pos, turn: o.turn, h: o.h, w: o.shape.kind === "box" ? o.shape.w : o.shape.r * 1.7, d: o.shape.kind === "box" ? o.shape.d : o.shape.r * 1.7 })); let n = 0;
  for (const [x, y] of GRID) { RAY.set(x, y, 0.5).unproject(eye).sub(eye.position).setLength(far); if (behind(boxes, [eye.position.x + RAY.x, eye.position.y + RAY.y, eye.position.z + RAY.z])) n++; }
  return n / GRID.length;
}
/** Is the hero behind a boss? Only a boss of parts is measured, because the others are small or see-through. The parts of the robot are small lumps. */
function heroBehindBoss(state: GameState, u: Unit): boolean {
  if (state.boss?.id === "robot") return false; const boxes = (state.boss?.parts ?? []).filter((p) => !["jailed", "carried", "flying"].includes(p.act)).map((p) => ({ pos: p.pos, turn: p.heading, h: 2.6, w: 1.5, d: 0.8 }));
  return boxes.length > 0 && behind(boxes, [u.pos[0], u.pos[1] + 0.5, u.pos[2]]) && behind(boxes, [u.pos[0], u.pos[1] + 1.4, u.pos[2]]);
}
/** Is something of the world between the eye and this place? Walls, doors where they stand now, and the jail. */
function covered(state: GameState, at: V3): boolean {
  const spec = WORLDS[setup.world]!, jail = spec.jail;
  return behind([...spec.solids.map((o) => ({ pos: o.pos, turn: o.turn, h: o.h, w: o.shape.kind === "box" ? o.shape.w : o.shape.r * 1.7, d: o.shape.kind === "box" ? o.shape.d : o.shape.r * 1.7 })), { pos: jail.pos, turn: jail.turn, h: jail.h, w: jail.w, d: jail.d },
    ...spec.props.flatMap((p, i) => { const o = p.solid, to = o && (state.props[i].on > 0.5 ? o.on : o.off); return o ? [{ pos: to?.pos ?? p.pos, turn: to?.turn ?? 0, h: o.h, w: o.w, d: o.d }] : []; })], at);
}
/** Do walls open for this place? The shader makes a hole for the hero and one for the piece of the boss that counts most. */
const opened = (at: V3): boolean => [look.uSee.value, look.uSeeBoss.value].some((s) => s.w > 1.4 && Math.hypot(s.x - at[0], s.z - at[2]) < s.w * 0.45);
/** How far a piece of a boss is from the lens, in meters. Far away when it stands outside of the picture. */
function toLens(p: { pos: V3 }): number {
  const { camera, heading } = bench.follow!, dx = p.pos[0] - camera.position.x, dz = p.pos[2] - camera.position.z, ahead = dx * Math.sin(heading) - dz * Math.cos(heading), aside = Math.abs(dx * Math.cos(heading) + dz * Math.sin(heading));
  return ahead > 0 && aside - 0.8 < ahead * Math.tan(camera.fov * Math.PI / 360) * camera.aspect ? Math.hypot(dx, dz) : 99;
}
/** Boxes in place of the parts of a boss, while his real figure is not there. */
function boxesFor(state: GameState): () => void {
  const boxes = [0xff4fa0, 0x35d0ff, 0xb6f04a, 0xffffff].map((color) => { const m = new Mesh(new BoxGeometry(1.8, 2.6, 0.8), new MeshBasicMaterial({ color })); m.visible = false; m.frustumCulled = false; bench.space!()!.add(m); return m; });
  return () => boxes.forEach((m, i) => { const p = state.boss?.parts?.[i]; m.visible = !!p && p.act !== "jailed"; if (!p) return; const k = p.act === "carried" || p.act === "flying" ? 0.6 : 1; m.scale.setScalar(k); m.position.set(p.pos[0], p.pos[1] + 1.3 * k, p.pos[2]); m.rotation.y = -p.heading; });
}
/**
 * Plays the real rules with one of the scripted players, draws every second step, and counts: draw calls, triangles, things that were
 * compiled or uploaded while playing, the height of the hero in the picture, and crooks near him who are out of view. A picture every `every` seconds.
 */
async function play(seconds: number, name = "", every = 8, who = "average", seed = 3, bossStage = 0): Promise<string> {
  const begin: LevelSetup = { ...setup, seed, ...(bossStage && { from: { wave: 3, bossStage } }) };
  await scene.prepareLevel(begin); await scene.later!(); bench.follow!.still = false; const game = createGame(begin), player = PLAYERS[who](seed), info = bench.picture!.renderer.info, before = { programs: info.programs!.length, textures: info.memory.textures, geometries: info.memory.geometries };
  const drawn: Record<string, number> = {}, share = watchMeshes(drawn); let peak = "", calls = 0, triangles = 0, sum = 0, frames = 0, high = 0, near = 0, unseen = 0, fight = 0, lost = 0, lamp = 0, slow = 0, late: string[] = [], events: GameEvent[] = [], n = 0; const { state } = game, gl = bench.picture!.renderer.getContext(), pixel = new Uint8Array(4), /** Milliseconds of every picture until the GPU has finished it. */ whole: number[] = [];
  const parts: Record<string, { n: number; out: number; hidden: number }> = {}, boxes = q.has("boxes") ? boxesFor(state) : null; let nearest = 0, nearestLost = 0, nearestOut = 0, goals = 0, goalsLost = 0, hot = 0, hotLost = 0, masked = 0, bossFrames = 0, close = 0, closest = 0, closeSum = 0, nearLens = 0, beforeAt = 99;
  for (let i = 0; i < seconds * 60 && state.phase !== "won" && state.phase !== "lost"; i++) {
    game.step(player(state, scene.camera())); events.push(...state.events); if (i % 2) continue;
    boxes?.(); for (const k in drawn) delete drawn[k]; const t = performance.now(); scene.frame(1 / 30, state, events, 1); events = []; const ms = performance.now() - t; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); whole.push(performance.now() - t); slow = Math.max(slow, ms); if (whole[frames] > 14) late.push(`${frames} ${state.boss?.act ?? state.phase}: ${Math.round(ms)} of ${Math.round(whole[frames])}`); frames++; calls = Math.max(calls, info.render.calls); if (info.render.triangles > triangles) { triangles = info.render.triangles; peak = share(); } sum += info.render.calls;
    if (frames % 10 === 0) { const k = crowded(5); closeSum += k * 10; if (k > 0.2) { close += 10; if (name && k > closest + 0.05) { closest = k; await send(`${name}-close-${Math.round(k * 100)}`); } } }
    const u = state.units.find((x) => x.id === state.active)!, foot = scene.project(u.pos), head = scene.project([u.pos[0], u.pos[1] + HERO_H, u.pos[2]]); high += (foot.y - head.y) / H;
    for (const x of state.units) if (x.side === "crook" && x.act !== "jailed" && x.act !== "carried" && Math.hypot(x.pos[0] - u.pos[0], x.pos[2] - u.pos[2]) < 7) { near++; if (!scene.project([x.pos[0], 0.6, x.pos[2]]).seen) unseen++; }
    const b = state.phase === "boss" ? state.boss : null; const busy = u.act === "carry" || u.act === "spin"; if (b && b.act !== "apart" && !busy) { fight++; if (!scene.project([b.pos[0], 1.2, b.pos[2]]).seen) lost++; if (state.props.some((p, k) => p.on && scene.project([WORLDS[setup.world]!.props[k].pos[0], 1.5, WORLDS[setup.world]!.props[k].pos[2]]).seen)) lamp++; }
    if (b) { bossFrames++; if (heroBehindBoss(state, u)) { masked++; if (name && masked % 25 === 10) await send(`${name}-mask-${masked}`); } }
    if (b?.act === "apart" && !busy) {
      const free = b.parts!.filter((p) => !["jailed", "carried", "flying"].includes(p.act)), way = (p: { pos: V3 }) => Math.hypot(p.pos[0] - u.pos[0], p.pos[2] - u.pos[2]), first = free.reduce((a, p) => (way(p) < way(a) ? p : a), free[0]), ease = (p: (typeof free)[0]) => way(p) - (EASY.has(p.act) ? 6 : 0), goal = free.reduce((a, p) => (ease(p) < ease(a) ? p : a), free[0]);
      // A piece right before the lens fills a corner, maybe behind the buttons.
      const lens = Math.min(...free.map(toLens)); if (lens < 3.6) { nearLens++; if (name && lens < beforeAt - 0.4) { beforeAt = lens; await send(`${name}-lens-${Math.round(lens * 10)}`); } }
      for (const p of free) { const m = parts[p.id] ??= { n: 0, out: 0, hidden: 0 }, out = !scene.project([p.pos[0], 1.6, p.pos[2]]).seen, hidden = !out && !opened(p.pos) && covered(state, [p.pos[0], 1.3, p.pos[2]]) && covered(state, [p.pos[0], 2.2, p.pos[2]]); m.n++; if (out) m.out++; if (hidden) { m.hidden++; if (name && m.hidden % 40 === 20) await send(`${name}-lost-${p.id}-${m.hidden}`); } if (p === goal) { goals++; if (out || hidden) goalsLost++; } if (HOT.has(p.act) && way(p) < 9) { hot++; if (out || hidden) { hotLost++; if (name && hotLost % 15 === 8) await send(`${name}-hot-${p.id}-${hotLost}`); } } if (p === first) { nearest++; if (out || hidden) nearestLost++; if (out) nearestOut++; } }
    }
    if (name && i % (every * 60) === every * 30) await send(`${name}-${n++}`);
  }
  const ranked = [...whole].sort((a, b) => a - b); last = state; return JSON.stringify({ tier, end: `${state.phase} ${Math.round(state.time)} s`, before, after: { programs: info.programs!.length, textures: info.memory.textures, geometries: info.memory.geometries }, calls, middle: Math.round(sum / frames), triangles, peak, worldMB: +(bench.bytes!() / 1e6).toFixed(1), hero: +(high / frames).toFixed(3), unseen: +(unseen / Math.max(1, near)).toFixed(2), bossUnseen: +(lost / Math.max(1, fight)).toFixed(2), propInView: +(lamp / Math.max(1, fight)).toFixed(2), nearWalls: `${(closeSum / frames).toFixed(3)} of the picture, over a fifth of it in ${(close / frames).toFixed(3)} of the time`, heroBehindBoss: +(masked / Math.max(1, bossFrames)).toFixed(3), togetherSeconds: Math.round(fight / 30), slowestFrameMs: Math.round(slow), withGpu: { middle: +ranked[ranked.length >> 1].toFixed(1), p95: +ranked[Math.floor(ranked.length * 0.95)].toFixed(1), worst: +ranked[ranked.length - 1].toFixed(1) }, over14ms: late, ...(nearest && { parts: Object.fromEntries(Object.entries(parts).map(([k, m]) => [k, `out ${(m.out / m.n).toFixed(2)} hidden ${(m.hidden / m.n).toFixed(2)}`])), nearestLost: +(nearestLost / nearest).toFixed(2), nearestOut: +(nearestOut / nearest).toFixed(2), goalLost: +(goalsLost / goals).toFixed(2), dangerLost: +(hotLost / Math.max(1, hot)).toFixed(2), beforeLens: +(nearLens / nearest).toFixed(3) }) });
}
/** Plays the real rules until a phase begins, then takes a picture at each of the given seconds after it. */
async function moment(phase: string, name: string, at: number[], bossStage = 0, seed = 5): Promise<string> {
  const begin: LevelSetup = { ...setup, seed, ...(bossStage && { from: { wave: 3, bossStage } }) }; await scene.prepareLevel(begin); await scene.later!(); bench.follow!.still = false;
  const game = createGame(begin), player = PLAYERS.average(seed), { state } = game; last = state; let events: GameEvent[] = [], t = -1, n = 0;
  for (let i = 0; i < 60 * 240 && n < at.length; i++) {
    game.step(t < 0 ? player(state, scene.camera()) : { move: [0, 0], action: false, swap: false, camera: 0 }); events.push(...state.events); if (state.phase === phase && t < 0) t = 0;
    if (i % 2) continue; scene.frame(1 / 30, state, events, 1); events = []; if (t >= 0) t += 1 / 30;
    while (n < at.length && t >= at[n]) await send(`${name}-${n++}`);
  }
  last = state; return `${n} pictures, ${state.phase}, ${Math.round(state.time)} s`;
}
/** Where the stove window of the robot is: its middle in front of him, how high, and half its size, in meters. */
const BELLY = { front: 0.8, high: 1.15, r: 0.36 };
/**
 * World 4: can the hero read the robot from behind a wall? Every ring, with the robot at the left, in the middle and at the right.
 * The number is the part of his stove window that no wall of card hides. One sheet of pictures, `wide` pixels each.
 */
async function sight(name: string, wide = 480, xs = [-9, 0, 9], z = -7.5): Promise<string> {
  await shot("boss", name); const spec = WORLDS[setup.world]!, cards = bench.space!()!.getObjectByName("cards") as InstancedMesh, ray = new Raycaster(), eye = bench.follow!.camera, to = new Vector3(), high = Math.round(wide * H / W), c = document.createElement("canvas"), g = c.getContext("2d")!, out: string[] = []; c.width = wide * spec.props.length; c.height = high * xs.length;
  for (const [row, x] of xs.entries()) for (const [col, p] of spec.props.entries()) {
    const s = SCENES.boss(), b = s.boss!, hero = s.units[0], yaw = Math.atan2(p.pos[0] - x, p.pos[2] - z); last = s; s.phase = "boss"; Object.assign(hero, { pos: [...p.pos], heading: 0 }); Object.assign(b, { pos: [x, 0, z], heading: Math.PI - yaw, act: "aim", dur: 9, t: 1, x: { lava: 1 } }); s.props.forEach((o, i) => { o.on = i < 2 || i === col ? 1 : 0; });
    s.units[1].pos = [p.pos[0] + 2.4, 0, p.pos[2] + 1.6]; bench.follow!.cut(s); bench.follow!.still = false; for (let i = 0; i < 150; i++) { s.time += 1 / 30; scene.frame(1 / 30, s, [], 1); }
    let seen = 0, all = 0; cards.boundingSphere = null;
    for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { if (i * i + k * k > 10) continue; const side = i / 3 * BELLY.r; to.set(x + Math.sin(yaw) * BELLY.front + Math.cos(yaw) * side, BELLY.high + k / 3 * BELLY.r, z + Math.cos(yaw) * BELLY.front - Math.sin(yaw) * side).sub(eye.position); ray.far = to.length(); ray.set(eye.position, to.normalize()); all++; if (!ray.intersectObject(cards).length) seen++; }
    const part = `${p.id} robot ${x}: ${Math.round(seen / all * 100)}%`; out.push(part); g.drawImage(canvas, col * wide, row * high, wide, high); g.font = "bold 15px sans-serif"; g.fillStyle = "#fff"; g.fillText(part, col * wide + 8, row * high + 18);
  }
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return out.join("\n");
}
/** The view after a wave with a full row: `n` crooks who say sorry. */
async function row(name: string, n = 7, t = 0.95): Promise<string> {
  await shot("jail", name); const s = SCENES.jail(), { pos, d } = WORLDS[setup.world]!.jail, z = pos[2] + d / 2 + 3; s.phase = "release"; s.jail.door = 1; const kinds: Unit["kind"][] = ["sneak", "shield", "dasher", "grabber"];
  const crew = Array.from({ length: n }, (_, i) => unit(50 + i, "crook", kinds[i % 4], [(i - (n - 1) / 2) * 1.25, 0, z], Math.PI, "sorry", { t: t, dur: 1.2 })); s.units = [...s.units.filter((u) => u.side === "hero"), ...crew];
  s.sorry = { at: [0, 0, z], heading: Math.PI, w: n * 1.25, t: 1.2, dur: 2, units: crew.map((u) => u.id) }; for (let i = 0; i < 30; i++) { s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); }
  return send(name);
}
/** Goes from the museum to a level and back a few times. The counts must not grow. */
async function leaks(rounds = 4): Promise<string> {
  const info = bench.picture!.renderer.info, seen: string[] = []; scene.showMuseum(view(), "title");
  for (let i = 0; i < rounds; i++) {
    // The second wish comes while the first is still being built, as when a child taps two artworks.
    const first = scene.prepareLevel(setup).then(() => "built", () => "given up"); if (i === 1) { await new Promise((r) => setTimeout(r, 60)); void scene.prepareLevel(setup).catch(() => {}); } const how = await first; if (i === 1) await scene.prepareLevel(setup);
    const s = SCENES.hero(); scene.frame(1 / 30, s, [], 1); const full = `${info.memory.textures} textures ${info.memory.geometries} geometries`; scene.showMuseum(view(), "gallery"); scene.frame(1 / 30, null, [], 1); seen.push(`${how}: ${full}, left: ${info.memory.textures} ${info.memory.geometries} programs ${info.programs!.length}`);
  }
  return seen.join("\n");
}
/** Takes the graphics context away and gives it back, then does what the app does. */
async function lose(name: string): Promise<string> {
  const s = SCENES.hero(), gl = bench.picture!.renderer.getContext(), more = gl.getExtension("WEBGL_lose_context")!; await scene.prepareLevel(setup); scene.frame(1 / 30, s, [], 1);
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault(), { once: true }); more.loseContext(); await new Promise((r) => setTimeout(r, 300)); const back = new Promise((r) => canvas.addEventListener("webglcontextrestored", r, { once: true })); more.restoreContext(); await back;
  const t = performance.now(); await scene.prepareMuseum(); await scene.prepareLevel(setup); const ms = Math.round(performance.now() - t); await shot("hero", `${name}-level`); await room("title", `${name}-museum`); return `${ms} ms, gl error ${gl.getError()}`;
}
/** Every picture that the level or the museum holds, once, in megabytes with its small sizes. */
function memory(): string {
  const count = (space: Object3D | undefined, seen = new Map<Texture, number>()) => { space?.traverse((o) => { for (const m of [(o as Mesh).material ?? []].flat() as ShaderMaterial[]) for (const u of Object.values(m.uniforms ?? {})) { const t = u.value; if (t instanceof Texture) { const i = t.image as { width?: number; height?: number }; seen.set(t, (i?.width ?? 0) * (i?.height ?? 0) * (t.type === 1015 ? 16 : 4) * (t.generateMipmaps ? 4 / 3 : 1)); } } }); return seen; };
  const both = count(bench.space!(), count(bench.museum!()?.space)), mb = (m: Map<Texture, number>) => +([...m.values()].reduce((a, b) => a + b, 0) / 1e6).toFixed(1); return `level ${mb(count(bench.space!()))} MB, museum ${mb(count(bench.museum!()?.space))} MB, together ${mb(both)} MB`;
}
/** Eight places of the town. */
async function places(prefix: string): Promise<string> { for (const k of ["start", "jail", "west", "east", "south", "dark", "lane", "corner"]) await shot(k, `${prefix}-${k}`); return prefix; }
/** World 5, until the rules exist: a pepper is kicked off its plant into the mouth of the sock, and a new one grows. It takes a picture at each of these seconds. */
async function pick(name: string, at = [0.1, 0.45, 0.6, 0.8, 1.1, 2, 3.4, 4.05, 4.2, 5], plant = 0, grow = 3): Promise<string> {
  if (!bench.space!()) await scene.prepareLevel(setup); if (!whole) { whole = true; await scene.later!(); }
  const s = SCENES.sock(), b = s.boss!, from = WORLDS.felt!.props[plant].pos, mouth: V3 = [b.pos[0] - 0.7, 2.9, b.pos[2] + 1.9], KICK = 0.4, FLY = 0.55; b.parts = []; last = s; bench.follow!.cut(s); bench.follow!.heading = s.units[0].heading; bench.follow!.still = true; for (let i = 0; i < 40; i++) scene.frame(1 / 30, s, [], 1);
  for (let i = 0, k = 0; k < at.length; i++) {
    const t = i / 60, fly = (t - KICK) / FLY, p = s.props[plant]; s.prop = t < KICK ? p.id : null; p.on = t < KICK || t > KICK + FLY + grow ? 1 : 0; p.left = p.on ? 1 : Math.max(0, (t - KICK - FLY) / grow);
    s.peppers = fly >= 0 && fly < 1 ? [{ id: p.id, pos: [from[0] + (mouth[0] - from[0]) * fly, 1.1 + (mouth[1] - 1.1) * fly + Math.sin(fly * Math.PI) * 0.9, from[2] + (mouth[2] - from[2]) * fly], heading: 0 }] : [];
    const act = fly < 1 ? "hungry" : t < KICK + FLY + 1 ? "swallow" : "sick"; if (act !== b.act) { b.act = act; b.t = 0; } b.t += 1 / 60; s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); if (t >= at[k]) await send(`${name}-${k++}`);
  }
  return name;
}
/** A hit on a bouncy thing, as pictures at these frames of 60 per second. */
async function swing(name: string, id: string, frames = [0, 2, 5, 8, 12, 18], aside = 1.6): Promise<string> {
  const o = WORLDS[setup.world]!.solids.find((x) => x.id === id)!, far = Math.hypot(o.pos[0], o.pos[2]), near = 1 - 6.5 / far, s = base([o.pos[0] * near + aside, 0.9, o.pos[2] * near + aside], Math.atan2(o.pos[0], -o.pos[2])); s.units = s.units.slice(0, 1); last = s; bench.follow!.cut(s); bench.follow!.heading = s.units[0].heading; bench.follow!.still = true; for (let i = 0; i < 40; i++) scene.frame(1 / 30, s, [], 1);
  for (let i = 0, k = 0; k < frames.length; i++) { scene.frame(1 / 60, s, i === 1 ? [{ type: "bounce", pos: [o.pos[0] * (1 - 1.4 / far), 1.2, o.pos[2] * (1 - 1.4 / far)] }] : [], 1); if (i === frames[k]) await send(`${name}-${k++}`); }
  return name;
}
/** How much the picture sparkles: the camera turns by half a pixel each time. Middle change of a pixel, and the share of pixels that jump by more than 40 of 255. */
async function sparkle(which: string, steps = 12): Promise<string> {
  await shot(which, "sparkle"); const eye = bench.follow!.camera, gl = bench.picture!.renderer.getContext(), w = canvas.width, h = canvas.height, turn = eye.fov * Math.PI / 180 / h / 2; look.uSee.value.w = look.uSeeBoss.value.w = 0; let before: Uint8Array | null = null, sum = 0, jump = 0;
  for (let i = 0; i < steps; i++) { eye.rotateY(turn); eye.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, eye); const now = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, now); if (before) for (let k = 1; k < now.length; k += 4) { const d = Math.abs(now[k] - before[k]); sum += d; if (d > 40) jump++; } before = now; }
  const all = w * h * (steps - 1); return `${which}: middle ${(sum / all).toFixed(2)}, jumps ${(jump / all * 100).toFixed(3)} %`;
}
/** The slam of the jail, and a hit on a bouncy wall, as rows of pictures at these frames of 60 per second. */
async function motion(name: string, frames = [2, 6, 10, 14, 20, 40]): Promise<string> {
  const run = async (kind: string, s: GameState, first: GameEvent[], door: (i: number) => number) => {
    last = s; bench.follow!.cut(s); bench.follow!.still = true; for (let i = 0; i < 60; i++) scene.frame(1 / 60, s, [], 1);
    for (let i = 1, k = 0; i <= frames.at(-1)!; i++) { s.jail.door = door(i); scene.frame(1 / 60, s, i === 1 ? first : [], 1); if (i === frames[k]) await send(`${name}-${kind}-${k++}`); }
  };
  if (!bench.space!()) await scene.prepareLevel(setup);
  await run("slam", SCENES.jail(), [{ type: "jailed", pos: [0, 1.2, -14], route: "jail", boss: false, left: 2 }], (i) => Math.max(0, 1 - i / 7));
  if (world !== "painting") {                                          // a door or a wall goes over and back
    const s = SCENES.doors(), p = s.props[2], first = p.on; s.prop = null; await run("prop", s, [{ type: first ? "propOff" : "propOn", id: p.id, pos: [0, 0, 0] }], (i) => { p.on = first ? Math.max(0, 1 - i / 15) : Math.min(1, i / 15); return 1; }); return name;
  }
  await run("wall", SCENES.west(), [{ type: "bounce", pos: [-10.3, 1.2, -6.5] }], () => 0); return name;
}
const begun = performance.now(), only = q.get("only");
if (only !== "level") await scene.prepareMuseum();
const museumReady = Math.round(performance.now() - begun);
if (only !== "museum") await scene.prepareLevel(setup, () => {});
Object.assign(window, { finale, scene, bench, shot, photo, squint, room, leap, play, moment, row, sight, leaks, lose, memory, places, motion, look, SCENES, pick, swing, sparkle, ready: `${museumReady} museum, ${Math.round(performance.now() - begun)} all`, step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) scene.frame(dt, last!, [], 1); } });
