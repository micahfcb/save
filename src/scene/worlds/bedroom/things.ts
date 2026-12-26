/** Everything that stands on the rug, the bed above the jail, and the toys around. One mesh for the arena, one for the room. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { BED } from "./light.ts";
import { GLOW, KNIT, PAPER, PLASTIC, PLUSH, QUILT, STEEL, WOOD } from "./stuff.ts";

export const MILK = dye("#eadfc8"), NAVY = dye("#31407f"), SKY = dye("#7fa6d8"), ROSE = dye("#d483a0"), MINT = dye("#9fd0b4"), LEMON = dye("#ecd98a"), TEAL = dye("#1fa79f"), BEAR = dye("#a77a4e"), INK = dye("#1c1c28"), LIME = dye("#a8f25a"), LILAC = dye("#9a86cf"), OAK = dye("#a87b4c"), WARM = dye("#ffcf8a");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
export const on2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);

/** An egg with three half axes, its middle at (x, y, z). */
export function egg(on: Sewing, [x, y, z]: V3, [a, b, c]: V3, style: Style | ((u: number, v: number) => Style), nu = 14, nv = 9): void {
  const st = (u: number, v: number) => (typeof style === "function" ? style(u, v) : style);
  on.surface(nu, nv, (u, v) => { const q = u * Math.PI * 2, h = (v - 0.5) * Math.PI, r = Math.cos(h); return { p: [x + Math.cos(q) * r * a, y + Math.sin(h) * b, z + Math.sin(q) * r * c], m: [u * a * 6.3, v * b * 3.1], style: st(u, v) }; }, st(0, 0), [x, y, z]);
}
/** A soft cushion, w wide, h high, d deep, on the ground. */
function cushion(on: Sewing, w: number, h: number, d: number, style: Style, sides: number): void {
  on.surface(sides, 8, (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), l = (Math.abs(c) ** 5 + Math.abs(s) ** 5) ** -0.2, k = (v - 0.5) * Math.PI, r = Math.cos(k) ** 0.42, tuck = 1 - 0.06 * Math.cos(a * 4); return { p: [c * l * w / 2 * r * tuck, h / 2 + Math.sin(k) * h / 2, s * l * d / 2 * r * tuck], m: [u * (w + d) * 2, v * h * 2] }; }, style, [0, h / 2, 0]);
}
export const pillowsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);

export function bedLeg(on: Sewing, high: number, r: number, sides: number): void {
  const k = r / 1.5, line: P2[] = [[0, 0], [1.42 * k, 0], [1.5 * k, 0.12], [1.5 * k, 0.75], [1.34 * k, 0.95], [1.05 * k, 1.1], [1.05 * k, 1.5], [1.3 * k, 1.9], [1.42 * k, 2.6], [1.32 * k, 3.3], [1.02 * k, 3.9], [0.98 * k, 4.3], [1.16 * k, 4.5], [1.16 * k, 4.9], [0.98 * k, 5.1], [1.06 * k, 5.6], [1.24 * k, 6.1], [1.24 * k, high]];
  on.lathe(line, sides, (i) => of(i < 3 ? PLASTIC : WOOD, i < 3 ? INK : i === 6 || i === 7 || i === 8 ? (i === 7 ? SKY : MILK) : i === 12 ? SKY : MILK));
}
function teddy(on: Sewing, at: Matrix4, k: number, sides: number): void {
  const fur = of(PLUSH, BEAR), pale = of(PLUSH, dye("#dcbf93")), ink = of(PLASTIC, INK), S = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k], E = (p: V3, r: V3, s: Style, n = sides) => egg(on, S(p), S(r), s, n, Math.max(6, Math.round(n * 0.6)));
  on.place(at); E([0, 1.35, 0], [1.25, 1.4, 1.05], fur); E([0, 1.3, 0.35], [0.85, 0.95, 0.85], pale); E([0, 3.15, 0.1], [1.12, 0.98, 0.95], fur); E([0, 2.9, 0.88], [0.48, 0.38, 0.35], pale, 10); E([0, 3.08, 1.22], [0.17, 0.12, 0.09], ink, 8);
  for (const s of [-1, 1]) { E([s * 0.86, 4.0, 0], [0.42, 0.42, 0.22], fur, 10); E([s * 0.86, 4.0, 0.13], [0.26, 0.26, 0.14], pale, 8); E([s * 0.42, 3.32, 0.93], [0.12, 0.14, 0.08], ink, 8); E([s * 1.35, 1.75, 0.45], [0.42, 0.95, 0.42], fur, 10); E([s * 0.85, 0.5, 1.2], [0.48, 0.46, 1.05], fur, 10); E([s * 0.88, 0.52, 2.12], [0.36, 0.38, 0.18], pale, 8); }
  for (const s of [-1, 1]) on.place(on2(at, put(s * 0.36 * k, 2.2 * k, 0.98 * k, 0, 0, s * 1.2))).lathe([[0, -0.42 * k], [0.27 * k, -0.34 * k], [0.1 * k, 0]], 8, of(PLUSH, NAVY));
}
/** Slippers with the face of a rabbit. */
function slipper(on: Sewing, at: Matrix4, w: number, d: number, sides: number): void {
  const fur = of(PLUSH, ROSE), pale = of(PLUSH, dye("#f2dfe0")), ink = of(PLASTIC, INK); on.place(at);
  egg(on, [0, 0.42, 0], [w * 0.5, 0.42, d * 0.5], pale, sides); egg(on, [0, 0.8, d * 0.2], [w * 0.52, 0.92, d * 0.32], fur, sides); egg(on, [0, 1.12, -d * 0.12], [w * 0.40, 0.34, d * 0.15], pale, sides);
  for (const s of [-1, 1]) { on.place(on2(at, put(s * 0.42, 1.55, d * 0.16, s * 0.3, -0.62, -s * 0.22))); egg(on, [0, 0.62, 0], [0.24, 0.86, 0.12], fur, 8); egg(on, [0, 0.62, 0.07], [0.13, 0.64, 0.08], pale, 8); on.place(at); egg(on, [s * 0.38, 1.02, d * 0.44], [0.11, 0.15, 0.08], ink, 8); }
  egg(on, [0, 0.78, d * 0.52], [0.15, 0.11, 0.09], of(PLUSH, dye("#b4526f")), 8);
}
/** A toy block, one picture cut into each side: a star, a moon, a dot. */
function brick(on: Sewing, at: Matrix4, s: number, color: readonly number[], mark: readonly number[]): void {
  on.place(at).block(s, s, s, s * 0.07, of(WOOD, color));
  for (let i = 0; i < 4; i++) { const face = on2(at, put(0, 0, 0, i * Math.PI / 2)), r = s * 0.27, n = 10, star = i % 2 === 0; on.place(on2(face, put(0, 0, s / 2 + 0.02))).surface(n * 2, 1, (u, v) => { const a = u * Math.PI * 2, q = v * r * (star ? 0.72 + 0.28 * Math.cos(a * 5) : 1); return { p: [Math.sin(a) * q, Math.cos(a) * q, 0], m: [u, v] }; }, of(WOOD, mark), [0, 0, -9]); }
}
function book(on: Sewing, at: Matrix4, w: number, h: number, d: number, color: readonly number[]): void {
  on.place(at); for (const y of [0.05, h - 0.05]) on.place(on2(at, put(0, y, 0))).block(w, 0.1, d, 0.03, of(PAPER, color)); on.place(on2(at, put(-w / 2 + 0.06, h / 2, 0))).block(0.14, h, d, 0.05, of(PAPER, color)); on.place(on2(at, put(0.08, h / 2, 0))).block(w - 0.4, h - 0.16, d - 0.26, 0.02, of(PAPER, MILK));
}
function torch(on: Sewing, at: Matrix4, long: number, sides: number): void {
  // It lies on its side, the glass along +z.
  const r = 1.2, lie = on2(at, put(0, r, 0, 0, Math.PI / 2)); on.place(lie).lathe([[0, -long / 2], [0.72, -long / 2], [0.8, -long / 2 + 0.15], [0.8, -long / 2 + 0.5], [0.72, -long / 2 + 0.6], [0.72, long * 0.14], [0.8, long * 0.17]], sides, (i) => of(PLASTIC, i === 2 ? LEMON : NAVY)).lathe([[0.8, long * 0.17], [1.18, long * 0.33], [1.2, long * 0.36], [1.2, long / 2 - 0.12], [1.12, long / 2]], sides, of(STEEL, [1, 1, 1])).lathe([[1.08, long / 2 - 0.06], [0.7, long / 2 + 0.02], [0, long / 2 + 0.05]], sides, of(GLOW, dye("#fff0cf"), 3.4));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; on.place(on2(lie, put(Math.cos(a) * 0.72, -long * 0.13, Math.sin(a) * 0.72, -a))).block(0.10, long * 0.36, 0.16, 0.04, of(PLASTIC, INK)); }
  on.place(on2(at, put(0, r + 0.74, long * 0.06))).block(0.42, 0.24, 0.7, 0.08, of(PLASTIC, LEMON));
}
function rocket(on: Sewing, at: Matrix4, high: number, sides: number): void {
  const k = high / 4.6; on.place(on2(at, put(0, 0.5 * k, 0))).lathe([[0, 0], [0.62 * k, 0], [0.82 * k, 0.3 * k], [1.02 * k, 1.3 * k], [0.98 * k, 2.2 * k], [0.72 * k, 3.1 * k], [0.36 * k, 3.75 * k], [0, 4.1 * k]], sides, (i) => of(PLASTIC, i > 4 ? ROSE : i === 1 ? NAVY : MILK));
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; on.place(on2(at, put(Math.sin(a) * 1.05 * k, 0.9 * k, Math.cos(a) * 1.05 * k, a, -0.32))).block(0.2 * k, 1.8 * k, 0.95 * k, 0.09 * k, of(PLASTIC, NAVY)); }
  on.place(on2(at, put(0, 2.6 * k, 0.86 * k, 0, Math.PI / 2 - 0.12))).lathe([[0, 0.14 * k], [0.36 * k, 0.14 * k], [0.48 * k, 0.1 * k], [0.48 * k, -0.06 * k]], 14, (i) => of(i ? STEEL : GLOW, i ? [1, 1, 1] : dye("#9fe0ff"), 0.7));
}
/** Dust under the bed that looks out. */
function dust(on: Sewing, x: number, z: number, r: number, turn: number): void {
  const at = put(x, 0, z, turn); on.place(at); egg(on, [0, r * 0.72, 0], [r, r * 0.8, r * 0.9], of(PLUSH, dye("#8b86a8")), 12); egg(on, [r * 0.55, r * 0.4, -r * 0.2], [r * 0.6, r * 0.45, r * 0.6], of(PLUSH, dye("#7d789c")), 9);
  for (const s of [-1, 1]) { egg(on, [s * r * 0.3, r * 0.9, r * 0.72], [r * 0.2, r * 0.24, r * 0.12], of(GLOW, dye("#f4f0e0"), 0.75), 8); egg(on, [s * r * 0.26, r * 0.88, r * 0.83], [r * 0.09, r * 0.12, r * 0.06], of(PLASTIC, INK), 6); }
}

/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const sides = (n: number) => Math.max(6, Math.round(n * round)), on = new Sewing(), pillows = pillowsOf(spec);
  for (const s of spec.solids) {
    const [x, , z] = s.pos, at = put(x, 0, z, -s.turn), front = put(x, 0, z, Math.PI - s.turn), size = s.shape.kind === "box" ? s.shape : { w: s.shape.r * 2, d: s.shape.r * 2 };
    if (s.look === "leg") { on.place(at); bedLeg(on, s.h - 1, size.w / 2, sides(26)); const y = s.h - 1; on.lathe([[1.24, y], [1.36, y + 0.15], [1.36, y + 0.5], [0.8, y + 0.8], [0.62, y + 1.1], [0.8, y + 1.3]], sides(26), (i) => of(WOOD, i === 1 ? SKY : MILK)); egg(on, [0, y + 2.3, 0], [1.2, 1.2, 1.2], of(WOOD, SKY), sides(20)); }
    else if (s.look === "pillow") { const n = pillows.indexOf(s) + 1; on.place(at); cushion(on, size.w, s.h, size.d, of(PLUSH, TEAL, n), sides(28)); for (const y of [0.5]) on.tube(Array.from({ length: sides(24) }, (_, i): V3 => { const a = i / sides(24) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), l = (Math.abs(c) ** 5 + Math.abs(q) ** 5) ** -0.2; return [c * l * size.w / 2 * 1.01, s.h * y, q * l * size.d / 2 * 1.01]; }), 0.11, 5, of(PLUSH, MILK, n), true); }
    else if (s.look === "ball") { on.place(at); const r = size.w / 2; egg(on, [0, r, 0], [r, r, r], (u, v) => of(PLASTIC, v < 0.08 || v > 0.92 ? MILK : [SKY, MILK, LILAC, MILK][Math.floor(u * 7.999) % 4]), 32, sides(16)); }
    else if (s.look === "blocks") { const a = size.w * 0.98; brick(on, on2(at, put(0, a / 2, 0)), a, LILAC, MILK); brick(on, on2(at, put(0.1, a + a * 0.33, 0.05, 0.5)), a * 0.66, MINT, NAVY); }
    else if (s.look === "torch") torch(on, front, size.d, sides(24));
    else if (s.look === "teddy") teddy(on, front, s.h / 4.4, sides(18));
    else if (s.look === "rocket") rocket(on, front, s.h, sides(22));
    else if (s.look === "slipper") slipper(on, front, size.w, size.d, sides(16));
    else if (s.look === "books") { let y = 0; for (const [h, c, t, k] of [[0.8, NAVY, 0, 1], [0.6, ROSE, 0.16, 0.94], [0.74, MINT, -0.12, 0.86]] as const) { book(on, on2(at, put(0, y, 0, t)), size.w * k, h, size.d * k, c); y += h; } }
  }
  return on.done();
}

export function buildRoom(round: number): BufferGeometry {
  const sides = (n: number) => Math.max(6, Math.round(n * round)), on = new Sewing(); let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const { front, back, half, under, top } = BED, deep = front - back, mid = (front + back) / 2, milk = of(WOOD, MILK), wood = of(WOOD, OAK);
  // The bed: its frame, the slats, the legs at the wall, and the quilt that hangs over the edge.
  on.place(put(0, (under + top) / 2, front), false).block(half * 2 - 2, top - under, 0.8, 0.16, milk).place(put(0, (under + top) / 2, back), false).block(half * 2, top - under, 0.8, 0.12, milk); for (const x of [-half, half]) on.place(put(x, (under + top) / 2, mid), false).block(0.8, top - under, deep - 2, 0.12, milk);
  for (let i = 0; i < 9; i++) on.place(put(0, under + 0.65, front - 1.9 - i * (deep - 3) / 8), false).block(half * 2 - 1, 0.3, 1.35, 0.08, wood); on.place(put(0, under + 1.4, mid), false).block(half * 2 - 0.8, 0.5, deep, 0.1, of(PLUSH, dye("#c9c4d8")));
  for (const x of [-half, half]) { on.place(put(x, 0, back)); bedLeg(on, under + 0.4, 1.3, sides(14)); }
  const drape = (x0: number, x1: number, z: number, out: number, low: (u: number) => number) => on.place(put(0, 0, 0), false).surface(sides(60), 7, (u, v) => { const x = x0 + (x1 - x0) * u, fold = Math.sin(x * 1.45 + Math.sin(x * 0.5) * 1.4), t = 1 - v, y = top + 0.42 - v * (top + 0.42 - low(u)); return { p: [x, y + (v < 0.01 ? 0.1 : 0), z + out * (0.72 + v * 0.28) + fold * 0.34 * v - (t > 0.99 ? 0.9 : 0)], m: [x, y] }; }, of(QUILT, dye("#5a71b8")), [(x0 + x1) / 2, 6, z - 6]);
  drape(-half - 0.6, half + 0.6, front, 0.85, (u) => 5.95 - 0.5 * Math.abs(Math.sin(u * Math.PI * 7)) + 0.55 * Math.cos(u * Math.PI * 2));
  // The blanket over the bed. Somebody sleeps under it, with one foot too far down. Then the pillow.
  const hump = (x: number, z: number) => 1.9 * Math.exp(-(((x + 1.5) / 3.4) ** 2)) * Math.exp(-(((z + 17) / 6) ** 4)) + 0.9 * Math.exp(-(((x - 0.4) / 1.3) ** 2 + ((z + 7.6) / 1.5) ** 2));
  on.place(put(0, 0, 0), false).surface(sides(26), sides(18), (u, v) => { const x = (u - 0.5) * (half * 2 + 1.2), z = front + 0.45 - v * (deep - 6.5); return { p: [x, top + 0.42 + hump(x, z) + 0.1 * Math.sin(x * 1.1 + z * 0.5), z], m: [x, z + 9] }; }, of(QUILT, dye("#5a71b8")), [0, -20, mid]);
  on.place(put(-1.5, top + 0.2, back + 3.2, 0, -0.2), false); cushion(on, 13, 2.4, 4.6, of(PLUSH, MILK), sides(20));
  // Stars that glow stick on the slats and hang on threads between them.
  for (let i = 0; i < 16; i++) { const x = -11 + (i * 7.3) % 22, z = front - 1.6 - (i * 4.9) % (deep - 5), r = 0.34 + (i % 3) * 0.12, hang = i % 3 === 0, y = under + 0.44 - (hang ? 0.7 + (i % 5) * 0.16 : 0); on.place(put(x, y, z, roll() * 6, hang ? Math.PI / 2 : 0), false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2, q = v * r * (0.76 + 0.24 * Math.cos(a * 5)) * (1 + (hang ? 0 : 0)); return { p: [Math.cos(a) * q, 0, Math.sin(a) * q], m: [0, 0] }; }, of(GLOW, dye("#9fe8a8"), 0.85), [0, 9, 0]); if (hang) on.place(put(x, 0, z), false).tube([[0, y, 0], [0, under + 0.5, 0]], 0.02, 3, of(PAPER, MILK)); }
  // What was put away under the bed and forgotten: boxes, a ball, a lost sock, and dust that looks out.
  for (const [x, z, w, h, d, t, c] of [[-9.4, -23.4, 5.2, 3.4, 3.6, 0.14, SKY], [-9.0, -23.2, 3.6, 2, 3, -0.2, LILAC], [9.6, -23.8, 4.6, 2.8, 3.8, -0.16, MINT], [6.4, -25.4, 3, 3.8, 2.4, 0.1, ROSE]] as const) { const y = c === LILAC ? 3.7 : 0; on.place(put(x, y + h / 2, z, t)).block(w, h, d, 0.1, of(PAPER, c)).place(put(x, y + h, z, t)).block(w + 0.3, 0.5, d + 0.3, 0.1, of(PAPER, c.map((v) => v * 0.7))); on.place(put(x, y + h * 0.5, z + d / 2 + 0.06, t)).block(w * 0.34, h * 0.26, 0.06, 0.02, of(PAPER, MILK)); }
  dust(on, -13.8, -19.6, 0.9, 0.5); dust(on, -15.6, -20.8, 0.6, 0.7); dust(on, 14, -20.4, 0.8, -0.5); dust(on, 6.6, -21.8, 0.55, -0.2);
  // Left: the lamp for the night, a mushroom, and a drum.
  const lamp = put(-26.5, 0, 4.5); on.place(lamp).lathe([[0, 0], [1.9, 0], [2, 0.2], [1.5, 0.7], [1.2, 2], [1.35, 3.6]], sides(18), of(PLASTIC, MILK)).lathe([[1.2, 3.4], [3.3, 3.5], [3.4, 3.9], [3, 5.2], [1.9, 6.2], [0, 6.6]], sides(22), of(GLOW, WARM, 0.85)); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i % 3 === 0 ? 1.5 : 2.6, y = r < 2 ? 6.35 : 5.55; on.place(on2(lamp, put(Math.cos(a) * r, y, Math.sin(a) * r, -a + Math.PI / 2, r < 2 ? 0.35 : 0.85))).lathe([[0.42, 0], [0.3, 0.09], [0, 0.12]], 9, of(GLOW, dye("#fff6e0"), 1.25)); }
  const drum = put(-27, 0, -9.5, 0.3); on.place(drum).lathe([[0, 0], [3.1, 0], [3.2, 0.1], [3.2, 0.7], [2.9, 0.8], [2.9, 3.6], [3.2, 3.7], [3.2, 4.3], [3, 4.4], [0, 4.38]], sides(24), (i) => of(i > 6 ? PAPER : WOOD, i > 6 ? MILK : i === 4 ? NAVY : LEMON)); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, b = a + Math.PI / 16 * (i % 2 ? 1 : 1); on.place(drum).tube([[Math.cos(a) * 3.05, 0.8, Math.sin(a) * 3.05], [Math.cos(b) * 3.05, 3.6, Math.sin(b) * 3.05]], 0.07, 4, of(PAPER, MILK)); } for (const s of [-1, 1]) on.place(on2(drum, put(s * 0.7, 4.62, 0.2, s * 0.5, 0, Math.PI / 2))).lathe([[0, -2.4], [0.13, -2.3], [0.1, 1.6], [0.34, 1.9], [0.34, 2.2], [0, 2.5]], 8, wood);
  // Right: a tower of rings, a wooden train, a pile of plain bricks.
  const rings = put(27.6, 0, -6.5); on.place(rings).lathe([[0, 0], [2.9, 0], [3, 0.3], [2.6, 0.6], [0, 0.6]], sides(22), wood); [SKY, ROSE, LEMON, MINT, LILAC].forEach((c, i) => { const r = 2.5 - i * 0.36, y = 1.25 + i * 1.18; on.place(on2(rings, put(0, y, 0, i, 0.03 * (i % 2 ? 1 : -1)))).surface(sides(22), 8, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = r - 0.62 + Math.cos(b) * 0.62; return { p: [Math.cos(a) * q, Math.sin(b) * 0.6, Math.sin(a) * q], m: [u * 9, v * 3] }; }, of(PLASTIC, c), [0, 0, 0], true); }); on.place(rings); egg(on, [0, 7.4, 0], [0.8, 0.8, 0.8], of(PLASTIC, NAVY), 14);
  const track = (a: number, r = 26.2): V3 => [Math.sin(a) * r, 0, -Math.cos(a) * r]; for (let i = 0; i < 34; i++) { const a = 0.55 + i * 0.062, p = track(a); on.place(put(p[0], 0.1, p[2], -a)).block(2.4, 0.2, 0.5, 0.04, wood); } for (const r of [25.4, 27]) on.place(put(0, 0, 0)).tube(Array.from({ length: sides(30) }, (_, i) => { const p = track(0.5 + i / (sides(30) - 1) * 2.16, r); return [p[0], 0.3, p[2]] as V3; }), 0.14, 5, of(WOOD, dye("#d9b078")));
  for (let i = 0; i < 3; i++) { const a = 2.02 + i * 0.165, p = track(a), at = put(p[0], 0.45, p[2], -a - Math.PI / 2), c = [ROSE, SKY, LEMON][i]; for (const [x, z] of [[-0.85, -1.1], [0.85, -1.1], [-0.85, 1.1], [0.85, 1.1]]) on.place(on2(at, put(x, 0.35, z, 0, 0, Math.PI / 2))).lathe([[0, -0.18], [0.5, -0.18], [0.5, 0.18], [0, 0.18]], 12, of(WOOD, NAVY)); on.place(on2(at, put(0, 1.05, 0))).block(1.9, 1.1, 3.5, 0.12, of(WOOD, c)); if (!i) { on.place(on2(at, put(0, 1.5, 0.5, 0, Math.PI / 2))).lathe([[0, -1.3], [0.8, -1.3], [0.85, 1.2], [0, 1.3]], 16, of(WOOD, NAVY)); on.place(on2(at, put(0, 2.2, -1.1))).block(1.8, 1.8, 1.2, 0.1, of(WOOD, MILK)); on.place(on2(at, put(0, 2.2, 1.2))).lathe([[0.25, 0], [0.4, 0.9], [0.4, 1.1], [0, 1.1]], 10, of(WOOD, LEMON)); } else for (let k = 0; k < 3; k++) { on.place(at); egg(on, [(k - 1) * 0.5, 1.9, (k % 2) * 0.7 - 0.4], [0.5, 0.5, 0.5], of(PLUSH, [LILAC, MINT, ROSE][k]), 9); } }
  for (const [x, z, y, c, t] of [[-23.5, 14, 0, SKY, 0.4], [-20.8, 16.2, 0, LEMON, 1], [-22.4, 15, 2.6, ROSE, 0.2], [23.6, 12.4, 0, MINT, 0.7], [22.6, 15.6, 0, LILAC, 0.1]] as const) on.place(put(x, y + 1.3, z, t)).block(2.6, 2.6, 2.6, 0.2, of(WOOD, c));
  // Behind the start: the chair with yesterday's clothes, and a big soft rabbit.
  for (const x of [-4, 4]) for (const z of [31, 38]) on.place(put(x, 0, z), false).lathe([[0.6, 0], [0.6, 0.3], [0.45, 0.6], [0.55, 10]], 10, wood); on.place(put(0, 10.4, 34.5), false).block(10, 0.8, 9, 0.3, wood); on.place(put(-3.6, 8.6, 30.2, 0, 0.1), false).surface(10, 10, (u, v) => ({ p: [(u - 0.5) * 3.4 + Math.sin(v * 7) * 0.1, -v * 5, Math.sin(u * 9) * 0.25], m: [u * 14, v * 24] }), of(KNIT, ROSE), [0, 0, 9]);
  const rabbit = put(19, 0, 24, -2.4); on.place(rabbit); const fur = of(PLUSH, dye("#c9bfd6")), pink = of(PLUSH, dye("#e3b3c0")); egg(on, [0, 2.2, 0], [2, 2.3, 1.7], fur, sides(16)); egg(on, [0, 5, 0.2], [1.6, 1.4, 1.35], fur, sides(16)); for (const s of [-1, 1]) { on.place(on2(rabbit, put(s * 0.8, 6, 0, 0, 0.1, -s * 0.2))); egg(on, [0, 1.6, 0], [0.45, 1.9, 0.28], fur, 9); egg(on, [0, 1.6, 0.18], [0.26, 1.4, 0.16], pink, 8); on.place(rabbit); egg(on, [s * 0.55, 5.3, 1.35], [0.17, 0.2, 0.1], of(PLASTIC, INK), 8); egg(on, [s * 1.1, 0.7, 1.7], [0.8, 0.7, 1.5], fur, 10); } egg(on, [0, 4.85, 1.5], [0.2, 0.15, 0.12], pink, 8);
  return on.done();
}
