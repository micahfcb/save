/** How Turbo is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Group, Mesh, type Object3D } from "three";
import type { Boss, GameState, LevelSetup } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { CHECK, CHROME, FLAKE, Forge, LAMP, RUBBER, spot, type Style } from "../../worlds/racetrack/forge.ts";
import { toy } from "../../worlds/racetrack/toy.ts";
import { createTurbo } from "../turbo.ts";
import { wheel } from "./body.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); return new Mesh(f.done(), toy({ far: true })); };
/** All of him, driving. */
async function whole(): Promise<Object3D> {
  const part = createTurbo(), setup = { world: "racetrack", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await part.prepare(setup, WORLDS.racetrack!, "high");
  const b: Boss = { id: "turbo", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI / 2, stage: 1, act: "lap", t: 0, dur: 0, size: 1, solid: 0, x: { v: 9, lost: 0, hold: 0 }, parts: [] }; for (let i = 0; i < 50; i++) part.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, i / 60); return part.root as Object3D;
}
const BLADE = [[0, 1.55], [0.98, 0.42], [0.38, 0.42], [0.38, -1.15], [-0.38, -1.15], [-0.38, 0.42], [-0.98, 0.42]] as const;
const eye = { from: [2.9, 2.3, 9.4] as [number, number, number], to: [0.12, 1.08, 0.3] as [number, number, number], fov: 18.5 };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "lap", t: 0.6, x: { v: 9, lost: 0, hold: 0 } }, 2: { ...eye, act: "rev", t: 1, dur: 2, stage: 2, x: { lost: 1 } }, 3: { ...eye, act: "turnoff", t: 0.5, stage: 3, x: { lost: 2 } },
    dizzy: { from: [2.4, 2.6, 9.4], to: [0.05, 1.12, 0.3], fov: 20, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { lost: 3 } },
  },
  hero: { mid: 0.56, high: 1.24, turn: 0.45 }, turned: { mid: 0.56, high: 1.24, turn: 0.45 },
  things: {
    "race-car": { make: whole, from: [1.5, 2.2, 12], to: [-0.1, 1.05, 0], fov: 21 },
    "race-blade": { make: () => cast((f) => { const dark: Style = { c: "#2a2036" }; f.place(spot(0, 0, 0)).press(BLADE.map(([x, y]): [number, number] => [x * 1.18, y > 1 ? y + 0.26 : y - 0.14]), 0.12, dark); f.place(spot(0, 0, 0.12)).press(BLADE, 0.16, { c: "#ffc93c", k: LAMP }); f.place().egg([0, 0, 0.3], [0.25, 0.25, 0.12], { c: "#c92c62", k: FLAKE }, 16, 9); }), from: [0, 0, 12], to: [0, 0.1, 0], fov: 15.5 },
    "race-drum": { make: () => cast((f) => { f.lathe([[1.08, 0], [1.08, 0.1], [0.92, 0.16], [0.84, 0.5], [0.92, 0.56], [0.92, 0.66], [0.8, 0.72], [0, 0.72]], 30, (k) => (k === 3 ? { c: "#f6e8c8", k: CHECK, m: 0.27 } : { c: k < 2 ? "#2a2036" : "#6a4bc4" })); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; f.egg([Math.sin(a) * 0.98, 0.17, Math.cos(a) * 0.98], [0.13, 0.11, 0.13], { c: "#ffd75e", k: LAMP }, 9, 6); } }), from: [0, 4.4, 8], to: [0, 0.3, 0], fov: 15 },
    "race-tires": { make: () => cast((f) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) f.place(spot(i * 1.16 - 0.58, j * 0.44, 0)).lathe([[0.32, 0], [0.55, 0], [0.62, 0.1], [0.62, 0.34], [0.55, 0.43], [0.32, 0.43]], 26, (k) => ({ c: k === 2 && (i + j) % 2 ? "#ffc93c" : k === 2 ? "#f6e8c8" : "#35303f", k: RUBBER })); }), from: [0, 2.6, 9], to: [0, 0.62, 0], fov: 16 },
    "turbo-power": { make: () => { const g = new Group(); g.add(cast((f) => {
      // The zigzag of checks with a wheel at its front.
      const way = [[-1.5, 1.2], [0.35, 1.2], [-0.9, -0.1], [0.5, -0.1]] as const; for (let i = 0; i < 3; i++) { const [ax, ay] = way[i], [bx, by] = way[i + 1], a = Math.atan2(by - ay, bx - ax), l = Math.hypot(bx - ax, by - ay); f.place(spot((ax + bx) / 2, (ay + by) / 2, i * 0.05, 0, 1, 0, a)).brick([0, 0, 0], [l + 0.62, 0.62, 0.12], 0.06, { c: "#17323f" }).brick([0, 0, 0.05], [l + 0.44, 0.42, 0.1], 0.03, { c: "#f6e8c8", k: CHECK, m: 0.42 }); }
      f.place(spot(0.72, -0.42, 0.65, -0.95)); wheel(f, 0, 30, 0, [0, 0, 0], 0.98, 0.72, 1);
    })); return g; }, from: [0, 0.3, 12], to: [-0.12, 0.05, 0], fov: 17 },
  },
};
