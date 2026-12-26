/** How his pictures for the interface are taken: src/scene/cast/dev/faces.ts. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { crumb, CUP, hole } from "../../worlds/lunchbox/cups.ts";
import { food, foodSurface, STUFF } from "../../worlds/lunchbox/food.ts";
import { ball } from "../../heroes/nugget/ball.ts";
import { Kiln, put, round } from "../../worlds/songland/kiln.ts";

const dish = (make: (on: Kiln) => void) => { const on = new Kiln(); make(on); return new Mesh(on.done(), food(foodSurface(6), { name: "picture", tile: 1.1, surface: `if (kind == ${STUFF.hole}) wet = .05; if (kind == ${STUFF.eye}) { col = vec3(.97, .96, .93); wet = 1.2; tight = 80.; } if (kind == ${STUFF.plain}) { wet = .7; tight = 30.; }` })); };
/** A cup that looks at us, with its hole. */
function cup(on: Kiln, i: number): void {
  const g = { color: CUP[i] }; on.cut(round(0.62, 40), 0.24, g, 0.07); on.place(put(0, 0, 0.13)); hole(on, i, 0.86, CUP[i], 0, 0, true); on.place();
  for (const x of [-0.2, 0.2]) { on.ball([x, 0.6, 0], [0.2, 0.2, 0.17], g, 20, 14); on.ball([x, 0.6, 0.04], [0.17, 0.17, 0.17], { color: "#ffffff", kind: STUFF.eye }, 20, 14); on.ball([x * 0.95, 0.58, 0.17], [0.085, 0.095, 0.055], { color: "#120a1c", kind: STUFF.wet }, 14, 10); }
}
const names = ["star", "ring", "dino", "flower"], from: V3 = [3.2, 2.9, 12.2], to: V3 = [0, 2.42, 0.2], x = { need: 2, done: 0, gone: 0, held: 0, aim: 0, tell: 0 };
export const portraits: Portraits = {
  faces: { "1": { act: "trot", t: 0.6, from, to, x }, "2": { act: "aim", t: 0.9, dur: 1.6, from, to, x: { ...x, gone: 0.3 } }, "3": { act: "stuck", t: 0.4, dur: 1.5, from, to, x: { ...x, gone: 0.55 } }, dizzy: { act: "dizzy", t: 1, dur: 8, from, to: [0, 2.05, 0.2], x: { ...x, gone: 1 } } },
  hero: { mid: 0.76, high: 0.86 }, turned: { mid: 0.76, high: 0.86, t: 0.6 },
  things: { "nugget-power": { from: [3, 2.4, 9.8], to: [0, 0, 0], make: () => new Mesh(ball(false), food(foodSurface(6), { name: "picture", tile: 1.1 })) }, ...Object.fromEntries(names.flatMap((name, i) => [[`nugget-${name}`, { from: [0.5, 0.35, 5.6] as V3, to: [0, 0, 0] as V3, make: () => dish((on) => crumb(on, i, 1, 0, true)) }], [`cup-${name}`, { from: [0.3, 0.6, 7.6] as V3, to: [0, 0.09, 0] as V3, make: () => dish((on) => cup(on, i)) }]])) },
};
