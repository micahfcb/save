/**
 * Both bosses inside their worlds, as the player sees them. Made-up states: `await go("list", "name", "pitch", [["drift", 0.4, 3]])`.
 * With the real rules: `await go("start", "comic", { from: { wave: 3, bossStage: 2 } })`, `await go("until", "apart")`, `await go("roll", "name", 8, 6)`.
 * Address: ?tier=low|mid|high&w=844&h=390&dpr=1.
 */
import { InstancedBufferGeometry, InstancedMesh, Mesh, type Object3D, Vector3 } from "three";
import type { GameEvent, GameState, LevelSetup, Tier, V3, WorldId } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { PLAYERS } from "../../../sim/players/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { pitch, play, step, word, type Shot } from "./states.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "high") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1)); let ready: WorldId | null = null;
const HOME = { word: "comic", pitch: "popup" } as const;
let game: ReturnType<typeof createGame>, player: ReturnType<(typeof PLAYERS)[string]>, events: GameEvent[] = [];
const setupOf = (world: WorldId, more: Partial<LevelSetup> = {}): LevelSetup => ({ world, round: 1, seed: 3, pals: 3, losses: 0, help: 0, ...more });
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/sheet/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
async function level(world: WorldId): Promise<void> { if (ready !== world) { await scene.prepareLevel(setupOf(world)); ready = world; } }
/** A state with the hero before the boss. */
function make(who: "word" | "pitch", stage: number, hero: V3, away: number): GameState {
  // The rules of a world may not exist yet, so the state comes from the first world, with the things of this one.
  const s = structuredClone(createGame(setupOf("painting")).state), spec = WORLDS[HOME[who]]!; s.setup = setupOf(HOME[who]); s.props = spec.props.map((p) => ({ id: p.id, on: p.start ? 1 : 0, left: 1 })); const u = s.units.find((x) => x.kind === "lamine")!; Object.assign(u, { pos: hero, vel: [0, 0, 0], heading: 0, act: "idle" }); const two = s.units.find((x) => x.kind === "sprinkle")!; two.pos = [hero[0] + 2.4, hero[1], hero[2] + 0.6]; two.heading = 0; two.act = "idle";
  Object.assign(s, { units: [u, two], active: u.id, phase: "boss", warnings: [], events: [], boss: who === "word" ? word(stage) : pitch(stage) }); s.boss!.pos = [hero[0], 0, hero[2] - away]; s.boss!.vel = [0, 0, 0]; s.ball.pos = [hero[0] + 0.5, 0.3, hero[2] - 0.3]; bench.follow!.cut(s); bench.follow!.still = true; return s;
}
const draw = (s: GameState, e: GameEvent[]) => { s.time += 1 / 60; scene.frame(1 / 60, s, e, 1); };
/** Copies the canvas into a sheet. crop: share of the picture around the middle. */
function table(count: number, cols: number, crop: number, wide: number) {
  const w = W * crop, h = H * Math.min(1, crop * 1.25), k = wide / w, c = document.createElement("canvas"), g = c.getContext("2d")!, real = canvas.width / W; c.width = cols * wide; c.height = Math.ceil(count / cols) * Math.round(h * k); let i = 0;
  return { c, add(text: string) { const x = (i % cols) * wide, y = Math.floor(i / cols) * Math.round(h * k); g.drawImage(canvas, ((W - w) / 2) * real, (H - h) * 0.4 * real, w * real, h * real, x, y, wide, h * k); g.font = "14px sans-serif"; g.fillStyle = "#fff"; g.strokeStyle = "#000"; g.lineWidth = 3; g.strokeText(text, x + 6, y + 16); g.fillText(text, x + 6, y + 16); i++; } };
}
const cost = (o: Object3D) => { let calls = 0, triangles = 0; o.traverseVisible((x) => { if (!(x instanceof Mesh)) return; const n = x.geometry instanceof InstancedBufferGeometry ? x.geometry.instanceCount : x instanceof InstancedMesh ? x.count : 1; if (n) { calls++; triangles += ((x.geometry.index ?? x.geometry.getAttribute("position")).count / 3) * n; } }); return { calls, triangles }; };
const partOf = () => bench.space!()!.children.find((c) => c.getObjectByName("robot") || c.getObjectByName("sock") || c.getObjectByName("pitch") || c.getObjectByName("word"));

const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async list(name: string, who: "word" | "pitch", shots: Shot[], stage = 1, cols = 3, crop = 0.6, wide = 640, away = 7.5) {
    await level(HOME[who]); const t = table(shots.length, cols, crop, wide); for (const x of shots) { const s = make(who, stage, [0, 0, who === "word" ? 14.5 : 11], away); shift(x, s); play(s, x, draw); t.add(`${x[0]} ${x[1]}`); } return send(t.c, name);
  },
  async film(name: string, who: "word" | "pitch", shot: Shot, count = 8, every = 5, stage = 1, cols = 4, crop = 0.6, wide = 480, away = 7.5, more: GameEvent[] = []) {
    await level(HOME[who]); const t = table(count, cols, crop, wide), s = make(who, stage, [0, 0, who === "word" ? 14.5 : 11], away); shift(shot, s); for (let n = -24; n < count * every; n++) { step(s, shot, n, draw, n === 0 ? more : []); if (n >= 0 && n % every === 0) t.add(`${shot[0]} ${(n / 60).toFixed(2)}`); } return send(t.c, name);
  },
  async start(world: WorldId, change: Partial<LevelSetup> = {}, who = "planner") { const setup = setupOf(world, change); await scene.prepareLevel(setup); ready = null; bench.follow!.still = false; game = createGame(setup); player = PLAYERS[who](setup.seed); events = []; return "started"; },
  /** Another player takes over. "none" stands still, so that the boss shows everything that he does by himself. */
  async who(name: string) { player = PLAYERS[name](7); return name; },
  /** Puts the hero somewhere and the camera behind him. */
  async put(x: number, z: number, heading = 0) { const u = game.state.units.find((q) => q.id === game.state.active)!; u.pos[0] = x; u.pos[2] = z; u.heading = heading; bench.follow!.cut(game.state); return "put"; },
  /** Runs the rules until the boss or a part of him does `what`, or he tells it. */
  async until(what: string, extra = 0, limit = 90) {
    let n = 0; const met = () => { const b = game.state.boss; return !!b && (b.act === what || b.parts?.some((p) => p.act === what) || game.state.events.some((e) => e.type === "boss" && e.what === what)); };
    do { one(n % 2 === 0); if (++n % 240 === 0) await new Promise((r) => setTimeout(r)); } while (!met() && n < limit * 60 && game.state.phase !== "lost" && game.state.phase !== "won"); for (let i = 0; i < extra; i++) one(); return `${met()} after ${(n / 60).toFixed(1)} s, ${game.state.phase} ${game.state.boss?.act ?? ""} stage ${game.state.boss?.stage}`;
  },
  /** Runs a whole fight and takes a picture each time that something of the list happens for the first time in a stage: an act, a part ("lump ready"), or a phase. `later`: so many steps after it. */
  async story(name: string, list: string[], later = 6, cols = 5, wide = 480, limit = 240, stages = [1, 2, 3]) {
    const t = table(list.length * stages.length, cols, 1, wide), seen = new Set<string>(), due: { at: number; text: string }[] = [], log: string[] = []; let n = 0, was = "", over = 0;
    while (n < limit * 60 && over < 240) {
      one(true); const s = game.state, b = s.boss, now = [s.phase, b?.act ?? "", ...(b?.parts ?? []).map((p) => `${p.id.replace(/[0-9]/, "")} ${p.act}`)]; if (b && `${b.act} ${b.stage}` !== was) { was = `${b.act} ${b.stage}`; log.push(`${(n / 60).toFixed(1)} ${was}`); } if (s.phase === "won" || s.phase === "lost") over++;
      for (const w of list) { const key = `${b?.stage ?? 0} ${w}`; if (now.includes(w) && !seen.has(key) && (!b || stages.includes(b.stage))) { seen.add(key); due.push({ at: n + (w === "won" ? 150 : later), text: `${(n / 60).toFixed(1)} stage ${b?.stage ?? 0} ${w}` }); } }
      for (let i = due.length - 1; i >= 0; i--) if (due[i].at <= n) { t.add(due[i].text); due.splice(i, 1); } if (++n % 120 === 0) await new Promise((r) => setTimeout(r));
    }
    await send(t.c, name); return { end: game.state.phase, seconds: +(n / 60).toFixed(1), log: log.join(" | ") };
  },
  async roll(name: string, count = 8, every = 6, cols = 4, crop = 1, wide = 480) { const t = table(count, cols, crop, wide); for (let i = 0; i < count; i++) { for (let j = 0; j < (i ? every : 1); j++) one(); const b = game.state.boss; t.add(`${b?.act} ${b?.parts?.map((p) => p.act).join(" ") ?? ""}`); } return send(t.c, name); },
  /** Plays a whole fight and counts how often the mouth of the sock is outside of the picture while he is up. Also the longest time in one go, and where the hero stood then. */
  async mouth(limit = 200) {
    let up = 0, out = 0, row = 0, worst = 0, at = "", n = 0; const p = new Vector3(), by: Record<string, number> = {};
    while (game.state.phase !== "won" && game.state.phase !== "lost" && n < limit * 60) {
      one(n % 2 === 0); const b = game.state.boss; if (b && n % 2 === 0 && ["look", "aim", "load", "hungry", "swallow", "sick", "dizzy"].includes(b.act)) { up++; const eye = bench.follow!.camera, a = Math.PI - b.heading; eye.updateMatrixWorld(); p.set(b.pos[0] + Math.sin(a) * 1.5, 2.7, b.pos[2] + Math.cos(a) * 1.5).project(eye); if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || p.z > 1) { out++; row++; by[b.act] = (by[b.act] ?? 0) + 1; if (row > worst) { worst = row; const u = game.state.units.find((q) => q.id === game.state.active)!; at = `${b.act} stage ${b.stage}, hero ${u.pos[0].toFixed(1)} ${u.pos[2].toFixed(1)}, sock ${b.pos[0]} ${b.pos[2]}, eye ${eye.position.toArray().map((v) => v.toFixed(1)).join(" ")}, y ${p.y.toFixed(2)}`; } } else row = 0; }
      if (++n % 240 === 0) await new Promise((r) => setTimeout(r));
    } return { end: game.state.phase, seconds: Math.round(n / 60), out: `${Math.round((100 * out) / Math.max(1, up))}%`, longest: +(worst / 30).toFixed(1), at, by };
  },
  async shot(name: string) { return send(canvas, name); },
  /** Runs a whole fight and notes the most that the boss costs, and whether anything is compiled or uploaded on the way. */
  async fight(limit = 240) {
    const i = bench.picture!.renderer.info, from = { programs: i.programs!.length, textures: i.memory.textures, geometries: i.memory.geometries }, most = { calls: 0, triangles: 0 }, acts = new Set<string>(); let n = 0;
    while (game.state.phase !== "won" && game.state.phase !== "lost" && n < limit * 60) { one(n % 3 === 0); const b = game.state.boss; if (b) { acts.add(b.act); for (const p of b.parts ?? []) acts.add(`${p.id} ${p.act}`); const o = partOf(); if (o && n % 3 === 0) { const c = cost(o); most.calls = Math.max(most.calls, c.calls); most.triangles = Math.max(most.triangles, c.triangles); } } if (++n % 240 === 0) await new Promise((r) => setTimeout(r)); }
    return { tier, end: game.state.phase, seconds: n / 60, most, from, to: { programs: i.programs!.length, textures: i.memory.textures, geometries: i.memory.geometries }, acts: [...acts].join(", ") };
  },
};
/** Places in a shot are seen from the boss. */
function shift(x: Shot, s: GameState): void { const [bx, , bz] = s.boss!.pos; for (const k in x[3] ?? {}) { const p = x[3]![k]; if (p[3] !== undefined && !shifted.has(p)) { p[3] += bx; p[4] = p[4]! + bz; shifted.add(p); } } }
const shifted = new Set<unknown>();
function one(show = true): void { game.step(player(game.state, scene.camera())); events.push(...game.state.events); if (show) { scene.frame(1 / 60, game.state, events, 1); events = []; } }
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, scene, bench, state: () => game.state, ready: true });
