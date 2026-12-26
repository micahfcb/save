/**
 * Hoopzilla in his court, drawn by the real engine. The game never loads this file. Address: ?tier=low|mid|high&dpr=1&w=844&h=390.
 * `await go("sheet", name, shots, { cols, wide })`: he alone in one act after the other. `await go("real", name, options)`: the real rules, a scripted player and the camera of the game.
 */
import type { Boss, GameState, LevelSetup, Tier, V3 } from "../../../contract.ts";
import { createGame, createWorld, step } from "../../../sim/index.ts";
import { PLAYERS } from "../../../sim/players/index.ts";
import { bench, createScene } from "../../index.ts";
import { look } from "../../shade.ts";
import { hoopStats } from "../hoop.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "low") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1)); const setup = { world: "court", round: 1, seed: 3, pals: 3, losses: 0, help: 0, ...(q.has("team") && { team: q.get("team")!.split(",") }) } as LevelSetup, DT = 1 / 60; let ready = false;
type Shot = { act: string; t: number; dur?: number; left?: number; x?: Record<string, number>; at?: V3; eye?: V3; to?: V3; hero?: [number, number]; turn?: number; size?: number; big?: string; pre?: string };
function stage(o: Shot): GameState {
  const s = structuredClone(createGame(setup).state), pos: V3 = o.at ?? [0, 0, 0.5], hero = o.hero ?? [pos[0] + 1.2, pos[2] + 7], us = s.units.filter((u) => u.side === "hero").slice(0, 2), left = o.left ?? 4; us.forEach((u, i) => Object.assign(u, { pos: [hero[0] - i * 2.4, 0, hero[1] + i], vel: [0, 0, 0], heading: Math.atan2(pos[0] - hero[0], hero[1] - pos[2]), act: "idle" }));
  Object.assign(s, { units: us, active: us[0].id, partner: us[1]?.id, phase: "boss", warnings: [], events: [] }); s.ball.pos = [hero[0] + 0.5, 0.3, hero[1] - 0.4]; const yaw = o.turn ?? Math.atan2(hero[0] - pos[0], hero[1] - pos[2]), part = (id: string, p: V3, act: string, heading = 0) => ({ id, pos: p, heading, act, t: 0, dur: 0 });
  const h = Math.PI - yaw, out = (side: number, far: number, up = 0): V3 => [pos[0] + Math.sin(h + side) * far, up, pos[2] - Math.cos(h + side) * far], lies = ["bow", "bend", "dunk", "burp"].includes(o.act);
  s.boss = { id: "hoop", pos, vel: [0, 0, 0], heading: h, stage: 1, act: "still", t: 0, dur: 2, size: o.size ?? 1, solid: 1, x: { left, block: 0, hand: h, gold: 0, held: lies ? 1 : 0, demo: 0, ...o.x }, parts: [part("ball-1", lies ? out(-0.4, 6, 0.4) : [-7.6, 0, 3.4], lies ? "held" : "lies"), part("ball-2", [7.9, 0, 2], "lies"), part("ball-3", [0.6, 0, -7.2], "lies"), part("big", lies ? out(0.95, 3.05) : out(1.19, 1.88, o.act === "wind" ? 3.2 : 0.6), lies ? "lies" : "held")] } as unknown as Boss; if (o.act === "carried") { us[0].carries = -1; us[0].act = "carry"; us[0].t = 1; us[0].dur = 9; } return s;
}
async function begin(): Promise<void> { if (!ready) { await scene.prepareLevel(setup); await scene.later?.(); ready = true; } }
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
function from(eye: V3, to: V3): void { const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const; look.uSee.value.w = look.uSeeBoss.value.w = 0; e.position.set(...eye); e.lookAt(...to); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); }
type Real = { who?: string; seed?: number; stage?: 0 | 1 | 2 | 3; pals?: number; losses?: number; most?: number; shots: [string, number, number?, number?][]; cols?: number; wide?: number; text?: boolean };
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async sheet(name: string, shots: Shot[], o: { cols?: number; wide?: number } = {}) {
    await begin(); const cols = o.cols ?? 3, wide = o.wide ?? 600, high = Math.round((wide * H) / W), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(shots.length / cols) * high;
    for (const [i, shot] of shots.entries()) {
      const s = stage(shot), b = s.boss!; bench.follow!.cut(s); bench.follow!.still = false; scene.frame(DT, { ...s, boss: null }, [], 1); const tick = () => { s.time += DT; b.t += DT; for (const p of b.parts!) p.t += DT; for (const u of s.units) u.t += DT; scene.frame(DT, s, [], 1); }; if (shot.pre) b.act = shot.pre; if (shot.act !== "rise" && shot.act !== "burst") for (let n = 0; n < 40; n++) tick(); Object.assign(b, { act: shot.act, t: 0, dur: shot.dur ?? 2 }); for (let n = 0; n < Math.round(shot.t * 60); n++) tick();
      if (shot.eye) from(shot.eye, shot.to ?? [b.pos[0], 1.4, b.pos[2]]); g.drawImage(canvas, (i % cols) * wide, Math.floor(i / cols) * high, wide, high); await new Promise((r) => setTimeout(r));
    }
    return { file: await send(c, name), stats: { ...hoopStats }, gl: bench.picture!.renderer.getContext().getError() };
  },
  /** A shot: [act of the boss, seconds, dunks left, which time]. `stage` 0: from the entrance on. */
  async real(name: string, o: Real) {
    await begin(); const cols = o.cols ?? 3, wide = o.wide ?? 640, high = Math.round((wide * H) / W), c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(o.shots.length / cols) * high;
    const w = createWorld({ ...setup, seed: o.seed ?? 3, pals: o.pals ?? 42, losses: o.losses ?? 0, from: { wave: 4, bossStage: o.stage ?? 1 } } as LevelSetup), hand = PLAYERS[o.who ?? "beginner"](o.seed ?? 3), follow = bench.follow!, info = bench.picture!.renderer.info.render, count: Record<string, number> = {}, done = new Set<number>(), log: string[] = []; let was = "", n = 0, worst = [0, 0]; follow.cut(w.state); follow.still = false;
    while (done.size < o.shots.length && n++ < (o.most ?? 150) * 60 && w.state.phase !== "won" && w.state.phase !== "lost") {
      step(w, hand(w.state, follow.heading)); const s = w.state; scene.frame(DT, s, s.events, 1); if (n % 90 === 0) await new Promise((r) => setTimeout(r)); if (info.triangles > worst[1]) worst = [info.calls, info.triangles]; const b = s.boss; if (!b) continue; const k = b.act + b.x.left; if (k !== was) { was = k; count[k] = (count[k] ?? 0) + 1; log.push(`${s.time.toFixed(1)} ${k}`); }
      for (const [j, [act, t, left, nth]] of o.shots.entries()) { if (done.has(j) || k !== `${act}${left ?? b.x.left}` || (nth && count[k] !== nth) || b.t < t) continue; done.add(j); const px = (j % cols) * wide, py = Math.floor(j / cols) * high; g.drawImage(canvas, px, py, wide, high); if (o.text === false) continue; const text = `${act} ${t} (${b.x.left}) ${s.time.toFixed(0)} s, sign ${s.hint ?? "-"}`; g.font = "bold 15px sans-serif"; g.lineWidth = 4; g.strokeStyle = "#000"; g.fillStyle = "#fff"; g.strokeText(text, px + 8, py + 20); g.fillText(text, px + 8, py + 20); if (s.hintAt) { const v = follow.camera, p = v.position.clone().set(...(s.hintAt as V3)).project(v); g.beginPath(); g.arc(px + ((p.x + 1) / 2) * wide, py + ((1 - p.y) / 2) * high, 9, 0, 7); g.strokeStyle = "#f0f"; g.lineWidth = 3; g.stroke(); } }
    }
    return { file: await send(c, name), end: w.state.phase, time: +w.state.time.toFixed(1), worst, log: log.join(" | "), gl: bench.picture!.renderer.getContext().getError() };
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, scene, look, ready: true });
