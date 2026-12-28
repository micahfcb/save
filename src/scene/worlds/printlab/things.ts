/** Everything that stands in the workshop, the ring of spools round the plate, and the large printers behind it. Two meshes. What moves in it: live.ts. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { STANDS } from "../../../worlds/printlab.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { RIM } from "./plastic.ts";
import { CUT, GLASS, METAL, NEON, PRINT, SMOOTH, WOUND } from "./stuff.ts";

/** Nothing here is red or orange, because these are the colors of a danger. */
export const WHITE = dye("#ece8f5"), LILAC = dye("#8d7be0"), VIOLET = dye("#5b48b8"), NAVY = dye("#2b2a55"), MINT = dye("#46d2b4"), SKY = dye("#4f9df0"), LEMON = dye("#ecd061"), ROSE = dye("#e07ab8"), STEEL = dye("#c3cde2"), LEAF = dye("#7cc466"), CYAN = dye("#35e0ff"), PINK = dye("#ff5fc8"), LIME = dye("#b6ff5a");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
const then = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** Sides of round things. On a weak device they have fewer. */
let few = false;
const sides = (n: number) => (few ? Math.max(6, Math.round(n * 0.55)) : n);
const ball = (on: Sewing, at: Matrix4, r: V3, style: Style, nu = 18, nv = 10, e = 1) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** e; on.place(at).surface(sides(nu), sides(nv), (u, v) => { const a = u * 6.2832, b = v * Math.PI, s = p(Math.sin(b)); return { p: [p(Math.sin(a)) * s * r[0], p(Math.cos(b)) * r[1], p(Math.cos(a)) * s * r[2]], m: [a, b] }; }, style); };

/** A printer of the workshop: a frame with posts and neon on it, a plate, and a head with a rail that live.ts draws. The belly is open to the front. */
export type Frame = { w: number; d: number; low: number; high: number };
export const DESK: Frame = { w: 2.0, d: 1.7, low: 0.72, high: 2.34 }, TOWER: Frame = { w: 4, d: 3.4, low: 1.5, high: 8.6 };
export function printer(on: Sewing, at: Matrix4, f: Frame, color: readonly number[], neon: readonly number[]): void {
  const { w, d, low, high } = f, thick = w * 0.075; on.place(then(at, put(0, low / 2, 0))).block(w, low, d, w * 0.05, of(PRINT, WHITE)); on.place(then(at, put(0, low * 0.5, d / 2 + 0.01)), false).block(w * 0.56, low * 0.36, 0.06, 0.02, of(SMOOTH, NAVY)); for (const x of [-0.16, 0, 0.16]) on.place(then(at, put(x * w, low * 0.5, d / 2 + 0.05)), false).block(w * 0.07, w * 0.07, 0.06, 0.02, of(NEON, x < 0 ? CYAN : x > 0 ? PINK : LIME));
  for (const x of [-1, 1]) for (const z of [-1, 1]) on.place(then(at, put(x * (w / 2 - thick), (low + high) / 2, z * (d / 2 - thick))), false).block(thick * 1.5, high - low + 0.1, thick * 1.5, thick * 0.3, of(PRINT, color)); for (const x of [-1, 1]) on.place(then(at, put(x * (w / 2 - thick), (low + high) / 2, d / 2 - thick * 0.15)), false).block(thick * 0.35, (high - low) * 0.86, thick * 0.35, 0.01, of(NEON, neon));
  on.place(then(at, put(0, high + w * 0.07, 0)), false).block(w * 1.02, w * 0.14, d * 1.02, w * 0.04, of(PRINT, color)); on.place(then(at, put(0, low + 0.04, 0)), false).block(w * 0.78, 0.08, d * 0.80, 0.02, of(GLASS, dye("#7fd8ea")));
}
/** A spool that stands on its edge and looks to the middle. A weak device leaves out its back. */
function wheel(on: Sewing, at: Matrix4, r: number, color: readonly number[], cheek: readonly number[]): void {
  on.place(then(at, put(0, r, 0, 0, Math.PI / 2)), false).lathe([[r * 0.80, -r * 0.34], [r * 0.84, 0], [r * 0.80, r * 0.34]], sides(22), of(WOUND, color), (t, run) => [t, run]); for (const s of few ? [1] : [1, -1]) on.lathe(((few ? [[0.001, 0.44], [0.24, 0.44], [0.24, 0.40], [0.98, 0.40], [0.98, 0.32]] : [[0.001, 0.44], [0.24, 0.44], [0.24, 0.40], [0.98, 0.40], [1, 0.36], [0.98, 0.32], [0.70, 0.32]]) as P2[]).map(([x, y]): P2 => [x * r, y * r * s]), sides(22), (i) => of(SMOOTH, i < 2 ? NAVY : cheek)); for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + 0.3; on.place(then(at, put(Math.sin(a) * r * 0.60, r + Math.cos(a) * r * 0.60, r * 0.412, 0, Math.PI / 2)), false).lathe([[r * 0.17, 0], [0.001, 0.01]], sides(12), of(SMOOTH, color)); }
}
function mat(on: Sewing, at: Matrix4, n: number, to: number): void {
  for (const x of [-1.6, 1.6]) { on.place(then(at, put(x, 0.1, 0))).block(0.95, 0.2, 0.95, 0.05, of(PRINT, NAVY, n)); const many = few ? 18 : 34; on.place(at).tube(Array.from({ length: many }, (_, i): V3 => { const a = i / (many - 1) * Math.PI * (few ? 5 : 7); return [x + Math.cos(a) * 0.3, 0.2 + i / (many - 1) * 0.7, Math.sin(a) * 0.3]; }), 0.075, few ? 4 : 6, of(SMOOTH, MINT, n)); }
  on.place(then(at, put(0, 1.72, 0))).block(5.1, 1.7, 0.42, 0.16, of(PRINT, MINT, n)); for (const y of [0.92, 2.52]) on.place(then(at, put(0, y, 0))).block(5.3, 0.17, 0.54, 0.06, of(SMOOTH, WHITE, n));
  // Three arrows on both faces, to the jail.
  for (const s of [1, -1]) for (const x of [-1.4, 0, 1.4]) for (const y of [1, -1]) on.place(then(at, put(x, 1.72 + y * 0.22, s * 0.23, 0, 0, y * to * 0.75)), false).block(0.72, 0.16, 0.06, 0.02, of(SMOOTH, WHITE, n));
}
/** A rocket that is not finished yet: its nose is still missing, and one sees the honeycomb. */
function rocket(on: Sewing, at: Matrix4): void {
  on.place(at).lathe([[0.62, 0.7], [1.05, 1.5], [1.22, 2.6], [1.10, 3.9], [0.86, 4.7]], sides(26), (i) => of(PRINT, i === 1 ? SKY : WHITE)); on.place(then(at, put(0, 4.7, 0)), false).lathe([[0.86, 0], [0.001, 0.001]], sides(26), of(CUT, WHITE), (t, _r, r) => [Math.sin(t * 6.283) * r, Math.cos(t * 6.283) * r]);
  for (const a of [0.5, 2.6, 4.7]) on.place(then(at, put(Math.sin(a) * 1.2, 0.95, Math.cos(a) * 1.2, a)), false).block(0.22, 1.9, 1.15, 0.09, of(PRINT, LILAC)); on.place(then(at, put(0, 2.75, 1.12, 0, Math.PI / 2 - 0.05)), false).lathe([[0.48, -0.1], [0.48, 0.14], [0.36, 0.16], [0.34, 0.08], [0.001, 0.08]], sides(20), (i) => of(i > 2 ? GLASS : SMOOTH, i > 2 ? CYAN : LILAC)); on.place(at).lathe([[0.45, 0.1], [0.6, 0.75]], sides(16), of(SMOOTH, NAVY)); on.place(then(at, put(0, 0.05, 0))).lathe([[1.6, 0], [1.6, 0.1], [0.001, 0.1]], sides(26), of(PRINT, NAVY));
}
/** A round dinosaur with plates on its back, printed in one color from tail to nose. */
function dino(on: Sewing, at: Matrix4): void {
  const skin = of(PRINT, LEAF), pale = of(PRINT, LEMON); ball(on, then(at, put(0, 1.5, 0)), [0.95, 0.95, 1.25], skin, 22, 14); on.place(at).tube([[0, 2.0, 0.75], [0, 2.75, 1.05], [0, 3.35, 1.0]], (k) => 0.52 - 0.14 * k, sides(14), skin); ball(on, then(at, put(0, 3.62, 1.2)), [0.46, 0.42, 0.62], skin, 18, 12); on.place(at).tube([[0, 1.4, -0.8], [0, 1.0, -1.5], [0.2, 0.75, -2.0], [0.5, 0.85, -2.3]], (k) => 0.55 * (1 - k) + 0.06, sides(12), skin);
  for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.7]) on.place(then(at, put(x, 0, z))).lathe([[0.36, 0], [0.36, 0.2], [0.30, 1.1]], sides(14), skin); for (const [y, z, s] of [[2.55, -0.3, 1], [2.45, 0.25, 0.9], [2.2, -0.85, 0.8], [1.7, -1.3, 0.6], [3.0, 0.62, 0.7]] as const) on.place(then(at, put(0, y, z)), false).block(0.14, 0.62 * s, 0.5 * s, 0.05, pale);
  for (const s of [1, -1]) { ball(on, then(at, put(s * 0.36, 3.78, 1.42)), [0.13, 0.15, 0.12], of(SMOOTH, WHITE), 10, 6); ball(on, then(at, put(s * 0.42, 3.78, 1.51)), [0.06, 0.08, 0.05], of(SMOOTH, NAVY), 8, 5); } on.place(then(at, put(0, 0.05, 0))).lathe([[1.8, 0], [1.8, 0.1], [0.001, 0.1]], sides(26), of(PRINT, NAVY));
}
/** A twisted vase, the favorite of all printers. */
function vase(on: Sewing, at: Matrix4): void {
  const r = (y: number) => 0.62 + 0.52 * Math.sin(y * 2.1 + 0.5) ** 2; on.place(at).surface(sides(48), sides(18), (u, v) => { const a = u * 6.2832, y = v * 2.6, q = r(v) * (1 + 0.10 * Math.cos(a * 8 + v * 5)); return { p: [Math.sin(a) * q, y, Math.cos(a) * q], m: [a, y] }; }, of(PRINT, ROSE), [0, 1.3, 0]); on.place(then(at, put(0, 2.2, 0)), false).lathe([[0.9, 0], [0.001, 0.02]], sides(16), of(SMOOTH, NAVY));
}
/** Four wheels that turn in each other: here they stand still. A cube of gears on a foot. */
function cube(on: Sewing, at: Matrix4): void {
  on.place(then(at, put(0, 1.15, 0, 0.5))).block(1.7, 1.7, 1.7, 0.16, of(PRINT, SKY)); on.place(then(at, put(0, 0.12, 0))).block(1.5, 0.3, 1.5, 0.05, of(PRINT, NAVY));
  for (const [t, l] of [[0.5, 0], [0.5 + Math.PI / 2, 0], [0.5 - Math.PI / 2, 0], [0.5, -Math.PI / 2]] as const) { const g = then(at, put(0, 1.15, 0, t).multiply(new Matrix4().makeRotationX(l + Math.PI / 2))); on.place(then(g, put(0, 0.86, 0)), false).lathe([[0.60, 0], [0.60, 0.14], [0.24, 0.14], [0.24, 0.24], [0.001, 0.24]], sides(18), (i) => of(SMOOTH, i > 1 ? NAVY : LEMON)); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; on.place(then(g, put(Math.sin(a) * 0.64, 0.93, Math.cos(a) * 0.64, a)), false).block(0.17, 0.14, 0.2, 0.02, of(SMOOTH, LEMON)); } }
}
function stand(on: Sewing, x: number, z: number): void { on.place(put(x, 0, z)).lathe([[0.95, 0], [0.92, 0.10], [0.42, 0.16], [0.30, 0.22]], sides(22), (i) => of(i === 1 ? PRINT : SMOOTH, i === 1 ? WHITE : VIOLET)); }

export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let bounce = 0;
  for (const s of spec.solids) {
    const at = placeOf(s), left = s.pos[0] < 0;
    if (s.look === "desk") printer(on, at, DESK, left ? LILAC : LILAC, left ? CYAN : PINK); else if (s.look === "tower") printer(on, at, TOWER, left ? VIOLET : VIOLET, left ? CYAN : PINK); else if (s.look === "mat") mat(on, at, ++bounce, left ? 1 : -1); else if (s.look === "rocket") rocket(on, at); else if (s.look === "dino") dino(on, at); else if (s.look === "vase") vase(on, at); else if (s.look === "cube") cube(on, at);
  }
  for (const [x, , z] of STANDS) stand(on, x, z);
  // The edge of the plate: spools that stand side by side, and small prints between them.
  const n = 26, colors = [SKY, LEMON, MINT, ROSE, LILAC]; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.283, r = 1.55 + (i * 7 % 3) * 0.18; wheel(on, put(Math.sin(a) * RIM, 0, -Math.cos(a) * RIM, -a), r, colors[i % 5], i % 2 ? WHITE : NAVY); const b = i / n * 6.283, x = Math.sin(b) * (RIM - 1.7), z = -Math.cos(b) * (RIM - 1.7); if (i % 3 === 0) ball(on, put(x, 0.35, z), [0.45, 0.45, 0.45], of(PRINT, colors[(i + 2) % 5]), 12, 7); else if (i % 3 === 1) on.place(put(x, 0.4, z, b * 3)).block(0.8, 0.8, 0.8, 0.08, of(PRINT, colors[(i + 3) % 5])); else on.place(put(x, 0, z)).lathe([[0.55, 0], [0.42, 0.5], [0.12, 1.15], [0.001, 1.2]], 6, of(PRINT, colors[(i + 1) % 5])); }
  return on.done();
}
/** Large printers in the dark of the workshop, each with its neon and something that it works on. */
export function buildTown(low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let seed = 31; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, paints = [SKY, MINT, LILAC, ROSE, LEMON], neons = [CYAN, PINK, LIME];
  const many = low ? 9 : 15; for (let i = 0; i < many; i++) {
    const a = (i + 0.25 + roll() * 0.4) / many * 6.283, front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.3, r = 37 + roll() * 7, w = 7 + roll() * 2.5, h = front ? 5 : 9 + roll() * 7, at = put(Math.sin(a) * r, 0, -Math.cos(a) * r, -a + (roll() - 0.5) * 0.5), color = paints[i % 5], neon = neons[i % 3]; printer(on, at, { w, d: w * 0.8, low: 1.8, high: h }, i % 2 ? VIOLET : NAVY, neon);
    const top = 1.9 + (h - 3.4) * (0.35 + 0.4 * roll()), q = w * 0.24; if (i % 3 === 0) on.place(then(at, put(0, 1.9, 0)), false).lathe([[q, 0], [q * 1.25, top * 0.3], [q * 0.7, top * 0.7], [q, top]], sides(14), of(PRINT, color)); else if (i % 3 === 1) on.place(then(at, put(0, 1.9 + top / 2, 0, 0.6)), false).block(q * 1.7, top, q * 1.7, 0.3, of(PRINT, color)); else on.place(then(at, put(0, 1.9, 0)), false).lathe([[q * 1.3, 0], [q * 1.1, top * 0.5], [q * 0.5, top], [0.001, top]], 6, of(PRINT, color));
    on.place(then(at, put(0, 1.9 + top + 0.9, 0)), false).block(w * 0.8, 0.22, 0.3, 0.05, of(METAL, STEEL)); on.place(then(at, put(w * 0.12, 1.9 + top + 0.7, 0)), false).block(1, 1, 1, 0.15, of(SMOOTH, NAVY)); on.place(then(at, put(w * 0.12, 1.9 + top + 0.08, 0)), false).block(0.3, 0.2, 0.3, 0.05, of(NEON, neon));
  }
  return on.done();
}
