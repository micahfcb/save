/**
 * The vacuum with the real rules. The game never loads this file.
 * `await go("story", name, seed, player, list, options)`, an entry of the list: [act or !event, seconds later, stages]. Also: around, wave, cord, level, watch. Address: ?tier=low|mid|high&dpr=2&w=844&h=390&round=1&stage=1&losses=0.
 */
import { Mesh } from "three";
import type { GameState, LevelSetup, Tier, V3 } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { PLAYERS } from "../../../sim/players/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { look } from "../../shade.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "low") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 2));
const setup = { world: "chalk", round: Number(q.get("round") ?? 1), seed: 3, pals: 4, losses: Number(q.get("losses") ?? 0), help: 0 } as LevelSetup, spec = WORLDS.chalk!, pegs = spec.solids.filter((o) => o.look === "peg").map((o) => o.pos), fight = { wave: 3, bossStage: Number(q.get("stage") ?? 1) };
type Player = ReturnType<(typeof PLAYERS)[string]>;
let game: ReturnType<typeof createGame>, player: Player, waiting: GameState["events"] = [];
/** Only flies around the right peg, and never kicks. */
const leader: Player = (s, camera) => { const u = s.units.find((v) => v.id === s.active)!.pos, p = pegs[1], a = Math.atan2(u[2] - p[2], u[0] - p[0]), d = Math.hypot(u[2] - p[2], u[0] - p[0]), to = a + (d > 4.6 ? Math.acos(3.3 / d) : 0.9), h = Math.atan2(p[0] + Math.cos(to) * 3.3 - u[0], -(p[2] + Math.sin(to) * 3.3 - u[2])) - camera; return { move: [Math.sin(h), Math.cos(h)], action: false, swap: false, camera }; };
async function start(seed: number, who: string, boss = true): Promise<void> { const s = { ...setup, seed, ...(boss ? { from: fight } : {}) } as LevelSetup; await scene.prepareLevel(s); await scene.later?.(); bench.follow!.still = false; game = createGame(s); player = who === "leader" ? leader : PLAYERS[who](seed); waiting = []; }
const one = (show: boolean) => { game.step(player(game.state, scene.camera())); waiting.push(...game.state.events); if (show) { scene.frame(1 / 30, game.state, waiting, 1); waiting = []; } };
const over = () => game.state.phase === "won" || game.state.phase === "lost", rest = () => new Promise((r) => setTimeout(r));
const him = () => bench.space!()!.getObjectByName("vacuum")!.parent!, cost = () => { let calls = 0, triangles = 0; him().traverseVisible((o) => { if (o instanceof Mesh) { calls++; triangles += o.geometry.index!.count / 3; } }); return { calls, triangles }; };
const info = () => { const i = bench.picture!.renderer.info; return { programs: i.programs!.length, textures: i.memory.textures, geometries: i.memory.geometries }; };
/** Collects pictures with a text and sends them as one sheet. */
class Sheet {
  all: { c: HTMLCanvasElement; text: string }[] = []; wide: number; high: number; constructor(wide: number) { this.wide = wide; this.high = Math.round((wide * H) / W); }
  add(text: string): void { const c = document.createElement("canvas"); c.width = this.wide; c.height = this.high; c.getContext("2d")!.drawImage(canvas, 0, 0, this.wide, this.high); this.all.push({ c, text }); }
  async send(name: string, cols: number): Promise<string> { const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * this.wide; c.height = Math.ceil(this.all.length / cols) * this.high; this.all.forEach((x, j) => { const px = (j % cols) * this.wide, py = Math.floor(j / cols) * this.high; g.drawImage(x.c, px, py); g.font = "bold 16px sans-serif"; g.lineWidth = 4; g.strokeStyle = "#000"; g.fillStyle = "#fff"; g.strokeText(x.text, px + 8, py + 20); g.fillText(x.text, px + 8, py + 20); }); const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
}
type Look = { cols?: number; wide?: number; /** From before him: meters, height. */ near?: [number, number]; eye?: V3; to?: V3; limit?: number; nth?: number };
/** One more picture of this moment from another place. */
function from(o: Look): void { const b = game.state.boss!; if (!o.near && !o.eye) return; const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const, a = Math.PI - b.heading + 0.4; look.uSee.value.w = look.uSeeBoss.value.w = 0; if (o.eye) e.position.set(...o.eye); else e.position.set(b.pos[0] + Math.sin(a) * o.near![0], o.near![1], b.pos[2] + Math.cos(a) * o.near![0]); e.lookAt(...(o.to ?? [b.pos[0], 1.9, b.pos[2]] as V3)); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); }
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  /** A real fight, one picture for each entry and stage. */
  async story(name: string, seed: number, who: string, list: [string, number, number[]?][], o: Look = {}) {
    await start(seed, who); const sheet = new Sheet(o.wide ?? 640), seen = new Set<string>(), due: { at: number; text: string }[] = [], log: string[] = [], most = { calls: 0, triangles: 0, places: 0 }; let n = 0, was = "", end = 0, first: object = {};
    while (n < (o.limit ?? 240) * 60 && end < 200) {
      one(n % 2 === 0); const s = game.state, b = s.boss; if (n === 30) first = info(); if (n % 6 === 0) { const c = cost(); most.calls = Math.max(most.calls, c.calls); most.triangles = Math.max(most.triangles, c.triangles); most.places = Math.max(most.places, b?.x.n ?? 0); } if (over()) end++; const what = b ? `${b.act}${b.x.show ? " show" : ""} ${b.stage}` : ""; if (what !== was) { was = what; if (!/follow|still|gulp|spit/.test(what)) log.push(`${(n / 60).toFixed(1)} ${what}`); }
      for (const [w, later, stages] of list) { const key = `${w} ${later} ${b?.stage ?? 0}`; if (!b || seen.has(key) || (stages && !stages.includes(b.stage))) continue; if ((b.act === w && !b.x.show) || s.phase === w || (b.x.show && `show ${b.act}` === w) || (w === "winding" && !b.x.show && b.x.turns > 0.6) || s.events.some((e) => e.type === "boss" && `!${e.what}` === w)) { seen.add(key); due.push({ at: n + Math.round(later * 60), text: `stage ${b.stage}: ${w}` }); } }
      for (let j = due.length - 1; j >= 0; j--) if (due[j].at <= n) { if (n % 2) scene.frame(0, game.state, [], 1); from(o); sheet.add(`${(n / 60).toFixed(1)} s, ${due[j].text}`); due.splice(j, 1); } if (++n % 120 === 0) await rest();
    }
    return { file: await sheet.send(name, o.cols ?? 4), end: game.state.phase, seconds: Math.round(n / 60), most, first, last: info(), gl: bench.picture!.renderer.getContext().getError(), log: log.join(" | ") };
  },
  /** Pictures at some seconds after an act or an !event. */
  async around(name: string, seed: number, who: string, what: string, times: number[], o: Look = {}) {
    await start(seed, who); const sheet = new Sheet(o.wide ?? 640); let since = -1, count = 0, was = "", n = 0, i = 0; for (; n < 14000 && i < times.length && !over(); n++) { one(true); const s = game.state, b = s.boss; if (since >= 0) since++; else if (b) { if ((what[0] === "!" ? s.events.some((e) => e.type === "boss" && e.what === what.slice(1)) : b.act === what && was !== what && !b.x.show) && ++count === (o.nth ?? 1)) since = 0; was = b.act; } if (since < 0 || since / 60 < times[i] || !b) continue; from(o); sheet.add(`${what} + ${times[i]} s: ${b.act}`); i++; if (n % 60 === 0) await rest(); }
    return { file: await sheet.send(name, o.cols ?? 4), at: +(n / 60).toFixed(1), count };
  },
  /** The first wave: the line and the sneaks behind it. */
  async wave(name: string, seed: number, who: string, times: number[], o: Look = {}) {
    await start(seed, who, false); const sheet = new Sheet(o.wide ?? 640), said: unknown[] = []; let i = 0; for (let n = 0; n < 9000 && i < times.length; n++) { one(true); const s = game.state; if (s.phase !== "wave" || s.wave !== 1) { if (i) break; continue; } if (n / 60 < times[i]) continue; sheet.add(`${times[i]} s: ${s.units.filter((u) => u.side === "crook").map((u) => u.act).join(" ")}`); said.push([s.trail?.length, cost()]); i++; }
    return { file: await sheet.send(name, o.cols ?? 3), said };
  },
  /** The cord at so many places, set by hand: [peg, side, rounds]. */
  async cord(name: string, sets: { wraps: [number, number, number][]; at: [number, number]; tight?: number }[], o: Look = {}) {
    await start(3, "none"); const sheet = new Sheet(o.wide ?? 800); while (!(game.state.phase === "boss" && game.state.boss && !game.state.boss.x.show && game.state.boss.act !== "enter")) one(false); for (const c of sets) { const s = structuredClone(game.state), b = s.boss!; s.units = s.units.filter((u) => u.side === "hero"); b.act = "follow"; b.t = 1; b.dur = 0; b.pos = [c.at[0], 0, c.at[1]]; b.parts = []; b.x.n = c.wraps.length; c.wraps.forEach(([p, d, w], i) => { b.x[`p${i}`] = p; b.x[`d${i}`] = d; b.x[`w${i}`] = w * Math.PI * 2; }); b.x.tight = c.tight ?? 0.5; b.x.long = 0; bench.follow!.cut(s); for (let n = 0; n < 30; n++) { s.time += 1 / 60; scene.frame(1 / 60, s, [], 1); } const keep = game; game = { ...keep, state: s } as typeof game; from({ eye: [0, 26, 14], to: [0, 0, -1.5], ...o }); game = keep; sheet.add(`${c.wraps.length} places`); }
    return { file: await sheet.send(name, o.cols ?? 2) };
  },
  /** A whole level: what is given to the graphics chip after loading, and when. */
  async level(seed = 2, who = "planner", limit = 500) {
    const gl = bench.picture!.renderer.getContext() as unknown as Record<string, (...a: unknown[]) => unknown>, kinds = ["linkProgram", "createBuffer", "createTexture", "createVertexArray", "texImage2D", "texStorage2D", "bufferData"], made: Record<string, number> = {}, real: Record<string, (...a: unknown[]) => unknown> = {}; for (const k of kinds) { made[k] = 0; real[k] = gl[k]; gl[k] = function (...a: unknown[]) { made[k]++; return real[k].apply(gl, a); }; }
    try { await start(seed, who, false); const loaded = { ...made }, late: string[] = []; let last = { ...made }, n = 0, seen = 0, most = 0, wave = 0; const t0 = performance.now();
      for (; n < limit * 60 && !over(); n++) { one(n % 2 === 0); const c = cost(), b = game.state.boss; if (!b && c.calls > 1) seen++; most = Math.max(most, c.calls); if (!b) wave = Math.max(wave, c.calls); const d = kinds.filter((k) => made[k] > last[k]); if (d.length && late.length < 16) late.push(`${(n / 60).toFixed(1)} s ${b?.act ?? game.state.phase} ${d.join(",")}`); last = { ...made }; if (n % 120 === 0) await rest(); }
      return { tier, end: game.state.phase, seconds: Math.round(n / 60), inWaves: wave, inFight: most, seenBefore: seen, loaded, late, ms: +((performance.now() - t0) / (n / 2)).toFixed(2), info: info(), gl: bench.picture!.renderer.getContext().getError() };
    } finally { for (const k of kinds) delete gl[k]; }
  },
  /** Where the hero is in the picture between two seconds of a fight, 0 to 1 from the left and from the top. */
  async trace(seed: number, who: string, from: number, to: number, every = 6) {
    await start(seed, who); const all: string[] = []; for (let i = 0; i < to * 60 && !over(); i++) { one(i % 2 === 0); if (i < from * 60 || i % every) { if (i % 600 === 0) await rest(); continue; } const s = game.state, b = s.boss!, u = s.units.find((v) => v.id === s.active)!, e = bench.follow!.camera, p = scene.project([u.pos[0], 0.9, u.pos[2]]); all.push(`${(i / 60).toFixed(1)} ${b.act} hero ${u.act} ${u.pos.map((v) => v.toFixed(1))} him ${b.pos.map((v) => v.toFixed(1))} eye ${e.position.toArray().map((v) => v.toFixed(1))} at ${(p.x / W).toFixed(2)} ${(p.y / H).toFixed(2)} ${p.seen}`); }
    return all;
  },
  /** How often he, his face, the peg with the cord, and the hero are in the picture while the player leads him. */
  async watch(seeds: number[], who: string, limit = 200) {
    const sum: Record<string, number> = {}, add = (k: string, on: boolean) => { sum[k] = (sum[k] ?? 0) + (on ? 1 : 0); }; let n = 0, fast = 0, turned = 0, was = 0, away = 0, streak = 0, lone = 0, lost = 0; const when: string[] = [];
    for (const seed of seeds) { await start(seed, who); streak = 0; for (let i = 0; i < limit * 60 && !over(); i++) { one(i % 2 === 0); const s = game.state, b = s.boss; if (i % 2 || !b || b.x.show || s.phase !== "boss" || !["follow", "still", "swell", "suck", "tight", "pop"].includes(b.act)) { if (!(i % 2)) was = bench.follow!.heading; continue; } n++; const u = s.units.find((v) => v.id === s.active)!.pos, at = (p: V3) => { return scene.project(p).seen; }, h = bench.follow!.heading, rate = Math.abs(Math.atan2(Math.sin(h - was), Math.cos(h - was))) * 30; was = h; fast = Math.max(fast, rate); turned += rate; const near = at([b.pos[0], 1.6, b.pos[2]]); streak = near ? 0 : streak + 1; away = Math.max(away, streak); const seen = at([u[0], 0.9, u[2]]); if (seen) { if (lone > 14) when.push(`${seed}: ${(i / 60).toFixed(1)} s ${b.act} ${(lone / 30).toFixed(1)}`); lone = 0; } else lone++; lost = Math.max(lost, lone); add("him", near); add("hero", seen); if (b.x.n) { add("woundTime", true); add("peg", at([pegs[b.x.p0][0], 1.2, pegs[b.x.p0][2]])); } if (i % 240 === 0) await rest(); } }
    return { who, size: `${W}x${H}`, him: +(sum.him / n).toFixed(3), hero: +(sum.hero / n).toFixed(3), pegWithCord: +((sum.peg ?? 0) / (sum.woundTime || 1)).toFixed(3), longestAway: +(away / 30).toFixed(1), heroAway: +(lost / 30).toFixed(1), when: when.slice(0, 14), fastestTurn: +fast.toFixed(2), meanTurn: +(turned / n).toFixed(2), seconds: Math.round(n / 30) };
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, scene, look, ready: true });
