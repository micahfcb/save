/** Everything that stands on the sheet, and the fridge and the things of the kitchen around it. One mesh for the arena, one for the room. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { CELLS, type Drawing } from "./drawings.ts";
import { DOOR, LEFT, RIGHT, SHEETS } from "./light.ts";
import { CARD, ENAMEL, PLASTIC, RUBBER, SHEET, STEEL, WAX } from "./stuff.ts";

const BLUE = dye("#2f6ad8"), PINK = dye("#ee5c9c"), GREEN = dye("#48a844"), LILAC = dye("#9670dc"), LEMON = dye("#f2dc4a"), SKY = dye("#5fb2ee"), BROWN = dye("#7a4c2c"), PAPER = dye("#efe8da"), DARK = dye("#2c2a33"), TEAL = dye("#1fa79f"), /** The fridge. */ DOORS = dye("#5f8fae"), GUM = dye("#3b3a40");
const COLORS = [BLUE, PINK, GREEN, LILAC, SKY, LEMON, BROWN], of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), of2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);

/** A drawn sheet. `at` is its middle, and it looks along +z. The lower corners bend toward the viewer by `curl`. */
function sheet(on: Sewing, at: Matrix4, wide: number, high: number, what: Drawing, curl: number, steps = 7): void {
  const [x, y, w, h] = CELLS[what], e = 4; on.place(at, false).surface(steps, steps, (u, v) => ({ p: [(u - 0.5) * wide, (v - 0.5) * high, curl * ((1 - v) ** 2 * (0.35 + 1.6 * (u - 0.45) ** 2) + 0.25 * Math.max(0, v - 0.75) * (u - 0.5) ** 2)], m: [(x + e + u * (w - e * 2)) / 2048, (y + h - e - v * (h - e * 2)) / 2048] }), of(SHEET, [1, 1, 1]), [0, 0, -50]);
}
/** A wax crayon along y, its foot at 0: a paper sleeve with two dark rings, and a blunt cone. */
function stick(on: Sewing, r: number, long: number, color: readonly number[], sides = 12): void {
  const sleeve = of(CARD, color.map((c) => c * 0.85 + 0.06)), band = of(CARD, DARK), /** A stump has a blunt tip. */ tip = Math.min(1, long / r * 0.18), top = long - r * 2.3 * tip;
  on.lathe([[0, 0], [r * 0.9, 0], [r * 0.94, r * 0.2]], sides, of(WAX, color)).lathe([[r * 0.97, r * 0.2], [r, r * 0.24], [r, r * 0.7], [r, r * 0.95], [r, top - r * 0.75], [r, top - r * 0.5], [r, top - 0.02], [r * 0.95, top]], sides, (i) => (i === 2 || i === 4 ? band : sleeve));
  on.lathe([[r * 0.93, top], [r * 0.9, top + r * 0.55 * tip], [r * 0.42, top + r * 2.1 * tip], [r * 0.3, top + r * 2.25 * tip], [0, long]], sides, of(WAX, color));
}
/** A thick plastic shape with a round edge, its back at y 0. `r(a)` is its outline. */
function plastic(on: Sewing, r: (a: number) => number, high: number, color: readonly number[], around = 32, rings = 9): void {
  const line: P2[] = [[0.98, 0], [1, 0.2], [0.985, 0.72], [0.93, 0.93], [0.84, 1], [0.35, 1.02], [0, 1.02]]; on.surface(around, rings, (u, v) => { const i = Math.min(5, Math.floor(v * 6)), k = v * 6 - i, q = line[i][0] + (line[i + 1][0] - line[i][0]) * k, y = line[i][1] + (line[i + 1][1] - line[i][1]) * k, a = u * Math.PI * 2, w = r(a); return { p: [Math.cos(a) * w * q, y * high, Math.sin(a) * w * q], m: [u * 6, v] }; }, of(PLASTIC, color), [0, high * 0.4, 0]);
}
/** A door: a flat front that looks along +z, corners of radius `r`, and an edge that is bent by `bend`. */
function panel(on: Sewing, wide: number, high: number, deep: number, r: number, bend: number, style: Style): void {
  const line: P2[] = [[0, -deep / 2], [0, deep / 2 - bend], [bend * 0.08, deep / 2 - bend * 0.6], [bend * 0.32, deep / 2 - bend * 0.28], [bend * 0.68, deep / 2 - bend * 0.06], [bend, deep / 2], [bend * 1.4, deep / 2]], corner = 7, n = corner * 4;
  // One point per step of the outline: along each round corner, and straight to the next one.
  const at = (u: number, inset: number): P2 => { const k = (((u * n) % n) + n) % n, i = Math.floor(k), side = Math.floor(i / corner), step = (i % corner) / (corner - 1), next = i % corner === corner - 1, turn = (s: number, a: number): P2 => { const q = (s + a) * Math.PI / 2, sx = s === 0 || s === 3 ? 1 : -1, sy = s < 2 ? 1 : -1; return [sx * (wide / 2 - r) + Math.cos(q) * (r - inset), sy * (high / 2 - r) + Math.sin(q) * (r - inset)]; }, f = k - i, p = turn(side, step), q = next ? turn((side + 1) % 4, 0) : turn(side, step + 1 / (corner - 1)); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; };
  on.surface(n, line.length - 1, (u, v) => { const k = Math.min(line.length - 1.001, v * (line.length - 1)), i = Math.floor(k), f = k - i, inset = line[i][0] + (line[i + 1][0] - line[i][0]) * f, [x, y] = at(u, inset); return { p: [x, y, line[i][1] + (line[i + 1][1] - line[i][1]) * f], m: [x, y] }; }, style, [0, 0, -deep]);
  on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * (wide - r * 1.2), (v - 0.5) * (high - bend * 2.7), deep / 2], m: [(u - 0.5) * wide, (v - 0.5) * high] }), style, [0, 0, 0]); for (const s of [-1, 1]) on.surface(1, 1, (u, v) => ({ p: [s * (wide / 2 - bend * 1.3 + (u - 1) * (r - bend * 1.3)), (v - 0.5) * (high - r * 2), deep / 2], m: [u, v * high] }), style, [0, 0, 0]);
}
const SHAPES: ((r: number) => (a: number) => number)[] = [
  (r) => (a) => r * (0.80 + 0.2 * Math.cos(a * 5 + 1.57) + 0.03 * Math.cos(a * 10)), (r) => (a) => r * (0.78 + 0.22 * Math.abs(Math.cos(a * 3))), (r) => () => r * 0.86,
  (r) => (a) => { const s = Math.sin(a), c = Math.abs(Math.cos(a)); return r * 0.62 * (1.25 - s * 0.55 + (s * Math.sqrt(c)) / (s + 1.6) * 0.9); },
];

export const erasersOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const sides = (n: number) => Math.round(n * round), on = new Sewing(), erasers = erasersOf(spec); let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos; k++;
    if (s.shape.kind === "round" && s.look === "stub") {
      const r = s.shape.r; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + k * 1.7; on.place(put(x + Math.cos(a) * r * 0.52, 0, z + Math.sin(a) * r * 0.52, a, (i - 1) * 0.04, 0.03)); stick(on, r * 0.46, s.h * [1, 0.78, 0.58][i], COLORS[(k + i) % 6], sides(14)); }
      // Curls of paper and crumbs of wax at the foot.
      for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, d = r * (1.12 + (i % 3) * 0.2); on.place(put(x + Math.cos(a) * d, 0.06, z + Math.sin(a) * d, a)).block(0.2, 0.13, 0.15, 0.04, of(WAX, COLORS[(k + i % 3) % 6])); }
    } else if (s.shape.kind === "round") { on.place(put(x, 0, z, k)); plastic(on, SHAPES[k % 4](s.shape.r * 1.08), s.h, [PINK, SKY, LEMON, GREEN][k % 4], sides(32), sides(9)); }
    else if (s.look === "card") for (const f of [1, -1]) { const at = of2(put(x, 0, z, -s.turn), put(0, s.h / 2, f * s.shape.d / 4, f > 0 ? 0 : Math.PI, -0.29)); sheet(on, at, s.shape.w, s.h * 1.04, (k + (f > 0 ? 0 : 1)) % 2 ? "bug" : "fish", 0.05, 3); }
    else {
      // Teal means bouncy, as in every world: a rubber eraser in its paper sleeve.
      const { w, d } = s.shape, fat = (u: number, e: number): P2 => { const a = u * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), l = (Math.abs(c) ** e + Math.abs(n) ** e) ** (-1 / e); return [c * l * w / 2, n * l * d / 2]; }, line: P2[] = [[0.95, 0], [1, 0.12], [1.02, 0.5], [1, 0.86], [0.94, 0.98], [0, 1.01]], skin = (v: number): P2 => { const i = Math.min(4, Math.floor(v * 5)), q = v * 5 - i; return [line[i][0] + (line[i + 1][0] - line[i][0]) * q, line[i][1] + (line[i + 1][1] - line[i][1]) * q]; }, n = erasers.indexOf(s) + 1;
      on.place(put(x, 0, z, -s.turn)).surface(sides(40), 5, (u, v) => { const [q, y] = skin(v), [a, b] = fat(u, 7); return { p: [a * q, y * s.h, b * q], m: v > 0.7 ? [a * q, b * q] : [u * (w + d) * 2, y * s.h] }; }, of(RUBBER, TEAL, n), [0, s.h / 2, 0]);
      const cut = w * 0.17; for (const [from, to, color] of [[-cut, w / 2 * 0.72, PAPER], [-cut * 0.5, cut * 0.3, BLUE], [w * 0.22, w * 0.30, BLUE]] as const) { const out = color === PAPER ? 0.035 : 0.05, up = s.h * 1.01 + out, side = d / 2 * 1.02 + out; on.surface(1, 12, (u, v) => { const p: P2 = v < 1 / 3 ? [side, v * 3 * up] : v < 2 / 3 ? [side * (1 - (v * 3 - 1) * 2), up] : [-side, up * (3 - v * 3)]; return { p: [from + (to - from) * u, p[1], p[0]], m: [u, v * 4] }; }, of(RUBBER, color, n), [0, s.h / 2, 0]); }
    }
  }
  return on.done();
}

export function buildRoom(round: number): BufferGeometry {
  const sides = (n: number) => Math.round(n * round), on = new Sewing(); let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // The fence: crayons that lie in a ring around the drawing. The place at the jail is open.
  const many = 26; for (let i = 0; i < many; i++) { const a = (i + 0.5) / many * Math.PI * 2, r = 23 + (roll() - 0.5) * 0.25, long = 5.1 + roll() * 0.25; const at = put(Math.sin(a) * r, 0.5, -Math.cos(a) * r, -a + (roll() - 0.5) * 0.07); on.place(at.multiply(new Matrix4().makeRotationZ(i % 2 ? Math.PI / 2 : -Math.PI / 2)).multiply(put(0, -long / 2, 0, roll() * 6))); stick(on, 0.5, long, COLORS[(i * 3) % 7], sides(10)); }
  // The fridge: a door of enamel with round edges and the freezer above it, a seal of rubber behind them, a steel foot, and long steel handles on standoffs.
  const deep = 6, wide = RIGHT - LEFT, mid = (LEFT + RIGHT) / 2, back = DOOR - deep / 2, seam = 26, foot = 2.1;
  for (const [from, to] of [[foot, seam - 0.25], [seam + 0.25, 44]]) panel(on.place(put(mid, (from + to) / 2, back), false), wide, to - from, deep, 1.7, 0.7, of(ENAMEL, DOORS));
  on.place(put(mid, 22, back - 1.4), false).block(wide - 1.6, 43, deep, 0.3, of(CARD, GUM)); on.place(put(mid, 1.05, DOOR - 1.5), false).block(wide - 2.4, 1.5, 2, 0.12, of(STEEL, [0.55, 0.55, 0.58]));
  const x = RIGHT - 3.1, z = DOOR + 1.7; for (const [from, to] of [[5.4, 22.5], [29, 38]]) { on.place(new Matrix4(), false).tube([from, from + 0.12, from + 0.4, (from + to) / 2, to - 0.4, to - 0.12, to].map((y): V3 => [x, y, z]), (k) => 0.62 * Math.sqrt(Math.max(0, 1 - Math.abs(k * 2 - 1) ** 9)), 18, of(STEEL, [1, 1, 1])); for (const y of [from + 1.6, to - 1.6]) on.tube([[x, y, DOOR - 0.1], [x, y, z]], 0.4, 12, of(STEEL, [0.8, 0.8, 0.8])); }
  // The drawings on the doors. Each hangs from two thick magnets.
  SHEETS.forEach((s, i) => { const at = put(s.x, s.y, DOOR + 0.12, 0, 0, s.roll); sheet(on, at, s.w, s.h, s.what, 0.9); for (const q of [-1, 1]) { on.place(of2(at, put(q * s.w * (0.33 + roll() * 0.08), s.h / 2 - 0.55 - roll() * 0.3, 0.12, 0, Math.PI / 2, 0)), false); plastic(on, SHAPES[(i * 2 + (q + 1) / 2) % 4](0.86), 0.6, [PINK, LEMON, SKY, GREEN, LILAC][(i * 2 + (q + 1)) % 5], sides(20), 6); } });
  // Left: the box that the crayons came in, with a drawing on its front.
  const box = put(-33, 0, -1, Math.PI / 2 - 0.12), blue = of(CARD, BLUE); on.place(of2(box, put(0, 5, 0)), false).block(17, 10, 5.6, 0.12, of(CARD, dye("#f0c95c"))); for (const y of [0.9, 9.1]) on.place(of2(box, put(0, y, 0)), false).block(17.1, 0.8, 5.7, 0.05, blue); sheet(on, of2(box, put(0, 5, 2.9)), 9.6, 6.7, "sea", 0, 1);
  for (let i = 0; i < 9; i++) { on.place(of2(box, put(-7.4 + i * 1.85, 3 + roll() * 1.6, (i % 2) * 1.6 - 0.8, roll() * 6, (roll() - 0.5) * 0.08, (roll() - 0.5) * 0.1)), false); stick(on, 0.9, 10.5, COLORS[(i * 3 + 1) % 7], sides(9)); }
  // Right: an enamel mug full of crayons.
  const mug = put(33, 0, 1.5, -1.9), skin = of(ENAMEL, PAPER), rim = of(ENAMEL, BLUE); on.place(mug, false).lathe([[0, 0.05], [4.9, 0.05], [5.3, 0.5], [5.3, 9.4]], 32, skin).lathe([[5.3, 9.4], [5.55, 9.6], [5.5, 9.95], [5.1, 9.9], [5, 9.4], [5, 5]], 32, rim).surface(16, 10, (u, v) => { const a = (u - 0.5) * 2.9, b = v * Math.PI * 2, r = 3.1 + Math.cos(b) * 0.6; return { p: [4.7 + Math.cos(a) * r, 5.2 + Math.sin(a) * r, Math.sin(b) * 0.75], m: [u * 9, v * 3] }; }, rim, [4.7, 5.2, 0], true);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, r = i ? 3 : 0; on.place(of2(mug, put(Math.cos(a) * r, 3.4 + roll() * 2, Math.sin(a) * r, 0, Math.sin(a) * 0.16, -Math.cos(a) * 0.16)), false); stick(on, 0.85, 11, COLORS[(i * 2 + 3) % 7], sides(9)); }
  // Beside the fridge: a pile of books, and one more eraser on top.
  let y = 0; for (const [w, h, color, turn] of [[13, 2.2, PINK, 0.12], [12, 1.7, GREEN, -0.1], [11.4, 2, BLUE, 0.2]] as const) { const at = put(33, y + h / 2, -21, -0.8 + turn); on.place(at, false).block(w, h, 9, 0.2, of(CARD, color)).place(of2(at, put(0.25, 0, 0.25)), false).block(w, h * 0.72, 9, 0.05, of(CARD, PAPER)); y += h; }
  // Behind the start: large drawings on folded card, and the legs of the kitchen chair.
  for (const [x, z, turn, what] of [[-22, 25, 2.42, "castle"], [21, 26.5, -2.45, "sea"], [-34.5, -19, 1.05, "garden"]] as const) { const tall = what === "garden", w = tall ? 8 : 13, h = tall ? 10.4 : 9.1, at = put(x, h / 2, z, turn, -0.2); sheet(on, at, w, h, what, 0.25, 4); on.place(of2(at, put(0, -h * 0.17, -h * 0.17, 0, 0.55)), false).block(w * 0.5, h * 0.62, 0.12, 0.03, of(CARD, PAPER)); }
  for (const x of [-7, 7]) on.place(put(x, 0, 37), false).lathe([[1.5, 0], [1.5, 0.5], [1.15, 0.9], [1.15, 7], [1.5, 7.6], [1.5, 8.4], [1.15, 9], [1.05, 44]], 14, of(CARD, dye("#a5683c")));
  on.place(put(0, 8, 37, 0, 0, Math.PI / 2), false).lathe([[0.7, -6.4], [0.7, 6.4]], 10, of(CARD, dye("#a5683c")));
  return on.done();
}
