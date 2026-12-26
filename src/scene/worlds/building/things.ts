/** Everything that stands on the sand, the painted rim of the table, and the toy town behind it. Two meshes. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../felt/shape.ts";
import { CREAM, DARKWOOD, INK, LEAF, MUSTARD, PLUM, RAW, RIM, ROSE, SAND, SKY, STEEL, TEAL } from "./light.ts";
import { BRICK, GUM, HEAP, LAMP, METAL, PAINT, PLANK } from "./stuff.ts";

const CLAY = dye("#c98f78"), CONCRETE = dye("#b9b3c2"), GLOW = dye("#ffcf7a"), WHITE = dye("#fbf4e4");
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
const then = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** A solid's turn is a heading. Its front looks along +z here. */
const placeOf = (s: Solid) => put(s.pos[0], 0, s.pos[2], -s.turn);
/** Sides of round things. On a weak device they have fewer. From the camera of the game nobody sees it. */
let few = false;
const sides = (n: number) => (few ? Math.max(6, Math.round(n * 0.55)) : n);
/** Small blocks have plain faces on a weak device: their round edges are below one pixel. */
function box(on: Sewing, w: number, h: number, d: number, edge: number, style: Style): void {
  if (!few || edge > 0.06) { on.block(w, h, d, edge, style); return; }
  const half = [w / 2, h / 2, d / 2]; for (const a of [0, 1, 2]) for (const side of [-1, 1]) on.surface(1, 1, (u, v) => { const p: V3 = [0, 0, 0]; p[a] = side * half[a]; p[(a + 1) % 3] = (2 * u - 1) * half[(a + 1) % 3]; p[(a + 2) % 3] = (2 * v - 1) * half[(a + 2) % 3]; return { p, m: a === 0 ? [p[2], p[1]] : [p[0], a === 1 ? p[2] : p[1]] }; }, style);
}
/** A lathe that is not quite round, so that sand looks poured. */
function heap(on: Sewing, at: Matrix4, r: number, h: number, seed: number): void {
  on.place(at).surface(sides(26), few ? 6 : 10, (u, v) => { const a = u * Math.PI * 2, q = r * (1 - v) * (1 + 0.07 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 7 + seed * 2)) * 1.18, y = h * (1 - Math.pow(1 - v, 1.55)) * (1 + 0.05 * Math.sin(a * 2 + seed)); return { p: [Math.cos(a) * q, y - 0.03, Math.sin(a) * q], m: [a, v] }; }, of(HEAP, SAND), [0, 0, 0]);
}
function shovel(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at, false).tube([[0, 0, 0], [0, 1.3, 0]], 0.05, sides(8), of(PLANK, RAW)); on.tube([[-0.18, 1.32, 0], [0.18, 1.32, 0]], 0.055, 6, of(PAINT, color)); on.place(then(at, put(0, -0.18, 0)), false); box(on, 0.42, 0.55, 0.05, 0.02, of(PAINT, color)); }
function flag(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at, false).tube([[0, 0, 0], [0, 1.2, 0]], 0.03, 5, of(PLANK, RAW)); on.surface(4, 1, (u, v) => ({ p: [0.02 + u * 0.62, 1.18 - (v * (1 - u) + u * 0.5) * 0.42, 0.06 * Math.sin(u * 5)], m: [u, v] }), of(PAINT, color), [0, 0, -9]); }
function pipes(on: Sewing, at: Matrix4): void {
  for (const [z, y] of [[-0.62, 0.52], [0.62, 0.52], [0, 1.42]]) on.place(then(at, put(0, y, z, 0, 0, Math.PI / 2))).lathe([[0.38, 1.75], [0.52, 1.75], [0.52, -1.75], [0.38, -1.75], [0.38, 1.75]], sides(18), of(METAL, y > 1 ? SKY : CONCRETE));
  for (const x of [-1.1, 1.1]) for (const z of [-1.15, 1.15]) { on.place(then(at, put(x, 0.16, z))); box(on, 0.3, 0.32, 0.22, 0.03, of(PLANK, DARKWOOD)); }
}
/** A rubber mat in a frame on two fat springs: what is teal is bouncy. */
function mat(on: Sewing, at: Matrix4, n: number, to: number): void {
  for (const x of [-1.6, 1.6]) { on.place(then(at, put(x, 0.08, 0))); box(on, 0.9, 0.16, 0.9, 0.04, of(PLANK, DARKWOOD, n)); const coil: V3[] = Array.from({ length: few ? 18 : 34 }, (_, i, all = few ? 17 : 33) => { const a = i / all * Math.PI * (few ? 5 : 7); return [x + Math.cos(a) * 0.3, 0.16 + i / all * 0.72, Math.sin(a) * 0.3]; }); on.place(at).tube(coil, 0.07, few ? 4 : 6, of(GUM, STEEL, n)); }
  on.place(then(at, put(0, 1.75, 0))).block(5.1, 1.75, 0.34, 0.12, of(GUM, TEAL, n)); for (const y of [0.92, 2.58]) { on.place(then(at, put(0, y, 0))); box(on, 5.3, 0.16, 0.5, 0.05, of(PAINT, CREAM, n)); }
  // Three arrows on both faces, to the jail.
  for (const s of [1, -1]) for (const x of [-1.4, 0, 1.4]) for (const y of [1, -1]) { on.place(then(at, put(x, 1.75 + y * 0.22, s * 0.19, 0, 0, y * to * 0.75)), false); box(on, 0.72, 0.15, 0.05, 0.02, of(PAINT, WHITE, n)); }
}
function house(on: Sewing, at: Matrix4): void {
  const wall = (x: number, y: number, z: number, w: number, h: number, d: number) => { on.place(then(at, put(x, y, z))); box(on, w, h, d, 0.05, of(BRICK, CLAY)); };
  on.place(then(at, put(0, 0.12, 0))).block(6.3, 0.24, 4.7, 0.06, of(METAL, CONCRETE));
  // The front with a door and a window, the sides as high as they have come.
  wall(-2.35, 1.8, 2, 1.3, 3.2, 0.4); wall(0.4, 0.75, 2, 2.4, 1.05, 0.4); wall(2.4, 1.8, 2, 1.2, 3.2, 0.4); wall(0.45, 3, 2, 5.1, 0.8, 0.4); wall(-2.8, 2.2, 0, 0.4, 4, 3.7); wall(2.8, 1.5, 0.3, 0.4, 2.6, 3.1); wall(-0.9, 2, -2, 4.2, 3.6, 0.4); wall(1.8, 1.1, -2, 1.6, 1.8, 0.4);
  on.place(then(at, put(0.4, 1.9, 1.95)), false); box(on, 2.3, 0.1, 0.5, 0.02, of(PAINT, CREAM)); on.place(then(at, put(0.4, 1.95, 1.7)), false); box(on, 2.2, 1.35, 0.06, 0.01, of(LAMP, GLOW));
  // Roof beams, and tiles on one half of them.
  for (let i = 0; i < 6; i++) { const x = -2.8 + i * 1.12; for (const s of [1, -1]) { on.place(then(at, put(x, 4.35, s * 1.12, 0, s * 0.62)), false); box(on, 0.16, 0.2, 2.9, 0.02, of(PLANK, RAW)); } } on.place(then(at, put(0, 5.2, 0)), false); box(on, 6.2, 0.2, 0.2, 0.02, of(PLANK, RAW));
  for (let i = 0; i < 4; i++) { on.place(then(at, put(-1.4, 3.75 + i * 0.36, 1.95 - i * 0.5, 0, 0.62)), false); box(on, 3.1, 0.12, 0.72, 0.03, of(PAINT, PLUM)); }
}
function mixer(on: Sewing, at: Matrix4): void {
  for (const s of [-0.7, 0.7]) { on.place(at).tube([[s, 0.05, 0.75], [s * 0.9, 1.35, 0], [s, 0.05, -0.75]], 0.08, sides(8), of(PAINT, INK)); on.place(then(at, put(s * 1.25, 0.42, -0.65, 0, 0, Math.PI / 2))).lathe([[0.001, 0.12], [0.2, 0.12], [0.42, 0.1], [0.42, -0.1], [0.2, -0.12], [0.001, -0.12]], sides(16), of(GUM, INK)); }
  on.place(then(at, put(0, 1.75, 0.05, 0, 0.62))).lathe([[0.001, -0.75], [0.55, -0.72], [0.95, -0.2], [0.98, 0.15], [0.62, 0.95], [0.72, 1.05], [0.6, 1.08], [0.5, 0.95], [0.001, 0.5]], sides(24), (i) => of(PAINT, i === 2 ? CREAM : i > 6 ? INK : SKY));
}
function scaffold(on: Sewing, at: Matrix4): void {
  for (const x of [-1.4, 1.4]) for (const z of [-1, 1]) on.place(at).tube([[x, 0, z], [x, 5.4, z]], 0.07, sides(8), of(METAL, STEEL)); for (const [y, w] of [[1.6, 3.4], [3.5, 3.4]]) { on.place(then(at, put(0, y, 0))); box(on, w, 0.14, 2.3, 0.03, of(PLANK, RAW)); on.place(at).tube([[-1.4, y + 0.9, 1], [1.4, y + 0.9, 1]], 0.045, 5, of(METAL, STEEL)); } on.tube([[-1.4, 0.2, 1], [1.4, 1.5, 1]], 0.045, 5, of(METAL, STEEL)); on.tube([[1.4, 1.8, 1], [-1.4, 3.4, 1]], 0.045, 5, of(METAL, STEEL));
  for (const x of [1.72, 2.12]) on.tube([[x, 0, 0.7], [x - 0.25, 3.9, 0.2]], 0.05, 5, of(PAINT, MUSTARD)); for (let i = 0; i < 8; i++) on.tube([[1.72 - i * 0.028, 0.4 + i * 0.44, 0.65 - i * 0.056], [2.12 - i * 0.028, 0.4 + i * 0.44, 0.65 - i * 0.056]], 0.035, 5, of(PAINT, MUSTARD));
  pot(on, then(at, put(-0.8, 1.67, 0.3)), TEAL, 0.8); pot(on, then(at, put(0.5, 3.57, -0.2)), ROSE, 0.8); on.place(then(at, put(-0.5, 3.85, 0.3, 0.4))); box(on, 0.9, 0.55, 0.6, 0.04, of(BRICK, CLAY));
}
function pot(on: Sewing, at: Matrix4, color: readonly number[], s: number): void { on.place(at).lathe([[0.27 * s, 0], [0.36 * s, 0.55 * s], [0.4 * s, 0.57 * s], [0.38 * s, 0.62 * s], [0.3 * s, 0.5 * s], [0.001, 0.48 * s]], sides(14), (i) => of(PAINT, i > 3 ? CREAM : color)); }
function barrel(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(at).lathe([[0.42, 0], [0.5, 0.3], [0.5, 0.85], [0.42, 1.15], [0.36, 1.15], [0.36, 1.08], [0.001, 1.08]], sides(16), (i) => of(PLANK, i === 1 ? DARKWOOD : RAW)); for (const y of [0.28, 0.86]) on.lathe([[0.515, y - 0.05], [0.53, y], [0.515, y + 0.05]], sides(16), of(PAINT, color)); }
function cone(on: Sewing, at: Matrix4, color: readonly number[]): void { on.place(then(at, put(0, 0.04, 0))); box(on, 0.7, 0.08, 0.7, 0.02, of(PAINT, color)); on.place(at).lathe([[0.27, 0.08], [0.2, 0.36], [0.13, 0.62], [0.06, 0.9], [0.001, 0.92]], sides(14), (i) => of(PAINT, i === 1 ? WHITE : color)); }
function planks(on: Sewing, at: Matrix4): void { for (let i = 0; i < 5; i++) { on.place(then(at, put(0, 0.12 + Math.floor(i / 2) * 0.2, (i % 2) * 0.62 - 0.3, i * 0.05))); box(on, 3.2, 0.16, 0.5, 0.03, of(PLANK, i % 2 ? RAW : DARKWOOD)); } }
function crane(on: Sewing, at: Matrix4, h: number): void {
  on.place(then(at, put(0, 0.35, 0))).block(3, 0.7, 3, 0.1, of(METAL, CONCRETE)); for (const x of [-0.85, 0.85]) for (const z of [-0.85, 0.85]) { on.place(then(at, put(x, h / 2 + 0.3, z))); box(on, 0.24, h - 0.6, 0.24, 0.04, of(PAINT, MUSTARD)); }
  for (let y = 0.9, i = 0; y < h - 1.3; y += 1.7, i++) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i % 2 ? 1 : -1, a: V3 = x ? [x * 0.85, y, k * 0.85] : [k * 0.85, y, z * 0.85], b: V3 = x ? [x * 0.85, y + 1.7, -k * 0.85] : [-k * 0.85, y + 1.7, z * 0.85]; on.place(at).tube([a, b], 0.07, few ? 4 : 6, of(PAINT, MUSTARD)); }
}
/** Which things a solid is made of. */
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let bounce = 0;
  for (const s of spec.solids) {
    const at = placeOf(s), r = s.shape.kind === "round" ? s.shape.r : 0;
    if (s.look === "pile") { heap(on, at, r, s.h * 1.15, s.pos[0]); if (s.pos[0] < 0) shovel(on, then(at, put(0.35, s.h * 1.15 + 0.1, 0.2, 0.4, 0.25)), TEAL); else flag(on, then(at, put(0, s.h * 1.08, 0)), ROSE); }
    else if (s.look === "pipes") pipes(on, at); else if (s.look === "mat") mat(on, at, ++bounce, s.pos[0] < 0 ? 1 : -1); else if (s.look === "house") house(on, at); else if (s.look === "mixer") mixer(on, at); else if (s.look === "scaffold") scaffold(on, at); else if (s.look === "crane") crane(on, at, s.h - 1);
  }
  // The rim of the table: fat painted beams, a post between two of them, and a cap on each post.
  const n = 30, colors = [TEAL, CREAM, SKY, MUSTARD, PLUM]; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.283, b = i / n * 6.283, x = Math.sin(a) * RIM, z = -Math.cos(a) * RIM; on.place(put(x, 0.48, z, -a)).block(RIM * 6.283 / n - 0.5, 1, 0.75, 0.12, of(PAINT, colors[i % 5])); on.place(put(Math.sin(b) * RIM, 0.66, -Math.cos(b) * RIM, -b)).block(0.85, 1.36, 0.95, 0.12, of(PAINT, WHITE)); }
  const rim = (a: number, r = RIM - 1.7): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
  for (const [a, k] of [[0.95, 0], [1.02, 0], [-1.42, 0], [2.5, 0], [-2.7, 0]] as const) { const [x, z] = rim(a); barrel(on, put(x, 0, z), [TEAL, PLUM, SKY][Math.round(Math.abs(a) * 3 + k) % 3]); }
  for (const [a, h] of [[-0.62, 1.7], [0.5, 1.4], [1.3, 1.6], [2.15, 1.5], [-2, 1.8], [3, 1.5], [-1.1, 1.2]] as const) { const [x, z] = rim(a, RIM - 2.4); heap(on, put(x, 0, z), h * 1.35, h, a * 7); }
  for (const a of [-0.35, 0.33, 1.62, -1.7, 2.8]) { const [x, z] = rim(a, RIM - 2); planks(on, put(x, 0, z, -a + 0.2)); } for (const a of [-0.44, 0.42, 1.52, -1.58, -2.3, 2.3]) { const [x, z] = rim(a, RIM - 3); cone(on, put(x, 0, z, a), a > 0 ? LEAF : SKY); }
  for (const a of [0.72, -0.8, -2.45]) { const [x, z] = rim(a, RIM - 1.6); pot(on, put(x, 0, z), a > 0 ? ROSE : TEAL, 1.6); }
  return on.done();
}
/** The toy town behind the rim: houses that are not finished, painted blocks, trees like lollipops. */
export function buildTown(low: boolean): BufferGeometry {
  few = low; const on = new Sewing(); let seed = 23; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, paints = [TEAL, SKY, PLUM, ROSE, MUSTARD, LEAF];
  // The dunes that carry it.
  on.place(put(0, 0, 0), false).surface(sides(64), 4, (u, v) => { const a = u * 6.2832, r = RIM + 0.6 + v * 34; return { p: [Math.sin(a) * r, -0.5 + v * 3.4 + Math.sin(a * 5 + v * 3) * 1.1 * v + Math.sin(a * 11) * 0.4 * v, -Math.cos(a) * r], m: [a * 9, v * 9] }; }, of(HEAP, dye("#d9b184")), [0, -90, 0]);
  const many = low ? 17 : 26; for (let i = 0; i < many; i++) {
    const a = (i + roll() * 0.5) / many * 6.283, front = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.3, r = 35 + roll() * 11, w = 4 + roll() * 3, h = front ? 2.4 + roll() : 4 + roll() * 8, at = put(Math.sin(a) * r, 0.8 + (r - 33) * 0.06, -Math.cos(a) * r, -a + (roll() - 0.5) * 0.4), color = paints[Math.floor(roll() * 6)], kind = roll();
    if (kind < 0.62) {
      const brick = roll() < 0.55; on.place(then(at, put(0, h / 2, 0)), false).block(w, h, w * 0.8, 0.12, brick ? of(BRICK, CLAY) : of(PAINT, color));
      for (let y = 1.3; y < h - 0.9; y += 1.9) for (let x = -w / 2 + 1; x < w / 2 - 0.5; x += 1.5) { on.place(then(at, put(x, y, w * 0.4 + 0.02)), false); box(on, 0.72, 0.95, 0.1, 0.01, roll() < 0.6 ? of(LAMP, GLOW) : of(PAINT, INK)); }
      if (roll() < 0.6) on.place(then(at, put(0, h, 0)), false).lathe([[w * 0.68, 0], [w * 0.62, 0.15], [0.001, w * 0.5]], 4, of(PAINT, paints[(i + 2) % 6])); else for (const x of [-w / 2 + 0.2, 0, w / 2 - 0.2]) { on.place(then(at, put(x, h + 0.9, w * 0.35)), false); box(on, 0.25, 1.8, 0.25, 0.03, of(PLANK, RAW)); }
    } else for (const [x, z, s] of [[-1.2, 0, 1], [1.3, 0.8, 0.75], [0.2, -1.4, 1.2]]) { on.place(then(at, put(x, 0, z)), false).tube([[0, -0.4, 0], [0, 2.1 * s, 0]], 0.17 * s, 6, of(PLANK, DARKWOOD)); on.surface(sides(14), few ? 5 : 8, (u, v) => { const q = u * 6.2832, b = v * Math.PI; return { p: [Math.sin(q) * Math.sin(b) * 1.35 * s, 3.1 * s + Math.cos(b) * 1.5 * s, Math.cos(q) * Math.sin(b) * 1.35 * s], m: [q, b] }; }, of(PAINT, x > 1 ? TEAL : LEAF), [0, 3.1 * s, 0]); }
  }
  return on.done();
}
