/** How his pictures for the interface are taken: src/scene/cast/dev/faces.ts. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { fireSurface, glaze } from "../../worlds/songland/glaze.ts";
import { wordDetail } from "../../worlds/songland/paint.ts";
import { Kiln, WORDS, scaled } from "../../worlds/songland/kiln.ts";

const wares = (make: (on: Kiln) => Kiln) => new Mesh(make(new Kiln()).done(), glaze(fireSurface(6), { name: "picture" }));
/** One note, and two that hold hands. */
function note(on: Kiln, x: number, y: number, k: number, color: string, two: boolean): Kiln {
  const g = { color }, at = (u: number, v: number): V3 => [x + u * k, y + v * k, 0]; on.ball(at(-0.32, -0.42), [0.27 * k, 0.2 * k, 0.17 * k], g, 20, 12, 2, (v) => { v.y += v.x * 0.3; }); on.roll([at(-0.1, -0.38), at(-0.1, 0.1), at(-0.1, 0.52)], () => 0.055 * k, g, 6, 10);
  if (two) { on.ball(at(0.36, -0.3), [0.27 * k, 0.2 * k, 0.17 * k], g, 20, 12, 2, (v) => { v.y += v.x * 0.3; }); on.roll([at(0.58, -0.26), at(0.58, 0.2), at(0.58, 0.64)], () => 0.055 * k, g, 6, 10); on.roll([at(-0.12, 0.5), at(0.24, 0.57), at(0.6, 0.64)], () => 0.11 * k, g, 8, 10); } else on.roll([at(-0.1, 0.5), at(0.14, 0.4), at(0.26, 0.14)], (u) => (0.1 - 0.05 * u) * k, g, 10, 10); return on;
}
const from: V3 = [5.41, 4.35, 18.9], to: V3 = [0, 2.11, .12];
const x = { left: 3, n: 1, beat: 1, ord0: 2, tone: -1 };
const card = (i: number, far = 5, x = 0) => ({
  from: [x + far * .1,.35,far] as V3, to:[x,0,0] as V3,
  make:()=>wares(on=>{
    const g={color:WORDS[i].color};
    on.cut(scaled(WORDS[i].cut,1),.2,g,.05);
    wordDetail(on,i,1,.1,g,false);
    return on;
  }),
});
export const portraits: Portraits = {
  faces: {
    "1": { act: "still", t: 0.6, from, to, x }, "2": { act: "listen", t: 0.8, from, to: [-.56, 2.03, .48], fov: 15.45, x: { ...x, left: 2 } }, "3": { act: "wrong", t: 0.55, dur: 1.2, from, to, x: { ...x, left: 1 } }, dizzy: { act: "woozy", t: 1, dur: 5.5, from, to: [0, 1.75, 1.2], x: { ...x, left: 0 } },
  },
  hero: { mid: 0.535, high: 1.29, turn: .35 }, turned: { mid: 0.535, high: 1.29, turn: .35, t: 0.6 },
  things: { "word-la": card(0,5.6), "word-ca": card(1), "word-ba": card(2, 6.8, -0.03), "word-ka": card(3,5.27), "lacabaca-note": { from: [0.5, 0.35, 6.6], to: [0.13, 0.08, 0], make: () => wares((on) => note(on, 0, 0, 1, "#1fb7ab", true)) },
    "lacabaca-road": { from: [0, 1.6, 5.4], to: [0, 0.05, 0], fov: 18, make: () => wares((on) => { for (let i = 0; i < 9; i++) on.ball([-0.74 + i * 0.185, -0.42 + 0.05 * Math.sin(i * 1.3), 0], [0.1, 0.05, 0.34], { color: i % 2 ? "#f8efdb" : "#cb6843" }, 14, 8, 4); note(on, -0.5, 0.1, 0.5, "#2b8ae6", false); note(on, 0.02, 0.34, 0.5, "#f26aa6", true); return note(on, 0.62, 0.12, 0.5, "#35a852", false); }) } },
};
