/** How her pictures for the interface are taken: src/scene/cast/dev/faces.ts. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { glam, glamSurface, STUFF } from "../../worlds/glitterhall/glam.ts";
import { starLine } from "../../worlds/glitterhall/spot.ts";
import { Kiln, put, round } from "../../worlds/songland/kiln.ts";

const dish = (make: (on: Kiln) => void) => { const on = new Kiln(); make(on); return new Mesh(on.done(), glam(glamSurface(6), { name: "picture", tile: 1.1, surface: `if (kind == ${STUFF.own}) { glow = one * .55; wet = 0.; }` })); };
const from: V3 = [3.0, 2.9, 12.4], to: V3 = [0, 2.12, 0.2], x = { fill: 0, both: 1, cur: 0 }, gold = { color: "#ffc24a", kind: STUFF.gold };
/** The light on the floor: a disc with a scalloped edge, and a star in its middle. */
function spot(on: Kiln): void { on.place(put(0, 0, 0, 0, 1, -1.0)); on.cut(round(1, 48), 0.10, { color: "#6a2f86", kind: STUFF.satin }, 0.04); on.cut(round(0.86, 48), 0.16, { color: "#ffe6ee", kind: STUFF.own }, 0.03); on.cut(starLine(0.56), 0.24, { color: "#fff6d8", kind: STUFF.own }, 0.05); on.place(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = Math.cos(1.0), s = Math.sin(1.0); on.place(put(Math.sin(a) * 0.96, Math.cos(a) * 0.96 * c + 0.14 * s, -Math.cos(a) * 0.96 * s + 0.2)); on.cut(starLine(0.2), 0.1, gold, 0.04); } on.place(); }
/** Her power: a ring of stars and hearts. */
function ring(on: Kiln): void { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; on.place(put(Math.sin(a) * 0.78, Math.cos(a) * 0.78, 0, 0, 1, 0, -a)); on.cut(starLine(i % 3 ? 0.22 : 0.33), 0.14, i % 3 === 1 ? { color: "#ff6fb0", kind: STUFF.pearl } : i % 3 ? { color: "#fff0f6", kind: STUFF.pearl } : gold, 0.05); } on.place(); on.roll(Array.from({ length: 16 }, (_, i): V3 => { const a = i / 16 * Math.PI * 2; return [Math.sin(a) * 0.78, Math.cos(a) * 0.78, -0.06]; }), () => 0.05, { color: "#ffb6d8", kind: STUFF.pearl }, 64, 8, true); }
export const portraits: Portraits = {
  faces: { "1": { act: "dance", t: 0.6, from, to, x }, "2": { act: "point", t: 0.7, dur: 0.9, from, to, x }, "3": { act: "leap", t: 0.35, dur: 0.8, from, to, x }, dizzy: { act: "dizzy", t: 1, dur: 8, from, to: [0, 1.75, 0.2], x } },
  hero: { mid: 0.72, high: 0.98 }, turned: { mid: 0.72, high: 0.98, t: 0.6 },
  things: { "glitz-power": { from: [0.6, 0.4, 7.4], to: [0, 0, 0], make: () => dish(ring) }, "glitz-spot": { from: [0, 0.2, 8.4], to: [0, 0.02, 0], make: () => dish(spot) }, "glitz-star": { from: [0.5, 0.35, 5.6], to: [0, 0, 0], make: () => dish((on) => on.cut(starLine(0.72, 0.52), 0.3, gold, 0.1)) } },
};
