/** How Captain Splash is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Group, Matrix4, Mesh, type Object3D } from "three";
import type { Boss, GameState, LevelSetup } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { CORAL, NAVY, TURQ, WHITE, YELLOW, donut, skin, pipe } from "../../worlds/pool/blow.ts";
import { print } from "../../worlds/pool/moving.ts";
import { JET, RUBBER, VINYL, vinyl } from "../../worlds/pool/vinyl.ts";
import { Forge, spot } from "../../worlds/racetrack/forge.ts";
import { createSplash } from "../splash.ts";
import { balloon } from "./body.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); return new Mesh(f.done(), vinyl({ far: true })); };
/** All of him, in one act. */
const whole = (act: string, x: Record<string, number>, heading: number, dur = 6) => async (): Promise<Object3D> => {
  const part = createSplash(), setup = { world: "pool", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await part.prepare(setup, WORLDS.pool!, "high");
  const b: Boss = { id: "splash", pos: [0, 0, 0], vel: [0, 0, 0], heading, stage: 1, act, t: 0.7, dur, size: 1, solid: 0, x: { left: 3, ...x }, parts: [] }; for (let i = 0; i < 60; i++) part.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, 1 + i / 60); return part.root as Object3D;
};
const pump = (f: Forge): void => {
  donut(f, 0.16, 1.45, 0.27, 10, 4, 14, (k) => ({ c: k % 2 ? WHITE : YELLOW, k: VINYL }), 0.95); f.place().lathe([[1.35, 0.06], [0, 0.07]], 36, { c: "#1590b8", k: RUBBER }); f.lathe([[0.95, 0.08], [0.76, 0.17], [0.95, 0.26], [0.76, 0.35], [0.95, 0.44]], 36, (k) => ({ c: k % 2 ? WHITE : NAVY, k: RUBBER })); f.lathe([[1.04, 0.44], [1.12, 0.5], [1.09, 0.58], [0.98, 0.62], [0, 0.62]], 36, (k) => ({ c: k < 3 ? WHITE : CORAL, k: k < 3 ? RUBBER : VINYL })); print(f.place(new Matrix4().makeRotationX(-Math.PI / 2).setPosition(0, 0.6, 0)), 0, 24); f.place();
};
const eye = { from: [1.75, 3.65, 11] as [number, number, number], to: [0.05, 1.72, 0.3] as [number, number, number], fov: 25.5 };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "proud", t: 0.6, x: { left: 3 } }, 2: { ...eye, fov: 28, act: "aim", t: 1.4, dur: 1.6, stage: 2, x: { left: 2 } }, 3: { ...eye, act: "gulp", t: 0.5, stage: 3, x: { left: 1, air: 0.45 }, to: [0.05, 2.03, 0.3], fov: 30 },
    dizzy: { from: [2.2, 3.4, 11], to: [0.05, 1.32, 0.3], fov: 30, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { left: 0 } },
  },
  hero: { mid: 0.55, high: 1.33, turn: 0.25 }, turned: { mid: 0.55, high: 1.33, turn: 0.25 },
  things: {
    "splash-pump": { make: () => cast(pump), from: [0, 6.4, 8], to: [0, 0.22, 0], fov: 20 },
    "splash-full": { make: whole("full", { air: 1 }, Math.PI - 0.3), from: [0, 2.6, 14], to: [0, 2.15, 0], fov: 26 },
    "splash-flat": { make: whole("flop", { air: 0 }, Math.PI - 0.25), from: [0, 5, 13], to: [0, 0.8, 0.2], fov: 27 },
    "splash-fountain": { make: () => cast((f) => { donut(f, 0.12, 0.95, 0.26, 8, 4, 12, (k) => ({ c: k % 2 ? WHITE : TURQ, k: VINYL }), 0.9); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; f.place(spot(0, 0, 0, a)); skin(f, [[0, 0.3, 0.12], [0, 0.46, 0.5], [0, 0.4, 0.85], [0, 0.28, 1.1]], (q) => 0.38 * Math.sin(Math.PI * (0.18 + 0.79 * q)), (q) => 0.14 * Math.sin(Math.PI * (0.2 + 0.77 * q)), 10, { c: k % 2 ? CORAL : YELLOW, k: VINYL }); } for (let k = 0; k < 11; k++) { f.place(spot(0, 0, 0, (k / 11) * Math.PI * 2 + 0.2)); pipe(f, Array.from({ length: 12 }, (_, i): [number, number, number] => { const q = i / 11; return [0, 0.5 + 9 * q * (1 - q) - 0.5 * q, q * 2.3]; }), (q) => 0.09 + 0.12 * q, 7, { c: "#48c8ee", k: JET }); } }), from: [0, 4.6, 12], to: [0, 1.1, 0], fov: 25 },
    "splash-balloon": { make: () => cast((f) => { f.place(spot(0, 0, 0, 0.3, 1, 0, -0.35)); balloon(f, 0, "#2f86ea", false); }), from: [0, 0.6, 9], to: [0.02, 0.06, 0], fov: 9 },
    "splash-power": { make: () => { const g = new Group(); g.add(cast((f) => { ([[-0.72, -0.2, 0, "#ff5347", 0.3], [0.74, -0.16, 0, "#35b552", -0.4], [0, 0.34, 0.5, "#2f86ea", -0.08]] as const).forEach(([x, y, z, c, a]) => { f.place(spot(x, y, z, 0, 1.25, 0.1, a)); balloon(f, 0, c, false); }); })); return g; }, from: [0, 0.5, 10], to: [0, 0.1, 0], fov: 16 },
  },
};
