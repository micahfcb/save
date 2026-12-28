/** Everything that stands in the fire station: the big ladder truck, coats, a kennel, boots, the pole with its loft, the bell, and rolled hoses. And what stands far behind: a pumper, ladders, pillars. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { LOFT, POLE } from "../../../worlds/firehouse.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { HALL } from "./hall.ts";
import { BEACON, CLOTH, GLASS, HOSE, LACQUER, LAMP, METAL, PLUSH, RUBBER, SHUTTER, WOOD } from "./stuff.ts";

export const RED = dye("#c41f1c"), CREAM = dye("#f2e3c4"), CHROME = dye("#dfe5ec"), BRASS = dye("#e5ab3f"), BLACK = dye("#26242b"), OAK = dye("#a96c3a"), DARK = dye("#6d4027"), YELLOW = dye("#f0b429"), NAVY = dye("#22386b"), GREEN = dye("#1d5c58"), WHITE = dye("#f7f1e6"), GLOW = dye("#ffe2a0"), BLUE = dye("#2c7cf0"), CANVAS = dye("#e8d9b5"), ROSE = dye("#e58a94");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
export const then = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** Sides of round things. On a weak device they have fewer. */
let few = false;
const sides = (n: number) => (few ? Math.max(6, Math.round(n * 0.5)) : n);
export const ball = (on: Sewing, at: Matrix4, r: V3, style: Style, nu = 18, nv = 10, e = 1) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** e; on.place(at).surface(sides(nu), sides(nv), (u, v) => { const a = u * 6.2832, b = v * Math.PI, s = p(Math.sin(b)); return { p: [p(Math.sin(a)) * s * r[0], p(Math.cos(b)) * r[1], p(Math.cos(a)) * s * r[2]], m: [a * r[0], b * r[1]] }; }, style); };
const box = (on: Sewing, at: Matrix4, x: number, y: number, z: number, w: number, h: number, d: number, edge: number, style: Style, grounded = false) => on.place(then(at, put(x, y, z)), grounded).block(w, h, d, edge, style);
/** A round disc or drum that looks along +z. */
const disc = (on: Sewing, at: Matrix4, x: number, y: number, z: number, line: readonly P2[], n: number, style: Style | ((i: number) => Style)) => on.place(then(at, put(x, y, z, 0, Math.PI / 2)), false).lathe(line, sides(n), style);

function wheel(on: Sewing, at: Matrix4, x: number, z: number, r: number): void {
  const s = Math.sign(x), hub = then(at, new Matrix4().makeRotationZ(-s * Math.PI / 2).setPosition(x, r, z)); on.place(hub).lathe([[r * 0.6, 0.30], [r * 0.92, 0.27], [r, 0.16], [r, -0.16], [r * 0.9, -0.28]], sides(22), of(RUBBER, BLACK)); on.place(hub, false).lathe([[0.001, 0.37], [r * 0.16, 0.36], [r * 0.24, 0.25], [r * 0.52, 0.22], [r * 0.62, 0.31]], sides(18), (i) => of(i === 2 ? LACQUER : METAL, i === 2 ? RED : CHROME));
}
/** The ladder: two rails and rungs, from z 0 to `long`, on its foot. */
function ladder(on: Sewing, at: Matrix4, long: number, wide: number, rungs: number, color: readonly number[]): void {
  for (const x of [-1, 1]) { on.place(then(at, put(x * wide / 2, 0, long / 2)), false).block(0.13, 0.24, long, 0.03, of(LACQUER, color)); if (!few) on.place(then(at, put(x * wide / 2, 0.42, long / 2)), false).block(0.08, 0.08, long, 0.02, of(METAL, CHROME)); } const n = few ? Math.ceil(rungs / 2) : rungs; for (let i = 0; i < n; i++) on.place(then(at, put(0, 0, (i + 0.5) / n * long)), false).block(wide, 0.09, 0.11, 0.02, of(METAL, CHROME));
}
/** The ladder truck. Its nose has a face: two large lamps and a grille that smiles. 3.6 m wide, 10 m long, its front at z 5. */
function truck(on: Sewing, at: Matrix4, high: boolean): void {
  const red = of(LACQUER, RED), cream = of(LACQUER, CREAM), chrome = of(METAL, CHROME), brass = of(METAL, BRASS), dark = of(RUBBER, BLACK), b = (x: number, y: number, z: number, w: number, h: number, d: number, e: number, st: Style, g = false) => box(on, at, x, y, z, w, h, d, e, st, g);
  b(0, 0.72, -0.1, 2.9, 0.36, 9.3, 0.06, dark, true); for (const s of [1, -1]) for (const z of [3.1, -1.75, -3.45]) wheel(on, at, s * 1.52, z, 0.72);
  // The body with its chrome doors, a cream line all round, steps at the back.
  b(0, 1.86, -1.75, 3.34, 1.7, 6.1, 0.16, red); b(0, 2.38, -1.75, 3.44, 0.22, 6.16, 0.05, cream); b(0, 2.78, -1.75, 3.16, 0.24, 5.9, 0.06, chrome); for (const s of [1, -1]) for (const z of few ? [-0.1, -2.6] : [0.4, -1.1, -2.6, -4.05]) b(s * 1.66, 1.68, z, 0.10, 1.05, few ? 2.2 : 1.26, 0.03, of(SHUTTER, CHROME)); b(0, 0.92, -4.86, 3.3, 0.16, 0.5, 0.04, chrome);
  // Wheel arches.
  for (const s of [1, -1]) for (const [z, r] of [[3.1, 0.92], [-2.6, 1.0]] as const) on.place(then(at, put(s * 1.60, 0.74, z, 0, 0, 0)), false).surface(sides(14), 1, (u, v) => { const a = (u - 0.5) * 3.14, l = z > 0 ? 1 : 1.75; return { p: [s * (v - 0.5) * 0.34, Math.cos(a) * r, Math.sin(a) * r * l], m: [u, v] }; }, chrome, [0, 0, 0]);
  // The cabin: round corners, large panes, a cream roof.
  b(0, 1.72, 2.65, 3.34, 1.45, 2.9, 0.30, red); b(0, 2.92, 2.42, 3.0, 1.15, 2.2, 0.28, red); b(0, 3.56, 2.42, 3.2, 0.26, 2.45, 0.12, cream); b(0, 2.94, 3.50, 2.62, 0.82, 0.10, 0.05, of(GLASS, dye("#355a78"))); b(0, 2.94, 3.55, 0.10, 0.9, 0.06, 0.02, cream); for (const s of [1, -1]) { b(s * 1.49, 2.96, 2.55, 0.06, 0.74, 1.4, 0.03, of(GLASS, dye("#355a78"))); b(s * 1.67, 1.75, 2.2, 0.06, 0.9, 0.05, 0.02, cream); b(s * 1.69, 1.95, 1.75, 0.06, 0.07, 0.34, 0.02, chrome); b(s * 1.72, 2.78, 3.55, 0.10, 0.52, 0.30, 0.04, chrome); b(s * 1.62, 2.38, 2.65, 0.10, 0.16, 2.8, 0.04, cream); }
  // The nose.
  b(0, 1.52, 4.30, 2.7, 1.10, 1.0, 0.26, red); b(0, 2.12, 4.24, 2.2, 0.20, 0.8, 0.08, red); on.place(then(at, put(0, 1.42, 4.80)), false).surface(sides(16), 3, (u, v) => { const x = (u - 0.5) * 1.5; return { p: [x, 0.20 * (x / 0.75) ** 2 - 0.12 + (v - 0.5) * 0.62, 0.03 - 0.10 * (x / 0.75) ** 2], m: [u * 4, x * 1.02] }; }, of(SHUTTER, CHROME), [0, 0, -1]);
  for (const s of [1, -1]) { disc(on, at, s * 1.02, 1.74, 4.70, [[0.26, -0.2], [0.44, 0], [0.44, 0.14], [0.36, 0.20]], 22, chrome); disc(on, at, s * 1.02, 1.74, 4.86, [[0.36, 0], [0.22, 0.07], [0.001, 0.09]], 18, of(LAMP, GLOW)); disc(on, at, s * 1.40, 1.12, 4.62, [[0.16, 0], [0.16, 0.12], [0.001, 0.14]], 10, of(LAMP, dye("#ffb54a"))); }
  b(0, 0.84, 4.82, 3.3, 0.26, 0.30, 0.10, chrome); on.place(then(at, put(0, 2.24, 4.52)), false).lathe([[0.19, 0], [0.16, 0.14], [0.10, 0.22], [0.001, 0.25]], sides(16), brass);
  // Slow blue lamps on the roof.
  b(0, 3.76, 2.95, 2.5, 0.14, 0.5, 0.05, chrome); for (const s of [1, -1]) on.place(then(at, put(s * 0.92, 3.82, 2.95)), false).lathe([[0.27, 0], [0.27, 0.22], [0.20, 0.36], [0.001, 0.42]], sides(18), of(BEACON, BLUE, s > 0 ? 0 : 3.1416));
  // Round gauges at the side.
  if (high) for (const s of [1, -1]) { const side = then(at, put(s * 1.70, 0, 1.0, s * Math.PI / 2)); for (const [x, y] of [[-0.22, 2.0], [0.22, 2.0], [0, 1.62]]) { disc(on, side, x, y, 0.02, [[0.16, 0], [0.16, 0.06], [0.13, 0.07]], 14, brass); disc(on, side, x, y, 0.07, [[0.13, 0], [0.001, 0.01]], 14, of(LAMP, dye("#d8cfae"))); } }
  // On top: a turning table, and the long ladder that lies over the cabin.
  on.place(then(at, put(0, 2.88, -3.3)), false).lathe([[1.15, 0], [1.15, 0.24], [0.8, 0.34], [0.7, 0.62], [0.001, 0.66]], sides(24), (i) => of(i < 2 ? METAL : LACQUER, i < 2 ? CHROME : RED)); ladder(on, then(at, put(0, 3.62, -3.9, 0, -0.085)), 8.9, 1.25, 20, WHITE); if (high) ladder(on, then(at, put(0, 3.86, -3.7, 0, -0.085)), 7.2, 0.92, 16, WHITE);
}
/** A helmet with a wide brim and a badge. Its middle is at its brim. */
export function helmet(on: Sewing, at: Matrix4, r: number, color: readonly number[], n = 16): void {
  on.place(at, false).lathe([[r * 1.42, -0.03 * r], [r * 1.38, 0.05 * r], [r * 1.0, 0.16 * r], [r * 0.95, 0.5 * r], [r * 0.62, 0.92 * r], [r * 0.001, 1.04 * r]], sides(n), of(LACQUER, color)); on.place(then(at, put(0, r * 0.5, 0)), false).block(r * 0.16, r * 1.2, r * 1.75, r * 0.05, of(LACQUER, color)); disc(on, at, 0, r * 0.46, r * 0.92, [[r * 0.34, 0], [r * 0.30, r * 0.07], [0.001, r * 0.09]], 8, of(METAL, BRASS));
}
/** A yellow coat on its hook, with silver bands. */
function coat(on: Sewing, at: Matrix4): void { for (const [y0, y1, w0, w1, c] of [[0, 0.32, 0.50, 0.48, YELLOW], [0.32, 0.46, 0.48, 0.47, WHITE], [0.46, 1.42, 0.47, 0.34, YELLOW]] as const) on.place(at, false).surface(sides(14), 3, (u, v) => { const a = u * 6.2832, w = w0 + (w1 - w0) * v; return { p: [Math.sin(a) * w * (1 + 0.05 * Math.cos(a * 7)), y0 + (y1 - y0) * v, Math.cos(a) * w * 0.44 * (1 + 0.16 * Math.cos(a * 7))], m: [a * 0.5, v] }; }, of(CLOTH, c), [0, 0.7, 0]); for (const s of [1, -1]) on.place(at, false).tube([[s * 0.26, 1.32, 0], [s * 0.50, 0.95, 0.06], [s * 0.52, 0.48, 0.10]], (k) => 0.15 - 0.02 * k, sides(10), of(CLOTH, YELLOW)); }
function boots(on: Sewing, at: Matrix4, color: readonly number[]): void { for (const s of [1, -1]) { on.place(then(at, put(s * 0.18, 0, 0))).lathe([[0.15, 0.02], [0.14, 0.42], [0.16, 0.44], [0.12, 0.44]], sides(12), of(RUBBER, color)); ball(on, then(at, put(s * 0.18, 0.11, 0.14)), [0.15, 0.12, 0.24], of(RUBBER, color), 12, 7); } }
function lockers(on: Sewing, at: Matrix4): void {
  const n = 4, w = 6.4 / n; box(on, at, 0, 0.14, 0, 6.4, 0.28, 1.3, 0.04, of(WOOD, DARK), true); box(on, at, 0, 3.42, 0, 6.5, 0.28, 1.36, 0.06, of(LACQUER, RED)); box(on, at, 0, 1.8, -0.58, 6.3, 3.1, 0.12, 0.03, of(LACQUER, GREEN)); for (let i = 0; i <= n; i++) box(on, at, -3.14 + i * (6.28 / n), 1.8, 0, 0.14, 3.0, 1.28, 0.03, of(LACQUER, RED)); box(on, at, 0, 2.72, 0, 6.3, 0.10, 1.2, 0.02, of(LACQUER, CREAM));
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; coat(on, then(at, put(x, 1.16, 0.02))); helmet(on, then(at, put(x, 2.84, 0.14, 0.12 * (i - 1.5))), 0.40, i === 2 ? YELLOW : RED, 16); boots(on, then(at, put(x, 0.28, 0.18)), i % 2 ? YELLOW : NAVY); }
}
/** The dog of the station: plush with black spots. He sits in the door of his house and wears a small helmet. */
function dog(on: Sewing, at: Matrix4): void {
  const fur = of(PLUSH, WHITE, 1), plain = of(PLUSH, WHITE), black = of(PLUSH, dye("#38323a")); ball(on, then(at, put(0, 0.52, 0)), [0.40, 0.52, 0.42], fur, 18, 12); ball(on, then(at, put(0, 1.22, 0.12)), [0.42, 0.38, 0.40], fur, 20, 12); ball(on, then(at, put(0, 1.10, 0.48)), [0.20, 0.16, 0.18], plain, 12, 8); ball(on, then(at, put(0, 1.18, 0.65)), [0.085, 0.065, 0.06], of(RUBBER, BLACK), 10, 6);
  for (const s of [1, -1]) { ball(on, then(at, put(s * 0.42, 1.10, 0.06, 0, 0, s * 0.35)), [0.10, 0.32, 0.17], black, 12, 8); ball(on, then(at, put(s * 0.16, 1.30, 0.47)), [0.055, 0.075, 0.05], of(RUBBER, BLACK), 8, 6); ball(on, then(at, put(s * 0.18, 0.32, 0.36)), [0.13, 0.34, 0.14], plain, 10, 8); ball(on, then(at, put(s * 0.19, 0.09, 0.46)), [0.15, 0.09, 0.20], plain, 10, 6); } on.place(then(at, put(0, 0.88, 0.05)), false).lathe([[0.30, 0.05], [0.34, 0], [0.30, -0.06]], sides(16), of(LACQUER, RED)); disc(on, at, 0, 0.80, 0.38, [[0.08, 0], [0.001, 0.03]], 10, of(METAL, BRASS)); helmet(on, then(at, put(0.05, 1.50, 0.08, 0, 0, -0.16)), 0.27, RED, 14);
}
function kennel(on: Sewing, at: Matrix4): void {
  const w = 2.2, wood = of(LACQUER, CREAM); for (const s of [1, -1]) { box(on, at, s * (w / 2 - 0.06), 0.85, -0.25, 0.14, 1.5, 1.9, 0.03, wood); on.place(then(at, put(s * 0.66, 2.02, -0.25, 0, 0, -s * 0.72)), false).block(1.75, 0.16, 2.3, 0.05, of(LACQUER, RED)); } box(on, at, 0, 0.08, -0.1, w + 0.2, 0.16, 2.3, 0.04, of(WOOD, DARK), true);
  // The front: from the edge of the round door (IN) to the outline of the house (OUT). Behind it, it is dark.
  const IN: P2[] = [[-0.6, 0], [-0.6, 0.75], [-0.42, 1.17], [0, 1.35], [0.42, 1.17], [0.6, 0.75], [0.6, 0]], OUT: P2[] = [[-1.1, 0], [-1.1, 0.9], [-1.1, 1.5], [0, 2.38], [1.1, 1.5], [1.1, 0.9], [1.1, 0]];
  on.place(then(at, put(0, 0.12, 0.70)), false).surface(6, 1, (u, v) => { const i = Math.min(5, Math.max(0, Math.floor(u * 6))), k = u * 6 - i, mid = (l: P2[], n: 0 | 1) => l[i][n] + (l[i + 1][n] - l[i][n]) * k; return { p: [mid(IN, 0) * (1 - v) + mid(OUT, 0) * v, mid(IN, 1) * (1 - v) + mid(OUT, 1) * v, 0], m: [u, v] }; }, wood, [0, 0.7, -2]); box(on, at, 0, 0.95, -1.12, 2.1, 1.6, 0.1, 0.02, of(RUBBER, BLACK));
  dog(on, then(at, put(0, 0.16, 0.62))); ball(on, then(at, put(0.98, 0.12, 1.15)), [0.30, 0.12, 0.30], of(LACQUER, BLUE), 14, 6);
}
function bench(on: Sewing, at: Matrix4): void {
  box(on, at, 0, 0.72, 0.1, 4.4, 0.16, 1.1, 0.05, of(WOOD, OAK)); for (const x of [-1.8, 1.8]) box(on, at, x, 0.34, 0.1, 0.22, 0.68, 0.95, 0.04, of(WOOD, DARK), true); for (const y of [1.35, 1.75]) box(on, at, 0, y, -0.55, 4.4, 0.26, 0.10, 0.03, of(WOOD, OAK)); for (const x of [-1.9, 1.9]) box(on, at, x, 1.1, -0.6, 0.16, 2.2, 0.16, 0.03, of(WOOD, DARK)); box(on, at, 0, 2.1, -0.58, 4.4, 0.12, 0.14, 0.03, of(METAL, BRASS));
  for (const [x, c] of [[-1.55, YELLOW], [0.1, NAVY]] as const) boots(on, then(at, put(x, 0.80, 0.05, 0.15)), c); helmet(on, then(at, put(1.45, 0.84, 0.1, 0.4)), 0.42, YELLOW, 18); ball(on, then(at, put(0.85, 0.96, 0.15)), [0.16, 0.16, 0.16], of(LACQUER, RED), 12, 8);
}
/** The brass pole, the round loft from which one slides down, and a red cushion. */
function pole(on: Sewing, at: Matrix4): void {
  on.place(at, false).lathe([[0.15, 0.2], [0.15, HALL.high]], sides(18), of(METAL, BRASS)); on.place(at).lathe([[1.25, 0.02], [1.30, 0.16], [1.15, 0.30], [0.34, 0.24]], sides(26), of(CLOTH, RED)); on.place(at, false).lathe([[0.36, 0.24], [0.30, 0.44], [0.16, 0.5]], sides(16), of(METAL, BRASS));
  const y = LOFT + 1.9; on.place(at, false).lathe([[0.75, y], [0.75, y - 0.22], [2.75, y - 0.22], [2.85, y - 0.1], [2.75, y], [0.75, y]], sides(34), (i) => (i === 1 ? of(LACQUER, CREAM) : i === 0 ? of(METAL, BRASS) : i === 4 ? of(WOOD, OAK) : of(LACQUER, RED))); for (const h of few ? [1.0] : [0.55, 1.0]) on.place(at, false).tube(Array.from({ length: sides(30) }, (_, i): V3 => { const a = 0.5 + i / (sides(30) - 1) * 5.3; return [Math.sin(a) * 2.6, y + h, Math.cos(a) * 2.6]; }), 0.055, 5, of(METAL, BRASS)); for (let i = 0; i < 7; i++) { const a = 0.5 + i / 6 * 5.3; on.place(then(at, put(Math.sin(a) * 2.6, y, Math.cos(a) * 2.6)), false).lathe([[0.05, 0], [0.05, 1.0]], 5, of(METAL, BRASS)); }
  for (const a of [1, 3.1, 5.2]) on.place(then(at, put(Math.sin(a) * 2.5, y, Math.cos(a) * 2.5)), false).lathe([[0.06, 0], [0.06, HALL.high - y]], 5, of(METAL, CHROME));
}
function bell(on: Sewing, at: Matrix4): void {
  on.place(at).lathe([[0.86, 0], [0.86, 0.2], [0.62, 0.30], [0.001, 0.3]], sides(20), of(WOOD, DARK)); for (const s of [1, -1]) { box(on, at, s * 0.68, 1.7, 0, 0.16, 2.9, 0.20, 0.04, of(LACQUER, RED)); ball(on, then(at, put(s * 0.68, 3.22, 0)), [0.15, 0.15, 0.15], of(METAL, BRASS), 10, 7); } box(on, at, 0, 3.05, 0, 1.4, 0.16, 0.20, 0.04, of(LACQUER, RED)); on.place(then(at, put(0, 1.95, 0)), false).lathe([[0.66, 0], [0.60, 0.10], [0.44, 0.42], [0.36, 0.72], [0.18, 0.92], [0.001, 0.96]], sides(26), of(METAL, BRASS)); ball(on, then(at, put(0, 1.93, 0)), [0.13, 0.15, 0.13], of(METAL, BRASS), 10, 7); on.place(at, false).tube([[0, 1.8, 0], [0.02, 1.3, 0.03], [0, 0.9, 0]], 0.035, 5, of(CLOTH, WHITE)); ball(on, then(at, put(0, 0.85, 0)), [0.08, 0.10, 0.08], of(LACQUER, RED), 8, 6);
}
/** Four turns of hose on each other, and its brass end on top. */
function coil(on: Sewing, at: Matrix4, n: number): void {
  const line: P2[] = [], rows = few ? 3 : 4, r = 1.36 / rows / 2; for (let i = 0; i < rows; i++) for (let k = 0; k <= 4; k++) { const a = -1.25 + k / 4 * 2.5; line.push([1.02 + Math.cos(a) * r * 1.3, r + i * r * 2 + Math.sin(a) * r]); } line.push([0.95, rows * 2 * r], [0.62, rows * 2 * r - 0.05], [0.5, 0.35]); on.place(at).lathe(line, sides(26), of(HOSE, CANVAS, n), (t, run) => [t * 6, run / (r * 2.5) * 0.98 + 0.05]);
  on.place(then(at, put(0.72, 1.5, 0, 0.5, 0, 1.2)), false).lathe([[0.14, -0.3], [0.14, 0.15], [0.20, 0.17], [0.20, 0.32], [0.10, 0.34]], sides(14), of(METAL, BRASS));
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let coils = 0;
  for (const s of spec.solids) {
    const at = placeOf(s); if (s.look === "truck") truck(on, at, !low); else if (s.look === "lockers") lockers(on, at); else if (s.look === "kennel") kennel(on, at); else if (s.look === "bench") bench(on, at); else if (s.look === "pole") pole(on, put(POLE[0], 0, POLE[2])); else if (s.look === "bell") bell(on, at); else if (s.look === "coil") coil(on, at, ++coils);
  }
  return on.done();
}
/** Behind the round where one plays: pillars before the walls, a small pumper, ladders that lean, buckets and cones. */
export function buildRing(low: boolean): BufferGeometry {
  few = low; const on = new Sewing(), at = (deg: number, r: number, turn = 0) => { const a = deg / 57.2958; return put(Math.sin(a) * r, 0, -Math.cos(a) * r, -a + turn); };
  for (let i = 0; i < 10; i++) { const p = at(18 + i * 36, HALL.r - 1.6); on.place(p).lathe([[0.75, 0], [0.75, 0.5], [0.52, 0.7], [0.46, HALL.high - 1.6], [0.62, HALL.high - 1.4], [0.80, HALL.high - 0.7], [0.80, HALL.high]], sides(16), (k) => of(k < 2 || k > 4 ? METAL : LACQUER, k < 2 || k > 4 ? BRASS : CREAM)); }
  // The pumper stands in its door on the right, and looks in.
  { const p = at(108, 26); box(on, p, 0, 1.7, -0.6, 3, 1.9, 5, 0.25, of(LACQUER, RED)); box(on, p, 0, 2.95, 0.4, 2.7, 1.0, 1.9, 0.25, of(LACQUER, CREAM)); box(on, p, 0, 2.95, 1.35, 2.3, 0.7, 0.08, 0.03, of(GLASS, dye("#355a78"))); box(on, p, 0, 0.85, 1.95, 3.1, 0.24, 0.3, 0.08, of(METAL, CHROME)); box(on, p, 0, 1.5, 1.92, 1.1, 0.5, 0.08, 0.02, of(SHUTTER, CHROME)); for (const s of [1, -1]) { disc(on, p, s * 1.0, 1.75, 1.92, [[0.34, -0.1], [0.34, 0.08], [0.26, 0.12], [0.001, 0.14]], 18, (i) => of(i < 2 ? METAL : LAMP, i < 2 ? CHROME : GLOW)); wheel(on, p, s * 1.4, 0.9, 0.62); wheel(on, p, s * 1.4, -2.2, 0.62); } on.place(then(p, put(0, 3.45, 0.6)), false).lathe([[0.24, 0], [0.24, 0.2], [0.17, 0.33], [0.001, 0.38]], sides(14), of(BEACON, BLUE, 1.6)); }
  for (const d of [72, 216, 288]) { const p = then(at(d + 9, 28.6), put(0, 0.05, 0, 0, -1.2)); ladder(on, p, 7.6, 0.9, 14, OAK); }
  for (const [d, r] of [[24, 25], [52, 26], [140, 25.5], [158, 26], [198, 26], [236, 25.6], [262, 26.4], [330, 25.4]] as const) { const p = at(d, r), k = Math.round(d) % 3; if (k === 0) { on.place(p).lathe([[0.42, 0], [0.55, 0.9], [0.60, 0.92], [0.60, 1.0], [0.50, 1.0], [0.42, 0.4], [0.001, 0.4]], sides(18), of(LACQUER, RED)); } else if (k === 1) on.place(p).lathe([[0.62, 0], [0.62, 0.1], [0.40, 0.12], [0.30, 0.5], [0.22, 0.8], [0.08, 1.3], [0.001, 1.32]], sides(16), (i) => of(RUBBER, i === 3 ? WHITE : i < 2 ? BLACK : BLUE)); else coil(on, p, 0); }
  return on.done();
}
