/** How Dough Don is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Mesh, type Object3D } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Forge, donut, spot } from "../../worlds/donutdrive/forge.ts";
import { PINK } from "../../worlds/donutdrive/light.ts";
import { stuff } from "../../worlds/donutdrive/stuff.ts";

const cast = (build: (f: Forge) => void): Object3D => { const f = new Forge(); build(f); f.place(); return new Mesh(f.done(), stuff({ far: true })); };
const eye = { from: [1.6, 2.6, 12] as [number, number, number], to: [0, 1.72, 0] as [number, number, number], fov: 16.5 };
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "stand", t: 0.7, x: { lost: 0 } }, 2: { ...eye, act: "coat", t: 1.05, dur: 1.1, stage: 2, x: { lost: 1, glaze: 1 } }, 3: { ...eye, act: "ribbon", t: 1.15, dur: 6, stage: 3, x: { lost: 2, glaze: 1, sprinkle: 1, bow: 1 } },
    dizzy: { ...eye, act: "dizzy", t: 1.3, dur: 7, stage: 3, x: { lost: 3, glaze: 1, sprinkle: 1, bow: 1 } },
  },
  hero: { mid: 0.51, high: 1.2, turn: 0.42 }, turned: { mid: 0.51, high: 1.2, turn: 0.42 },
  things: {
    "dough-power": { make: () => cast((f) => donut(f, spot(0, 0, 0, 0.55, 1), 3, PINK, false, { sprinkles: 34 })), from: [0, 1.6, 8], to: [0, 0, 0], fov: 15.5 },
  },
};
