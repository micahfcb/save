/**
 * The Scribble before his rules exist, drawn by the real engine. The game never loads this file.
 * `await go("sheet", name, shots, options)`, a shot: { act, t, dur?, x?, eye?, to?, hero?, text? }. Without `eye` it is the camera of the game. Address: ?tier=low|mid|high&dpr=1&w=844&h=390.
 */
import { JOINING } from "../../../game/heroes.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import type { Boss, GameState, LevelSetup, Tier, V3 } from "../../../contract.ts";
import { along, dotsOf } from "../../../sim/bosses/scribble-lines.ts";
import { createGame } from "../../../sim/index.ts";
import { PLAYERS } from "../../../sim/players/index.ts";
import { createWorld, step } from "../../../sim/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { look } from "../../shade.ts";
import { scribbleStats } from "../scribble.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "low") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 2)); const setup = { world: "crayon", round: 1, seed: 3, pals: 3, losses: 0, help: 0 } as LevelSetup, DT = 1 / 60; let ready = false; void WORLDS;
type Shot = { act: string; t: number; dur?: number; x?: Record<string, number>; eye?: V3; to?: V3; hero?: [number, number]; mate?: [number, number]; lane?: number; ring?: number; text?: string; turn?: number; /** The act before it. */ pre?: { act: string; t: number; x?: Record<string, number> }; at?: V3; size?: number; parts?: NonNullable<Boss["parts"]> };
function stage(o: Shot): GameState {
  const s = structuredClone(createGame({ ...setup, world: "painting" }).state), boss: V3 = o.at ?? [0, 0, -5], hero = o.hero ?? [0.6, 3.2]; s.setup = setup; s.props = []; const u = s.units.find((v) => v.kind === "lamine")!, two = s.units.find((v) => v.kind === "sprinkle")!, mate = o.mate ?? [hero[0] - 2.2, hero[1] + 1.2], face = (p: [number, number]) => Math.atan2(boss[0] - p[0], -(boss[2] - p[1]));
  Object.assign(u, { pos: [hero[0], 0, hero[1]], vel: [0, 0, 0], heading: face(hero as [number, number]), act: "idle" }); Object.assign(two, { pos: [mate[0], 0, mate[1]], vel: [0, 0, 0], heading: face(mate as [number, number]), act: "idle" }); Object.assign(s, { units: [u, two], active: u.id, partner: two.id, phase: "boss", warnings: [], events: [], jail: { inside: 0, door: 0 } }); s.ball.pos = [hero[0] + 0.5, 0.3, hero[1] - 0.4];
  const yaw = o.turn ?? Math.atan2(hero[0] - boss[0], hero[1] - boss[2]); s.boss = { id: "scribble", pos: boss, vel: [0, 0, 0], heading: Math.PI - yaw, stage: 1, act: o.act, t: 0, dur: o.dur ?? 2, size: o.size ?? 1, solid: 1, x: { left: 4, tx: hero[0], tz: hero[1], ...o.x }, parts: o.parts ?? [] } as Boss;
  if (o.lane) s.warnings = [{ id: 5, shape: { kind: "line", to: [boss[0] + Math.sin(yaw) * o.lane, 0, boss[2] + Math.cos(yaw) * o.lane], w: 1.9 }, pos: [boss[0] + Math.sin(yaw) * 1.6, 0, boss[2] + Math.cos(yaw) * 1.6], t: 1.4, dur: 1.5 }]; if (o.ring) s.warnings = [{ id: 6, shape: { kind: "ring", r: o.ring }, pos: [boss[0], 0, boss[2]], t: 1.4, dur: 1.5 }]; if (o.act === "carried") { u.carries = -1; u.act = "carry"; u.t = 1; u.dur = 9; } return s;
}
const u_ = (s: GameState, dt: number) => { for (const u of s.units) u.t += dt; };
async function begin(): Promise<void> { if (!ready) { await scene.prepareLevel(setup); await scene.later?.(); ready = true; } }
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
/** A made-up fight: he draws picture `which` around `mid`, and is seen at the given shares of it. `then`: what follows, act by act, each with its seconds. The real rules replace this. */
type Film = { which: number; mid?: [number, number]; turn?: number; drawn: number[]; dur?: number; hero?: [number, number]; spoil?: number; then?: { act: string; t: number; dur?: number; at?: number[]; x?: Record<string, number>; fig?: string }[]; eye?: V3; to?: V3; figsize?: number };
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async sheet(name: string, shots: Shot[], o: { cols?: number; wide?: number } = {}) {
    await begin(); const cols = o.cols ?? 2, wide = o.wide ?? 844, high = Math.round((wide * H) / W), c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(shots.length / cols) * high; let i = 0;
    for (const shot of shots) {
      const s = stage(shot); bench.follow!.cut(s); bench.follow!.still = false; scene.frame(DT, { ...s, boss: null }, [], 1); const b = s.boss!, now = { act: b.act, dur: b.dur, x: b.x }, pre = shot.pre ?? { act: "still", t: 0.5 }; if (shot.act !== "enter") { Object.assign(b, { act: pre.act, dur: Math.max(1.3, pre.t), x: { ...now.x, ...pre.x } }); for (let n = 0; n < pre.t * 60; n++) { s.time += DT; b.t += DT; scene.frame(DT, s, [], 1); } } Object.assign(b, now, { t: 0 }); for (let n = 0; n < Math.round(shot.t * 60); n++) { s.time += DT; b.t += DT; u_(s, DT); scene.frame(DT, s, [], 1); }
      if (shot.eye) { const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const; look.uSee.value.w = look.uSeeBoss.value.w = 0; e.position.set(...shot.eye); e.lookAt(...(shot.to ?? [0, 1.9, -5] as V3)); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); }
      const px = (i % cols) * wide, py = Math.floor(i / cols) * high; x.drawImage(canvas, px, py, wide, high); if (shot.text) { x.font = "bold 18px sans-serif"; x.lineWidth = 4; x.strokeStyle = "#000"; x.fillStyle = "#fff"; x.strokeText(shot.text, px + 8, py + 22); x.fillText(shot.text, px + 8, py + 22); } i++; await new Promise((r) => setTimeout(r));
    }
    return { file: await send(c, name), stats: { ...scribbleStats }, frame: bench.picture!.renderer.info.render, gl: bench.picture!.renderer.getContext().getError() };
  },
};
void 0;
Object.assign(jobs, {
  async film(name: string, o: Film, cols = 3, wide = 844) {
    await begin(); const high = Math.round((wide * H) / W), mid = o.mid ?? [0, -1.5], a = o.turn ?? 0, dur = o.dur ?? 7, frames: HTMLCanvasElement[] = [], s = stage({ act: "draw", t: 0, dur, hero: o.hero ?? [0, 9], at: [mid[0], 0, mid[1] - 3], turn: a, x: { drawing: 0, pic0: o.which + 1, px0: mid[0], pz0: mid[1], turn0: a, drawn0: 0 } }), b = s.boss!, c = Math.cos(a), n = Math.sin(a), at = (k: number) => { const [x, z] = along(o.which, k); return [mid[0] + x * c - z * n, mid[1] + x * n + z * c]; };
    const shot = (text: string) => { if (o.eye) { const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const; look.uSee.value.w = look.uSeeBoss.value.w = 0; e.position.set(...o.eye); e.lookAt(...(o.to ?? [0, 1.9, -3] as V3)); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); } const p = document.createElement("canvas"), g = p.getContext("2d")!; p.width = wide; p.height = high; g.drawImage(canvas, 0, 0, wide, high); g.font = "bold 18px sans-serif"; g.lineWidth = 4; g.strokeText(text, 8, 22); g.fillStyle = "#fff"; g.fillText(text, 8, 22); frames.push(p); };
    const step = () => { s.time += DT; b.t += DT; for (const p of b.parts!) if (p.id === "figure") p.t += DT; u_(s, DT); scene.frame(DT, s, [], 1); };
    bench.follow!.cut(s); bench.follow!.still = false; scene.frame(DT, { ...s, boss: null }, [], 1); const goals = [...o.drawn], end = o.spoil ?? 1, last = Math.max(...goals, o.then ? end : 0);
    // He stays behind the tip, seen from the hero.
    for (let k = 0; k <= last + 1e-6; k += DT / dur) { b.x.drawn0 = k; const [tx, tz] = at(k), gx = tx + 0.9 * c + 1.5 * n, gz = tz - 1.5 * c + 0.9 * n, e = 1 - Math.exp(-9 * DT); b.pos = [b.pos[0] + (gx - b.pos[0]) * e, 0, b.pos[2] + (gz - b.pos[2]) * e]; step(); while (goals.length && k >= goals[0]) { shot(`draw ${goals[0]}`); goals.shift(); } }
    for (const f of o.then ?? []) { b.act = f.act; b.t = 0; b.dur = f.dur ?? 1; Object.assign(b.x, f.x); if (f.act === "stare") { const dots = dotsOf(o.which).filter((_, i, l) => (i + 0.5) / l.length < end), near = Math.floor(dots.length * 0.45); b.parts = dots.map((d, i) => { const w = [mid[0] + d[0] * c - d[1] * n, mid[1] + d[0] * n + d[1] * c]; return { id: "dot", act: "none", heading: 0.2, t: Math.abs(i - near) < 4 ? 1 : 0, dur: 1, pos: [w[0], 0, w[1]] as V3 }; }); b.x.tx = b.parts[near].pos[0]; b.x.tz = b.parts[near].pos[2]; } if (f.fig) { const z0 = 6.6; if (f.fig === "rise") { b.x.fig = o.which + 1; b.x.figsize = o.figsize ?? 0.42; b.parts = [{ id: "figure", pos: [mid[0] - n * z0, 0, mid[1] + c * z0], heading: Math.PI - a, act: "rise", t: 0, dur: f.dur ?? 1 }]; b.x.strong0 = 0; } else Object.assign(b.parts![0], { act: f.fig, t: 0, dur: f.dur ?? 1 }); }
      const ats = [...(f.at ?? [f.t])]; for (let t = 0; t <= f.t + 1e-6; t += DT) { if (f.fig === "walk") b.parts![0].pos[2] += 2.2 * DT; step(); while (ats.length && t >= ats[0]) { shot(`${f.fig ?? f.act} ${ats[0]}`); ats.shift(); } } }
    const sheet = document.createElement("canvas"), g = sheet.getContext("2d")!; sheet.width = cols * wide; sheet.height = Math.ceil(frames.length / cols) * high; frames.forEach((p, i) => g.drawImage(p, (i % cols) * wide, Math.floor(i / cols) * high)); return { file: await send(sheet, name), figure: scribbleStats, gl: bench.picture!.renderer.getContext().getError() };
  },
});
/** The moment when he joins the team, as in the game: seconds since the win. And the memory of the graphics card: before the level, in it, and after four more visits. */
Object.assign(jobs, {
  async join(name: string, times: number[], cols = 3, wide = 844) {
    JOINING.ready.push("scribble"); setup.team = ["lamine", "sprinkle"]; ready = false; await begin(); const high = Math.round((wide * H) / W), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(times.length / cols) * high; const s = stage({ act: "jailed", t: 0, x: { left: 0 }, at: [0, 0, -14], hero: [0, -6] }), b = s.boss!; let i = 0; bench.follow!.cut(s); for (let n = 0; n < 30; n++) { b.t += DT; s.time += DT; scene.frame(DT, s, [], 1); }
    s.phase = "won"; for (let n = 0; i < times.length && n < 400; n++) { b.t += DT; s.time += DT; scene.frame(DT, s, [], 1); if (n / 60 >= times[i]) { g.drawImage(canvas, (i % cols) * wide, Math.floor(i / cols) * high, wide, high); i++; } } JOINING.ready.length = 0; return { file: await send(c, name), gl: bench.picture!.renderer.getContext().getError() };
  },
  async memory() {
    const now = () => ({ ...bench.picture!.renderer.info.memory }), one = async (world: LevelSetup["world"]) => { await scene.prepareLevel({ ...setup, world }); await scene.later?.(); const s = stage({ act: "still", t: 0, x: { fig: 1 }, parts: [{ id: "figure", pos: [2, 0, 2], heading: 0, act: "walk", t: 0, dur: 1 }] }); if (world !== "crayon") s.boss = null; bench.follow!.cut(s); for (let n = 0; n < 5; n++) scene.frame(DT, s, [], 1); return now(); };
    const out = [await one("crayon"), await one("chalk"), await one("crayon"), await one("chalk"), await one("crayon")], t0 = performance.now(); drawGrain(8).dispose(); return { out, grain: Math.round(performance.now() - t0) };
  },
});
/** The real rules, a scripted player, and the camera of the game. A shot: [act of the boss or "fig:" and act of the figure, seconds, crayons left, which time]. `stay`: he stands still from then on, to meet the figure. */
type Real = { who?: string; seed?: number; stage?: 1 | 2 | 3; pals?: number; losses?: number; most?: number; shots: [string, number, number?, number?][]; stay?: boolean; cols?: number; wide?: number };
Object.assign(jobs, {
  async real(name: string, o: Real) {
    await begin(); const cols = o.cols ?? 3, wide = o.wide ?? 640, high = Math.round((wide * H) / W), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(o.shots.length / cols) * high;
    const w = createWorld({ ...setup, seed: o.seed ?? 3, pals: o.pals ?? 42, losses: o.losses ?? 0, from: { wave: 4, bossStage: o.stage ?? 1 } }), hand = PLAYERS[o.who ?? "beginner"](o.seed ?? 3), follow = bench.follow!, info = bench.picture!.renderer.info.render, count: Record<string, number> = {}, done = new Set<number>(), log: string[] = [], seen: Record<string, number[]> = {}; let was = "", wasFig = "", i = 0, n = 0, worst = [0, 0]; follow.cut(w.state); follow.still = false;
    while (done.size < o.shots.length && n++ < (o.most ?? 150) * 60 && w.state.phase !== "won" && w.state.phase !== "lost") {
      const input = hand(w.state, follow.heading); if (o.stay) input.move = [0, 0]; step(w, input); const s = w.state; scene.frame(DT, s, s.events, 1); if (n % 90 === 0) await new Promise((r) => setTimeout(r)); if (info.triangles > worst[1]) worst = [info.calls, info.triangles]; const b = s.boss; if (!b) continue;
      const f = b.parts![b.parts!.length - 1], k = b.act + b.x.left, m = `fig:${f.act}${b.x.left}`; if (k !== was) { was = k; count[k] = (count[k] ?? 0) + 1; log.push(`${s.time.toFixed(1)} ${k}`); } if (m !== wasFig) { wasFig = m; count[m] = (count[m] ?? 0) + 1; }
      // How much of the lines that are there is in the picture of the camera, and how large.
      if (b.act === "draw" && !b.x.demo) { follow.camera.updateMatrixWorld(); const e = follow.camera.projectionMatrix.clone().multiply(follow.camera.matrixWorldInverse).elements, dots = b.parts!.filter((p) => p.act === "dot" && p.t === 0 && b.x[`drawn${(p as unknown as { slot: number }).slot}`] >= (p as unknown as { from: number }).from), inside = dots.filter((p) => { const [x, , z] = p.pos, q = e[3] * x + e[11] * z + e[15], px = (e[0] * x + e[8] * z + e[12]) / q, py = (e[1] * x + e[9] * z + e[13]) / q; return q > 0 && Math.abs(px) < 0.97 && Math.abs(py) < 0.97; }); if (dots.length) (seen[b.x.left] ??= []).push(inside.length / dots.length); }
      for (const [j, [act, t, left, nth]] of o.shots.entries()) { const fig = act.startsWith("fig:"), key = fig ? m : k, name2 = `${act}${left ?? b.x.left}`; if (done.has(j) || key !== name2 || (count[key] ?? 0) !== (nth ?? count[key]) || (fig ? f.t : b.t) < t) continue; done.add(j); const px = (j % cols) * wide, py = Math.floor(j / cols) * high; g.drawImage(canvas, px, py, wide, high); const text = `${act} ${t} (${left ?? b.x.left}) ${s.time.toFixed(0)} s, sign ${s.hint ?? "-"}`; g.font = "bold 15px sans-serif"; g.lineWidth = 4; g.strokeStyle = "#000"; g.fillStyle = "#fff"; g.strokeText(text, px + 8, py + 20); g.fillText(text, px + 8, py + 20); if (s.hintAt) { const v = follow.camera, p = v.position.clone().set(...(s.hintAt as V3)).project(v); g.beginPath(); g.arc(px + (p.x + 1) / 2 * wide, py + (1 - p.y) / 2 * high, 9, 0, 7); g.strokeStyle = "#f0f"; g.lineWidth = 3; g.stroke(); } i++; }
    }
    return { file: await send(c, name), shots: i, end: w.state.phase, time: +w.state.time.toFixed(1), seen: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, +(v.reduce((a, x) => a + x, 0) / v.length).toFixed(2)])), worst, log: log.join(" | "), gl: bench.picture!.renderer.getContext().getError() };
  },
});
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, scene, look, ready: true });
