/** The robot inside the tin town, as the player sees him, with made-up states. ?tier=low|mid|high&w=844&h=390&dpr=1. */
import { InstancedBufferGeometry, InstancedMesh, Mesh, type Object3D } from "three";
import type { Boss, GameEvent, GameState, LevelSetup, Tier, WorldId } from "../../../contract.ts";
import { createGame } from "../../../sim/index.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { bench, createScene } from "../../index.ts";

type Shot = [act: string, t: number, dur: number, stage?: number];
const q = new URLSearchParams(location.search), canvas = document.querySelector("canvas")!, W = Number(q.get("w") ?? 844), H = Number(q.get("h") ?? 390), tier = (q.get("tier") ?? "high") as Tier; canvas.style.width = `${W}px`;
const scene = createScene(canvas, tier); scene.resize(W, H, Number(q.get("dpr") ?? 1)); const world = (q.get("world") ?? "tin") as WorldId, setupOf = (world: WorldId): LevelSetup => ({ world, round: 1, seed: 3, pals: 3, losses: 0, help: 0 }); let ready = false;
async function send(c: HTMLCanvasElement, name: string): Promise<string> { const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.92)); await fetch(`/__save/sheet/${name}.jpg`, { method: "POST", body: blob }); return `${name}.jpg`; }
const draw = (s: GameState, e: GameEvent[] = []) => { s.time += 1 / 60; scene.frame(1 / 60, s, e, 1); };
async function make([act, t, dur, stage = 1]: Shot, away: number, side = 0): Promise<GameState> {
  if (!ready) { await scene.prepareLevel(setupOf(world)); ready = true; } const s = structuredClone(createGame(setupOf("painting")).state), spec = WORLDS[world]!, b: Boss = { id: "robot", pos: [side, 0, -4], vel: [0, 0, 0], heading: Math.PI, stage, act: "still", t: 0, dur: 1, size: 1, solid: 1, x: {} }; s.setup = setupOf(world); s.props = spec.props.map((p) => ({ id: p.id, on: p.start ? 1 : 0, left: 1 }));
  const u = s.units.find((x) => x.kind === "lamine")!, two = s.units.find((x) => x.kind === "sprinkle")!; Object.assign(u, { pos: [0, 0, -4 + away], vel: [0, 0, 0], heading: 0, act: "idle", t: 0, dur: 0 }); Object.assign(two, { pos: [2.6, 0, -3 + away], vel: [0, 0, 0], heading: 0, act: "idle" }); Object.assign(s, { units: [u, two, ...s.units.filter((x) => x.kind === "pal").slice(0, 3).map((x, i) => ({ ...x, pos: [-5 - i, 0, 2 + away], heading: 0, act: "idle" }))], active: u.id, phase: "boss", warnings: [], events: [], boss: b }); s.ball.pos = [0.5, 0.3, -4.3 + away];
  const j = spec.jail, small = act === "carried" || act === "flying" || act === "jailed" || act === "won"; if (small) b.size = 0.3; if (act === "jailed" || act === "won") { b.pos = [...j.pos]; u.pos = [j.pos[0] + 1, 0, j.pos[2] - Math.cos(j.turn) * (j.d / 2 + away)]; two.pos = [u.pos[0] + 2, 0, u.pos[2] + 0.5]; }
  bench.follow!.cut(s); bench.follow!.still = true; if (act === "carried") { Object.assign(u, { act: "carry", carries: -1 }); }
  if (act === "flying") b.pos[1] = 1.6; for (let n = -40; n <= t * 60; n++) { b.act = n < 0 && !small ? "still" : act === "won" ? "jailed" : act; if (act === "won" && n >= -10) s.phase = "won"; b.t = Math.max(0, n) / 60; b.dur = n < 0 ? 1 : dur; draw(s); } return s;
}
const cost = (o: Object3D) => { let calls = 0, triangles = 0; o.traverseVisible((x) => { if (!(x instanceof Mesh)) return; const n = x.geometry instanceof InstancedBufferGeometry ? x.geometry.instanceCount : x instanceof InstancedMesh ? x.count : 1; if (n) { calls++; const g = x.geometry; triangles += ((g.index ? g.index.count : g.getAttribute("position").count) / 3) * n; } }); return { calls, triangles }; };
const jobs: Record<string, (...a: never[]) => Promise<unknown>> = {
  async list(name: string, shots: Shot[], cols = 3, crop = 0.6, wide = 640, away = 7.5) {
    const w = W * crop, h = H * Math.min(1, crop * 1.25), k = wide / w, c = document.createElement("canvas"), g = c.getContext("2d")!, real = canvas.width / W; c.width = cols * wide; c.height = Math.ceil(shots.length / cols) * Math.round(h * k); let i = 0;
    for (const x of shots) { await make(x, away); const X = (i % cols) * wide, Y = Math.floor(i / cols) * Math.round(h * k); g.drawImage(canvas, ((W - w) / 2) * real, (H - h) * 0.4 * real, w * real, h * real, X, Y, wide, h * k); g.font = "14px sans-serif"; g.fillStyle = "#fff"; g.fillText(`${x[0]} ${x[1]}`, X + 6, Y + 16); i++; } return send(c, name);
  },
  async cost() { await make(["shoot", 0.2, 1, 3], 7.5); return { tier, ...cost(bench.space!()!.children.find((c) => c.getObjectByName("robot"))!) }; },
};
const go = async (name: string, ...a: never[]) => { Object.assign(window, { done: null }); let done: unknown; try { done = await jobs[name](...a); } catch (e) { done = String(e instanceof Error ? e.stack : e); } Object.assign(window, { done: done ?? "ok" }); return done; };
Object.assign(window, { go, ready: true });
