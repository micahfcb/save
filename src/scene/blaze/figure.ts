/**
 * The shape of Little Blaze: a short candle on a brass holder, and on it a flame with a face, two thin arms and a helmet that is too large for him. When he is out, a wet tuft of smoke sits there instead.
 * One draw call. The boss, his twin and the hero share it. What it is made of: paint.ts here, how it moves: rig.ts here. aKind.x: to which bone a point belongs. aKind.y: what it is made of.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";

export const BONE = { base: 0, flame: 1, armL: 2, foreL: 3, armR: 4, foreR: 5, helmet: 6, smoke: 7, /** Hero only: his cape, and the nozzle in his hand. */ cape: 8, nozzle: 9, count: 10 };
export const STUFF = { wax: 0, brass: 1, lacquer: 2, flame: 3, arm: 4, smoke: 5, cape: 6, dark: 7 };
/** The flame starts on the candle, so high. Its face is in the middle of it. */
export const WICK = 0.72, FACE = 1.30;
export const ARM = { at: [0.47, 1.12, 0.08] as V3, upper: 0.40, fore: 0.36 };
const WAX = dye("#f6e7c6"), BRASS = dye("#e8ab3e"), RED = dye("#cf231f"), ONE = [1, 1, 1], DARK = dye("#2a2730");

export function drawBlaze(fine: boolean, hero: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (fine ? many : Math.max(6, Math.round(many * (hero ? 0.56 : 0.68)))), st = (is: number, stuff: number, color: readonly number[] = ONE) => ({ is, dye: color, extra: stuff }), at = (x = 0, y = 0, z = 0) => on.place(new Matrix4().makeTranslation(x, y, z), false);
  const ball = (r: V3, c: V3, style: ReturnType<typeof st>, nu = 16, nv = 10) => on.surface(n(nu), n(nv), (u, v) => { const a = u * 6.2832, b = v * Math.PI, s = Math.sin(b); return { p: [c[0] + Math.sin(a) * s * r[0], c[1] + Math.cos(b) * r[1], c[2] + Math.cos(a) * s * r[2]], m: [a, b] }; }, style, c);
  const B = BONE.base; at();
  // The holder: a brass plate with a rolled edge, and a ring behind it for a finger.
  on.lathe([[0.001, 0.02], [0.50, 0.02], [0.72, 0.14], [0.78, 0.22], [0.74, 0.25], [0.66, 0.18], [0.46, 0.10], [0.40, 0.11]], n(30), st(B, STUFF.brass, BRASS)); on.lathe([[0.45, 0.10], [0.47, 0.30], [0.50, 0.33], [0.43, 0.35]], n(26), st(B, STUFF.brass, BRASS)); on.tube(Array.from({ length: n(16) }, (_, i): V3 => { const a = i / n(16) * 6.2832; return [0, 0.30 + Math.cos(a) * 0.17, -0.88 + Math.sin(a) * 0.17]; }), 0.045, n(7), st(B, STUFF.brass, BRASS), true);
  // The candle: soft edge, a bowl of melted wax on top, drops that ran down.
  on.lathe([[0.415, 0.12], [0.41, 0.58], [0.43, 0.70], [0.38, 0.755], [0.30, 0.72], [0.001, 0.68]], n(26), st(B, STUFF.wax, WAX)); for (const [a, long, w] of [[0.55, 0.34, 0.09], [1.0, 0.18, 0.07], [2.3, 0.42, 0.10], [3.3, 0.24, 0.08], [4.4, 0.38, 0.09], [5.6, 0.22, 0.08]] as const) ball([w, long / 2 + 0.05, w * 0.75], [Math.sin(a) * 0.415, 0.72 - long / 2, Math.cos(a) * 0.415], st(B, STUFF.wax, WAX), 9, 7); on.tube([[0, 0.66, 0], [0.01, 0.84, 0]], 0.035, 6, st(B, STUFF.dark, DARK));
  // The flame: a drop with three soft folds, its tip bends back. aMeter: round it, and up from 0 to 1.
  const F = BONE.flame, line: P2[] = [[0.10, 0], [0.34, 0.07], [0.50, 0.17], [0.575, 0.30], [0.555, 0.43], [0.46, 0.56], [0.34, 0.68], [0.22, 0.80], [0.11, 0.91], [0.0, 1]], wide = (v: number) => { let i = 0; while (i < line.length - 2 && line[i + 1][1] < v) i++; const [a, b] = [line[i], line[i + 1]], k = (v - a[1]) / (b[1] - a[1]), s = k * k * (3 - 2 * k) * 0.5 + k * 0.5; return a[0] + (b[0] - a[0]) * s; };
  on.surface(n(34), n(26), (u, v) => { const a = u * 6.2832, r = wide(v) * (1 + (0.02 + 0.13 * v) * Math.cos(a * 3 + 3.14 + v * 2.4)); return { p: [Math.sin(a) * r, v * 1.86, Math.cos(a) * r * 0.94 - v ** 3 * 0.20], m: [u, v] }; }, st(F, STUFF.flame), [0, 0.6, 0]);
  // Two small tongues at the sides of his head, like hair.
  for (const s of [1, -1]) on.surface(n(12), n(9), (u, v) => { const a = u * 6.2832, r = 0.17 * Math.sin(Math.min(1, v * 1.15 + 0.25) * 2.75) * (1 - v * v * 0.75); return { p: [s * (0.36 + 0.30 * Math.sin(v * 1.9)) + Math.sin(a) * r, 0.52 + v * 0.72, Math.cos(a) * r - 0.06], m: [u, 0.35 + v * 0.55] }; }, st(F, STUFF.flame), [s * 0.5, 0.8, -0.06]);
  // Arms of fire with round hands.
  for (const s of [1, -1]) { const up = s > 0 ? BONE.armL : BONE.armR, fore = s > 0 ? BONE.foreL : BONE.foreR; on.surface(n(9), 5, (u, v) => { const a = u * 6.2832, r = 0.115 - 0.035 * v; return { p: [Math.sin(a) * r, -v * ARM.upper, Math.cos(a) * r], m: [u, v] }; }, st(up, STUFF.arm), [0, -0.2, 0]); on.surface(n(9), 4, (u, v) => { const a = u * 6.2832, r = 0.080 + 0.01 * v; return { p: [Math.sin(a) * r, -v * ARM.fore, Math.cos(a) * r], m: [u, 1 + v] }; }, st(fore, STUFF.arm), [0, -0.2, 0]); ball([0.080, 0.080, 0.080], [0, 0, 0], st(fore, STUFF.arm), 8, 6); ball([0.150, 0.150, 0.135], [0, -ARM.fore - 0.08, 0], st(fore, STUFF.arm), 14, 9); ball([0.06, 0.10, 0.06], [-s * 0.13, -ARM.fore - 0.03, 0.05], st(fore, STUFF.arm), 8, 6); }
  // His helmet. It has a hole on top for the tip of the flame.
  at(); const H = BONE.helmet, r = 0.52, lac = st(H, STUFF.lacquer, RED), gold = st(H, STUFF.brass, BRASS); on.surface(n(30), 3, (u, v) => { const a = u * 6.2832, back = 1 + 0.20 * Math.max(0, -Math.cos(a)), q = (0.98 + v * 0.44 * back) * r; return { p: [Math.sin(a) * q, (0.05 - 0.10 * v * v - 0.10 * v * Math.max(0, -Math.cos(a))) * r + 0.02, Math.cos(a) * q], m: [u, v] }; }, lac, [0, -2, 0]); on.lathe([[r * 1.0, 0], [r * 0.97, r * 0.42], [r * 0.78, r * 0.78], [r * 0.40, r * 0.98], [r * 0.36, r * 1.04], [r * 0.30, r * 0.96]], n(28), (i) => (i > 2 ? gold : lac)); on.lathe([[r * 1.03, 0.01], [r * 1.04, r * 0.16], [r * 1.0, r * 0.17]], n(28), gold);
  for (const a of [0, 2.094, 4.189]) on.place(new Matrix4().makeRotationY(a + 1.047), false).tube([[0, r * 0.20, r * 1.0], [0, r * 0.60, r * 0.92], [0, r * 0.92, r * 0.56]], 0.035, 5, lac);
  // The badge with the star of the team stands up in front.
  star(on, new Matrix4().makeRotationX(-0.22).setPosition(0, r * 0.55, r * 1.02), 0.25, gold, st(H, STUFF.lacquer, WAX));
  // Smoke: a sulking cloud with a curl on top.
  at(); const S = st(BONE.smoke, STUFF.smoke); ball([0.46, 0.38, 0.40], [0, 0.40, 0], S, 24, 16); ball([0.26, 0.22, 0.24], [-0.34, 0.24, -0.06], S, 12, 8); ball([0.28, 0.22, 0.25], [0.34, 0.22, -0.04], S, 12, 8); ball([0.24, 0.20, 0.22], [0.08, 0.72, -0.10], S, 12, 8); on.tube(Array.from({ length: n(14) }, (_, i): V3 => { const k = i / (n(14) - 1), a = k * 5.2; return [0.06 + Math.sin(a) * 0.14 * (1 - k * 0.5), 0.82 + k * 0.30 + (1 - Math.cos(a)) * 0.05, -0.10]; }), (k) => 0.10 * (1 - k * 0.7), n(7), S);
  if (hero) heroOnly(on, n, st);
  return on.done();
}
/** A star with five points, thick in its middle, in a round field. It looks along +z. */
function star(on: Sewing, m: Matrix4, r: number, gold: { is: number; dye: readonly number[]; extra: number }, field: typeof gold): void {
  on.place(m.clone().multiply(new Matrix4().makeRotationX(Math.PI / 2)), false).lathe([[r * 1.12, -0.03], [r * 1.12, 0.02], [r * 0.98, 0.035], [0.001, 0.035]], 16, (i) => (i < 2 ? gold : field)); on.place(m, false).surface(10, 1, (u, v) => { const i = Math.round(u * 10), a = u * 6.2832, q = (i % 2 ? 0.44 : 0.96) * r * (1 - v); return { p: [Math.sin(a) * q, Math.cos(a) * q, 0.04 + 0.05 * v], m: [u, v] }; }, gold, [0, 0, -1]);
}
function heroOnly(on: Sewing, n: (many: number) => number, st: (is: number, stuff: number, color?: readonly number[]) => { is: number; dye: readonly number[]; extra: number }): void {
  on.place(new Matrix4(), false).surface(n(14), n(10), (u, v) => { const x = u - 0.5, w = 0.80 + 0.70 * v; return { p: [x * w, -v * 1.12, 0.22 * Math.cos(x * 3.1) - 0.22], m: [x * w, v] }; }, st(BONE.cape, STUFF.cape, dye("#2f73d8")), [0, -0.5, 2]);
  const N = BONE.nozzle; on.place(new Matrix4().makeRotationX(Math.PI / 2), false).lathe([[0.001, -0.22], [0.11, -0.22], [0.12, 0.02], [0.085, 0.06], [0.065, 0.36], [0.10, 0.39], [0.10, 0.47], [0.05, 0.47], [0.001, 0.40]], n(14), (i) => (i < 2 ? st(N, STUFF.lacquer, dye("#2f73d8")) : i > 6 ? st(N, STUFF.dark, DARK) : st(N, STUFF.brass, BRASS)));
}
