/** Everything that stands in the dumpling house, and the house itself. One mesh for the things, one for the house. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { BAMBOO, BRASS, CHINA, CLOTH, DOUGH, FACE, FIRE, GLASS, IRON, LACQUER, LAMP, LEAF, TILE, WINDOW, WOOD } from "./stuff.ts";

export const HONEY = dye("#e0ab5e"), STRAW = dye("#c98b45"), CREAM = dye("#f6ead6");
const TEAK = dye("#5a2f22"), DARK = dye("#38201c"), RED = dye("#b3202a"), GOLD = [1, 0.68, 0.26], BLUE = dye("#2456b8"), JADE = dye("#1c7a68"), IRONS = dye("#34323c"), GREEN = dye("#4b9440"), PLUM = dye("#6d2f63"), INDIGO = dye("#23356f"), SOY = dye("#3a1a12"), GLOW = [0.92, 0.085, 0.045], AMBER = [1.15, 0.52, 0.13], FLAME = [1.5, 0.62, 0.14];
export const bouncyOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
/** Heading 0 looks along -z, and the front of a model along +z. */
const put = (x: number, y: number, z: number, heading = 0) => new Matrix4().makeRotationY(Math.PI - heading).setPosition(x, y, z);
const TURN = Math.PI * 2, { sin, cos } = Math;
let rough = 1;
const corners = (n: number, least: number) => Math.max(least, Math.round(n * rough));

export function egg(on: Sewing, at: V3, size: V3, style: Style, nu = 12, nv = 8): void {
  on.surface(nu, nv, (u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI, c = cos(b); return { p: [at[0] + sin(a) * c * size[0], at[1] + sin(b) * size[1], at[2] + cos(a) * c * size[2]], m: [u, v] }; }, style, at);
}
export function torus(on: Sewing, at: V3, r: number, thick: number, style: Style, nu = 22, nv = 6, flat = 1): void {
  on.surface(nu, nv, (u, v) => { const a = u * TURN, b = v * TURN, q = r + cos(b) * thick; return { p: [at[0] + sin(a) * q, at[1] + sin(b) * thick * flat, at[2] + cos(a) * q], m: [a * r, b * thick] }; }, style, at, true);
}
/** One steamer basket: plaited wall between two bands, and a wooden rim inside. From y0 up to y0 + h. */
export function basket(on: Sewing, r: number, y0: number, h: number, sides: number, floor = true): void {
  const b = h * 0.2; on.lathe([[r * 0.99, y0], [r * 1.03, y0 + 0.02], [r * 1.03, y0 + b]], sides, of(BAMBOO, STRAW, 1)); on.lathe([[r, y0 + b], [r, y0 + h - b]], sides, of(BAMBOO, HONEY)); on.lathe([[r * 1.03, y0 + h - b], [r * 1.03, y0 + h - 0.02], [r * 0.99, y0 + h], [r * 0.93, y0 + h], [r * 0.92, y0 + h - 0.04], [r * 0.92, y0 + h * 0.45]], sides, of(BAMBOO, STRAW, 1));
  if (floor) on.lathe([[r * 0.92, y0 + h * 0.45], [0, y0 + h * 0.45]], sides, of(BAMBOO, HONEY), (t, run, q) => { const d = q - run; return [cos(t * TURN) * d, sin(t * TURN) * d]; });
}
/** The lid of a basket, with a knob. */
export function dome(on: Sewing, r: number, y0: number, h: number, sides: number): void {
  on.lathe([[r * 1.04, y0], [r * 1.04, y0 + h * 0.34], [r * 0.99, y0 + h * 0.4]], sides, of(BAMBOO, STRAW, 1)); const line: P2[] = Array.from({ length: 5 }, (_, i): P2 => { const a = (i / 4) * Math.PI * 0.5; return [r * 0.98 * cos(a), y0 + h * (0.4 + 0.42 * sin(a))]; }); on.lathe(line, sides, of(BAMBOO, HONEY), (t, run, q) => { const d = Math.max(0, q - run); return [cos(t * TURN) * d, sin(t * TURN) * d]; });
  on.surface(Math.max(8, Math.round(sides * 0.5)), 5, (u, v) => { const a = u * Math.PI, b = v * TURN, q = r * 0.17, w = r * 0.055; return { p: [cos(a) * (q + cos(b) * w), y0 + h * 0.8 + sin(a) * (q + cos(b) * w), sin(b) * w], m: [a, b] }; }, of(BAMBOO, STRAW, 1), [0, y0 + h, 0], true);
}
/** A small dumpling with pleats. `sleeps`: with a face. */
export function dumpling(on: Sewing, at: Matrix4, r: number, extra = 0, sleeps = true, nu = 18, nv = 9): void {
  on.place(at); on.surface(nu, nv, (u, v) => { const a = u * TURN, b = (v - 0.42) * Math.PI * 0.86, top = Math.max(0, v - 0.55) / 0.45, q = r * Math.max(0.03, cos(b) ** 0.75) * (1 - 0.13 * top * (0.5 + 0.5 * cos(a * 9 + v * 5))) * (v > 0.985 ? 0.3 : 1); return { p: [sin(a) * q, Math.max(0, r * (0.62 + 0.78 * sin(b)) + top * top * r * 0.16), cos(a) * q], m: [0, 0] }; }, of(DOUGH, CREAM, extra), [0, r * 0.6, 0]);
  if (sleeps) on.surface(8, 5, (u, v) => { const x = (u - 0.5) * 1.5, y = (v - 0.5) * 0.95, b = y * 0.62 + 0.04, q = r * Math.max(0.03, cos(b) ** 0.75) * 1.025; return { p: [sin(x * 0.85) * q, r * (0.62 + 0.78 * sin(b)), cos(x * 0.85) * q], m: [x * 1.25, y * 1.35] }; }, of(FACE, CREAM, extra), [0, r * 0.6, 0]);
}
const by = (at: Matrix4, x: number, y: number, z: number, turn = 0) => at.clone().multiply(new Matrix4().makeRotationY(turn).setPosition(x, y, z));

function tower(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  const n = Math.max(3, Math.round((h - 1.1) / 1.15)), high = (h - 1.1) / n; for (let i = 0; i < n; i++) { on.place(by(at, 0.10 * sin(i * 2.7 + r * 9), i * high, 0.10 * cos(i * 1.9 + r * 5), i)); basket(on, r * (1 - 0.02 * i), 0, high * 0.985, sides, i === n - 1); } on.place(by(at, 0.05, n * high, 0, 0.6)); dome(on, r * 0.96, 0, 1.25, sides);
}
function plate(on: Sewing, at: Matrix4, r: number, extra: number, fine: number): void {
  on.place(at); on.lathe([[r * 0.55, 0], [r * 0.6, 0.1], [r * 0.95, 0.24], [r * 1.06, 0.36], [r * 1.02, 0.4], [r * 0.9, 0.3], [0, 0.22]], Math.round(26 * fine), of(CHINA, BLUE, extra), (t, run) => [t, Math.min(1, 0.5 + run * 0.3)]);
  for (const [x, y, z, q, a] of [[-0.62, 0.24, 0.28, 0.66, 0.35], [0.62, 0.24, 0.3, 0.66, -0.3], [0, 0.24, -0.62, 0.68, 0.1], [0.02, 0.98, 0.02, 0.62, 0]] as const) dumpling(on, by(at, x, y, z, a), q, extra, true, Math.round(18 * fine), Math.round(9 * fine));
}
function cup(on: Sewing, at: Matrix4, r: number, h: number, extra: number, sides: number): void {
  on.place(at); on.lathe([[r * 0.5, 0], [r * 0.55, 0.08], [r * 0.78, h * 0.18], [r * 0.95, h * 0.5], [r, h * 0.97], [r * 0.97, h], [r * 0.92, h * 0.97], [r * 0.9, h * 0.86]], sides, of(CHINA, BLUE, extra), (t, run) => [t, Math.min(1, run / (h * 1.12))]); on.lathe([[r * 0.9, h * 0.86], [0, h * 0.86]], sides, of(GLASS, dye("#7f9a34")));
}
function sauce(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  on.place(at); const q = (a: number, b: number): P2 => [a * r, b * h]; on.lathe([q(0.9, 0), q(1, 0.02), q(1, 0.5), q(0.86, 0.6), q(0.42, 0.7), q(0.36, 0.86)], sides, of(GLASS, SOY)); on.lathe([q(0.44, 0.86), q(0.46, 0.87), q(0.46, 0.97), q(0.36, 1), q(0, 1)], sides, of(LACQUER, RED)); on.lathe([q(1.02, 0.12), q(1.02, 0.44)], sides, of(CHINA, RED), (t, run) => [t * 1.5, run / (h * 0.34)]);
}
function pot(on: Sewing, at: Matrix4, r: number, h: number, sides: number): void {
  on.place(at); on.lathe([[r * 0.98, 0], [r, h * 0.05], [r * 0.94, h * 0.45], [r * 0.8, h * 0.48]], sides, of(TILE, dye("#7f8f86"))); on.lathe([[r * 0.76, h * 0.44], [r * 0.98, h * 0.62], [r * 1.02, h * 0.78], [r * 1.05, h * 0.8], [r * 1.05, h * 0.84], [r * 0.95, h * 0.84]], sides, of(IRON, IRONS)); on.lathe([[r * 0.97, h * 0.84], [r * 0.97, h * 0.9], [r * 0.3, h * 0.96], [0, h * 0.96]], sides, of(WOOD, dye("#a8703c")), (t, run, q) => { const d = Math.max(0, q - run); return [cos(t * TURN) * d, sin(t * TURN) * d]; }); on.place(by(at, 0, h * 1.0, 0)).block(r * 0.9, 0.2, 0.24, 0.06, of(WOOD, TEAK));
  for (const k of [-1, 1]) { on.place(at); on.surface(8, 5, (u, v) => { const a = u * Math.PI, b = v * TURN; return { p: [k * (r * 1.02 + sin(a) * 0.34), h * 0.74 + sin(b) * 0.08, cos(a) * 0.42 + cos(b) * 0.08], m: [a, b] }; }, of(IRON, IRONS), [k * r, h * 0.74, 0], true); }
  // The fire hole looks to the middle.
  on.place(at); on.surface(10, 5, (u, v) => { const x = (u - 0.5) * 0.9, y = 0.18 + v * (0.95 - 1.4 * (u - 0.5) ** 2); return { p: [sin(x) * r * 1.01, y, cos(x) * r * 1.01], m: [u, v] }; }, of(FIRE, FLAME), [0, 0.6, 0]);
}
/** `fine`: how round things are, 1 is full. */
export function buildThings(spec: WorldSpec, fine: number): BufferGeometry {
  rough = fine; const on = new Sewing(), bouncy = bouncyOf(spec), sides = Math.max(12, Math.round(30 * fine));
  for (const s of spec.solids) { const extra = bouncy.indexOf(s) + 1, r = s.shape.kind === "round" ? s.shape.r : 1, at = put(s.pos[0], 0, s.pos[2], s.turn); if (s.look === "tower") tower(on, at, r, s.h, sides); else if (s.look === "plate") plate(on, at, r, extra, fine); else if (s.look === "cup") cup(on, at, r, s.h, extra, sides); else if (s.look === "sauce") sauce(on, at, r, s.h, sides); else pot(on, at, r, s.h, sides); }
  return on.done();
}

/** A round paper lantern with a gold cap and a tassel. */
function lantern(on: Sewing, x: number, y: number, z: number, r: number, sides: number, color: readonly number[]): void {
  on.place(new Matrix4().makeTranslation(x, y, z), false); on.surface(sides, Math.max(6, Math.round(sides * 0.5)), (u, v) => { const a = u * TURN, b = (v - 0.5) * 2.5, q = r * cos(b) ** 0.6; return { p: [sin(a) * q, r * 0.86 * sin(b) / 0.95, cos(a) * q], m: [u, v] }; }, of(LAMP, color)); for (const k of [-1, 1]) on.lathe([[r * 0.42, k * r * 0.84], [r * 0.42, k * r * 0.98], [r * 0.3, k * r * 1.02], [0, k * r * 1.02]], 10, of(BRASS, GOLD)); on.tube([[0, r, 0], [0, r * 1.7, 0]], 0.03, 4, of(WOOD, DARK)); on.lathe([[r * 0.06, -r], [r * 0.10, -r * 1.2], [r * 0.09, -r * 1.75], [0, -r * 1.75]], 6, of(CLOTH, GOLD));
}
/** The middle of each side of the room: how far, its angle (0 is the back), and what it shows. */
export function buildHouse(fine: number): BufferGeometry {
  rough = fine; const on = new Sewing(), one = new Matrix4(), sides = corners(14, 9), R = 31, H = 17, n = 10;
  const wood = of(WOOD, TEAK), dark = of(WOOD, DARK), red = of(LACQUER, RED), gold = of(BRASS, GOLD);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TURN, w = 2 * R * Math.tan(Math.PI / n), at = new Matrix4().makeRotationY(-a).setPosition(sin(a) * R, 0, -cos(a) * R), part = (x: number, y: number, z: number, ww: number, h: number, d: number, st: Style, edge = 0.06) => on.place(by(at, x, y, z), false).block(ww, h, d, edge, st), front = i === 5 || i === 4 || i === 6;
    on.place(at, false); on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * w, v * 4.6, 0], m: [u * w, v * 4.6] }), of(TILE, JADE), [0, 2, -9]); on.surface(1, 1, (u, v) => ({ p: [(u - 0.5) * w, 4.6 + v * (H - 4.6), -0.1], m: [u * w, v * 9] }), dark, [0, 8, -9]); part(0, 4.7, 0.2, w, 0.5, 0.7, wood); part(0, 11.7, 0.2, w, 0.6, 0.8, wood); part(0, H, 0, w + 1, 1.4, 1.6, dark);
    // The pillar in the corner.
    on.place(by(at, w / 2, 0, 0.2), false); on.lathe([[1.15, 0], [1.15, 0.8], [0.86, 1], [0.8, H]], sides, (k) => (k < 2 ? of(CHINA, JADE) : red)); for (const y of [1.6, 11.7, 13]) on.lathe([[0.9, y], [0.95, y + 0.1], [0.95, y + 0.35], [0.9, y + 0.45]], sides, gold);
    if (i === 5) { part(0, 8.6, 0.4, 9.4, 4.4, 0.4, red, 0.12); part(0, 8.6, 0.55, 8.6, 3.6, 0.3, of(LACQUER, dye("#241318")), 0.1); on.place(at, false); for (const k of [-1, 0, 1]) on.surface(4, 1, (u, v) => ({ p: [k * 2.7 + (u - 0.5) * 2.4, 7.1 + v * 3, 0.75], m: [u, v] }), of(CLOTH, [BLUE, PLUM, JADE][k + 1], k + 2), [0, 8, -9]); }
    if (front && i === 5) continue;
    const what = i % n;
    if (what === 0) {
      // The way to the back kitchen, with a curtain of three cloths.
      part(0, 3.6, 0.1, 9.2, 7.2, 0.3, of(FIRE, [0.55, 0.26, 0.10])); part(-4.7, 3.7, 0.4, 0.6, 7.4, 0.8, red); part(4.7, 3.7, 0.4, 0.6, 7.4, 0.8, red); part(0, 7.6, 0.4, 10.6, 0.7, 1, red); on.place(at, false); for (const k of [-1, 0, 1]) on.surface(5, 4, (u, v) => ({ p: [k * 3 + (u - 0.5) * 2.86, 3.7 + v * 3.6, 0.8 + 0.10 * sin(u * 9 + k)], m: [u, v] }), of(CLOTH, k ? INDIGO : PLUM, 2 + k), [0, 5, -9]);
      part(0, 9.7, 0.4, 6.4, 2.5, 0.4, red, 0.12); part(0, 9.7, 0.55, 5.8, 1.9, 0.3, of(LACQUER, dye("#241318")), 0.1); for (const k of [-1, 0, 1]) dumpling(on, by(at, k * 1.8, 8.95, 0.8), 0.72, 0, true, 14, 8); continue;
    }
    // Two windows side by side, or a shelf.
    if (what === 1 || what === 9 || what === 3 || what === 7 || what === 4 || what === 6) for (const k of [-1, 1]) { on.place(at, false); on.surface(1, 1, (u, v) => ({ p: [k * 4.3 + (u - 0.5) * 7.2, 5.2 + v * 6, 0.16], m: [u, v] }), of(WINDOW, TEAK, what === 1 && k > 0 ? 1 : what + k * 0.25 + 2), [0, 8, -9]); }
    else {
      for (const y of [5.6, 8.7]) { part(0, y, 1, w * 0.86, 0.26, 2.2, wood); for (const k of [-1, 1]) part(k * w * 0.36, y - 0.5, 0.9, 0.3, 0.9, 1.6, wood); }
      const row = [[-6.2, 0], [-2.6, 1], [1, 2], [4.4, 3], [7, 1]]; for (const [y, turn] of [[5.73, 0], [8.83, 2]]) for (const [x, kind] of row) { const q = by(at, x, y, 1.1, x), sort = (kind + turn + what) % 4; if (sort === 0) { on.place(q, false); basket(on, 1.1, 0, 0.8, sides); on.place(by(q, 0.05, 0.8, 0, 1), false); basket(on, 1.08, 0, 0.8, sides); on.place(by(q, 0, 1.6, 0), false); dome(on, 1.05, 0, 0.7, sides); } else if (sort === 1) teapot(on, q, sides); else if (sort === 2) { on.place(q, false); for (let m = 0; m < 4; m++) on.lathe([[0.45, m * 0.32], [0.95, m * 0.32 + 0.42], [0.9, m * 0.32 + 0.42], [0.4, m * 0.32 + 0.1]], sides, of(CHINA, m % 2 ? BLUE : RED), (t, run) => [t, 0.3 + run * 0.5]); } else { on.place(q, false); on.lathe([[0.6, 0], [0.95, 0.4], [0.95, 1.2], [0.5, 1.6], [0.55, 1.8], [0, 1.85]], sides, of(CHINA, BLUE), (t, run) => [t, run / 2.6]); } }
    }
    // Things on the ground along the wall: sacks of flour, jars and stools, and a plant.
    if (what === 2 || what === 8) for (const k of [-1, 1]) { on.place(by(at, k * 5.6, 0, 2.2), false); on.lathe([[1.2, 0], [1.6, 1], [1.45, 2.4], [0.7, 2.9], [0.9, 3.3], [0, 3.3]], sides, of(CLOTH, CREAM, 0), (t, run) => [t, run * 0.2]); on.place(by(at, k * 2, 0, 2.6), false); on.lathe([[0.9, 0], [1.4, 0.8], [1.3, 2], [0.8, 2.4], [0.85, 2.6], [0, 2.7]], sides, of(CHINA, JADE), (t, run) => [t, run / 4]); }
    if (what === 1 || what === 9) for (const k of [-1, 1]) { on.place(by(at, k * 7.6, 0, 2.4), false); on.lathe([[0.9, 0], [1.2, 1.4], [1.25, 1.7], [0, 1.6]], sides, of(CHINA, BLUE), (t, run) => [t, run / 3]); on.place(by(at, k * 7.6, 1.6, 2.4), false); for (let m = 0; m < 9; m++) { const q = m * 2.4, h = 3.4 + (m % 3) * 1.1; on.tube([[sin(q) * 0.3, 0, cos(q) * 0.3], [sin(q) * 0.7, h * 0.6, cos(q) * 0.7], [sin(q) * 1.5, h, cos(q) * 1.5]], 0.07, 5, of(LEAF, GREEN)); for (let l = 0; l < 3; l++) egg(on, [sin(q + l) * (0.8 + l * 0.3), h * (0.6 + l * 0.18), cos(q + l) * (0.8 + l * 0.3)], [0.62, 0.12, 0.26], of(LEAF, GREEN), 6, 4); } }
  }
  // Beams across the ceiling, and strings of lanterns under them. In front there are none, so that nothing hangs before the camera.
  on.place(one, false); for (const z of [-20, -11, -2]) { on.place(new Matrix4().makeTranslation(0, 15.6, z), false).block(56, 0.9, 1, 0.1, dark); }
  const small = Math.max(10, corners(18, 10)); [[-17.5, 9.4, -20.5, 1.35, 0], [-11, 8.6, -23, 1.15, 1], [11, 8.6, -23, 1.15, 1], [17.5, 9.4, -20.5, 1.35, 0], [-23, 9.4, -11, 1.45, 0], [23, 9.4, -11, 1.45, 0], [-25.5, 9.8, -1, 1.2, 1], [25.5, 9.8, -1, 1.2, 1], [-5.4, 12.2, -25, 1.2, 0], [5.4, 12.2, -25, 1.2, 0], [-25, 10.2, 10, 1.4, 0], [25, 10.2, 10, 1.4, 0], [-14.5, 12.4, -15, 1, 1], [14.5, 12.4, -15, 1, 1]].forEach(([x, y, z, r, k]) => { lantern(on, x, y, z, r, small, k ? AMBER : GLOW); on.place(one, false).tube([[x, y + r * 1.6, z], [x, 16, z]], 0.035, 4, dark); });
  return on.done();
}
function teapot(on: Sewing, at: Matrix4, sides: number): void {
  on.place(at, false); on.lathe([[0.5, 0], [0.9, 0.25], [1, 0.7], [0.75, 1.15], [0.4, 1.3], [0.42, 1.36], [0.12, 1.5], [0.16, 1.66], [0, 1.72]], sides, of(CHINA, BLUE), (t, run) => [t, run / 2.4]); on.tube([[0.85, 0.5, 0], [1.3, 0.75, 0], [1.5, 1.2, 0]], (v) => 0.17 - 0.08 * v, 7, of(CHINA, BLUE)); on.tube([[-0.7, 1, 0], [-0.6, 1.8, 0], [0, 2.2, 0], [0.6, 1.8, 0], [0.7, 1, 0]], 0.07, 5, of(BAMBOO, STRAW, 1));
}
