/**
 * The dragon before his rules exist, drawn by the real engine. The game never loads this file.
 * `await go("sheet", name, shots, options)`, a shot: { act, t, dur?, x?, eye?, to?, hero?, text? }. Without `eye` it is the camera of the game. Address: ?tier=low|mid|high&dpr=1&w=844&h=390.
 */
import type { Boss, GameState, LevelSetup, Tier, V3 } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";
import { look } from "../../shade.ts";
import { dragonStats } from "../dragon.ts";

const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "low") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 2)); const setup = { world: "origami", round: 1, seed: 3, pals: 3, losses: 0, help: 0 } as LevelSetup, DT = 1 / 60; let ready = false; void WORLDS;
type Shot = { act: string; t: number; dur?: number; x?: Record<string, number>; eye?: V3; to?: V3; hero?: [number, number]; mate?: [number, number]; lane?: number; ring?: number; text?: string; turn?: number; /** The act before it. */ pre?: { act: string; t: number; x?: Record<string, number> }; at?: V3; size?: number };
function stage(o: Shot): GameState {
  const s = structuredClone(createGame({ ...setup, world: "painting" }).state), boss: V3 = o.at ?? [0, 0, -5], hero = o.hero ?? [0.6, 3.2]; s.setup = setup; s.props = []; const u = s.units.find((v) => v.kind === "lamine")!, two = s.units.find((v) => v.kind === "sprinkle")!, mate = o.mate ?? [hero[0] - 2.2, hero[1] + 1.2], face = (p: [number, number]) => Math.atan2(boss[0] - p[0], -(boss[2] - p[1]));
  Object.assign(u, { pos: [hero[0], 0, hero[1]], vel: [0, 0, 0], heading: face(hero as [number, number]), act: "idle" }); Object.assign(two, { pos: [mate[0], 0, mate[1]], vel: [0, 0, 0], heading: face(mate as [number, number]), act: "idle" }); Object.assign(s, { units: [u, two], active: u.id, partner: two.id, phase: "boss", warnings: [], events: [], jail: { inside: 0, door: 0 } }); s.ball.pos = [hero[0] + 0.5, 0.3, hero[1] - 0.4];
  const yaw = o.turn ?? Math.atan2(hero[0] - boss[0], hero[1] - boss[2]); s.boss = { id: "dragon", pos: boss, vel: [0, 0, 0], heading: Math.PI - yaw, stage: 1, act: o.act, t: 0, dur: o.dur ?? 2, size: o.size ?? 1, solid: 1, x: { tx: hero[0], tz: hero[1], ...o.x }, parts: [] } as Boss;
  if (o.lane) s.warnings = [{ id: 5, shape: { kind: "line", to: [boss[0] + Math.sin(yaw) * o.lane, 0, boss[2] + Math.cos(yaw) * o.lane], w: 1.9 }, pos: [boss[0] + Math.sin(yaw) * 1.6, 0, boss[2] + Math.cos(yaw) * 1.6], t: 1.4, dur: 1.5 }]; if (o.ring) s.warnings = [{ id: 6, shape: { kind: "ring", r: o.ring }, pos: [boss[0], 0, boss[2]], t: 1.4, dur: 1.5 }]; if (o.act === "carried") { u.carries = -1; u.act = "carry"; u.t = 1; u.dur = 9; } return s;
}
const u_ = (s: GameState, dt: number) => { for (const u of s.units) u.t += dt; };
async function begin(): Promise<void> { if (!ready) { await scene.prepareLevel(setup); await scene.later?.(); ready = true; } }
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async sheet(name: string, shots: Shot[], o: { cols?: number; wide?: number } = {}) {
    await begin(); const cols = o.cols ?? 2, wide = o.wide ?? 844, high = Math.round((wide * H) / W), c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = cols * wide; c.height = Math.ceil(shots.length / cols) * high; let i = 0;
    for (const shot of shots) {
      const s = stage(shot); bench.follow!.cut(s); bench.follow!.still = false; scene.frame(DT, { ...s, boss: null }, [], 1); const b = s.boss!, now = { act: b.act, dur: b.dur, x: b.x }, pre = shot.pre ?? { act: "still", t: 0.5 }; if (shot.act !== "enter") { Object.assign(b, { act: pre.act, dur: Math.max(1.3, pre.t), x: { ...now.x, ...pre.x } }); for (let n = 0; n < pre.t * 60; n++) { s.time += DT; b.t += DT; scene.frame(DT, s, [], 1); } } Object.assign(b, now, { t: 0 }); for (let n = 0; n < Math.round(shot.t * 60); n++) { s.time += DT; b.t += DT; u_(s, DT); scene.frame(DT, s, [], 1); }
      if (shot.eye) { const e = bench.follow!.camera, was = [e.position.clone(), e.quaternion.clone()] as const; look.uSee.value.w = look.uSeeBoss.value.w = 0; e.position.set(...shot.eye); e.lookAt(...(shot.to ?? [0, 1.9, -5] as V3)); e.updateMatrixWorld(); bench.picture!.draw(bench.space!()!, e); e.position.copy(was[0]); e.quaternion.copy(was[1]); e.updateMatrixWorld(); }
      const px = (i % cols) * wide, py = Math.floor(i / cols) * high; x.drawImage(canvas, px, py, wide, high); if (shot.text) { x.font = "bold 18px sans-serif"; x.lineWidth = 4; x.strokeStyle = "#000"; x.fillStyle = "#fff"; x.strokeText(shot.text, px + 8, py + 22); x.fillText(shot.text, px + 8, py + 22); } i++; await new Promise((r) => setTimeout(r));
    }
    return { file: await send(c, name), stats: { ...dragonStats }, frame: bench.picture!.renderer.info.render, gl: bench.picture!.renderer.getContext().getError() };
  },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, bench, scene, look, ready: true });
