/** How Loud Larry is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Mesh, type Object3D } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Forge, spot, type Style } from "../../worlds/stage/forge.ts";
import { buildSpeaker } from "../../worlds/stage/speakers.ts";
import { LAMP, stuff } from "../../worlds/stage/stuff.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); const m = stuff({ far: true, parts: 2 }); m.uniforms.uLit.value[1] = 0.42; return new Mesh(f.done(), m); };
const box = (yaw: number) => () => { const o = cast((f) => buildSpeaker(f, 0, 0, 1, false)); o.rotation.y = yaw; return o; };
const eye = { from: [2.6, 3.4, 12] as [number, number, number], to: [0, 2.5, 0.2] as [number, number, number], fov: 24.5 };
const note = (f: Forge, x: number, y: number, z: number, s: number, c: string) => { const st: Style = { c, k: LAMP, b: 1 }, dark: Style = { c: "#2a2058" }; for (const [up, q, w] of [[0, 1.22, dark], [0.07, 1, st]] as const) { f.place(spot(x, y, z + up, 0, s, 0, 0.4)).egg([0, 0, 0], [0.36 * q, 0.25 * q, 0.10], w, 16, 8); f.place(spot(x, y, z + up, 0, s)).brick([0.30, 0.62, 0], [0.12 * q ** 2.4, 1.3 * q ** 0.5, 0.09], 0.03, w).brick([0.55, 1.12, 0], [0.56 * q, 0.24 * q ** 1.6, 0.09], 0.04, w); } };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "strut", t: 3.75, x: { lost: 0, n: 1 } }, 2: { ...eye, act: "roar", t: 0.5, dur: 1.2, stage: 2, x: { lost: 1, n: 2 } }, 3: { ...eye, act: "dazed", t: 1.15, dur: 6, stage: 3, x: { lost: 2, n: 3 } },
    dizzy: { ...eye, fov: 23, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { lost: 3, n: 3 } },
  },
  hero: { mid: 0.55, high: 1.24, turn: 0.4 }, turned: { mid: 0.55, high: 1.24, turn: 0.4 },
  things: {
    "rocker-box": { make: box(0.42), from: [0, 7.4, 11], to: [0, 1.25, 0], fov: 17 },
    // It looks to the right side of the picture.
    "rocker-turn": { make: box(1.18), from: [0, 7.4, 11], to: [0.05, 1.25, 0], fov: 17 },
    // A rainbow of strings that rolls out, with a note on it.
    "rocker-power": { make: () => cast((f) => {
      const C = ["#3df0e2", "#5a9bff", "#b77bff", "#ff8fd6"]; C.forEach((c, i) => { const r = 0.72 + i * 0.44, line = Array.from({ length: 22 }, (_, k): [number, number, number] => { const a = -0.92 + (k / 21) * 1.84; return [-1.35 + Math.cos(a) * r * 1.12, Math.sin(a) * r + 0.05 * Math.sin(k * 1.5), i * 0.02]; }); f.place().tube(line, 0.19, 8, { c: "#2a2058" }); f.place(spot(0, 0, 0.13)).tube(line, 0.125, 8, { c, k: LAMP, b: 1 }); });
      note(f, -1.35, -0.5, 0.35, 1, "#fff6dc");
    }), from: [0, 0, 12], to: [-0.22, 0, 0], fov: 17 },
  },
};
