/**
 * The sock in the felt world, with the camera of the game, before his rules exist: written states in the order of the plan. The game never loads this file.
 * `await go("film", "name", "cycle", [0.2, 0.5, …], { hero: [2, 13] })`. Address: ?tier=low|mid|high&w=844&h=390&dpr=1.
 */
import { InstancedBufferGeometry, InstancedMesh, Mesh } from "three";
import type { Boss, GameEvent, GameState, LevelSetup, Tier, V3 } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { felt, HOLES } from "../../../worlds/felt.ts";
import { LEVELS, WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { sockStats } from "../sock.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "high") as Tier; canvas.style.width = `${W}px`;
WORLDS.felt ??= felt; if (!LEVELS.some((l) => l.world === "felt")) LEVELS.push({ world: "felt", round: 1 });
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1)); let loaded = 0;
const setup = (round: number): LevelSetup => ({ world: "felt", round: round as 1, seed: 3, pals: 3, losses: 0, help: 0 });
const soft = (k: number) => { const x = Math.max(0, Math.min(1, k)); return x * x * (3 - 2 * x); };

/** One act: its name, its seconds, and what else is true at share k. */
type Beat = [act: string, dur: number, also?: (b: Boss, k: number, s: GameState) => void];
const jail = felt.jail.pos, small = 0.42;
const eat = (what: number) => (b: Boss, k: number) => { b.x.gulp = k; b.x.ate = what; };
const lane = (b: Boss, s: GameState, t: number, dur: number) => { const u = s.units[0], a = Math.atan2(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]), far = Math.min(8, Math.hypot(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) + 0.8); b.x.tx = b.pos[0] + Math.sin(a) * far; b.x.tz = b.pos[2] + Math.cos(a) * far; s.warnings = [{ id: 1, shape: { kind: "line", to: [b.x.tx, 0, b.x.tz], w: 1.4 }, pos: [b.pos[0], 0, b.pos[2]], t, dur }]; };
const spit = (from: number, to: number) => (b: Boss, k: number) => { const a = Math.PI - b.heading, far = 1.9 + 14 * (from + (to - from) * k); b.parts = [{ id: "spit", act: "fly", heading: b.heading, t: 0, dur: 1, pos: [b.pos[0] + Math.sin(a) * far, 0.55 + 2 * Math.exp(-(far - 1.9) * 0.5), b.pos[2] + Math.cos(a) * far] }]; };
/** The red thread toward the hero, as the rules put it. */
const thread = (act: string, from = 0) => (b: Boss, _k: number, s: GameState) => { const u = s.units[0], a = Math.atan2(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]) - 0.6; b.parts = [{ id: "spit", act: "none", heading: 0, t: 0, dur: 0, pos: [0, 0, 0] }, { id: "thread", act, heading: b.heading, t: from + b.t, dur: 0, pos: [b.pos[0] + Math.sin(a) * 1.9, 0.25, b.pos[2] + Math.cos(a) * 1.9] }]; };
const SCRIPTS: Record<string, Beat[]> = {
  /** The whole cycle of round 1. */
  cycle: [["under", 1], ["shake", 1.4, (b, k, s) => { s.warnings = [{ id: 2, shape: { kind: "ring", r: 1.9 }, pos: [b.pos[0], 0, b.pos[2]], t: k * 1.4, dur: 1.4 }]; }], ["up", 0.6], ["look", 0.8], ["aim", 1.6, (b, k, s) => lane(b, s, k * 1.6, 1.6)], ["bite", 0.35, (b, _k, s) => lane(b, s, 1.6, 1.6)], ["hungry", 4.2], ["down", 0.7], ["under", 0.5]],
  ball: [["hungry", 0.5], ["swallow", 1.2, eat(1)], ["burp", 1.6], ["hungry", 0.6]],
  spit: [["hungry", 0.4], ["swallow", 1.2, eat(1)], ["load", 1.5, (b, k, s) => lane(b, s, k * 1.5, 1.5)], ["spit", 0.3, spit(0, 0.35)], ["still", 0.6, spit(0.35, 1)]],
  pepper: [["aim", 0.8, (b, k) => { b.x.mouth = soft(k * 2); }], ["swallow", 1.2, eat(2)], ["sick", 1.2], ["dizzy", 3]],
  show: [["rise", 1.8], ["show", 7, (b, _k, s) => { const t = b.t, from: V3 = [-3, 0, 3]; void s; b.parts = t < 1.1 ? [{ id: "spit", act: "fly", heading: 2.4, t, dur: 1, pos: [from[0] + (b.pos[0] - from[0]) * soft(t / 1.1) * 0.84, 0.5 + 2.2 * soft((t - 0.65) / 0.45), from[2] + (b.pos[2] - from[2]) * soft(t / 1.1) * 0.84] }] : []; b.x.gulp = t >= 1.1 && t < 2.3 ? (t - 1.1) / 1.2 : -1; b.x.ate = 1; b.x.sick = t > 4.7 && t < 5.9 ? 1 : 0; }], ["still", 0.5]],
  jail: [["jailed", 2, (b) => { b.pos = [...jail]; b.size = small; b.heading = felt.jail.turn; }], ["slip", 1.2, (b) => { b.pos = [...jail]; b.size = small; }]],
  /** Rounds 2 and 3: sprinkles taste like candy, the red thread holds him, he dives from a pepper, and two holes tremble. */
  candy: [["look", 0.8], ["aim", 0.8], ["yum", 3]],
  thread: [["look", 0.8, thread("out")], ["hungry", 2, thread("out", 0.8)], ["tied", 3, thread("tight")]],
  dive: [["hungry", 0.4], ["down", 0.7, (b) => { b.x.back = 1; }], ["under", 0.35, (b) => { b.x.back = 1; }], ["up", 0.6, (b) => { b.x.back = 2; }], ["hungry", 0.5, (b) => { b.x.back = 0; }]],
  two: [["under", 0.4], ["shake", 1.4, (b, k, s) => { b.x.fake = 1; s.warnings = [0, 1].map((i) => ({ id: 2 + i, shape: { kind: "ring", r: 1.9 }, pos: [HOLES[i][0], 0, HOLES[i][1]], t: k * 1.4, dur: 1.4 })); }], ["up", 0.6, (b) => { b.x.fake = -1; }]],
  won: [["jailed", 3, (b, _k, s) => { b.pos = [...jail]; b.size = small; s.phase = "won"; }]],
  carried: [["dizzy", 0.5], ["carried", 1.6, (b, _k, s) => { const u = s.units[0]; b.size = small; u.carries = -1; if (b.t < 0.35) { u.act = "grab"; u.t = b.t; u.dur = 0.35; } else { u.act = "carry"; u.t = b.t - 0.35; } b.pos = [...u.pos]; }], ["flying", 0.7, (b, k, s) => { const u = s.units[0]; u.carries = undefined; u.act = "idle"; b.size = small; b.pos = [u.pos[0], 1.2 + 2 * k, u.pos[2] - 9 * k]; }]],
};
type Opt = { hero?: [number, number]; hole?: number; stage?: number; round?: number; cols?: number; wide?: number; still?: boolean; crop?: number; eye?: V3; at?: V3 };

async function begin(o: Opt): Promise<GameState> {
  const round = o.round ?? 1; if (loaded !== round) { await scene.prepareLevel(setup(round)); await scene.later!(); loaded = round; }
  const s = structuredClone(createGame({ ...setup(round), world: "painting" }).state), [hx, hz] = o.hero ?? [2.2, 6], hole = HOLES[o.hole ?? 0], heading = Math.atan2(hole[0] - hx, -(hole[1] - hz)); s.setup = setup(round); s.props = felt.props.map((p) => ({ id: p.id, on: 1, left: 1 }));
  const u = s.units.find((v) => v.kind === "lamine")!, two = s.units.find((v) => v.kind === "sprinkle")!; Object.assign(u, { pos: [hx, 0, hz], vel: [0, 0, 0], heading, act: "idle" }); Object.assign(two, { pos: [hx + 2.6, 0, hz + 1.2], heading, act: "idle" });
  Object.assign(s, { units: [u, two], active: u.id, phase: "boss", warnings: [], events: [], jail: { inside: 0, door: 0 } }); s.ball.pos = [hx + 0.5, 0.3, hz - 0.3];
  s.boss = { id: "sock", pos: [hole[0], 0, hole[1]], vel: [0, 0, 0], heading: Math.PI + heading, stage: o.stage ?? 1, act: "still", t: 0, dur: 1, size: 1, solid: 1, x: {}, parts: [] }; bench.follow!.cut(s); bench.follow!.still = o.still ?? true; return s;
}
/** Plays a script and calls `see` after every step with the seconds since it began. */
async function run(name: string, o: Opt, see: (t: number, s: GameState) => void): Promise<number> {
  const s = await begin(o), home = [...s.boss!.pos] as V3, b = s.boss!; let n = 0, first = true;
  for (const [act, dur, also] of SCRIPTS[name]) for (let i = 0, steps = Math.round(dur * 60); i < steps; i++) {
    const events: GameEvent[] = []; if (act !== "jailed" && act !== "slip" && act !== "carried") b.pos = [...home]; b.size = 1; b.x.gulp = -1; b.x.mouth = 0; b.parts = []; s.warnings = []; b.act = act; b.t = i / 60; b.dur = dur; also?.(b, i / steps, s); s.time += 1 / 60;
    if (first) { first = false; scene.frame(1 / 60, { ...s, boss: null }, [], 1); } scene.frame(1 / 60, s, events, 1); n++; see(n / 60, s); if (n % 90 === 0) await new Promise((r) => setTimeout(r));
  } return n / 60;
}
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/sheet/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
/** Looks from another place, only for one picture. */
function from(o: Opt): void { if (!o.eye) return; const eye = bench.follow!.camera; eye.position.set(...o.eye); eye.lookAt(...(o.at ?? [HOLES[o.hole ?? 0][0], 2, HOLES[o.hole ?? 0][1]])); eye.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, eye); }

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async film(name: string, script: string, times: number[], o: Opt = {}) {
    const cols = o.cols ?? 4, wide = o.wide ?? 480, crop = o.crop ?? 1, w = W * crop, h = H * Math.min(1, crop * 1.25), high = Math.round((h * wide) / w), c = document.createElement("canvas"), g = c.getContext("2d")!, real = canvas.width / W; c.width = cols * wide; c.height = Math.ceil(times.length / cols) * high; let i = 0;
    const length = await run(script, o, (t, s) => { while (i < times.length && t >= times[i] - 1e-6) { from(o); const x = (i % cols) * wide, y = Math.floor(i / cols) * high; g.drawImage(canvas, ((W - w) / 2) * real, (H - h) * 0.4 * real, w * real, h * real, x, y, wide, high); g.font = "14px sans-serif"; g.lineWidth = 3; g.fillStyle = "#fff"; const text = `${t.toFixed(2)} ${s.boss!.act} ${s.boss!.t.toFixed(2)}`; g.strokeText(text, x + 6, y + 16); g.fillText(text, x + 6, y + 16); i++; } }); return `${await send(c, name)}, ${length.toFixed(1)} s, ${i} pictures`;
  },
  /** Draw calls and triangles of the sock, and whether anything was compiled or uploaded while he played. */
  async cost(script = "cycle", o: Opt = {}) {
    await begin(o); const r = bench.picture!.renderer; let first: object = {}; await run(script, o, (t) => { if (t < 0.02) first = { programs: r.info.programs!.length, textures: r.info.memory.textures }; }); const before = { programs: r.info.programs!.length, textures: r.info.memory.textures, geometries: r.info.memory.geometries }; for (const k of Object.keys(SCRIPTS)) await run(k, o, () => {});
    let calls = 0, triangles = 0; bench.space!()!.traverse((x) => { if (x.name !== "sock") return; x.traverse((m) => { if (!(m instanceof Mesh)) return; const n = m.geometry instanceof InstancedBufferGeometry ? m.geometry.instanceCount : m instanceof InstancedMesh ? m.count : 1; if (n) { calls++; triangles += ((m.geometry.index ?? m.geometry.getAttribute("position")).count / 3) * n; } }); });
    return { tier, calls, triangles, sockStats, first, before, after: { programs: r.info.programs!.length, textures: r.info.memory.textures, geometries: r.info.memory.geometries }, gl: r.getContext().getError() };
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, ready: true });
