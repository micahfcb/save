/**
 * The body of Turbo: a fat little racer of die-cast metal, painted in raspberry metal-flake with a cream stripe. The front is one wide mouth with block teeth, the eyes stand on it like lamps that pop up,
 * and on his roof sits a helmet that is far too small. Everything that moves has its own number. The front is +z, his wheels stand on y 0, 3.4 m long. The hero of the same name wears the same parts.
 */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { CHECK, CHROME, EYE, FLAKE, FOAM, Forge, GLASS, LAMP, PLASTIC, RUBBER, spot, type Style } from "../../worlds/racetrack/forge.ts";

export const BODY = 0, JAW = 1, /** Front left, front right, back left, back right. */ WHEEL = 2, WING = 6, LID = 7, HELMET = 8, PUPIL = 9, SHUT = 11, TONGUE = 13, ENGINE = 14, BROW = 15, PUFF = 17, PARTS = 21;
/** Where the parts turn. */
export const EYES: readonly V3[] = [[0.47, 1.36, 1.02], [-0.47, 1.36, 1.02]], EYE_R = 0.41, HINGE: V3 = [0, 0.62, 0.35], TAIL: V3 = [0, 1.18, -1.42], HATCH: V3 = [0, 1.3, -0.62], HEAD: V3 = [0, 1.66, -0.12], MOTOR: V3 = [0, 1.02, -0.95];
export const WHEELS: readonly { at: V3; r: number; wide: number }[] = [{ at: [0.98, 0.43, 0.92], r: 0.43, wide: 0.4 }, { at: [-0.98, 0.43, 0.92], r: 0.43, wide: 0.4 }, { at: [1.06, 0.62, -0.98], r: 0.62, wide: 0.56 }, { at: [-1.06, 0.62, -0.98], r: 0.62, wide: 0.56 }];
export const PAINT = "#e0194f", DARK = "#2a2036", CREAM = "#f8ecd0", TEAL = "#12a5a0", GOLD = "#ffc62e", PINK = "#ff7da6";
export const bow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;
/** One slice: where it is, half its width, its foot and its top. */
export type Slice = readonly [z: number, w: number, y0: number, y1: number];
const slice = ([z, w, y0, y1]: Slice, a: number, e: number): V3 => [w * bow(Math.sin(a), e), (y0 + y1) / 2 + ((y1 - y0) / 2) * bow(Math.cos(a), e), z];
/** A hull from slices, back to front, with a cream stripe over its back. Both ends are closed by slices of no size. */
export function hull(f: Forge, all: readonly Slice[], n: number, paint: Style, stripe: Style | null, e = 0.62): void {
  const run = (from: number, to: number, steps: number, st: Style) => f.net(all.map((s) => Array.from({ length: steps + 1 }, (_, i) => slice(s, from + ((to - from) * i) / steps, e))), st, false, true), wide = 0.09; if (!stripe) { run(0, Math.PI * 2, n, paint); return; } run(wide, Math.PI * 2 - wide, n, paint); run(-wide, wide, 2, stripe);
}
export const star = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, q = i % 2 ? r * 0.46 : r; return [Math.sin(a) * q, Math.cos(a) * q]; });

export function wheel(f: Forge, i: number, sides: number, b: number, [x, y, z]: V3, r: number, wide: number, s: number, rim = GOLD): void {
  const tire: Style = { c: "#37303f", k: RUBBER, b }, row = (q: number, o: number) => Array.from({ length: sides }, (_, k): V3 => { const a = (k / sides) * Math.PI * 2; return [x + s * o * wide, y + Math.cos(a) * q * r, z + Math.sin(a) * q * r]; });
  f.tire([x, y, z], r, wide, tire, sides, 0.07); f.net([row(0.86, 0.485), row(0.76, 0.505)], { c: CREAM, k: RUBBER, b }, true, s < 0); f.net([row(0.62, 0.41), row(0.56, 0.3), row(0.5, 0.2), row(0.3, 0.26), row(0.16, 0.44), row(0.01, 0.48)], (j) => ({ c: j < 2 ? "#f1ecf4" : rim, k: j < 2 ? CHROME : FLAKE, b }), true, s < 0); f.net([row(0.01, -0.2), row(0.6, -0.24)], { c: DARK, b }, true, s < 0);
  // Five spokes, so that everybody sees how fast it turns.
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + i; f.place(new Matrix4().makeRotationX(a).setPosition(x + s * 0.27 * wide, y, z)).brick([0, r * 0.4, 0], [0.1 * wide + 0.03, r * 0.36, r * 0.13], 0.02, { c: "#f1ecf4", k: CHROME, b }); } f.place();
}
export function buildTurbo(low: boolean): BufferGeometry {
  const f = new Forge(0, low), n = low ? 18 : 30, paint: Style = { c: PAINT, k: FLAKE }, stripe: Style = { c: CREAM, k: FLAKE }, chrome: Style = { c: "#f1ecf4", k: CHROME }, dark: Style = { c: DARK };
  // The body, narrow in the waist, with a round tail. The front part is only the upper half: below it is the mouth.
  hull(f, [[-1.62, 0.02, 0.8, 0.82], [-1.6, 0.42, 0.56, 1.02], [-1.5, 0.62, 0.45, 1.13], [-1.2, 0.74, 0.36, 1.22], [-0.7, 0.8, 0.32, 1.26], [-0.1, 0.78, 0.32, 1.24], [0.4, 0.78, 0.36, 1.2], [0.46, 0.7, 0.44, 1.12], [0.47, 0.02, 0.7, 0.72]], n, paint, stripe);
  hull(f, [[0.3, 0.7, 0.74, 1.14], [0.36, 0.78, 0.7, 1.2], [0.8, 0.84, 0.7, 1.18], [1.3, 0.88, 0.7, 1.13], [1.62, 0.84, 0.7, 1.06], [1.78, 0.72, 0.73, 0.99], [1.84, 0.5, 0.79, 0.93], [1.85, 0.02, 0.85, 0.87]], n, paint, stripe, 0.7);
  // A chrome lip above, and behind it the dark mouth.
  const lip = (y: number, out: number) => Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12 - 0.5) * Math.PI; return [Math.sin(a) * (0.82 + out), y, 1.0 + bow(Math.cos(a), 0.6) * (0.8 + out)]; }), teeth = (y: number, h: number, b: number, many: number) => { for (let i = 0; i < many; i++) { const a = ((i + 0.5) / many - 0.5) * Math.PI * 0.86, x = Math.sin(a) * 0.76, z = 1.0 + bow(Math.cos(a), 0.6) * 0.74, gold = i === 1 && b === JAW; f.place(spot(x, y, z, a * 0.9)).brick([0, 0, 0], [0.2, h, 0.13], 0.045, { c: gold ? GOLD : "#fff6e2", k: gold ? CHROME : PLASTIC, b }); } f.place(); };
  f.tube(lip(0.72, 0.055), 0.08, low ? 5 : 7, chrome); teeth(0.61, 0.24, 0, 8); f.brick([0, 0.62, 0.95], [1.4, 0.3, 1.2], 0.1, { c: "#4a1030", o: 0.7 });
  // The jaw.
  hull(f, [[0.36, 0.02, 0.4, 0.42], [0.38, 0.6, 0.3, 0.5], [0.8, 0.82, 0.22, 0.5], [1.3, 0.87, 0.2, 0.48], [1.62, 0.82, 0.2, 0.46], [1.78, 0.68, 0.24, 0.43], [1.83, 0.02, 0.32, 0.34]], n, { ...paint, b: JAW }, null, 0.7); f.tube(lip(0.45, 0.045), 0.07, low ? 5 : 7, { ...chrome, b: JAW }); teeth(0.55, 0.2, JAW, 7); f.brick([0, 0.46, 1], [1.4, 0.06, 1.3], 0.03, { c: "#7a1a44", b: JAW }); f.brick([0, 0.205, 1.62], [1.5, 0.07, 0.34], 0.03, { c: CREAM, k: CHECK, m: 0.17, b: JAW });
  f.egg([0, 0, 0.32], [0.33, 0.075, 0.62], { c: PINK, b: TONGUE }, low ? 10 : 14, 7, 0.8);
  // Eyes like lamps that pop up: a chrome ring, a white ball, lids of his own paint, and brows.
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i], s = i ? -1 : 1, m = low ? 14 : 20; f.place(spot(x, y - 0.3, z - 0.05)).lathe([[0.42, -0.14], [0.42, 0.02], [0.38, 0.06], [0.3, 0.06]], m, paint); f.place(new Matrix4().makeRotationX(Math.PI / 2 - 0.16).setPosition(x, y, z + 0.02)).lathe([[0.41, -0.06], [0.455, -0.03], [0.455, 0.03], [0.41, 0.06]], m, chrome); f.place().egg([x, y, z], [EYE_R, EYE_R, EYE_R], { c: "#fffdf4", k: EYE }, low ? 16 : 26, low ? 11 : 16);
    // Pupils, lids and brows are built around the middle of the eye.
    const cap = (from: number, to: number, r: number, rows: number, st: Style) => f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const q = from + ((to - from) * j) / rows, a = (k / m) * Math.PI * 2; return [Math.sin(a) * Math.sin(q) * r, Math.cos(a) * Math.sin(q) * r, Math.cos(q) * r]; })), st, true, false);
    cap(0.001, 0.66, EYE_R + 0.02, 4, { c: "#18b6c9", k: EYE, b: PUPIL + i }); cap(0.001, 0.4, EYE_R + 0.03, 3, { c: "#141020", k: EYE, b: PUPIL + i }); f.egg([0.1, 0.14, EYE_R - 0.005], [0.065, 0.065, 0.04], { c: "#ffffff", k: LAMP, b: PUPIL + i }, 7, 5);
    f.net(Array.from({ length: 6 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const q = (j / 5) * Math.PI * 0.497, a = (k / m) * Math.PI * 2, r = EYE_R + 0.045; return [Math.sin(a) * Math.cos(q) * r, Math.sin(q) * r, Math.cos(a) * Math.cos(q) * r]; })), { ...paint, b: SHUT + i }, true);
    f.tube([[-0.34, -0.02, 0], [-0.17, 0.06, 0.06], [0.05, 0.08, 0.07], [0.34, 0, 0]].map(([u, v, w]): V3 => [u * s, v, w]), (k) => 0.085 - 0.03 * k, low ? 6 : 8, { c: DARK, k: RUBBER, b: BROW + i });
  }
  // The cabin with a glass band, and the helmet that is far too small on top of it.
  hull(f, [[-0.66, 0.02, 1.3, 1.32], [-0.64, 0.4, 1.12, 1.44], [-0.4, 0.56, 1.1, 1.62], [0, 0.6, 1.1, 1.66], [0.34, 0.54, 1.1, 1.54], [0.56, 0.36, 1.1, 1.3], [0.58, 0.02, 1.18, 1.2]], n, paint, stripe, 0.8); for (const s of [1, -1]) f.place(spot(s * 0.565, 1.4, -0.05, (s * Math.PI) / 2, 1, -0.12)).press([[-0.3, -0.13], [0.26, -0.13], [0.18, 0.13], [-0.2, 0.13]], 0.05, { c: "#6fa8d8", k: GLASS }); f.place();
  buildHelmet(f, HELMET, low);
  // Fenders, pipes, stars on the doors.
  for (const s of [1, -1]) {
    f.egg([s * 0.86, 0.86, 0.92], [0.27, 0.2, 0.55], paint, low ? 10 : 14, 8, 0.8); f.egg([s * 0.92, 1.12, -0.98], [0.33, 0.22, 0.72], paint, low ? 10 : 14, 8, 0.8);
    for (let i = 0; i < 3; i++) f.tube([[s * 0.74, 0.72, 0.42 - i * 0.24], [s * 0.96, 0.74, 0.36 - i * 0.24], [s * 1.02, 0.92, 0.22 - i * 0.24], [s * 1.04, 1.18, 0.1 - i * 0.24]], (k) => 0.06 + 0.035 * k ** 4, low ? 6 : 8, chrome);
    f.place(spot(s * 0.785, 0.8, -0.16, (s * Math.PI) / 2)).press(star(0.21), 0.05, { c: GOLD, k: FLAKE }); f.place();
  }
  // Below him, because he will lie on his back: a dark floor, a shaft, a pipe, and a plaster.
  f.brick([0, 0.32, -0.35], [1.3, 0.12, 2.3], 0.05, { c: "#3a3148", k: RUBBER }); f.tube([[0, 0.25, 0.7], [0, 0.25, -0.98]], 0.07, 6, chrome); f.egg([0, 0.27, -0.98], [0.2, 0.17, 0.2], chrome, 10, 6); f.tube([[1, 0.62, -0.98], [-1, 0.62, -0.98]], 0.07, 6, chrome); f.tube([[0.95, 0.43, 0.92], [-0.95, 0.43, 0.92]], 0.06, 6, chrome); f.tube([[0.4, 0.26, 0.5], [0.42, 0.24, -0.4], [0.3, 0.24, -1.1], [0.32, 0.34, -1.62]], 0.06, 6, { c: GOLD, k: CHROME }); f.place(spot(-0.36, 0.25, -0.2, 0.7)).brick([0, 0, 0], [0.62, 0.05, 0.2], 0.02, { c: "#ffb9a3" }).brick([0, -0.01, 0], [0.2, 0.06, 0.21], 0.02, { c: "#fff1e4" }); f.place();
  // Wing on his tail.
  for (const s of [1, -1]) f.place(spot(s * 0.42, 0.24, -0.06, 0, 1, -0.25)).brick([0, 0, 0], [0.09, 0.56, 0.26], 0.03, { ...dark, b: WING }); f.place(spot(0, 0.52, -0.16, 0, 1, 0.14)).brick([0, 0, 0], [2.1, 0.11, 0.56], 0.05, { c: TEAL, k: FLAKE, b: WING }).brick([0, 0.06, 0], [1.76, 0.04, 0.34], 0.015, { c: CREAM, k: CHECK, m: 0.17, b: WING }); for (const s of [1, -1]) f.place(spot(s * 1.07, 0.5, -0.16)).brick([0, 0, 0], [0.09, 0.42, 0.72], 0.04, { c: GOLD, k: FLAKE, b: WING }); f.place();
  // The lid over his engine, and what is below it: a chrome block with a spring and four caps.
  f.place(spot(0, 0, -0.42)).egg([0, 0, 0], [0.52, 0.17, 0.5], { ...paint, b: LID }, low ? 12 : 18, 8, 0.75).brick([0, 0.14, 0], [0.4, 0.14, 0.42], 0.06, { ...chrome, b: LID }); f.place();
  f.brick([0, 0.16, 0], [0.62, 0.42, 0.62], 0.1, { ...chrome, b: ENGINE }); for (const s of [1, -1]) for (const z of [-0.18, 0.18]) f.egg([s * 0.2, 0.38, z], [0.11, 0.09, 0.11], { c: z > 0 ? GOLD : "#58d3e8", k: FLAKE, b: ENGINE }, 8, 5); f.tube(Array.from({ length: low ? 16 : 26 }, (_, i): V3 => { const a = i * 0.8; return [Math.sin(a) * 0.1, 0.36 + i * (low ? 0.024 : 0.015), Math.cos(a) * 0.1]; }), 0.025, 4, { c: GOLD, k: CHROME, b: ENGINE });
  WHEELS.forEach((w, i) => wheel(f, i, low ? 14 : 22, WHEEL + i, [0, 0, 0], w.r, w.wide, Math.sign(w.at[0])));
  for (let i = 0; i < 4; i++) { const puff = (at: V3, r: V3, c: string) => f.egg(at, r, { c, k: FOAM, b: PUFF + i }, 8, 5); puff([0, 0, 0], [0.3, 0.26, 0.3], "#efe6f4"); puff([0.2, 0.12, 0.05], [0.2, 0.18, 0.2], "#efe6f4"); puff([-0.17, 0.05, -0.1], [0.19, 0.17, 0.19], "#e4d8ee"); }
  return f.done();
}
/** The helmet, its rim on y 0. */
export function buildHelmet(f: Forge, b: number, low: boolean): void {
  const hat: Style = { c: TEAL, k: FLAKE, b }, m = low ? 14 : 22; f.lathe([[0.4, -0.02], [0.43, 0.05], [0.42, 0.18], [0.36, 0.34], [0.22, 0.45], [0, 0.49]], m, (i) => (i === 0 ? { ...hat, c: CREAM } : hat)); f.brick([0, 0.3, 0], [0.16, 0.44, 0.86], 0.07, { c: GOLD, k: FLAKE, b }); f.egg([0, 0.16, 0.36], [0.34, 0.1, 0.12], { c: "#21314f", k: GLASS, b }, 12, 6, 0.8);
  for (const s of [1, -1]) f.tube([[s * 0.41, 0.05, 0], [s * 0.44, -0.12, 0.08], [s * 0.3, -0.25, 0.14]], 0.03, 5, { c: DARK, k: RUBBER, b }); f.egg([0, 0.55, 0], [0.09, 0.09, 0.09], { c: GOLD, k: CHROME, b }, 8, 6);
}
