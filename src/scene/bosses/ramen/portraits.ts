/** How his pictures for the interface are taken: src/scene/cast/dev/faces.ts. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Bench } from "../../worlds/noodlebar/bench.ts";
import { FOOD } from "../../worlds/noodlebar/foods.ts";
import { lacquer, MADE, woodSurface } from "../../worlds/noodlebar/lacquer.ts";
import { lampsOf } from "../../worlds/noodlebar/light.ts";
import { noodlebar } from "../../../worlds/noodlebar.ts";

const wares = (make: (on: Bench) => unknown) => { const on = new Bench(); make(on); return new Mesh(on.done(), lacquer(woodSurface(6), { name: "picture", lamps: lampsOf(noodlebar), lit: "out3 += col * .34;", tile: 1.4 })); };
const food = (id: string) => ({ from: [0.9, 1.3, 7.6] as V3, to: [0, 0.78, 0] as V3, make: () => wares((on) => FOOD[id](on, { bone: 0 }, (k) => k * 2)) });
const from: V3 = [4.1, 3.9, 15.4], to: V3 = [0, 2.75, 0.6], x = { left: 3 };
export const portraits: Portraits = {
  faces: {
    "1": { act: "ask", t: 0.7, from, to, x }, "2": { act: "slosh", t: 0.9, dur: 2.4, from, to: [0.1, 2.75, 0.6], x: { left: 2 } }, "3": { act: "yuck", t: 0.82, dur: 1.1, from, to, x: { left: 1 } }, dizzy: { act: "dizzy", t: 1, dur: 5.5, from: [4.1, 2.6, 15.4], to: [0, 1.55, 0.6], x: { left: 0 } },
  },
  hero: { mid: 0.6, high: 1.02 }, turned: { mid: 0.6, high: 1.02, t: 0.6 },
  things: {
    "food-egg": food("egg"), "food-corn": food("corn"), "food-onion": food("onion"), "food-fish": food("fish"),
    // An empty bowl from a little above, so that something can fall into it.
    "food-bowl": { from: [0, 3.6, 7.6], to: [0, 0.62, 0], make: () => wares((on) => { on.wheel([0, 0, 0], [[0.36, 0], [0.42, 0.02], [0.42, 0.14], [0.42, 0.14], [0.7, 0.28], [0.92, 0.62], [1, 1.05], [1, 1.05], [0.95, 1.08], [0.9, 1]], { color: "#fbf3e2", kind: MADE.china }, 48); on.wheel([0, 0, 0], [[0.985, 0.8], [1.005, 0.82], [1.02, 0.98], [1.005, 1]], { color: "#2b56b0", kind: MADE.china }, 48); on.wheel([0, 0.9, 0], [[0.93, 0], [0.001, 0.01]], { color: "#f0a13a", kind: MADE.soup }, 40); }) },
    "ramen-whip": { from: [0, 2.2, 6.6], to: [0.14, 0, 0], fov: 17, make: () => wares((on) => { for (let i = 0; i < 3; i++) on.roll(Array.from({ length: 40 }, (_, k): V3 => { const u = k / 39, a = u * Math.PI * 6.5 + i * 0.35; return [Math.sin(a) * (0.62 - 0.12 * u) + (u < 0.12 ? (0.12 - u) * 6 : 0), -0.5 + u * 1.0 + i * 0.09, Math.cos(a) * (0.62 - 0.12 * u)]; }), () => 0.075, { color: ["#ffd97a", "#ffeab4", "#f7c552"][i], kind: MADE.noodle }, 140, 10); }) },
  },
};
