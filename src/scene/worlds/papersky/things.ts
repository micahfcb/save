/** Everything of paper that floats and stands in the sky. One mesh for the field, one for the far ring, one for what moves: fans and boards. */
import { Matrix4, type BufferGeometry } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { BLADE, BOARD, BOB, BOUNCE, CARD, CORK, DOTS, FLAP, FLUTTER, FOOT, HEAD, LINES, PAINT, RINGS, SPIN, STRING, STRIPE, TISSUE, puffsOf, type Mill } from "./stuff.ts";

export const CORAL = dye("#ff6f5c"), SUNNY = dye("#ffc93c"), MINT = dye("#3fc9a2"), GRAPE = dye("#8f6fe0"), ROSE = dye("#ff9dbb"), CREAM = dye("#fbf4e2"), SKY = dye("#4aa8f0"), NAVY = dye("#25467e"), KRAFT = dye("#d9a76a"), WOOD = dye("#d99a52"), TIN = dye("#c3ccd8"), INK = dye("#33364d");
const TAU = Math.PI * 2, HUES = [CORAL, SUNNY, MINT, GRAPE, ROSE, SKY];
export const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
export const on2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** One flat face with three or four corners. `m`: what `aMeter` says at a place, else meters. */
export function face(on: Sewing, q: V3[], style: Style, m: (p: V3) => P2 = (p) => [p[0] + p[2], p[1] + p[2] * 0.6], n = 1): void {
  const [a, b, c, d = c] = q; on.surface(n, 1, (u, v) => { const p = lerp(lerp(a, b, u), lerp(d, c, u), v); return { p, m: m(p) }; }, style, [0, -99, 0], true);
}
const mirror = (q: V3[]): V3[] => q.map(([x, y, z]) => [-x, y, z]);

/** A kite: four faces over a cross of sticks, and a tail with bows. Its front looks along +z. */
function kite(on: Sewing, at: Matrix4, k: number, a: readonly number[], b: readonly number[], move: number, more: number, tail = 6): void {
  const top: V3 = [0, 1.15 * k, 0], low: V3 = [0, -1.5 * k, 0], side: V3 = [1.0 * k, 0.25 * k, 0], mid: V3 = [0, 0.25 * k, 0.30 * k]; on.place(at, false);
  face(on, [mid, side, top], of(CARD + move, a, more)); face(on, mirror([mid, side, top]), of(CARD + move, b, more)); face(on, [mid, side, low], of(CARD + move, b, more)); face(on, mirror([mid, side, low]), of(CARD + move, a, more));
  if (!tail) return; const line: V3[] = Array.from({ length: tail + 1 }, (_, i) => [Math.sin(i * 1.1) * 0.22 * k, (-1.5 - i * 0.42) * k, -0.1 * i * k]); on.tube(line, 0.022 * k, 3, of(STRING + move, CREAM, more));
  for (let i = 1; i <= tail; i++) { const [x, y, z] = line[i]; for (const s of [-1, 1]) face(on, [[x, y, z], [x + s * 0.26 * k, y + 0.14 * k, z], [x + s * 0.26 * k, y - 0.14 * k, z]], of(CARD + move, HUES[i % 6], more)); }
}
/** A folded crane. It flaps its wings. */
function crane(on: Sewing, at: Matrix4, k: number, color: readonly number[], phase: number): void {
  const st = of(CARD + FLAP, color, phase), still = (_: V3): P2 => [0, 0], S = (p: V3): V3 => [p[0] * k, p[1] * k, p[2] * k]; on.place(at, false);
  for (const s of [-1, 1]) { on.surface(2, 1, (u, v) => { const a = lerp([0, 0.1, 0.55], [s * 1.9, 0.75, 0.05], u), b = lerp([0, 0.1, -0.55], [s * 1.9, 0.75, -0.05], u); return { p: S(lerp(a, b, v)), m: [u * 1.9 * k, 0] }; }, st, [0, -99, 0], true); face(on, [[0, 0.1, 0.55], [s * 0.28, 0, 0], [0, -0.35, 0]].map((p) => S(p as V3)), st, still); face(on, [[0, 0.1, -0.55], [s * 0.28, 0, 0], [0, -0.35, 0]].map((p) => S(p as V3)), st, still); face(on, [[0, -0.2, 0.2], [s * 0.10, 0.05, 0.6], [0, 0.95, 1.25]].map((p) => S(p as V3)), st, still); face(on, [[0, -0.2, -0.2], [s * 0.10, 0.05, -0.6], [0, 0.75, -1.5]].map((p) => S(p as V3)), st, still); }
  for (const s of [-1, 1]) face(on, [[0, 0.95, 1.25], [s * 0.07, 0.80, 1.22], [0, 0.66, 1.72]].map((p) => S(p as V3)), of(CARD + FLAP, SUNNY, phase), still);
}
/** A ball of honeycomb tissue. */
function pom(on: Sewing, at: Matrix4, r: number, h: number, color: readonly number[], move: number, more: number, nu: number, nv: number): void {
  on.place(at, false).surface(nu, nv, (u, v) => { const a = u * TAU, q = (v - 0.5) * Math.PI, k = Math.cos(q); return { p: [Math.cos(a) * k * r, h / 2 + Math.sin(q) * h / 2, Math.sin(a) * k * r], m: [u * 26, v * 4] }; }, of(TISSUE + move, color, more), [0, h / 2, 0]);
  if (nu > 12) for (const [y, s] of [[h, 1], [0.02, -1]]) on.place(at, false).lathe([[0.26, y - 0.03 * s], [0.24, y + 0.05 * s], [0, y + 0.06 * s]], 9, of(CARD + move, CREAM, more));
}
/** A balloon with a basket: gores of colored paper. `m` its middle, r its radius. */
function balloon(on: Sewing, at: Matrix4, r: number, a: readonly number[], b: readonly number[], phase: number, sides: number): void {
  const line: P2[] = [[0.30, -1.32], [0.62, -0.86], [0.92, -0.30], [1.0, 0.18], [0.86, 0.62], [0.50, 0.92], [0, 1.02]], n = sides - (sides % 2); on.place(at, false);
  for (let i = 0; i < n; i++) { const p = i / n * TAU, q = (i + 1) / n * TAU, style = of((i % 4 === 1 ? DOTS : CARD) + BOB, i % 2 ? b : a, phase); on.surface(1, line.length - 1, (u, v) => { const j = Math.min(line.length - 2, Math.floor(v * (line.length - 1))), k = v * (line.length - 1) - j, w = (line[j][0] + (line[j + 1][0] - line[j][0]) * k) * r, y = (line[j][1] + (line[j + 1][1] - line[j][1]) * k) * r, c = p + (q - p) * u; return { p: [Math.cos(c) * w, y, Math.sin(c) * w], m: [u * 2, y] }; }, style, [0, 0, 0]); }
  const w = r * 0.30, low = -1.98 * r, top = -1.62 * r; on.place(at, false).lathe([[w * 0.8, low], [w, top]], 6, of(STRIPE + BOB, KRAFT, phase)).lathe([[w * 1.1, top], [w * 1.1, top + 0.12 * r]], 6, of(CARD + BOB, CREAM, phase)); for (let i = 0; i < 4; i++) { const c = i / 4 * TAU + 0.5; on.tube([[Math.cos(c) * w, top, Math.sin(c) * w], [Math.cos(c) * r * 0.42, -1.2 * r, Math.sin(c) * r * 0.42]], 0.03, 3, of(STRING + BOB, NAVY, phase)); }
}
/** A pencil that stands upright: six sides, a cut point, a tin ring and a rubber. */
function pencil(on: Sewing, at: Matrix4, r: number, h: number, color: readonly number[]): void {
  on.place(at, false).lathe([[r, -h], [r, 0]], 6, of(PAINT, color)).lathe([[r, 0], [r * 0.30, r * 2.4]], 6, of(CARD, dye("#f0cf9a"))).lathe([[r * 0.30, r * 2.4], [0, r * 3.4]], 6, of(PAINT, color));
}
/** Paper flags on a string that hangs between two places. */
function garland(on: Sewing, a: V3, b: V3, low: number, n: number, from: number): void {
  const at = (k: number): V3 => { const p = lerp(a, b, k); p[1] -= Math.sin(k * Math.PI) * low; return p; }; on.place(put(0, 0, 0), false).tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), 0.025, 3, of(STRING, CREAM));
  for (let i = 0; i < n; i++) { const p = at((i + 0.12) / n), q = at((i + 0.88) / n), m: V3 = [(p[0] + q[0]) / 2, Math.min(p[1], q[1]) - 1.0, (p[2] + q[2]) / 2]; face(on, [p, q, m], of(((i + from) % 3 ? CARD : DOTS) + FLUTTER, HUES[(i + from) % 6]), (o) => [Math.max(0, Math.min(p[1], q[1]) - o[1]) * 1.1, o[1]]); }
}

const MILLS: { x: number; z: number }[] = [];
/** The pinwheels: their middle, and that they look at the field. */
export function millsOf(spec: WorldSpec): Mill[] { MILLS.length = 0; return spec.solids.filter((s) => s.look === "mill").map((s) => ({ at: [s.pos[0], s.h - 0.4, s.pos[2]], yaw: Math.atan2(-s.pos[0], 4 - s.pos[2]) })); }

export function buildField(spec: WorldSpec, round: number): BufferGeometry {
  const on = new Sewing(), sides = (n: number) => Math.max(6, Math.round(n * round)), puffs = puffsOf(spec.solids); let b = 0, m = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos, r = s.shape.kind === "round" ? s.shape.r : 1;
    // Everything springy in this sky is pink tissue.
    if (s.look === "puff") pom(on, put(x, 0, z), r * 1.06, s.h, ROSE, BOUNCE, puffs.indexOf(s) + 1, sides(30), sides(12));
    else if (s.look === "balloon") { balloon(on, put(x, 4.5, z), 2.2, b ? MINT : CORAL, b ? CREAM : SUNNY, b * 2, sides(16)); b++; }
    else if (s.look === "mill") {
      const yaw = Math.atan2(-x, 4 - z), y = s.h - 0.4; on.place(put(x, 0, z), true).lathe([[0.62, 0], [0.62, 0.34], [0.5, 0.44], [0, 0.46]], sides(18), of(PAINT, m ? CORAL : GRAPE)).lathe([[0.13, 0.4], [0.13, y]], sides(8), of(STRIPE, m ? MINT : CORAL)); on.place(on2(put(x, y, z, yaw), put(0, 0, 0.36, 0, Math.PI / 2)), false).lathe([[0.24, -0.25], [0.24, 0.08], [0.14, 0.16], [0, 0.17]], sides(12), of(PAINT, SUNNY));
      // Four squares, cut from each corner, and one tip of each brought to the middle.
      on.place(put(0, 0, 0), false); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, turn = ([p, q, w]: V3): V3 => [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a), w + 0.12], R = 1.75, c = HUES[(i + m * 2) % 6]; face(on, ([[0, 0, 0], [R, 0, 0.04], [R, R * 0.62, 0.42]] as V3[]).map(turn), of(CARD + SPIN, c, m)); face(on, ([[0, 0, 0.10], [R, R * 0.62, 0.42], [R * 0.34, R * 0.60, 0.40]] as V3[]).map(turn), of(DOTS + SPIN, c, m)); }
      m++;
    }
  }
  // Two garlands from the jail to the balloons. The jail itself is of clay.
  garland(on, [-6.2, 6.9, -16.4], [-14.4, 6.4, -9.2], 1.5, 9, 0); garland(on, [6.2, 6.9, -16.4], [15.2, 6.4, -11.4], 1.5, 9, 3); garland(on, [-6.2, 6.9, -16.4], [6.2, 6.9, -16.4], 0.7, 9, 5);
  return on.done();
}

/** Far away: kites, cranes, balloons, and what stands on the desk so high that it comes up through the clouds. */
export function buildFar(round: number): BufferGeometry {
  const on = new Sewing(), sides = (n: number) => Math.max(6, Math.round(n * round)), at = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];
  const face0 = (a: number, r: number, y: number, lean = 0, roll = 0) => { const [x, z] = at(a, r); return put(x, y, z, -a, lean, roll); };
  // Pencils in a cup, a ruler and a pair of scissors.
  for (const [a, r, y, k, c, lean] of [[0.72, 38, 8.5, 1.5, CORAL, 0.10], [0.80, 40, 11.5, 1.5, SUNNY, -0.06], [0.88, 38, 6.5, 1.5, MINT, -0.16], [-2.3, 40, 9, 1.5, GRAPE, 0.1], [2.5, 42, 10, 1.6, SKY, -0.1]] as const) pencil(on, face0(a, r, y, 0, lean), k, 22, c);
  { const m = face0(-0.80, 40, -4, 0, 0.16); on.place(m, false).surface(1, 1, (u, v) => ({ p: [(u - 0.5) * 4.2, v * 20, 0], m: [u * 4.2, v * 20] }), of(CARD, SUNNY), [0, -99, 0], true); for (let i = 0; i < 24; i++) { const l = i % 5 ? 0.9 : 1.7; face(on, [[2.1 - l, i * 0.8 + 0.7, 0.05], [2.1, i * 0.8 + 0.7, 0.05], [2.1, i * 0.8 + 0.85, 0.05], [2.1 - l, i * 0.8 + 0.85, 0.05]], of(CARD, NAVY)); } }
  { const m = face0(2.95, 40, 0, 0, 0); for (const s of [-1, 1]) { on.place(on2(m, put(0, 7, 0, 0, 0, Math.PI + s * 0.24)), false); face(on, [[-0.9, 0, 0], [0.9, 0, 0], [0.15 * s, 15, 0]], of(PAINT, TIN)); on.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = i / 12 * TAU; return [Math.cos(a) * 2.1 - s * 0.9, -3.4 + Math.sin(a) * 3.0, 0]; }), 0.6, sides(6), of(PAINT, CORAL)); } }
  for (const [i, [a, r, y, k]] of ([[-0.30, 36, 13, 2.2], [0.34, 34, 15.5, 1.9], [-1.25, 31, 9, 1.9], [1.35, 33, 11, 2.1], [2.05, 36, 13, 2.0], [-2.75, 34, 10, 2.0], [-1.85, 38, 15, 2.3]] as const).entries()) kite(on, face0(a, r, y, 0.15, i % 2 ? 0.3 : -0.25), k, HUES[i % 6], HUES[(i + 2) % 6], BOB, i * 1.3);
  for (const [i, [a, r, y, k]] of ([[-0.52, 33, 8.5, 1.3], [-0.60, 36, 10, 1.1], [-0.44, 37, 10.8, 1.1], [0.52, 30, 7.5, 1.2], [0.60, 33, 8.8, 1.0], [1.8, 32, 9, 1.3], [1.72, 35, 10.4, 1.1], [-2.2, 30, 8, 1.2], [3.0, 32, 13, 1.3]] as const).entries()) { const [x, z] = at(a, r); crane(on, put(x, y, z, -a + (i % 2 ? 1.2 : -1.3)), k, i % 3 ? CREAM : HUES[i % 6], i * 0.9); }
  for (const [i, [a, r, y, k]] of ([[-0.15, 46, 10, 2.6], [1.12, 40, 7, 2.8], [-1.55, 40, 6, 2.8], [2.3, 46, 8, 2.8], [-2.55, 48, 12, 3.0]] as const).entries()) { const [x, z] = at(a, r); balloon(on, put(x, y, z), k, HUES[(i * 2 + 3) % 6], CREAM, i, sides(12)); }
  // Tissue balls and folded sheets that float between them.
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.27, [x, z] = at(a, 27 + (i % 3) * 3), r = 0.7 + (i % 4) * 0.25; pom(on, put(x, 3 + (i % 4) * 2.4, z), r, r * 2, HUES[(i + 1) % 6], BOB, i, sides(11), sides(8)); }
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.05, m = face0(a, 29, -0.4 + (i % 2) * 0.5, -1.15, 0.5 * Math.sin(i * 2.1)); on.place(m, false); const w = 2.2, l = 2.9, c = HUES[i % 6]; for (const s of [-1, 1]) face(on, [[0, -l, 0.5], [s * w, -l, 0], [s * w, l, 0], [0, l, 0.5]], of(i % 3 ? CARD + BOB : LINES + BOB, i % 3 ? c : CREAM, i), (p) => [p[0] + 1.4, p[1]]); }
  return on.done();
}

/** The fans and the boards. Their places come from the state. */
export function buildMovers(round: number, fans: number, boards: number): BufferGeometry {
  const on = new Sewing(), sides = (n: number) => Math.max(6, Math.round(n * round)), at = put(0, 0, 0), R = 1.12;
  for (let i = 0; i < fans; i++) {
    const main = i ? GRAPE : SKY, foot = (is: number, c: readonly number[]) => of(is + FOOT, c, i), head = (is: number, c: readonly number[]) => of(is + HEAD, c, i);
    on.place(at, false).lathe([[0.86, 0.02], [0.86, 0.20], [0.70, 0.34], [0.22, 0.44], [0.15, 0.6], [0.13, 1.35]], sides(20), (k) => foot(PAINT, k === 1 ? SUNNY : main));
    // Head: the front looks along +z. A housing behind, a ring with bars, three blades of paper, and on top an arrow that says where it blows.
    on.place(put(0, 0, 0, 0, Math.PI / 2), false).lathe([[0.16, -0.72], [0.36, -0.66], [0.42, -0.30], [0.34, -0.18], [0, -0.16]], sides(16), head(PAINT, main)); on.place(at, false);
    const ring = (r: number, z: number, w: number, c: readonly number[], n: number) => on.tube(Array.from({ length: n }, (_, k): V3 => [Math.cos(k / n * TAU) * r, Math.sin(k / n * TAU) * r, z]), w, sides(6) > 6 ? 6 : 4, head(PAINT, c), true); ring(R, 0.02, 0.085, SUNNY, sides(28)); ring(R * 0.93, 0.30, 0.05, CREAM, sides(24));
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; for (const [z0, z1] of [[0.30, 0.42], [-0.20, -0.16]]) on.tube([[Math.cos(a) * R * 0.95, Math.sin(a) * R * 0.95, z0], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, z1]], 0.022, 3, head(PAINT, CREAM)); } on.place(put(0, 0, 0.40, 0, Math.PI / 2), false).lathe([[0.22, -0.04], [0.22, 0.05], [0, 0.09]], sides(12), head(PAINT, SUNNY)); on.place(at, false);
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, c = Math.cos(a), s = Math.sin(a), t = (x: number, y: number, z: number): V3 => [x * c - y * s, x * s + y * c, z]; const blade = of(CARD + BLADE, [CORAL, CREAM, SUNNY][k], i); face(on, [t(0.10, 0.06, 0.12), t(0.55, 0.42, 0.20), t(0.95, 0.30, 0.16), t(0.98, -0.10, 0.02)], blade); face(on, [t(0.10, 0.06, 0.12), t(0.98, -0.10, 0.02), t(0.60, -0.26, -0.06), t(0.14, -0.10, -0.02)], blade); }
    const y = 1.78, arrow: V3[][] = [[[-0.17, y, -0.75], [0.17, y, -0.75], [0.17, y, 0.45], [-0.17, y, 0.45]], [[-0.52, y, 0.40], [0.52, y, 0.40], [0, y, 1.30]]]; for (const q of arrow) { face(on, q, head(PAINT, CORAL)); face(on, q.map(([a, b, c]) => [a * 1.28, b - 0.05, c < 0 ? c - 0.09 : c === 1.30 ? 1.50 : c - 0.09] as V3), head(PAINT, CREAM)); } for (const q of [[[0, y - 0.17, -0.75], [0, y - 0.17, 0.45], [0, y + 0.17, 0.45], [0, y + 0.17, -0.75]], [[0, y - 0.5, 0.40], [0, y + 0.5, 0.40], [0, y, 1.30]]] as V3[][]) face(on, q, head(PAINT, CORAL)); on.tube([[0, R, -0.1], [0, y, -0.1]], 0.05, 4, head(PAINT, SUNNY));
  }
  for (let i = 0; i < boards; i++) {
    const st = (is: number, c: readonly number[]) => of(is + BOARD, c, i), W = 1.75, H = 1.75, Y = 2.15; on.place(at, false);
    // Cork with a wooden edge, round rings of paper in the middle, and four notes held by pins.
    face(on, [[-W, Y - H, 0], [W, Y - H, 0], [W, Y + H, 0], [-W, Y + H, 0]], st(CORK, dye("#d39a5e")), (p) => [p[0], p[1]]); face(on, [[-W, Y - H, -0.14], [W, Y - H, -0.14], [W, Y + H, -0.14], [-W, Y + H, -0.14]], st(CARD, KRAFT));
    for (const [x, y, w, h] of [[0, Y + H, W + 0.14, 0.14], [0, Y - H, W + 0.14, 0.14], [W, Y, 0.14, H], [-W, Y, 0.14, H]]) on.place(put(x, y, -0.05), false).block(w * 2, h * 2, 0.34, 0.05, st(PAINT, WOOD)); on.place(at, false);
    on.surface(sides(26), 1, (u, v) => { const a = u * TAU, r = v * 1.45; return { p: [Math.cos(a) * r, Y + Math.sin(a) * r, 0.05], m: [Math.cos(a) * r, Math.sin(a) * r] }; }, st(RINGS, CREAM), [0, Y, -9], true);
    for (const [x, y, c] of [[-1.35, 1.35, MINT], [1.35, 1.35, SKY], [-1.35, -1.35, ROSE], [1.35, -1.35, SUNNY]] as const) { face(on, [[x - 0.26, Y + y - 0.26, 0.08], [x + 0.24, Y + y - 0.30, 0.04], [x + 0.28, Y + y + 0.24, 0.04], [x - 0.24, Y + y + 0.28, 0.04]], st(CARD, c)); on.place(put(x, Y + y + 0.16, 0.12), false).lathe([[0.075, -0.05], [0.09, 0.03], [0, 0.09]], 6, st(PAINT, CORAL)); on.place(at, false); }
    for (const s of [-1, 1]) on.tube([[s * W, Y + H, -0.05], [s * 0.2, Y + H + 2.3, -0.3]], 0.03, 3, st(STRING, CREAM)); kite(on, put(0, Y + H + 3.1, -0.35, 0, -0.12), 1.45, i === 1 ? GRAPE : CORAL, i === 1 ? SUNNY : MINT, BOARD, i, 0);
  }
  return on.done();
}
