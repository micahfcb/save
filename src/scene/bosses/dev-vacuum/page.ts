/**
 * The vacuum before his rules exist: written plays, drawn by the real engine. The game never loads this file.
 * `await go("film", name, play, shots, options)`, a shot: [act, seconds in it, nth time]. Plays: see PLAYS. Address: ?tier=low|mid|high&dpr=1&w=844&h=390.
 */
import { Mesh } from "three";
import type { Boss, GameState, LevelSetup, Tier, Unit, V3 } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { look } from "../../shade.ts";
import { cordLength, cordPath, wind, type Peg, type Wrap } from "../../../sim/cord.ts";
import { vacuumStats } from "../vacuum.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "low") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 2)); const setup = { world: "chalk", round: 1, seed: 3, pals: 3, losses: 0, help: 0 } as LevelSetup, spec = WORLDS.chalk!, jail = spec.jail; let ready = false;
const pegs: Peg[] = spec.solids.filter((o) => o.look === "peg").map((o) => ({ x: o.pos[0], z: o.pos[2], r: 0.45 })), SOCKET = [6.5, -12], DT = 1 / 60;
type P = [number, number];
type Eye = { eye?: V3; to?: V3; near?: boolean; side?: number };
/** What a play does in each step. It returns false at its end. */
type Play = (go: Stage) => Generator<void, void, void>;

class Stage {
  s: GameState; b: Boss; u: Unit; two: Unit; wraps: Wrap[] = []; long = 22; dots: { p: P; t: number }[] = []; draws = false; life = 9; count: Record<string, number> = {}; used = 0; /** Where he looks, when it is not the hero. */ watch: P | null = null;
  constructor(hero: P, boss: P) {
    const s = structuredClone(createGame({ ...setup, world: "painting" }).state); s.setup = setup; s.props = []; const u = s.units.find((v) => v.kind === "lamine")!, two = s.units.find((v) => v.kind === "sprinkle")!, h = Math.atan2(boss[0] - hero[0], -(boss[1] - hero[1]));
    Object.assign(u, { pos: [hero[0], 0, hero[1]], vel: [0, 0, 0], heading: h, act: "idle" }); Object.assign(two, { pos: [hero[0] - 2.2, 0, hero[1] + 2.2], vel: [0, 0, 0], heading: h, act: "idle" }); Object.assign(s, { units: [u, two], active: u.id, partner: two.id, phase: "boss", warnings: [], events: [], jail: { inside: 0, door: 0 } }); s.ball.pos = [hero[0] + 0.5, 0.3, hero[1] - 0.4];
    s.boss = { id: "vacuum", pos: [boss[0], 0, boss[1]], vel: [0, 0, 0], heading: Math.PI - Math.atan2(hero[0] - boss[0], hero[1] - boss[1]), stage: 1, act: "still", t: 0, dur: 1, size: 1, solid: 1, x: { sx: SOCKET[0], sz: SOCKET[1], n: 0, long: 22, tight: 0, far: 9.4, wide: 3.2 }, parts: [] } as Boss; this.s = s; this.b = s.boss; this.u = u; this.two = two;
  }
  act(name: string, dur: number): void { this.b.act = name; this.b.t = 0; this.b.dur = dur; this.count[name] = (this.count[name] ?? 0) + 1; }
  /** Everything that the rules would do in a step for the line and the cord. */
  tick(): void {
    const { b, u, s } = this; s.time += DT; b.t += DT; u.t += DT; if (this.draws) { const l = this.dots.at(-1); if (!l || Math.hypot(u.pos[0] - l.p[0], u.pos[2] - l.p[1]) > 0.8) this.dots.push({ p: [u.pos[0], u.pos[2]], t: 0 }); } for (const d of this.dots) d.t += DT; while (this.dots.length && this.dots[0].t > this.life) this.dots.shift();
    b.parts = [...this.dots.map((d) => ({ id: "line", act: "none", heading: 0, t: d.t, dur: this.life, pos: [d.p[0], 0, d.p[1]] as V3 })), ...(this.draws ? [{ id: "line", act: "none", heading: 0, t: 0, dur: this.life, pos: [u.pos[0], 0, u.pos[2]] as V3 }] : [])];
    if (["still", "follow", "swell", "suck", "tight", "gulp", "spit", "wipe"].includes(b.act)) { wind(SOCKET[0], SOCKET[1], this.wraps, pegs, b.pos[0], b.pos[2]); this.used = cordLength(cordPath(SOCKET[0], SOCKET[1], this.wraps, pegs, b.pos[0], b.pos[2])); }
    b.x.n = this.wraps.length; this.wraps.forEach((w, i) => { b.x[`p${i}`] = w.peg; b.x[`d${i}`] = w.side; b.x[`w${i}`] = w.turn; }); b.x.long = this.long; b.x.tight = Math.max(0, Math.min(1, (this.used / this.long - 0.85) / 0.15)); b.x.tx = this.watch?.[0] ?? u.pos[0]; b.x.tz = this.watch?.[1] ?? u.pos[2];
  }
  /** The hero flies along a way. */
  walk(way: P[], speed: number): boolean { const { u } = this, to = way[0]; if (!to) { u.vel = [0, 0, 0]; u.act = "idle"; return false; } const dx = to[0] - u.pos[0], dz = to[1] - u.pos[2], l = Math.hypot(dx, dz); if (l < speed * DT) { way.shift(); return this.walk(way, speed); } u.act = "move"; u.vel = [(dx / l) * speed, 0, (dz / l) * speed]; u.pos = [u.pos[0] + u.vel[0] * DT, 0, u.pos[2] + u.vel[2] * DT]; u.heading = Math.atan2(dx, -dz); this.s.ball.pos = [u.pos[0] + 0.5, 0.3, u.pos[2]]; return true; }
  /** The vacuum rolls to the oldest point of the line and eats it. */
  eat(speed: number): void { const { b } = this, d = this.dots[0]; if (!d) return; const dx = d.p[0] - b.pos[0], dz = d.p[1] - b.pos[2], l = Math.hypot(dx, dz); const want = Math.PI - Math.atan2(dx, dz); b.heading += (((want - b.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.09; if (l < 1.7) { this.dots.shift(); return; } b.pos = [b.pos[0] + (dx / l) * speed * DT, 0, b.pos[2] + (dz / l) * speed * DT]; }
  *hold(name: string, dur: number, also?: (k: number) => void): Generator<void, void, void> { this.act(name, dur); for (let i = 0, n = Math.round(dur * 60); i < n; i++) { also?.(i / n); this.tick(); yield; } }
}
const ease = (k: number) => k * k * (3 - 2 * k);
function* end(g: Stage): Generator<void, void, void> {
  const { b, u, s } = g; g.draws = false; u.vel = [0, 0, 0]; u.act = "idle"; yield* g.hold("tight", 1.2); g.dots = []; b.heading = Math.PI - Math.atan2(u.pos[0] - b.pos[0], u.pos[2] - b.pos[2]); u.vel = [0, 0, 0]; u.act = "idle"; yield* g.hold("pop", 1.1); yield* g.hold("dizzy", 1.6); const way: P[] = [[b.pos[0] - 1.2, b.pos[2] + 2.2]]; g.act("dizzy", 3); while (g.walk(way, 6)) { g.tick(); yield; } u.heading = Math.atan2(b.pos[0] - u.pos[0], -(b.pos[2] - u.pos[2]));
  const from = [...b.pos] as V3; yield* g.hold("carried", 1.6, (k) => { u.carries = -1; const t = k * 1.6; if (t < 0.35) { u.act = "grab"; u.t = t; u.dur = 0.35; } else { u.act = "carry"; u.t = t - 0.35; const h = Math.atan2(jail.pos[0] - u.pos[0], -(jail.pos[2] - u.pos[2])); u.heading += (((h - u.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.12; } b.size = 1 - 0.58 * ease(Math.min(1, t / 0.35)); b.pos = [...u.pos]; void from; });
  u.carries = undefined; u.act = "idle"; const a = [...u.pos] as V3; yield* g.hold("flying", 0.8, (k) => { b.pos = [a[0] + (jail.pos[0] - a[0]) * k, 1.8 + 2.2 * Math.sin(k * Math.PI) - 1.2 * k, a[2] + (jail.pos[2] - a[2]) * k]; s.jail.door = 1; }); b.pos = [...jail.pos]; yield* g.hold("jailed", 2, () => { s.jail.door = 0; }); yield* g.hold("slip", 1.5);
}
/** Around the right peg, and a little more, until the cord is at its end. */
const LOOP: P[] = [[1.5, 1.5], [5, 3.0], [8.5, 3.2], [11.5, 1.2], [12.2, -2], [10.6, -4.6], [7.6, -5.2], [4.7, -3.6], [4.0, -0.5], [5.4, 2.4], [8.4, 3.4], [11.6, 1.6], [12.4, -1.6], [11, -4.6], [8, -5.4]];
const PLAYS: Record<string, Play> = {
  /** A whole stage 1. */
  *all(g) { yield* g.hold("enter", 3); yield* g.hold("still", 0.8); g.draws = true; g.long = 17.2; const way = [...LOOP]; for (let i = 0; i < 40; i++) { g.walk(way, 4.6); g.tick(); yield; } g.act("follow", 0); while (g.used < g.long) { g.walk(way, 4.6); if (g.b.t > 25) return; g.eat(4.1); g.tick(); yield; } yield* end(g); },
  /** He has eaten the line up to the hero, and sucks. */
  *attack(g) { const { b, u, s } = g; yield* g.hold("still", 0.5); const h = Math.PI - b.heading, d: V3 = [b.pos[0] + Math.sin(h) * 8.6, 0, b.pos[2] + Math.cos(h) * 8.6], lane = (t: number) => { s.warnings = [{ id: 5, shape: { kind: "line", to: d, w: 3.2 }, pos: [b.pos[0] + Math.sin(h) * 1.6, 0, b.pos[2] + Math.cos(h) * 1.6], t, dur: 1.5 }]; }; yield* g.hold("swell", 1.5, (k) => { lane(k * 1.5); if (k > 0.45) g.walk([[u.pos[0] - 5, u.pos[2] + 0.5]], 4.6); }); yield* g.hold("suck", 1.6, () => { lane(1.5); if (b.t > 0.4) u.vel = [0, 0, 0]; u.act = "idle"; }); s.warnings = []; yield* g.hold("gulp", 0.8); yield* g.hold("spit", 0.6); yield* g.hold("still", 0.5); },
  /** Around two pegs: the left one, then the one in front. */
  *two(g) { g.draws = true; g.long = 33.6; g.life = 12; const way: P[] = [[0, -3.5], [-4.5, -4.6], [-8.4, -5], [-11.6, -3.4], [-12, 0], [-9.5, 3], [-5, 5], [-2.5, 9], [0.6, 10], [3.4, 8.4], [4, 5], [2, 2.4], [-1.5, 2]]; for (let i = 0; i < 40; i++) { g.walk(way, 4.6); g.tick(); yield; } g.act("follow", 0); while (g.used < g.long && g.b.t < 30) { g.walk(way, 4.6); g.eat(4.1); g.tick(); yield; } yield* g.hold("tight", 1.2); },
  *wipe(g) { yield* g.hold("wipe", 2, (k) => { g.watch = [8, -1]; g.b.x.gone1 = ease(Math.min(1, k * 1.1)); }); }, *still(g) { yield* g.hold("still", 3); },
};
const START: Record<string, [P, P]> = { all: [[0, -1], [0, -6.5]], attack: [[0.6, 1], [0, -5]], two: [[1, -3], [0, -7.5]], wipe: [[5, 1], [6.2, -4]], still: [[0, 2], [0, -5]] };
async function begin(name: string): Promise<Stage> { if (!ready) { await scene.prepareLevel(setup); await scene.later?.(); ready = true; } const g = new Stage(...START[name]); bench.follow!.cut(g.s); bench.follow!.still = false; scene.frame(DT, { ...g.s, boss: null }, [], 1); return g; }
/** Looks from another place, only for one picture. near: from before him, side: how far around him. */
function from(o: Eye, b: Boss): void { if (!o.eye && !o.near) return; const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const, a = Math.PI - b.heading + (o.side ?? 0.35); look.uSee.value.w = look.uSeeBoss.value.w = 0; const base = b.act === "jailed" || b.act === "slip" ? [jail.pos[0], 0, jail.pos[2] + 1.5] : b.pos, turn = b.act === "jailed" || b.act === "slip" ? 0.1 : a, far = 7.6; if (o.eye) e.position.set(...o.eye); else e.position.set(base[0] + Math.sin(turn) * far, 3, base[2] + Math.cos(turn) * far); e.lookAt(...(o.to ?? [base[0], b.act === "carried" ? 2 : 1.9, base[2]] as V3)); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); }
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
const info = () => { const i = bench.picture!.renderer.info; return { programs: i.programs!.length, textures: i.memory.textures, geometries: i.memory.geometries }; };

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async film(name: string, play: string, shots: [string, number, number?][], o: Eye & { cols?: number; wide?: number } = {}) {
    const g = await begin(play), cols = o.cols ?? 3, wide = o.wide ?? 660, high = Math.round((wide * H) / W), c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(shots.length / cols) * high; let i = 0, n = 0; const start = info(), log: string[] = [], done = new Set<string>(); let was = "";
    for (const _ of PLAYS[play](g)) { scene.frame(DT, g.s, [], 1); if (++n % 120 === 0) await new Promise((r) => setTimeout(r)); if (g.b.act === "follow" && n % 60 === 0) log.push(`${g.used.toFixed(1)}@${g.b.pos[0].toFixed(1)},${g.b.pos[2].toFixed(1)}`); if (g.b.act !== was) { was = g.b.act; log.push(`${(n / 60).toFixed(1)} ${was} ${g.used.toFixed(1)}`); }
      for (const [act, t, nth] of shots) { const key = `${act} ${t} ${nth ?? 1}`; if (g.b.act !== act || g.count[act] !== (nth ?? 1) || g.b.t < t - 1e-6 || done.has(key)) continue; done.add(key); from(o, g.b); const px = (i % cols) * wide, py = Math.floor(i / cols) * high, text = `${act} ${t.toFixed(2)} s${g.b.x.tight > 0 && act === "follow" ? `, tight ${g.b.x.tight.toFixed(2)}` : ""}`; x.drawImage(canvas, px, py, wide, high); x.font = "bold 16px sans-serif"; x.lineWidth = 4; x.strokeStyle = "#000"; x.fillStyle = "#fff"; x.strokeText(text, px + 8, py + 20); x.fillText(text, px + 8, py + 20); i++; } }
    return { file: await send(c, name), pictures: i, of: shots.length, seconds: n / 60, log: log.join(" | "), stats: { ...vacuumStats }, start, end: info(), gl: bench.picture!.renderer.getContext().getError() };
  },
  /** Everything that a play gives to the graphics chip, act by act. */
  async uploads(play: string) {
    const gl = bench.picture!.renderer.getContext() as unknown as Record<string, (...a: unknown[]) => unknown>, kinds = ["linkProgram", "createBuffer", "createTexture", "texImage2D", "texStorage2D", "bufferData"], real: Record<string, (...a: unknown[]) => unknown> = {}, made: Record<string, number> = {}; const g = await begin(play);
    for (const k of kinds) { made[k] = 0; real[k] = gl[k]; gl[k] = function (...a: unknown[]) { made[k]++; return real[k].apply(gl, a); }; } const by: Record<string, string> = {}; let most = 0;
    try { for (const _ of PLAYS[play](g)) { const before = { ...made }; scene.frame(DT, g.s, [], 1); let calls = 0; bench.space!()!.getObjectByName("vacuum")!.traverseVisible((m) => { if (m instanceof Mesh) calls++; }); most = Math.max(most, calls); const d = kinds.filter((k) => made[k] > before[k]); if (d.length) by[g.b.act] = d.join(","); } } finally { for (const k of kinds) delete gl[k]; } return { tier, by, calls: most, triangles: vacuumStats.triangles, gl: bench.picture!.renderer.getContext().getError() };
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, scene, look, ready: true });
