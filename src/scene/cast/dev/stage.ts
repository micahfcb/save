/**
 * The stage of the test page: a floor, a camera, made-up states, and pictures that go to the server of art/cast/viewer.vite.ts.
 */
import { Color, CustomToneMapping, Mesh, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Object3D } from "three";
import { STEP, type GameEvent, type GameState, type LevelSetup, type ScenePart, type Tier, type Unit, type V3 } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import { look } from "../../kit.ts";
import { clay, loadClay } from "../clay.ts";
import { createCast } from "../index.ts";

const q = new URLSearchParams(location.search), tier = (q.get("tier") ?? "high") as Tier, canvas = document.querySelector("canvas")!;
const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true }); renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = CustomToneMapping; renderer.info.autoReset = false; renderer.setPixelRatio(1);
export const space = new Scene(), camera = new PerspectiveCamera(30, 1, 0.1, 100), backdrop = new Color("#46506e");
const setup: LevelSetup = { world: "painting", round: 1, seed: 1, pals: 3, losses: 0, help: 0 };
await loadClay();
const floor = new Mesh(new PlaneGeometry(60, 60).rotateX(-Math.PI / 2), clay({ color: "#6d7590", grainScale: 0.6 })); space.add(floor);

export const unit = (id: number, side: Unit["side"], kind: Unit["kind"], pos: V3, facing: number, act: Unit["act"], more: Partial<Unit> = {}): Unit => ({ id, side, kind, pos, vel: [0, 0, 0], heading: facing, act, t: 0, dur: 0, look: id, ...more });
export const state = (units: Unit[], more: Partial<GameState> = {}): GameState => ({
  setup, phase: "wave", time: 1, phaseT: 1, wave: 1, waves: 3, units, active: units[0]?.id ?? 1, partner: null, ball: { pos: [0, -9, 0], vel: [0, 0, 0], state: "ready", back: 1 }, bombs: [], patches: [], bombBack: 1, aim: null, button: "kick", target: null, warnings: [],
  props: [], boss: null, jail: { inside: 0, door: 0 }, left: 1, score: { stars: 0, tricks: 0, turned: 0, caught: 0 }, hint: null, events: [], ...more,
});
export const parts: ScenePart[] = [];
let clock = 0;
/** A fresh start for the next scene. team: the boss heroes in it need their files. */
export async function fresh(make: () => ScenePart[] = () => [createCast()], team?: LevelSetup["team"]): Promise<void> {
  for (const p of parts) { space.remove(p.root as Object3D); p.clear(); } parts.length = 0; parts.push(...make()); await Promise.all(parts.map((p) => p.prepare({ ...setup, team }, WORLDS.painting!, tier))); for (const p of parts) space.add(p.root as Object3D); clock = 0;
}
/** One frame of 1/60 s. `move` may change the state first. */
export function tick(s: GameState, events: GameEvent[] = [], dt = STEP): void { clock += dt; s.time += dt; look.uTime.value = clock; for (const p of parts) p.frame(dt, s, events, 1, clock); }
/** Runs a state so that every unit comes to second `t` of its act. */
export function runTo(s: GameState, t: number, before = 0): void {
  const n = Math.round(t / STEP); for (let i = 0; i < Math.round(before / STEP); i++) tick(s);
  for (const u of s.units) u.t = 0; for (let i = 0; i <= n; i++) { for (const u of s.units) { u.t = i * STEP; u.pos[0] += u.vel[0] * STEP; u.pos[2] += u.vel[2] * STEP; } tick(s); }
}
export function aim(from: V3, to: V3, fov = 30): void { camera.fov = fov; camera.position.set(...from); camera.lookAt(new Vector3(...to)); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }
export function shoot(w: number, h: number, clear = false): HTMLCanvasElement {
  if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); look.uPixel.value.set(1 / w, 1 / h);
  floor.visible = !clear; renderer.setClearColor(backdrop, clear ? 0 : 1); renderer.info.reset(); renderer.render(space, camera); return canvas;
}
/** Collects pictures in rows, with a word under each. */
export function sheet(cols: number, w: number, h: number): { add(name: string): void; send(file: string): Promise<string> } {
  const tiles: HTMLCanvasElement[] = [];
  return {
    add(name) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.drawImage(shoot(w, h), 0, 0); g.font = "14px sans-serif"; g.fillStyle = "#fff"; g.fillText(name, 8, h - 8); tiles.push(c); },
    async send(file) { const c = document.createElement("canvas"); c.width = cols * w; c.height = Math.ceil(tiles.length / cols) * h; const g = c.getContext("2d")!; tiles.forEach((t, i) => g.drawImage(t, (i % cols) * w, Math.floor(i / cols) * h)); return send(c, `sheet/${file}.jpg`, "image/jpeg", 0.92); },
  };
}
export async function send(c: HTMLCanvasElement, path: string, type: string, quality: number): Promise<string> {
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), type, quality)), res = await fetch(`/__save/${path}`, { method: "POST", body: blob }); if (!res.ok) throw new Error(`${path}: ${await res.text()}`); return `${path} ${Math.round(blob.size / 1024)} kB`;
}
export { renderer };
