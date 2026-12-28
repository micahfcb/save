/**
 * The body of Loud Larry: a fat guitar in sunburst lacquer on two short legs. His mouth is the sound hole, with a rosette for lips and piano keys for teeth, his bridge is a moustache, and out of his forehead grows the neck with
 * four strings. Over its head he wears a wild blue wig. Star glasses, leather trousers with a star on the belt, and spotted shorts below them. Every part that moves is built around the place where it turns. The front is +z, his feet stand on y 0.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot, type Style } from "../../worlds/stage/forge.ts";
import { FLASH, TINTS } from "../../worlds/stage/finish.ts";
import { BURST, CHROME, ENAMEL, EYE, HAIR, IVORY_, LAMP, LEATHER, PRISM, SPOTS, WOOD } from "../../worlds/stage/stuff.ts";

export const BODY = 0, MOUTH = 1, UPPER = 2, LOWER = 3, TONGUE = 4, PUPIL = 5, SHUT = 7, BROW = 9, SHADES = 11, NECK = 12, WIG = 13, ARM = 14, FORE = 16, HAND = 18, LEG = 20, HIPS = 22, PANT = 23, STRINGS = 25, PARTS = 26;
/** Where the parts turn. */
export const HOLE: V3 = [0, 1.26, 0.31], HOLE_R = 0.52, EYES: readonly V3[] = [[0.33, 2.13, 0.27], [-0.33, 2.13, 0.27]], EYE_R = 0.31, NECK_AT: V3 = [0, 2.5, 0], SHOULDER: readonly V3[] = [[0.80, 1.78, 0.02], [-0.80, 1.78, 0.02]], UPPER_ARM = 0.52, FORE_ARM = 0.48, HIP: readonly V3[] = [[0.37, 0.72, 0], [-0.37, 0.72, 0]];
const TAU = Math.PI * 2, chrome: Style = { c: "#eef1f6", k: CHROME }, INK = TINTS.indigo, IVORY = TINTS.pearl, GOLD = TINTS.gold, MANE = "#2959bd", ROSE = TINTS.rose;
type P2 = [number, number];
export const starLine = (r: number, inner = 0.48, turn = 0): P2[] => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + turn, q = i % 2 ? r * inner : r; return [Math.sin(a) * q, Math.cos(a) * q]; });
const enamel = (c: string, b = BODY): Style => ({ c, k: ENAMEL, b });
const flash = (f: Forge, colors: readonly string[], b = BODY, depth = 0.02): void => {
  FLASH.forEach((shape, i) => f.press(shape.map(([x, y]): P2 => [x, y]), depth, enamel(colors[i], b)));
};

/** Half of the outline of the guitar at this height: wide below, a waist, and shoulders. t from 0 (foot) to 1 (top). */
function outline(n: number, grow = 1): P2[] {
  const half: P2[] = [], line: readonly P2[] = [[0, 0.5], [0.46, 0.54], [0.84, 0.74], [1.02, 1.10], [0.98, 1.44], [0.78, 1.72], [0.68, 1.92], [0.76, 2.14], [0.78, 2.36], [0.60, 2.60], [0.28, 2.69], [0, 2.70]];
  for (let i = 0; i <= n; i++) { const q = (i / n) * (line.length - 1), k = Math.min(line.length - 2, Math.floor(q)), u = q - k, g = (j: number): P2 => (j < 0 ? [-line[1][0], line[1][1]] : j >= line.length ? [-line[line.length - 2][0], line[line.length - 2][1]] : line[j]), p = [g(k - 1), g(k), g(k + 1), g(k + 2)], c = (d: 0 | 1) => 0.5 * (2 * p[1][d] + (p[2][d] - p[0][d]) * u + (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * u * u + (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * u ** 3); half.push([c(0), c(1)]); }
  const all = [...half, ...half.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])]; return all.map(([x, y]) => [x * grow, 1.55 + (y - 1.55) * (1 + (grow - 1) * 0.8)]);
}
const cap = (f: Forge, m: number, r: number, from: number, to: number, rows: number, st: Style) => f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const q = from + ((to - from) * j) / rows, a = (k / m) * TAU; return [Math.sin(a) * Math.sin(q) * r, Math.cos(a) * Math.sin(q) * r, Math.cos(q) * r]; })), st, true, false);

/** The guitar itself: ribs, front and back with a white binding. */
function guitar(f: Forge, low: boolean): void {
  const n = low ? 14 : 24, row = (g: number, z: number) => outline(n, g).map(([x, y]): V3 => [x, y, z]), side = enamel("#582253");
  f.place().net([row(0.93, -0.33), row(1.0, -0.26), row(1.0, 0.22)], side, true, true).net([row(1.0, 0.22), row(1.0, 0.28), row(0.945, 0.315)], { c: IVORY, k: IVORY_ }, true, true); f.place(spot(0, 0, 0.215)).press(outline(n, 0.95), 0.1, { c: "#ffffff", k: BURST }); f.place(spot(0, 0, 0.33 - 0.66, Math.PI)).press(outline(n, 0.935).map(([x, y]) => [x, y]), 0.005, enamel("#632343")); f.place();
  // The moustache is his bridge. Chrome pins hold the strings.
  const tash: P2[] = [[0, 0.10], [0.16, 0.16], [0.36, 0.13], [0.56, 0.18], [0.70, 0.30], [0.66, 0.08], [0.50, -0.07], [0.28, -0.10], [0.10, -0.05], [0, 0.0]]; f.place(spot(0, 1.80, 0.31)).press([...tash, ...tash.slice(1, -1).reverse().map(([x, y]): P2 => [-x, y])], 0.12, { c: INK }); f.place(); for (let i = 0; i < 4; i++) f.egg([(i - 1.5) * 0.13, 1.87, 0.45], [0.045, 0.045, 0.035], chrome, 7, 4);
  // Two knobs on his cheek, a plaster on the other, and an enamel tour badge on his back.
  for (const [x, y] of [[0.74, 0.96], [0.62, 0.74]]) f.place(spot(x, y, 0.31, 0, 1, Math.PI / 2)).lathe([[0.1, 0], [0.085, 0.09], [0, 0.1]], low ? 8 : 12, { c: GOLD, k: CHROME }); f.place(spot(0, 1.49, -0.338, Math.PI, 0.70)); flash(f, [TINTS.mint, ROSE, IVORY]); f.place(spot(-0.72, 0.98, 0.315, 0, 1, 0, 0.7)).brick([0, 0, 0], [0.34, 0.12, 0.03], 0.012, { c: "#ffd2b8" }); f.place();
}
/** A lock of hair: thick above, pointed below, with a curl at its end. */
const lock = (f: Forge, from: V3, out: number, long: number, front: number, r: number, b: number, low: boolean, c = MANE) => { const n = low ? 5 : 8; f.tube(Array.from({ length: n + 1 }, (_, i): V3 => { const k = i / n, w = Math.sin(k * Math.PI * 1.5) * 0.09; return [from[0] + out * Math.sin(k * 1.5) + (out < 0 ? -w : w), from[1] + 0.16 * Math.sin(k * 3) - long * k ** 1.25, from[2] + front * Math.sin(k * 1.4) + w]; }), (k) => r * (0.55 + 0.75 * Math.sin(Math.min(1, k * 1.5 + 0.25) * Math.PI * 0.62)) * (1 - k ** 3 * 0.92), low ? 6 : 9, { c, k: HAIR, b }); };
export function buildWig(f: Forge, b: number, low: boolean): void {
  f.egg([0, 0.62, -0.03], [0.50, 0.46, 0.44], { c: MANE, k: HAIR, b }, low ? 12 : 18, low ? 8 : 11, 0.95); const many = low ? 9 : 13; for (let i = 0; i < many; i++) { const a = 0.75 + (i / (many - 1)) * (TAU - 1.5), s = Math.sin(a), c = Math.cos(a); lock(f, [s * 0.30, 0.72, c * 0.26], s * (0.62 + 0.10 * (i % 3)), 1.02 + 0.22 * ((i * 5) % 3), c * 0.40, 0.19, b, low, i % 4 === 1 ? "#597dd8" : i % 5 === 0 ? "#5941aa" : MANE); }
  // The top stands up in tufts, and a pink strand hangs into his face.
  for (const [x, z, t, h] of [[-0.28, 0.05, 0.6, 0.55], [0.02, 0, 0.05, 0.74], [0.30, -0.04, -0.6, 0.55], [-0.12, -0.22, 0.25, 0.6], [0.18, 0.18, -0.25, 0.56]]) f.tube(Array.from({ length: 5 }, (_, i): V3 => { const k = i / 4; return [x - Math.sin(t) * h * k, 0.86 + Math.cos(t) * h * k, z + 0.10 * Math.sin(k * 3)]; }), (k) => 0.19 * (1 - k ** 1.6 * 0.95), low ? 6 : 8, { c: MANE, k: HAIR, b }); lock(f, [0.10, 0.80, 0.30], 0.30, 0.66, 0.22, 0.13, b, low, ROSE);
}
export function buildLarry(low: boolean): BufferGeometry {
  const f = new Forge(0, low), m = low ? 14 : 22; guitar(f, low);
  // The mouth: a dark hole with a rosette as lips. Built around its middle.
  const disc = (r: number, z: number, st: Style) => { f.place(spot(0, 0, z, 0, 1, Math.PI / 2)).lathe([[r, 0], [0, 0.001]], low ? 18 : 28, st); f.place(); }; disc(HOLE_R, 0.012, { c: "#2c0a1c", b: MOUTH, o: 0.8 }); f.tube(Array.from({ length: low ? 20 : 32 }, (_, i): V3 => { const a = (i / (low ? 20 : 32)) * TAU; return [Math.sin(a) * (HOLE_R + 0.03), Math.cos(a) * (HOLE_R + 0.03), 0.03]; }), 0.075, low ? 5 : 7, enamel(TINTS.mint, MOUTH), true); f.tube(Array.from({ length: low ? 20 : 32 }, (_, i): V3 => { const a = (i / (low ? 20 : 32)) * TAU; return [Math.sin(a) * (HOLE_R + 0.125), Math.cos(a) * (HOLE_R + 0.125), 0.012]; }), 0.03, 4, { c: IVORY, b: MOUTH }, true);
  // Teeth: white keys, and black ones between them. The upper row hangs from y 0, the lower one stands on it.
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.132, h = 0.27 - 0.035 * Math.abs(i - 2.5); f.brick([x, -h / 2, 0.05], [0.122, h, 0.1], 0.03, { c: "#fffaf0", k: IVORY_, b: UPPER }); if (i < 5 && i !== 2) f.brick([x + 0.066, -h * 0.30, 0.085], [0.064, h * 0.62, 0.08], 0.02, { c: INK, b: UPPER }); } for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.132, h = 0.18 - 0.025 * Math.abs(i - 2); f.brick([x, h / 2, 0.05], [0.122, h, 0.1], 0.03, { c: i === 1 ? GOLD : "#fffaf0", k: i === 1 ? CHROME : IVORY_, b: LOWER }); }
  // His tongue is a plectrum.
  f.place(spot(0, 0, 0.02)).press([[-0.16, 0], [0.16, 0], [0.24, -0.16], [0.17, -0.34], [0, -0.44], [-0.17, -0.34], [-0.24, -0.16]], 0.055, { c: "#ff6f9f", b: TONGUE }, { c: "#d84a80", b: TONGUE }, true); f.place();
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i], s = i ? -1 : 1; f.egg([x, y, z], [EYE_R, EYE_R * 1.08, EYE_R], { c: "#fffdf4", k: EYE }, low ? 14 : 22, low ? 9 : 14); cap(f, m, EYE_R + 0.018, 0.001, 0.62, 3, { c: "#8b4fe0", k: EYE, b: PUPIL + i }); cap(f, m, EYE_R + 0.027, 0.001, 0.40, 3, { c: "#141020", k: EYE, b: PUPIL + i }); f.egg([0.08, 0.11, EYE_R], [0.055, 0.055, 0.03], { c: "#ffffff", k: LAMP, b: PUPIL + i }, 7, 5);
    f.net(Array.from({ length: 6 }, (_, j) => Array.from({ length: m }, (_, k): V3 => { const q = (j / 5) * Math.PI * 0.497, a = (k / m) * TAU, r = EYE_R + 0.04; return [Math.sin(a) * Math.cos(q) * r, Math.sin(q) * r * 1.04, Math.cos(a) * Math.cos(q) * r]; })), { c: "#d8791c", b: SHUT + i }, true); f.tube(([[-0.27, -0.02, 0], [-0.12, 0.05, 0.05], [0.06, 0.07, 0.06], [0.28, 0, 0]] as V3[]).map(([u, v, w]): V3 => [u * s, v, w]), (k) => 0.075 - 0.03 * k, low ? 6 : 8, { c: INK, k: LEATHER, b: BROW + i });
    // Thick chrome rims hold tinted lenses. The dark gasket keeps each star sharp against the hair.
    const angle = s * -0.12, star = (r: number, z: number) => f.place(spot(s * 0.33, 0, z, 0, 1, 0, angle)).press(starLine(r, 0.56), 0.045, { ...chrome, b: SHADES });
    const gasket = enamel(INK, SHADES);
    f.place(spot(s * 0.33, 0, -0.015, 0, 1, 0, angle)).press(starLine(0.43, 0.56), 0.045, gasket, gasket, true);
    star(0.405, 0.012);
    f.place(spot(s * 0.33, 0, 0.051, 0, 1, 0, angle)).press(starLine(0.307, 0.56), 0.025, { c: "#423574", k: PRISM, b: SHADES });
    f.place().tube([[s * 0.69, 0.04, 0.024], [s * 0.81, 0.02, -0.33]], 0.039, 5, enamel(s > 0 ? TINTS.mint : ROSE, SHADES));
    if (!i) f.tube([[-0.13, 0.03, 0.012], [0, 0.08, 0.006], [0.13, 0.03, 0.012]], 0.032, 5, { ...chrome, b: SHADES });
    // Arms: a sleeve of leather with studs, a bare forearm, and a white glove with a thumb.
    f.tube([[0, 0.02, 0], [s * 0.02, -0.26, 0], [0, -UPPER_ARM, 0]], (k) => 0.15 - 0.03 * k, low ? 7 : 10, { c: INK, k: LEATHER, b: ARM + i }).egg([0, 0.02, 0], [0.17, 0.17, 0.17], { c: INK, k: LEATHER, b: ARM + i }, 10, 7); for (let j = 0; j < 3; j++) f.egg([s * 0.14, -0.06 - j * 0.13, 0.03], [0.04, 0.04, 0.04], { ...chrome, b: ARM + i }, 6, 4); f.egg([0, 0, 0], [0.13, 0.13, 0.13], { c: "#e08b2a", b: FORE + i }, 9, 6).tube([[0, 0, 0], [0, -FORE_ARM + 0.04, 0]], 0.095, low ? 7 : 9, { c: "#e08b2a", b: FORE + i }).tube([[0, -FORE_ARM + 0.13, 0], [0, -FORE_ARM + 0.02, 0]], 0.13, low ? 7 : 10, { c: INK, k: LEATHER, b: FORE + i });
    f.place(spot(0, -0.11, 0.145, 0, 0.125)); flash(f, [TINTS.mint, ROSE, IVORY], ARM + i, 0.045);
    f.place().tube([[0, -FORE_ARM + 0.085, 0], [0, -FORE_ARM + 0.039, 0]], 0.137, low ? 7 : 10, enamel(i ? ROSE : TINTS.mint, FORE + i));
    f.egg([0, -0.14, 0], [0.17, 0.20, 0.14], { c: IVORY, k: IVORY_, b: HAND + i }, low ? 9 : 13, 8, 0.85).tube([[s * -0.12, -0.05, 0.05], [s * -0.25, -0.13, 0.10]], (k) => 0.07 - 0.015 * k, 6, { c: IVORY, k: IVORY_, b: HAND + i }); for (let j = 0; j < 3; j++) f.tube([[(j - 1) * 0.1, -0.26, 0.02], [(j - 1) * 0.115, -0.40, 0.05]], 0.055, 6, { c: IVORY, k: IVORY_, b: HAND + i }); if (i) f.place(spot(0, -0.40, 0.06, 0.3)).press([[-0.15, 0.10], [0.15, 0.10], [0.10, -0.10], [0, -0.20], [-0.10, -0.10]], 0.05, { c: "#19c6c0", b: HAND + i }, { c: "#0f8f8e", b: HAND + i }, true); f.place();
    // Legs as thin as a music stand, in boots with thick soles. The trousers get wide below.
    f.tube([[0, 0, 0], [0, -0.32, 0.02], [0, -0.55, 0]], 0.075, low ? 6 : 8, { c: "#e08b2a", b: LEG + i }).egg([0, -0.30, 0.03], [0.10, 0.09, 0.10], { c: "#e08b2a", b: LEG + i }, 8, 5).brick([0, -0.655, 0.10], [0.36, 0.13, 0.62], 0.05, { c: IVORY, b: LEG + i }).egg([0, -0.52, 0.12], [0.19, 0.15, 0.30], enamel(TINTS.violet, LEG + i), low ? 9 : 13, 7, 0.85).tube([[0, -0.52, -0.05], [0, -0.38, -0.05]], 0.14, low ? 7 : 10, enamel(TINTS.violet, LEG + i)); f.place(spot(s * 0.17, -0.5, 0.02, (s * Math.PI) / 2)).press(starLine(0.1), 0.03, { c: GOLD, k: CHROME, b: LEG + i }); f.place();
    f.lathe([[0.31, -0.50], [0.30, -0.47], [0.19, -0.26], [0.23, 0.02], [0.18, 0.10]], low ? 9 : 14, { c: INK, k: LEATHER, b: PANT + i }); for (let j = 0; j < 4; j++) f.egg([s * (0.215 + (j === 3 ? 0.06 : j === 2 ? 0.01 : 0)), -0.02 - j * 0.135, 0], [0.035, 0.035, 0.035], { ...chrome, b: PANT + i }, 6, 4);
    f.place(spot(s * 0.12, -0.33, 0.246, s * 0.38, 0.185)); flash(f, [TINTS.mint, ROSE, IVORY], PANT + i, 0.085); f.place();
  }
  // Spotted shorts, and over them the trousers with a belt.
  const bag = (grow: number, top: number, st: Style) => f.net([[0.5, 0.50], [0.80, 0.56], [0.95, 0.70], [1.0, 0.88], [1.0, top]].map(([q, y]) => Array.from({ length: low ? 18 : 28 }, (_, i): V3 => { const a = (i / (low ? 18 : 28)) * TAU, w = [0.36, 0.70, 0.89, 0.985, 1.03][[0.5, 0.8, 0.95, 1.0, 1.0].indexOf(q) + (y === top ? 1 : 0)] * (1 + grow), d = 0.40 * (0.6 + 0.4 * q) * (1 + grow * 1.6), c = Math.cos(a), s = Math.sin(a); return [Math.sign(s) * Math.abs(s) ** 0.72 * w, y - grow * 0.4, Math.sign(c) * Math.abs(c) ** 0.72 * d]; })), st, true); bag(0, 0.98, { c: "#fffaf0", k: SPOTS, m: 0.27 }); bag(0.05, 1.01, { c: INK, k: LEATHER, b: HIPS });
  f.tube(Array.from({ length: low ? 18 : 28 }, (_, i): V3 => { const a = (i / (low ? 18 : 28)) * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(s) * Math.abs(s) ** 0.72 * 1.09, 1.0, Math.sign(c) * Math.abs(c) ** 0.72 * 0.44]; }), 0.055, 5, enamel(TINTS.violet, HIPS), true); f.place(spot(0, 0.93, 0.45)).press(starLine(0.17), 0.06, enamel(GOLD, HIPS)); f.place();
  // The neck, its frets, the head with six pegs as ears, and the one hair that he really has.
  f.brick([0, 0.40, -0.02], [0.30, 0.90, 0.20], 0.07, { c: "#9a5220", k: WOOD, b: NECK }).brick([0, 0.40, 0.09], [0.28, 0.90, 0.06], 0.02, { c: "#35180f", k: WOOD, b: NECK }); for (let i = 0; i < 4; i++) f.brick([0, 0.08 + i * 0.19, 0.125], [0.28, 0.025, 0.025], 0.008, { ...chrome, b: NECK });
  f.place(spot(0, 0.82, -0.04, 0, 1, -0.1)).press([[-0.17, 0], [0.17, 0], [0.30, 0.16], [0.28, 0.52], [0.16, 0.68], [0, 0.60], [-0.16, 0.68], [-0.28, 0.52], [-0.30, 0.16]], 0.15, enamel("#cf5485", NECK), { ...chrome, b: NECK }, true); for (const s of [1, -1]) for (let j = 0; j < 3; j++) { const y = 0.16 + j * 0.17; f.tube([[s * 0.26, y, 0.07], [s * 0.38, y, 0.07]], 0.03, 5, { ...chrome, b: NECK }).egg([s * 0.44, y, 0.07], [0.09, 0.07, 0.045], { c: IVORY, k: IVORY_, b: NECK }, 8, 5); } f.tube([[0, 0.62, 0.07], [0.03, 0.80, 0.07], [0.12, 0.90, 0.07], [0.18, 0.82, 0.07], [0.12, 0.76, 0.07]], 0.02, 4, { c: MANE, k: HAIR, b: NECK }); f.place(); buildWig(f, WIG, low);
  // Four strings from the pins to the head. They are built between y 0 and 1, so that they can tremble.
  for (let i = 0; i < 4; i++) f.tube([[(i - 1.5) * 0.13, 0, 0], [(i - 1.5) * 0.11, 0.33, 0.02], [(i - 1.5) * 0.085, 0.66, 0.02], [(i - 1.5) * 0.06, 1, 0]], 0.014, 4, { ...chrome, b: STRINGS });
  return f.done();
}
