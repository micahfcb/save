/**
 * The Swing King: a monkey that somebody has tied out of ropes and old tires. Head and belly are wound like a coil, his ears are small tires, his face is a board of painted wood with a grin that is far too wide.
 * Everything that moves has its own number. The front is +z, he sits on y 0, and he is 2.9 m high with his crown. The hero of the same name wears the same things.
 */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot, type Style } from "../../worlds/racetrack/forge.ts";
import { CREAM, PLUM, SKY, TWINE, YELLOW, tireOf } from "../../worlds/playground/things.ts";
import { EYE, FRAY, GLOW, PAINT, ROPE, RUBBER, STEEL } from "../../worlds/playground/yard.ts";

export const BODY = 0, HEAD = 1, CROWN = 2, BOW = 3, PUPIL = 4, LID = 6, BROW = 8, MOUTH = 10, /** Upper and lower half of the arms, then the hands. */ ARM = 11, FORE = 13, HAND = 15, LEG = 17, SHIN = 19, FOOT = 21, TAIL = 23, WRAP = 24, GRIN = 25, PARTS = 26;
export const NECK: V3 = [0, 1.22, 0.26], SHOULDER: V3 = [0.46, 0.98, 0.24], HIP: V3 = [0.3, 0.18, 0.34], RUMP: V3 = [0, 0.16, -0.12];
/** In the head, seen from the neck. */
export const EYES: readonly V3[] = [[0.27, 0.80, 0.66], [-0.27, 0.80, 0.66]], EYE_R = 0.27, LIPS: V3 = [0, 0.34, 0.70], TOP: V3 = [0, 1.30, -0.04];
/** Half an arm, half a leg: the pieces are built 1 m long and pulled to this. */
export const REACH = { arm: 0.86, leg: 0.52 };
export const HAIR = "#c98a45", DARK = "#8a5a2e", FACE = "#f4d9a8";
type P2 = readonly [number, number];
/** Coils of a rope on top of each other: `line` says how wide it is at which height. */
export function coils(f: Forge, line: readonly P2[], turns: number, n: number, st: (i: number) => Style, fine = 4): void {
  const out: P2[] = [], own: number[] = [], wide = (y: number) => { for (let i = 1; i < line.length; i++) if (y <= line[i][1]) { const [r0, y0] = line[i - 1], [r1, y1] = line[i], k = (y - y0) / (y1 - y0 || 1), s = k * k * (3 - 2 * k); return r0 + (r1 - r0) * s; } return line[line.length - 1][0]; }, y0 = line[0][1], tall = line[line.length - 1][1] - y0, h = tall / turns;
  for (let t = 0; t < turns; t++) for (let k = t ? 1 : 0; k <= fine; k++) { const a = (k / fine) * Math.PI, y = y0 + t * h + (h / 2) * (1 - Math.cos(a)); out.push([Math.max(0.001, wide(y) - h * 0.42 * (1 - Math.sin(a))), y]); own.push(t); } f.lathe(out, n, (i) => st(own[i + 1]));
}
/** A crown bent out of sheet steel, with five points and a ball on each. Its foot is on y 0. */
export function crownOf(f: Forge, b: number, r: number, n: number): void {
  const gold: Style = { c: YELLOW, k: PAINT, b }, points = 5, m = points * 4; for (const flip of [false, true]) f.net([0, 0.5, 1].map((k) => Array.from({ length: m }, (_, i): V3 => { const a = (i / m) * Math.PI * 2, tip = 1 - Math.abs(((i % 4) / 4) * 2 - 1), q = r * (1 + 0.14 * k) - (flip ? 0.03 : 0); return [Math.sin(a) * q, k * (r * 0.62 + tip * r * 0.62), Math.cos(a) * q]; })), gold, true, flip);
  f.tube(Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * r, 0.03, Math.cos(a) * r]; }), 0.055 * (r / 0.42), 5, { c: "#d3dadb", k: STEEL, b }, true); for (let i = 0; i < points; i++) { const a = ((i * 4 + 2) / m) * Math.PI * 2; f.egg([Math.sin(a) * r * 1.15, r * 1.30, Math.cos(a) * r * 1.15], [r * 0.15, r * 0.15, r * 0.15], { c: [PLUM, SKY][i % 2], k: PAINT, b }, 8, 6); }
}
export function buildSwinger(low: boolean): BufferGeometry {
  const f = new Forge(0, low), n = low ? 12 : 22, rope = (b: number, c = HAIR): Style => ({ c, k: ROPE, b, m: 0.11 }), side = low ? 5 : 8;
  // Belly and chest: coils, and two of them are painted.
  f.place(spot(0, 0, 0.24)); coils(f, [[0.40, 0], [0.62, 0.32], [0.58, 0.62], [0.44, 0.98], [0.26, 1.24]], low ? 5 : 7, n, (i) => rope(BODY, i === (low ? 3 : 4) ? "#4d8fb5" : i === (low ? 1 : 2) ? "#e9cf9c" : HAIR), low ? 3 : 4); f.place();
  f.egg([0, 0.44, 0.74], [0.36, 0.38, 0.17], { c: FACE, k: PAINT, b: BODY }, low ? 10 : 14, low ? 6 : 9); f.egg([0, 0.34, 0.90], [0.045, 0.045, 0.02], { c: DARK, b: BODY }, 6, 4);
  // The head is a ball of rope, wound slantwise.
  f.place(spot(0, 0.62, 0, 0, 1, 0, 0.32)); const R = 0.76; coils(f, Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 10 - 0.5) * Math.PI; return [Math.max(0.02, Math.cos(a) * R * 1.06), Math.sin(a) * R * 0.94]; }), low ? 6 : 9, n, (i) => rope(HEAD, i % 4 === 1 ? DARK : HAIR), low ? 3 : 4);
  // Ears: small tires with a painted middle.
  for (const s of [1, -1]) { f.place(spot(s * 0.88, 0.74, 0.02, Math.PI / 2 - s * 0.35)); tireOf(f, [0, 0, 0], 0.35, 0.2, true, undefined, HEAD, low ? 10 : 16); f.egg([-0.02, 0, 0], [0.05, 0.24, 0.24], { c: "#e8a58c", k: PAINT, b: HEAD }, 10, 6); }
  // The face: two round boards for the eyes, and the muzzle.
  f.place(); for (const s of [1, -1]) f.egg([s * 0.27, 0.80, 0.50], [0.39, 0.38, 0.22], { c: FACE, k: PAINT, b: HEAD }, low ? 10 : 16, low ? 7 : 10); f.egg([0, 0.70, 0.56], [0.22, 0.26, 0.20], { c: FACE, k: PAINT, b: HEAD }, 10, 7).egg([0, 0.36, 0.52], [0.62, 0.38, 0.34], { c: FACE, k: PAINT, b: HEAD }, low ? 12 : 20, low ? 8 : 12); for (const s of [1, -1]) f.egg([s * 0.075, 0.585, 0.80], [0.035, 0.026, 0.03], { c: DARK, b: HEAD }, 6, 4);
  // A frayed tuft on top.
  for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; f.tube([[a * 0.2, 1.26, 0.18], [a * 0.5, 1.42, 0.30], [a * 0.8, 1.40, 0.46 + 0.04 * (i % 2)]], (k) => 0.05 * (1 - k * 0.5), 5, { c: "#dba55c", k: FRAY, b: HEAD, m: 0.2 }); }
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i]; f.place().egg([x, y, z - 0.06], [EYE_R, EYE_R * 1.08, EYE_R * 0.72], { c: "#ffffff", k: EYE, b: HEAD }, low ? 10 : 16, low ? 7 : 10);
    // Pupil and lid turn around the middle of the eye.
    f.egg([0, 0, EYE_R * 0.70], [0.105, 0.125, 0.05], { c: "#1c1510", k: EYE, b: PUPIL + i }, 10, 6).egg([0.035, 0.045, EYE_R * 0.70 + 0.04], [0.032, 0.036, 0.016], { c: "#ffffff", k: GLOW, b: PUPIL + i }, 6, 4);
    const half = low ? 8 : 12; f.net(Array.from({ length: 5 }, (_, j) => { const p = (j / 4) * Math.PI * 0.52; return Array.from({ length: half }, (_, k): V3 => { const a = (k / half) * Math.PI * 2, r = EYE_R * 1.07; return [Math.sin(a) * Math.cos(p) * r, Math.sin(p) * r * 1.05, Math.cos(a) * Math.cos(p) * r * 0.76]; }); }), { c: "#d9ac6d", k: PAINT, b: LID + i }, true);
    f.tube([[-0.24, 0, 0], [-0.08, 0.05, 0.03], [0.1, 0.05, 0.03], [0.25, -0.01, 0]], (k) => 0.07 - 0.02 * Math.abs(k - 0.5), side, { c: DARK, k: FRAY, b: BROW + i, m: 0.16 });
    // Limbs: 1 m of rope along y. Then hand and foot, each a thick knot with fingers.
    f.place(); for (const b of [ARM, FORE]) f.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.125, side, rope(b + i)); for (const b of [LEG, SHIN]) f.tube([[0, 0, 0], [0, 0.5, 0], [0, 1, 0]], 0.14, side, rope(b + i)); f.egg([0, 0, 0], [0.16, 0.16, 0.16], rope(FORE + i), 8, 6).egg([0, 0, 0], [0.17, 0.17, 0.17], rope(SHIN + i), 8, 6);
    const s = i ? -1 : 1; f.egg([0, 0.05, 0], [0.19, 0.2, 0.15], { c: FACE, k: PAINT, b: HAND + i }, 10, 7); f.tube(Array.from({ length: 8 }, (_, k): V3 => { const a = (k / 8) * Math.PI * 2; return [Math.cos(a) * 0.15, -0.10, Math.sin(a) * 0.14]; }), 0.055, 5, rope(HAND + i, "#4d8fb5"), true); for (let k = 0; k < 3; k++) f.tube([[(k - 1) * 0.11, 0.14, 0.03], [(k - 1) * 0.14, 0.28, 0.07], [(k - 1) * 0.13, 0.35, 0.15]], 0.062, 5, { c: FACE, k: PAINT, b: HAND + i }); f.tube([[-s * 0.13, 0.02, 0.05], [-s * 0.25, 0.08, 0.12]], 0.06, 5, { c: FACE, k: PAINT, b: HAND + i });
    f.egg([0, -0.02, 0.12], [0.18, 0.14, 0.30], { c: "#3a3b42", k: RUBBER, b: FOOT + i }, 10, 7).egg([0, -0.11, 0.13], [0.20, 0.06, 0.33], { c: CREAM, k: RUBBER, b: FOOT + i }, 10, 5).egg([0, 0.04, 0.33], [0.13, 0.09, 0.1], { c: YELLOW, k: PAINT, b: FOOT + i }, 8, 5);
  }
  // The mouth: a dark board that is pulled open, with block teeth above and a tongue. When it is shut there is only the grin.
  f.place().egg([0, -0.5, 0], [0.42, 0.5, 0.09], { c: "#4a1520", b: MOUTH }, low ? 12 : 18, 8).egg([0, -0.74, 0.035], [0.25, 0.22, 0.08], { c: "#e2647a", k: EYE, b: MOUTH }, 10, 6); for (let i = 0; i < 4; i++) f.brick([(i - 1.5) * 0.15, -0.15 - 0.05 * Math.abs(i - 1.5), 0.055], [0.135, 0.22, 0.08], 0.03, { c: "#fff6e2", k: PAINT, b: MOUTH });
  f.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = -1.1 + i * 0.22; return [Math.sin(a) * 0.50, 0.16 - Math.cos(a) * 0.18 + (Math.abs(a) > 1 ? 0.03 : 0), 0.17 - Math.abs(a) * 0.14]; }), 0.026, 5, { c: DARK, b: GRIN });
  crownOf(f, CROWN, 0.42, low ? 12 : 20); f.place();
  // A bow tie of painted sheet, the tail, and the rope that ties him up.
  for (const s of [1, -1]) f.net([[0.05, 0.08], [0.2, 0.18], [0.38, 0.24]].map(([x, h]) => Array.from({ length: 8 }, (_, k): V3 => { const a = (k / 8) * Math.PI * 2; return [s * x, Math.cos(a) * h, Math.sin(a) * 0.09]; })), { c: PLUM, k: PAINT, b: BOW }, true, s < 0).egg([s * 0.38, 0, 0], [0.02, 0.24, 0.09], { c: PLUM, k: PAINT, b: BOW }, 8, 5); f.egg([0, 0, 0.03], [0.10, 0.12, 0.12], { c: YELLOW, k: PAINT, b: BOW }, 9, 6);
  f.tube(Array.from({ length: low ? 9 : 15 }, (_, i): V3 => { const k = i / (low ? 8 : 14), a = k * 5.2; return [Math.sin(a) * 0.20 * k * 1.6, 0.1 + k * 0.72 + Math.cos(a) * 0.12 * k, -0.15 - Math.sin(k * 1.9) * 0.78]; }), (k) => 0.105 * (1 - k * 0.35), side, rope(TAIL)); f.egg([Math.sin(5.2) * 0.32, 0.88, -0.90], [0.13, 0.15, 0.13], { c: "#dba55c", k: FRAY, b: TAIL, m: 0.2 }, 8, 6);
  f.place(spot(0, 0.02, 0.24, 0, 1, 0.06)); coils(f, [[0.66, 0], [0.80, 0.35], [0.76, 0.7], [0.60, 1.05]], 5, low ? 14 : 24, () => rope(WRAP, TWINE), 3); f.place().tube([[0.55, 1.0, 0.5], [0.9, 1.15, 0.5], [0.8, 0.8, 0.75], [1.05, 0.62, 0.7]], 0.09, side, rope(WRAP, TWINE));
  void SHOULDER; void Matrix4;
  return f.done();
}
