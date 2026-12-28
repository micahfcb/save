/** What stands in the valley: plush palms, rolled blankets, nests with eggs, poufs. Around it blankets lie over each other as hills, with a sleepy volcano, and at the head of the bed lean huge pillows. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, type Style } from "../felt/shape.ts";
import { BUTTON, CORD, COTTON, EGG, FLEECE, LAMP, POUF, PUFF, ROLL, ball, button, of, pillow, piping, put } from "./fleece.ts";
import { SUN, VOLCANO } from "./light.ts";

const CREAM = "#f1e4c8", GOLD = "#f6c14a", TRUNK = "#b98352", LEAF = "#5f9a5a", LEAF2 = "#86b45c", SKY = "#6f9ad6", DUSK = "#4a6fb8", LILAC = "#8f7cc4", PLUM = "#6d4f86", ROSE = "#e39aa6", MINT = "#8fcfb4";
let round = 1, coarse = false; const sides = (n: number) => Math.max(6, Math.round(n * round)), grid = (n: number) => Math.max(3, Math.round(n * round));
const on2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A stuffed trunk of thick rings that leans, and six leaves that hang like ears. */
function palm(on: Sewing, at: Matrix4, h: number, seed: number): void {
  const roll = dice(seed), lean = 0.9 + roll() * 0.5, bow = (k: number): V3 => [lean * k * k, k * (h - 0.6), 0], rings = 7;
  for (let i = 0; i < rings; i++) { const k = (i + 0.5) / rings, [x, y] = bow(k), r = 0.62 - 0.24 * k; on.place(on2(at, put(x, y, 0, 0, 0, -1.2 * k * lean / h * 2))); on.lathe(Array.from({ length: 7 }, (_, j) => { const a = (j / 6 - 0.5) * Math.PI; return [Math.max(0.02, r * (0.80 + 0.24 * Math.cos(a))), Math.sin(a) * h / rings * 0.60] as const; }), sides(14), of(FLEECE, i % 2 ? TRUNK : "#cf9c67")); }
  const [tx, ty] = bow(1), top = on2(at, put(tx, ty, 0));
  for (let i = 0; i < 7; i++) {
    const turn = (i / 7) * Math.PI * 2 + roll() * 0.4, long = 2.7 + roll() * 0.6, color = of(FLEECE, i % 2 ? LEAF : LEAF2), blade = (u: number, v: number, f: number): V3 => { const k = v, w = 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + k * 0.88)) ** 0.7 * (1 - 0.35 * k), x = u * 2 - 1; return [x * w * (1 + 0.13 * Math.sin(k * 22)), 0.75 * Math.sin(k * 2.3) - 1.55 * k * k + f * 0.17 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, 0.1 + k * 0.9)) - 0.12 * Math.abs(x), k * long]; };
    on.place(on2(top, put(0, 0, 0, turn)), false); for (const f of coarse ? [1] : [1, -1]) on.surface(4, grid(8), (u, v) => ({ p: blade(u, v, f), m: [u * 1.2, v * long] }), color, [0, 0, long / 2]);
    if (!coarse) on.tube(Array.from({ length: 6 }, (_, j) => { const p = blade(0.5, j / 5.2, 1); p[1] += 0.02; return p; }), 0.045, 5, of(CORD, CREAM));
  }
  for (const [x, z, c] of [[0.34, 0.2, GOLD], [-0.3, 0.26, ROSE], [0.02, -0.38, MINT]] as const) { on.place(on2(top, put(x, -0.30, z)), false); ball(on, grid(4), of(PUFF, c), [0.27, 0.27, 0.27]); }
}
/** A blanket rolled up, tied with a band and a bow. Its ends show the turns. */
function rolled(on: Sewing, at: Matrix4, long: number, r: number, color: string, band: string): void {
  const up = on2(at, put(0, r, 0)), soft = (a: number) => r * (1 + 0.03 * Math.sin(a * 3)); on.place(up);
  on.surface(sides(22), grid(8), (u, v) => { const a = u * Math.PI * 2, x = (v - 0.5) * long, pinch = 1 - 0.13 * Math.exp(-(((x / long) * 9) ** 2)) - 0.06 * Math.abs(v * 2 - 1) ** 6; return { p: [x, Math.sin(a) * soft(a) * pinch * (Math.sin(a) < 0 ? 0.94 : 1), Math.cos(a) * soft(a) * pinch], m: [x, a * r] }; }, of(FLEECE, color));
  for (const f of [1, -1]) on.surface(sides(22), 2, (u, v) => { const a = u * Math.PI * 2, q = v * 0.96; return { p: [f * (long / 2 + 0.16 * (1 - v * v)), Math.sin(a) * soft(a) * q, Math.cos(a) * soft(a) * q], m: [u, v * r] }; }, of(ROLL, color), [0, 0, 0]);
  on.lathe([[0, 0], [0, 0]], 3, of(FLEECE, color)); on.surface(sides(20), 2, (u, v) => { const a = u * Math.PI * 2, q = r * 0.93; return { p: [(v - 0.5) * 0.42, Math.sin(a) * q, Math.cos(a) * q], m: [a * q, v * 0.4] }; }, of(COTTON, band, 1));
  for (const f of [1, -1]) { on.place(on2(up, put(f * 0.30, r + 0.04, 0, 0, 0, f * 0.35)), false); ball(on, grid(3), of(COTTON, band, 0), [0.34, 0.20, 0.17]); } on.place(on2(up, put(0, r + 0.02, 0)), false); ball(on, 3, of(COTTON, band), [0.13, 0.14, 0.15]);
}
/** Thick cords laid in rings, and three eggs in it. */
function nest(on: Sewing, at: Matrix4, seed: number): void {
  const roll = dice(seed); on.place(at);
  for (let i = 0; i < (coarse ? 4 : 7); i++) { const r = 1.12 + 0.28 * roll(), y = 0.24 + i * (coarse ? 0.2 : 0.115), s = roll() * 6, n = sides(20); on.tube(Array.from({ length: n }, (_, j): V3 => { const a = (j / n) * Math.PI * 2; return [Math.cos(a) * (r + 0.07 * Math.sin(a * 3 + s)), y + 0.11 * Math.sin(a * 2 + s), Math.sin(a) * (r + 0.07 * Math.sin(a * 3 + s))]; }), 0.20, coarse ? 5 : 7, of(CORD, i % 3 === 0 ? "#d9a35e" : i % 3 === 1 ? "#b77d45" : "#e8c48a"), true); }
  on.surface(sides(16), 2, (u, v) => { const a = u * Math.PI * 2; return { p: [Math.cos(a) * 1.15 * v, 0.42 + 0.2 * v * v, Math.sin(a) * 1.15 * v], m: [Math.cos(a) * v, Math.sin(a) * v] }; }, { ...of(FLEECE, "#9a6a45"), open: 0.6 }, [0, -3, 0]);
  for (const [x, z, c, tip] of [[-0.42, 0.18, "#f4d9b0", 0.25], [0.44, 0.26, MINT, -0.22], [0.02, -0.42, "#e9b7cf", 0.1]] as const) { on.place(on2(at, put(x, 1.0, z, roll() * 6, 0.1, tip)), false); on.surface(sides(14), grid(8), (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, q = Math.cos(b) * (1 - 0.16 * Math.sin(b)); return { p: [Math.cos(a) * q * 0.42, Math.sin(b) * 0.56, Math.sin(a) * q * 0.42], m: [u, v] }; }, of(EGG, c)); }
}
/** A round seat with deep folds that all run to its button. */
function pouf(on: Sewing, at: Matrix4, s: Solid, k: number, color: string): void {
  const r = (s.shape as { r: number }).r, h = s.h, n = coarse ? 30 : 60; on.place(at);
  on.surface(n, grid(10), (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, fold = 1 - 0.055 * (1 - Math.abs(Math.sin(a * 5))) ** 2 * Math.sin(b), q = Math.sin(b) ** 0.55 * r * fold, dip = v > 0.8 ? 0.22 * ((v - 0.8) / 0.2) ** 2 : 0; return { p: [Math.cos(a) * q, h * (0.5 - 0.5 * Math.sign(Math.cos(b)) * Math.abs(Math.cos(b)) ** 0.62) - dip, Math.sin(a) * q], m: [a * r, v * h * 2] }; }, of(POUF, color, k), [0, h / 2, 0]);
  button(on, on2(at, put(0, h - 0.24, 0, 0.4)), 0.34, of(BUTTON, GOLD), !coarse);
}

export function buildThings(spec: WorldSpec, detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.7; const on = new Sewing(); let poufs = 0, rolls = 0, n = 5;
  for (const s of spec.solids) {
    const at = put(s.pos[0], 0, s.pos[2], -s.turn); n += 7;
    if (s.look === "palm") palm(on, put(s.pos[0], 0, s.pos[2], n), s.h, n);
    if (s.look === "roll") { const o = s.shape as { w: number }; rolled(on, at, o.w - 0.3, s.h / 2, rolls ? ROSE : MINT, rolls++ ? CREAM : GOLD); }
    if (s.look === "nest") nest(on, at, n);
    if (s.look === "pouf") { pouf(on, at, s, poufs, [LILAC, GOLD, ROSE, MINT][poufs % 4]); poufs++; }
  }
  return on.done();
}

/** How high the blanket of hills number `k` lies at angle `a`. */
const swell = (a: number, k: number) => 0.55 + 0.30 * Math.sin(a * 3 + k * 2.1) + 0.22 * Math.sin(a * 7 + k * 4.3) + 0.10 * Math.sin(a * 13 + k);
type Hill = { from: number; deep: number; high: number; color: string; hem: string };
const HILLS: Hill[] = [{ from: 23.4, deep: 11, high: 3.1, color: SKY, hem: CREAM }, { from: 33, deep: 15, high: 7.6, color: DUSK, hem: "#a8c4ee" }, { from: 47, deep: 20, high: 14, color: LILAC, hem: "#d9c8ee" }];
/** A big pillow that leans there. */
function big(on: Sewing, x: number, y: number, z: number, w: number, d: number, tip: number, color: string, kind: number, seam: string): void { const at = put(x, y, z, 0, 1.22, tip); on.place(at, false); pillow(on, grid(12), of(COTTON, color, kind), w, d, 2.4); piping(on, grid(8), of(CORD, seam), w, d, 0.22); }

export function buildRing(detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.7; const on = new Sewing(), n = coarse ? 72 : 120;
  HILLS.forEach((q, k) => {
    // Not over the way behind the jail: there the pillows of the bed lean.
    const h = (a: number) => q.high * swell(a, k) * (1 - 0.45 * Math.exp(-(((a + Math.PI / 2) / 0.35) ** 2))), edge = (a: number) => q.from + 0.9 * Math.sin(a * 5 + k) + 0.5 * Math.sin(a * 11 + k * 3);
    const at = (a: number, v: number): V3 => { const r = edge(a) + v * q.deep, y = h(a) * Math.sin(Math.min(1, v * 1.15) * Math.PI / 2) ** 0.8, fold = 0.16 * Math.sin(a * 46 + 5 * Math.sin(v * 3 + a * 9)) * Math.sin(v * Math.PI) * (1 + k * 0.7); return [Math.cos(a) * r, Math.max(0, y + fold), Math.sin(a) * r]; };
    on.place(new Matrix4(), false).surface(n * (k ? 1 : 2), grid(7), (u, v) => { const a = u * Math.PI * 2 - Math.PI / 2; return { p: at(a, v), m: [u * Math.round(q.from * 6.283 / 1.5) * 1.5, v * q.deep], style: { ...of(FLEECE, q.color), open: 0.55 + 0.45 * Math.min(1, v * 3.2) } }; }, of(FLEECE, q.color), [0, -60, 0]);
    // The edge is turned over, as on a bed that somebody has made.
    on.tube(Array.from({ length: n }, (_, i): V3 => { const p = at((i / n) * Math.PI * 2 - Math.PI / 2, 0.02); return [p[0], 0.28 + k * 0.10 + p[1] * 0.6, p[2]]; }), 0.42 + 0.16 * k, coarse ? 5 : 8, of(FLEECE, q.hem, 1), true);
    const m = [15, 13, 9][k]; for (let i = 0; i < m; i++) { const a = (i + 0.5) / m * Math.PI * 2 + 0.1 * Math.sin(i * 5), v = 0.34 + 0.14 * Math.sin(i * 2.4), p = at(a, v), out = Math.atan2(-Math.cos(a), -Math.sin(a)); button(on, put(p[0], p[1] + 0.02, p[2], out, 0.55 - 0.1 * k), 0.62 + 0.25 * k, of(BUTTON, i % 3 ? GOLD : i % 2 ? CREAM : ROSE), !coarse && k < 1); }
  });
  // The head of the bed.
  big(on, -9.5, 7.5, -46, 9, 6.2, 0.10, CREAM, 1, GOLD); big(on, 9, 7.8, -48, 9.2, 6.4, -0.12, "#bcd2f3", 2, CREAM); big(on, 0, 6.2, -41, 7, 5, 0.03, ROSE, 0, CREAM);
  // The volcano: a heap of a blanket, knitted lava, and smoke of cotton.
  const [vx, , vz] = VOLCANO; on.place(put(vx, 0, vz), false).surface(sides(40), grid(14), (u, v) => { const a = u * Math.PI * 2, r = 16 * (1 - v) ** 1.5 + 4.2 + 0.9 * Math.sin(a * 7 + v * 4) * (1 - v), y = 21 * v; return { p: [Math.cos(a) * r, y, Math.sin(a) * r], m: [a * 6, v * 24] }; }, of(FLEECE, PLUM), [0, 8, 0]);
  for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.42, end = 0.45 + 0.28 * Math.abs(Math.sin(i * 2.3)); on.tube(Array.from({ length: 6 }, (_, j): V3 => { const v = 1 - (j / 5) * (1 - end), r = 16 * (1 - v) ** 1.5 + 4.6; return [Math.cos(a) * r, 21 * v + 0.3, Math.sin(a) * r]; }), (k) => 1.05 + 0.5 * k, sides(8), of(FLEECE, i % 2 ? "#f3a25c" : "#ef8274", 5)); }
  on.tube(Array.from({ length: 18 }, (_, i): V3 => [Math.cos(i / 18 * 6.283) * 4.4, 21, Math.sin(i / 18 * 6.283) * 4.4]), 1.2, 6, of(FLEECE, "#f3a25c", 5), true);
  for (const [x, y, z, r] of [[0, 24, 0, 3.4], [2.6, 27.5, 0, 3], [5.4, 30.5, 1, 3.6], [9.6, 32.5, 0, 4.2], [14.6, 34, -1, 3.2]]) { on.place(put(vx + x, y, vz + z), false); ball(on, grid(6), of(PUFF, "#fbe3d6", 0.16), [r, r * 0.8, r], [0, 0, 0], (p) => { const k = 1 + 0.10 * Math.sin(p[0] * 7 + 1) * Math.sin(p[1] * 6) * Math.sin(p[2] * 7 + 2); return [p[0] * k, p[1] * k, p[2] * k]; }); }
  // The sun: a round cushion with a button, folds all around. It shines.
  const turn = Math.atan2(-SUN[0], -SUN[2]); on.place(put(SUN[0], SUN[1], SUN[2], turn, Math.PI / 2), false).surface(60, grid(6), (u, v) => { const a = u * Math.PI * 2, q = 8.6 * v * (1 + 0.025 * Math.cos(a * 16) * v), y = 2.2 * Math.sqrt(Math.max(0, 1 - v * v)) * (1 - 0.6 * Math.exp(-v * v * 30)) - 0.25 * (0.5 - 0.5 * Math.cos(a * 16)) * v; return { p: [Math.sin(a) * q, y, Math.cos(a) * q], m: [Math.sin(a) * q * 0.3, Math.cos(a) * q * 0.3], style: { ...of(LAMP, "#ffc061", 1.0), open: 0.72 + 0.28 * Math.abs(Math.cos(a * 8)) } as Style }; }, of(LAMP, "#ffc061", 1.0), [0, -9, 0]);
  button(on, on2(put(SUN[0], SUN[1], SUN[2], turn, Math.PI / 2), put(0, 0.9, 0)), 1.7, of(BUTTON, "#ff9d4a"), false);
  // Stars hang on threads from above, in different heights.
  const roll = dice(41); for (let i = 0; i < 17; i++) { const a = -Math.PI / 2 + (i - 8) * 0.2 + roll() * 0.1, r = 46 + 14 * roll(), y = 20 + 13 * roll(), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 1.1 + roll() * 0.8, in_ = Math.atan2(-x, -z); on.place(new Matrix4(), false).tube([[x, y + s, z], [x, 60, z]], 0.05, 3, of(COTTON, CREAM)); button(on, put(x, y, z, in_, Math.PI / 2, roll() * 0.6), s, of(BUTTON, i % 3 ? "#ffdf94" : "#fbe9ff"), false); }
  return on.done();
}
