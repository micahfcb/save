/**
 * The real rules in the real scene, played by a scripted player, step by step. Address: ?tier=low|mid|high&w=844&h=390. Begin with `await go("start")`.
 * In the console: `await go("until", "swoop")` runs to a moment, `await go("film", "name", 8, 4)` takes 8 pictures, 4 steps apart.
 */
import { InstancedBufferGeometry, type InstancedMesh, type Object3D } from "three";
import type { BossId, GameEvent, GameState, LevelSetup, Tier, Unit, V3 } from "../../../contract.ts";
import { JOINING } from "../../../game/heroes.ts";
import { createGame } from "../../../sim/index.ts";
import { PLAYERS } from "../../../sim/players/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { castStats } from "../index.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 1280), H = Number(q.get("h") ?? 800), tier = (q.get("tier") ?? "high") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1));
let game = createGame({ world: "painting", round: 1, seed: 3, pals: 3, losses: 0, help: 0 }), player = PLAYERS.planner(3), events: GameEvent[] = [], blind = false, it = -1;
let used = 0;
// Here every boss joins.
JOINING.ready = Object.values(WORLDS).map((w) => w.boss);
const seen = { calls: 0, triangles: 0, cast: 0, castCalls: 0, figures: 0 };
function step(draw = true): void {
  const lead = game.state.units.find((u) => u.id === game.state.active); game.step(player(game.state, blind ? (lead?.heading ?? 0) : scene.camera())); for (const e of game.state.events) if ("unit" in e && ["turned", "rescued", "ballHit", "jailed"].includes(e.type)) it = e.unit; events.push(...game.state.events);
  if (draw) { scene.frame(1 / 60, game.state, events, 1); events = []; const i = bench.picture!.renderer.info.render; if (i.triangles > seen.triangles) { seen.triangles = i.triangles; seen.cast = castStats.triangles; seen.castCalls = castStats.calls; seen.figures = castStats.figures; } seen.calls = Math.max(seen.calls, i.calls); }
}
/** What to wait for: an event, an act of the boss or of anybody, or a phase. "boss swoop" asks for the boss only, "part dizzy" for his letters, "letter" for the mark on one of them, "warn ring" for a danger that is well filled. */
const met = (s: GameState, what: string): boolean => {
  if (what === "warn line" || what === "warn ring") return s.warnings.some((w) => w.shape.kind === what.slice(5) && w.t > w.dur * 0.6);
  if (what === "letter") return (s.target ?? 0) <= -2;
  if (what.startsWith("part ")) return !!s.boss?.parts?.some((p) => p.act === what.slice(5));
  if (what.startsWith("boss ")) return s.boss?.act === what.slice(5) || s.events.some((e) => e.type === "boss" && e.what === what.slice(5));
  return s.phase === what || s.events.some((e) => e.type === what || (e.type === "jailed" && `jailed ${e.route}` === what) || (e.type === "toss" && `toss ${e.route}` === what) || (e.type === "lock" && `lock ${e.on}` === what) || (e.type === "ballBlocked" && `blocked ${e.why}` === what)) || s.units.some((u) => u.act === what && (u.id === s.active || !["idle", "move"].includes(what)));
};
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9)); await fetch(`/__save/sheet/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
/** Draw calls and triangles of one part, as they stand in this frame. */
const cost = (o: Object3D) => { let calls = 0, triangles = 0; o.traverseVisible((x) => { const m = x as InstancedMesh; if (!m.isMesh) return; const n = m.geometry instanceof InstancedBufferGeometry ? m.geometry.instanceCount : m.count ?? 1; if (n) { calls++; triangles += ((m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3) * n; } }); return [calls, Math.round(triangles)]; };
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  /** A new game. from: { wave, bossStage }. asInTests: the player steers by the hero and not by the camera, so that a seed found without a picture gives the same game here. */
  async start(change: Partial<LevelSetup> = {}, who = "planner", asInTests = false) {
    blind = asInTests;
    const setup: LevelSetup = { world: "painting", round: 1, seed: 3, pals: 3, losses: 0, help: 0, ...change }; await scene.prepareLevel(setup); await scene.later?.(); game = createGame(setup); player = PLAYERS[who](setup.seed); events = []; Object.assign(seen, { calls: 0, triangles: 0, cast: 0, castCalls: 0, figures: 0 }); step(); return "started";
  },
  async until(what: string, extra = 0, limit = 90) {
    let n = 0; const most = limit * 60; do { step(n % 2 === 0); if (++n % 240 === 0) await new Promise((r) => setTimeout(r)); } while (!met(game.state, what) && n < most && game.state.phase !== "lost" && game.state.phase !== "won"); for (let i = 0; i < extra; i++) step(); return `${met(game.state, what)} after ${(n / 60).toFixed(1)} s, ${game.state.phase} ${game.state.boss?.act ?? ""}`;
  },
  /** Pictures in rows. every: steps between two. crop: width and height of the piece around `on`: "hero", "boss", "jail", an act the number of a unit, or "it": the one of the last hit, turn or rescue. */
  async film(name: string, count = 8, every = 5, cols = 4, crop = 0, on = "hero") {
    const w = crop || W, h = crop || H, real = canvas.width / W, k = Math.min(crop ? real : 1, 640 / w), c = document.createElement("canvas"); c.width = cols * w * k; c.height = Math.ceil(count / cols) * h * k; const g = c.getContext("2d")!;
    for (let i = 0; i < count; i++) {
      if (i) for (let j = 0; j < every; j++) step(); else step(); const s = game.state, found = s.units.find((u) => (on === "hero" ? u.id === s.active : on === "it" ? u.id === it : u.act === on || String(u.id) === on)), at = on === "boss" && s.boss ? s.boss.pos : on === "jail" ? [0, 0, -15] : (found ?? s.units.find((u) => u.id === s.active)!).pos, p = scene.project([at[0], at[1] + 1.2, at[2]]);
      const x = crop ? Math.max(0, Math.min(W - w, p.x - w / 2)) : 0, y = crop ? Math.max(0, Math.min(H - h, p.y - h / 2)) : 0; g.drawImage(canvas, x * real, y * real, w * real, h * real, (i % cols) * w * k, Math.floor(i / cols) * h * k, w * k, h * k); g.font = "16px sans-serif"; g.fillStyle = "#fff"; g.fillText(`${s.units.find((u) => u.id === s.active)!.act} ${s.boss?.act ?? ""}`, (i % cols) * w * k + 8, Math.floor(i / cols) * h * k + 20);
    }
    return send(c, name);
  },
  /** The boss in the town, without the rules: each entry is [act, seconds in, length, solid, size]. He stands still, a little in front of the hero. */
  async boss(name: string, stage: number, list: [string, number, number, number, number?][], cols = 4, w = 480, h = 480, turned = 0, away = 6.5) {
    const c = document.createElement("canvas"), real = canvas.width / W, k = Math.min(1, 480 / w); c.width = cols * w * k; c.height = Math.ceil(list.length / cols) * h * k; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.font = "18px sans-serif";
    const s = structuredClone(game.state), hero = s.units.find((u) => u.kind === "lamine")!; hero.pos = [-3.6, 0.9, 13]; hero.vel = [0, 0, 0]; hero.heading = 0; hero.act = "idle"; s.units = [hero]; s.active = hero.id; s.warnings = []; s.events = []; s.patches = []; s.target = null; s.aim = null; s.ball.pos = [-3, 0.3, 13]; s.ball.state = "ready"; bench.follow!.cut(s); bench.follow!.still = true;
    for (const [i, [act, t, dur, solid, size]] of list.entries()) {
      Object.assign(s.boss!, { act, dur, solid, stage, size: size ?? [1, 0.88, 0.76][stage - 1], pos: [-1.9, act === "flying" ? 1.6 : 0, 13 - away], vel: [0, 0, 0], heading: Math.PI + turned, x: { ...s.boss!.x, giggle: 0, glue: act === "stuck" ? 1 : 0 } });
      for (let n = -30; n <= Math.round(t * 60); n++) { if (n < 0) s.boss!.act = act === "drift" ? "rest" : "drift"; else s.boss!.act = act; s.boss!.t = Math.max(0, n / 60); s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); }
      const p = scene.project([-2.2, 1.5, 13 - away]), x = Math.max(0, Math.min(W - w, p.x - w / 2)), y = Math.max(0, Math.min(H - h, p.y - h / 2)), px = (i % cols) * w * k, py = Math.floor(i / cols) * h * k; g.drawImage(canvas, x * real, y * real, w * real, h * real, px, py, w * k, h * k); g.fillText(`${act} ${t}`, px + 8, py + 22);
    }
    bench.follow!.still = false; return send(c, name);
  },
  /** A unit in the town, without the rules: each entry is [act, seconds in, length]. `who` may also say his place. */
  async unit(name: string, who: Partial<Unit>, list: [Unit["act"], number, number][], cols = 4, w = 480, h = 480, turned = 0, away = 6) {
    const c = document.createElement("canvas"), real = canvas.width / W, k = Math.max(1, 360 / w); c.width = cols * w * k; c.height = Math.ceil(list.length / cols) * h * k; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.font = "18px sans-serif";
    const s = structuredClone(game.state), hero = s.units.find((u) => u.kind === "lamine")!, z = 13 - away; Object.assign(hero, { pos: [-3.6, 0.9, 13], vel: [0, 0, 0], heading: 0, act: "idle" }); s.active = hero.id; Object.assign(s, { warnings: [], events: [], patches: [], bombs: [], target: null, aim: null, prop: undefined, boss: null }); s.ball.pos = [-3, 0.3, 13]; s.ball.state = "ready"; bench.follow!.cut(s); bench.follow!.still = true;
    for (const [i, [act, t, dur]] of list.entries()) {
      const u: Unit = { id: 900 + i, side: "crook", kind: "sneak", look: 0, vel: [0, 0, 0], heading: Math.PI + turned, act: "idle", t: 0, dur, pos: [-1.6, who.side === "hero" ? 0.9 : 0, z], ...who }; s.units = [hero, u];
      for (let n = -20; n <= Math.round(t * 60); n++) { u.act = n < 0 ? "idle" : act; u.t = Math.max(0, n / 60); s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); }
      const p = scene.project([u.pos[0] - 0.3, 1, u.pos[2]]), x = Math.max(0, Math.min(W - w, p.x - w / 2)), y = Math.max(0, Math.min(H - h, p.y - h / 2)), px = (i % cols) * w * k, py = Math.floor(i / cols) * h * k; g.drawImage(canvas, x * real, y * real, w * real, h * real, px, py, w * k, h * k); g.fillText(`${act} ${t}`, px + 8, py + 22);
    }
    bench.follow!.still = false; return send(c, name);
  },
  /**
   * A boss hero between the two children, as the player sees him from behind. Each entry is [act, seconds in, length, act of his power, who he holds]. turned: he looks another way. flying: speed ahead.
   * Start the level with him in the `team` first. alone: without the children. With a list of heroes, each entry is one row, with a column for each hero. The last value of an entry changes the unit: { cracked: true }.
   */
  async star(name: string, ids: BossId | BossId[], list: [Unit["act"], number, number, string?, boolean?, Partial<Unit>?][], cols = 4, w = 360, h = 390, turned = 0, speed = 0, alone = false, near = 0) {
    const c = document.createElement("canvas"), real = canvas.width / W, k = Math.max(1, 360 / w); c.width = cols * w * k; c.height = Math.ceil((list.length * [ids].flat().length) / cols) * h * k; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.font = "18px sans-serif";
    const s = structuredClone(game.state), unit = (n: number, kind: Unit["kind"], x: number): Unit => ({ id: 900 + n, side: "hero", kind, look: 0, vel: [0, 0, 0], heading: 0, act: "idle", t: 0, dur: 0, pos: [x, 0.9, 12] });
    Object.assign(s, { warnings: [], events: [], patches: [], bombs: [], target: null, aim: null, prop: undefined, boss: null }); s.ball.pos = [-3, 0.3, 14]; s.ball.state = "ready";
    for (const [i, [id, [act, t, dur, power, holds, change]]] of list.flatMap((entry) => [ids].flat().map((id) => [id, entry] as const)).entries()) {
      const u = Object.assign(unit(++used, id, 0), change), kids = alone ? [] : [unit(-2, "lamine", -1.5), unit(-1, "sprinkle", 1.5)], caught: Unit = { ...unit(500 + used, "sneak", 0), side: "crook", act: "carried", carriedBy: u.id }; u.heading = turned; u.act = "idle"; s.units = [u, ...kids, ...(holds ? [caught] : [])]; if (holds) u.carries = caught.id; s.active = near ? -5 : u.id;
      if (near) s.units.push({ ...unit(-900 - 5, "lamine", 0), id: -5, pos: [-1.5, 0.9, 12 + near] });
      bench.follow!.cut({ ...s, active: near ? -5 : u.id }); bench.follow!.still = true;
      for (let n = -30; n <= Math.round(t * 60); n++) {
        for (const x of [u, ...kids]) { x.act = n < 0 ? "idle" : act; x.dur = n < 0 ? 0 : dur; x.t = n < 0 ? 1 + n / 60 : n / 60; x.pos[2] -= speed / 60; } if (speed) bench.follow!.still = false;
        const far = power === "out" ? 1 + n * 0.45 : power === "back" ? 8 - n * 0.45 : 0; if (far && holds) caught.pos = [Math.sin(turned) * far, 0.9, u.pos[2] - Math.cos(turned) * far];
        s.powers = power && n >= 0 ? [{ id: 5000 + used, by: u.id, kind: id, act: power, pos: far ? [Math.sin(turned) * far, 0.9, u.pos[2] - Math.cos(turned) * far] : [...u.pos], vel: [0, 0, 0], heading: turned, r: 2.8, t: n / 60, dur }] : []; s.time += 1 / 60; scene.frame(1 / 60, s, [], 1);
      }
      const p = scene.project([u.pos[0], 1.7, u.pos[2]]), x = Math.max(0, Math.min(W - w, p.x - w / 2)), y = Math.max(0, Math.min(H - h, p.y - h / 2)), px = (i % cols) * w * k, py = Math.floor(i / cols) * h * k; g.drawImage(canvas, x * real, y * real, w * real, h * real, px, py, w * k, h * k); g.fillText(`${act} ${power ?? ""} ${t}`, px + 8, py + 22);
    }
    bench.follow!.still = false; return send(c, name);
  },
  /** Everybody with the light model, close to the camera: three looks of each crook, and pals of all four bodies, seen from both sides. */
  async light(name: string, away = 1, act: Unit["act"] = "move") {
    castStats.light = true; const kinds = ["sneak", "shield", "dasher", "grabber"] as const, s = structuredClone(game.state), hero = s.units.find((u) => u.kind === "lamine")!; Object.assign(hero, { pos: [0, 0.9, 12.4], vel: [0, 0, 0], heading: 0, act: "idle" }); s.active = hero.id; Object.assign(s, { warnings: [], events: [], patches: [], bombs: [], target: null, aim: null, prop: undefined, boss: null });
    const c = document.createElement("canvas"); c.width = canvas.width * 2; c.height = canvas.height * 2; const g = c.getContext("2d")!;
    for (let k = 0; k < 4; k++) {
      s.units = [hero, ...Array.from({ length: 8 }, (_, i): Unit => { const crook = k < 2; return { id: 900 + k * 10 + i, side: crook ? "crook" : "hero", kind: crook ? kinds[i % 4] : "pal", look: i + (k % 2) * 4, pos: [(i - 3.5) * 1.05, crook ? 0 : 0.9, 12.4 + away - (i % 2) * 0.5], vel: [0, 0, 0], heading: k % 2 ? 0.5 : Math.PI - 0.5, act: crook ? "hunt" : act, t: 0.3, dur: 0 }; })];
      bench.follow!.cut(s); bench.follow!.still = true; for (let n = 0; n < 40; n++) { s.time += 1 / 60; for (const u of s.units) u.t += 1 / 60; scene.frame(1 / 60, s, [], 1); } g.drawImage(canvas, (k % 2) * canvas.width, (k >> 1) * canvas.height);
    }
    bench.follow!.still = castStats.light = false; return send(c, name);
  },
  /** One picture of crooks at chosen places, without the rules: each is [kind, look, x, z]. */
  async place(name: string, x: number, z: number, list: [Unit["kind"], number, number, number][]) {
    const s = structuredClone(game.state), hero = s.units.find((u) => u.kind === "lamine")!; Object.assign(hero, { pos: [x, 0.9, z], vel: [0, 0, 0], heading: 0, act: "idle" }); s.active = hero.id; s.ball.pos = [x, 0.585, z - 0.75]; Object.assign(s, { warnings: [], events: [], target: null, aim: null, prop: null, boss: null });
    s.units = [hero, ...list.map(([kind, look, a, b], i): Unit => ({ id: 900 + i, side: "crook", kind, look, pos: [a, 0, b], vel: [0, 0, 0], heading: Math.PI - 0.4, act: i % 2 ? "idle" : "hunt", t: 0.3, dur: 0 }))];
    bench.follow!.cut(s); bench.follow!.still = true; for (let i = 0; i < 40; i++) { s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); } bench.follow!.still = false; return send(canvas, name);
  },
  /** The answer of the effects to each kind of event, one picture each, a moment after it. */
  async bursts(name: string, after = 7) {
    const c = document.createElement("canvas"), real = canvas.width / W, w = 390, h = 390, cols = 6, p: V3 = [-2, 0, 8], s = structuredClone(game.state), hero = s.units.find((u) => u.kind === "lamine")!, other = s.units.find((u) => u.kind === "sprinkle")!; Object.assign(hero, { pos: [-4, 0.9, 13], vel: [0, 0, 0], heading: 0, act: "idle" }); Object.assign(other, { pos: [p[0], 0.9, p[2]], vel: [0, 0, 0], heading: Math.PI, act: "idle" }); s.active = hero.id; s.ball.pos = [-3.4, 0.3, 13]; s.units = [hero, other]; Object.assign(s, { warnings: [], events: [], target: null, aim: null, prop: null, boss: null });
    const id = other.id, list: GameEvent[] = [{ type: "ballHit", unit: id, pos: p, row: 1 }, { type: "ballHit", unit: id, pos: p, row: 4 }, { type: "ballBlocked", pos: p, why: "shield" }, { type: "bombBurst", pos: p, caught: 2 }, { type: "bounce", pos: p }, { type: "partnerCatch", hero: id, pos: p }, { type: "plop", unit: id, pos: p }, { type: "swap", from: hero.id, to: id }, { type: "squashed", unit: id, pos: p }, { type: "turned", unit: id, pos: p }, { type: "rescued", unit: id, pos: p }, { type: "joined", unit: id }, { type: "propOn", id: "x", pos: p }, { type: "propOff", id: "x", pos: p }, { type: "lungeMissed", unit: id }, { type: "boss", what: "boo", pos: p }, { type: "boss", what: "dizzy", pos: p }, { type: "boss", what: "hurt", pos: p }] as GameEvent[];
    c.width = cols * w; c.height = Math.ceil(list.length / cols) * h; const g = c.getContext("2d")!; g.fillStyle = "#fff"; g.font = "18px sans-serif"; bench.follow!.cut(s); bench.follow!.still = true;
    for (const [i, e] of list.entries()) { for (let n = -80; n <= after; n++) { s.time += 1 / 60; scene.frame(1 / 60, s, n === 0 ? [e] : [], 1); } const q = scene.project([p[0], 1.3, p[2]]), x = Math.max(0, Math.min(W - w, q.x - w / 2)), y = Math.max(0, Math.min(H - h, q.y - h / 2)); g.drawImage(canvas, x * real, y * real, w * real, h * real, (i % cols) * w, Math.floor(i / cols) * h, w, h); g.fillText(`${e.type} ${"what" in e ? e.what : ""}`, (i % cols) * w + 8, Math.floor(i / cols) * h + 22); }
    bench.follow!.still = false; return send(c, name);
  },
  async shot(name: string) { step(); return send(canvas, name); },
  /** The fullest picture: 44 heroes, 34 crooks, the boss, two patches, two dangers and a slam. Says what each part costs, and what happens when the camera turns away and back. */
  async crowd(name: string) {
    const s = structuredClone(game.state), lead = s.units.filter((u) => u.side === "hero" && u.kind !== "pal"), hero = lead[0], follow = bench.follow!, info = bench.picture!.renderer.info.render, acts: Unit["act"][] = ["flee", "dizzy", "hunt", "windup", "stuck", "idle"];
    const extra = (i: number, side: Unit["side"], kind: Unit["kind"], act: Unit["act"]): Unit => ({ id: 500 + i, side, kind, pos: [((i * 7) % 23) - 11, side === "hero" ? 0.9 : 0, 6 - ((i * 5) % 19)], vel: [0, 0, 0], heading: i, act, t: 0.4, dur: 3, look: i });
    Object.assign(hero, { pos: [0, 0.9, 13], heading: 0, vel: [0, 0, 0], act: "idle" }); lead.slice(1).forEach((u, i) => { u.pos = [2 - i * 1.6, 0.9, 11 - i]; }); s.active = hero.id; s.units = [...lead, ...Array.from({ length: 44 - lead.length }, (_, i) => extra(i, "hero", "pal", i % 3 ? "move" : "cheer")), ...Array.from({ length: 34 }, (_, i) => extra(50 + i, "crook", (["sneak", "shield", "dasher", "grabber"] as const)[i % 4], acts[i % 6]))];
    s.patches = [0, 1].map((i) => ({ id: 70 + i, pos: [i * 7 - 3, 0, 4], r: 2.4, t: 1, dur: 4 })); s.warnings = [{ id: 80, pos: [4, 0, 5], t: 0.5, dur: 1, shape: { kind: "ring", r: 5.2 } }, { id: 81, pos: [-6, 0, 2], t: 0.5, dur: 1, shape: { kind: "line", to: [-2, 0, 12], w: 2 } }]; s.target = 551; s.events = [];
    const slam: GameEvent[] = [{ type: "jailed", route: "bounce", boss: false, pos: [0, 0, -14], left: 1, stars: 4 }], draw = (n: number, e: GameEvent[] = []) => { for (let i = 0; i < n; i++) { s.time += 1 / 60; scene.frame(1 / 60, s, i ? [] : e, 1); } return { calls: info.calls, triangles: info.triangles, figures: castStats.figures }; };
    follow.cut(s); follow.still = true; draw(30); const full = draw(8, slam), costs = bench.space!()!.children.map(cost), out: Record<string, unknown> = { tier, full: { ...full } }; await send(canvas, name);
    const [, shade, cast, fx, boss] = costs; Object.assign(out, { shade, cast, fx, boss });
    hero.heading = Math.PI; follow.cut(s); follow.heading = Math.PI; draw(40); out.away = castStats.figures; hero.heading = 0; follow.cut(s); follow.heading = 0; draw(40); out.back = castStats.figures; follow.still = false; await send(canvas, `${name}-back`); return out;
  },
  /** The boss of this level appears as a hero, as in the joining moment. Says what lies on the graphics card and how long the frames take, before and after. */
  async arrives(name: string, id: BossId) {
    const s = structuredClone(game.state), info = bench.picture!.renderer.info, times = (n: number) => { let most = 0; for (let i = 0; i < n; i++) { s.time += 1 / 60; const t = performance.now(); scene.frame(1 / 60, s, [], 1); bench.picture!.renderer.getContext().finish(); most = Math.max(most, performance.now() - t); } return { longest: +most.toFixed(1), programs: info.programs!.length, textures: info.memory.textures, shapes: info.memory.geometries, calls: info.render.calls }; };
    const lead = s.units.find((u) => u.id === s.active)!; times(60); const before = times(60); s.units.push({ ...structuredClone(lead), id: 990, kind: id, pos: [lead.pos[0] + 1.2, 0.9, lead.pos[2] - 1.5], act: "cheer", t: 0, dur: 0 }); const first = times(1), after = times(60); await send(canvas, name); return { before, first, after };
  },
  /** The most that one frame has drawn since the start. */
  async numbers() { return { tier, ...seen, triangles: Math.round(seen.triangles) }; },
  async run(seconds: number) { for (let i = 0; i < seconds * 60; i++) { step(i % 3 === 0); if (i % 240 === 0) await new Promise((r) => setTimeout(r)); } return `${game.state.phase} wave ${game.state.wave}`; },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, scene, bench, state: () => game.state, ready: true });
