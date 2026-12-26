/** The snack stadium: a goal of pretzel sticks, floodlights on breadsticks, two bowls of dip, benches of ice cream wafers, teal dummies. Around it stands full of marshmallows in woolen hats, mugs of cocoa, and a board that counts the touchdowns in footballs. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../felt/shape.ts";
import { BOARD, STANDS } from "./light.ts";
import { DIP, DOUGH, DRUM, ENAMEL, FAN, HAT, LAMP, SALT, SCORE } from "./stuff.ts";

const CRUST = dye("#b8702f"), WAFER = dye("#c99556"), COCOA = dye("#4a2a1c"), CREAM = dye("#f0e4cf"), NAVY = dye("#27356e"), PLUM = dye("#5a2c74"), GOLD = dye("#f0b32c"), TEAL = dye("#1fa79f"), STEEL = dye("#59607c"), WHITE = dye("#f7f4ee"), PINK = dye("#f3bccb");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), at2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
let coarse = false, round = 1; const sides = (n: number) => Math.max(5, Math.round(n * round));
function ball(on: Sewing, at: Matrix4, r: number, style: Style, n = 12, sx = 1, sy = 1, sz = 1): void {
  on.place(at, false).surface(n, Math.max(3, Math.round(n * 0.55)), (u, v) => { const a = u * 6.2832, b = (v - 0.5) * Math.PI; return { p: [Math.cos(a) * Math.cos(b) * r * sx, Math.sin(b) * r * sy, Math.sin(a) * Math.cos(b) * r * sz], m: [u, v] }; }, style);
}
function dice(seed: number): () => number { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
/** A stick of pretzel from a to b with grains of salt. */
function stick(on: Sewing, a: V3, b: V3, r: number, salt: number, roll: () => number): void {
  const n = coarse ? 5 : 12, line = Array.from({ length: n + 1 }, (_, i): V3 => { const k = i / n, w = 0.05 * Math.sin(k * 23 + a[0]); return [a[0] + (b[0] - a[0]) * k + w * (b[1] === a[1] ? 0 : 1), a[1] + (b[1] - a[1]) * k + w * (b[1] === a[1] ? 1 : 0), a[2] + (b[2] - a[2]) * k]; });
  on.place(new Matrix4(), false).tube(line, (k) => r * (1 + 0.06 * Math.sin(k * 40)) * (k < 0.01 || k > 0.99 ? 0.7 : 1), sides(9), of(DOUGH, CRUST));
  for (let i = 0; i < salt; i++) { const k = (i + roll()) / salt, t = roll() * 6.28, up = b[1] !== a[1], d = [Math.cos(t) * r, Math.sin(t) * r], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, z = a[2] + (b[2] - a[2]) * k; on.place(up ? put(x + d[0], y, z + d[1], roll() * 3, roll() * 3) : put(x, y + d[0], z + d[1], roll() * 3, roll() * 3), false).block(0.16, 0.12, 0.13, 0.03, of(SALT, WHITE)); }
}
function tower(on: Sewing, s: Solid): void {
  const at = put(s.pos[0], 0, s.pos[2], Math.atan2(-s.pos[0], -s.pos[2])), lay = (m: Matrix4, g = false) => on.place(at2(at, m), g);
  lay(put(0, 0, 0), true).lathe([[0.95, 0], [0.9, 0.5], [0.55, 0.62], [0, 0.64]], sides(14), of(ENAMEL, NAVY)); lay(put(0, 0, 0)).tube([[0, 0.4, 0], [0.05, 3, 0], [-0.04, 6, 0], [0, 8.6, 0]], 0.27, sides(9), of(DOUGH, WAFER));
  // The head: a tray full of lamps, tipped to the field.
  const head = at2(at, put(0, 9.1, 0.25, 0, 0.55)); on.place(head, false).block(3.5, 2.3, 0.32, 0.08, of(ENAMEL, STEEL)); for (let x = 0; x < 3; x++) for (let y = 0; y < 2; y++) { const m = at2(head, put((x - 1) * 1.08, (y - 0.5) * 1.04, 0.18, 0, Math.PI / 2)); on.place(m, false).lathe([[0.47, 0], [0.44, 0.10], [0.36, 0.12]], sides(12), of(ENAMEL, CREAM, 1)); on.place(m, false).lathe([[0.37, 0.09], [0.22, 0.16], [0, 0.18]], sides(10), of(LAMP, [1, 0.94, 0.80], 1)); }
}
/** A dummy to run into: a stuffed roll on a foot. Teal means bouncy, as in every world. */
function dummy(on: Sewing, s: Solid, i: number): void {
  const at = put(s.pos[0], 0, s.pos[2], -s.turn), r = 1.05; on.place(at, true).lathe([[r * 1.1, 0], [r * 1.12, 0.16], [r * 0.9, 0.24]], sides(18), of(DRUM, NAVY, i));
  on.place(at, false).lathe([[r * 0.8, 0.2], [r, 0.42], [r * 1.02, 1.4], [r, 2.25], [r * 0.86, 2.55], [r * 0.5, 2.7], [0, 2.74]], sides(20), of(DRUM, TEAL, i), (t, run) => [t, run]);
}
/** A bench: an ice cream sandwich on two blocks of sugar, with a helmet and a towel on it. */
function bench(on: Sewing, s: Solid, k: number): void {
  const at = put(s.pos[0], 0, s.pos[2], -s.turn), lay = (x: number, y: number, z: number, turn = 0) => on.place(at2(at, put(x, y, z, turn)), y < 0.5); for (const f of [1, -1]) lay(f * 1.6, 0.3, 0).block(0.7, 0.6, 0.9, 0.06, of(SALT, WHITE)); lay(0, 0.70, 0).block(4.6, 0.16, 1.25, 0.05, of(DOUGH, COCOA)); lay(0, 0.92, 0).block(4.5, 0.30, 1.18, 0.08, of(DIP, k ? PINK : CREAM)); lay(0, 1.14, 0).block(4.6, 0.16, 1.25, 0.05, of(DOUGH, COCOA));
  lay(-1.2, 1.24, 0).lathe([[0.42, 0], [0.45, 0.22], [0.36, 0.46], [0.16, 0.58], [0, 0.6]], sides(12), of(ENAMEL, PLUM, 1)); lay(0.9, 1.26, 0.1, 0.3).block(0.9, 0.10, 0.95, 0.04, of(HAT, NAVY));
}
/** A bowl of dip with chips that stick in it. */
function dip(on: Sewing, s: Solid, k: number, roll: () => number): void {
  const at = put(s.pos[0], 0, s.pos[2]), color = k ? dye("#f2b33a") : dye("#7fb83e"); on.place(at, true).lathe([[0.75, 0], [0.8, 0.12], [1.25, 0.45], [1.62, 1.0], [1.70, 1.35], [1.60, 1.38], [1.5, 1.1]], sides(24), of(ENAMEL, k ? NAVY : CREAM, 1)); on.place(at, false).lathe([[1.62, 1.18], [1.665, 1.26], [1.68, 1.32]], sides(24), of(ENAMEL, GOLD, 1));
  on.place(at, false).surface(sides(24), 5, (u, v) => { const a = u * 6.2832, r = 1.56 * (1 - v); return { p: [Math.cos(a) * r, 1.22 + 0.30 * Math.sin(v * 1.57) + 0.07 * Math.sin(a * 3 + r * 5), Math.sin(a) * r], m: [u, v] }; }, of(DIP, color), [0, 0, 0]);
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4, r = 0.75; on.place(at2(at, put(Math.cos(a) * r, 1.85, Math.sin(a) * r, -a + 1.2 + roll() * 0.6, 0.18, roll() * 0.6)), false).surface(coarse ? 4 : 8, coarse ? 3 : 6, (u, v) => { const x = (u - 0.5) * (0.15 + v) * 1.35, y = (v - 0.55) * 1.35; return { p: [x, y, 0.20 * Math.sin(x * 2.2 + 1) + 0.12 * y * y], m: [u, v] }; }, of(DOUGH, dye("#e2a637")), [0, 0, 5], true); }
}
export const drumsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** `detail`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), drums = drumsOf(spec), roll = dice(7); let k = 0;
  for (const s of spec.solids) if (s.look === "tower") tower(on, s); else if (s.look === "dummy") dummy(on, s, drums.indexOf(s) + 1); else if (s.look === "bench") bench(on, s, k++ % 2); else if (s.look.startsWith("dip")) dip(on, s, k++ % 2, roll);
  // The goal: two high sticks with a third across, over the roof of the jail.
  const posts = spec.solids.filter((s) => s.look === "post"), [a, b] = posts, z = a.pos[2], y = 7.5; for (const p of posts) { stick(on, [p.pos[0], 0, z], [p.pos[0], 11.5, z], 0.33, coarse ? 7 : 16, roll); on.place(put(p.pos[0], 0, z), true).lathe([[0.75, 0], [0.75, 1.5], [0.68, 1.62], [0.3, 1.66]], sides(14), of(HAT, NAVY)); } stick(on, [Math.min(a.pos[0], b.pos[0]) - 0.5, y, z], [Math.max(a.pos[0], b.pos[0]) + 0.5, y, z], 0.30, coarse ? 9 : 20, roll);
  for (const p of posts) { const f = Math.sign(p.pos[0]); on.place(put(p.pos[0], 11.0, z), false).surface(coarse ? 5 : 10, 2, (u, v) => ({ p: [f * (0.3 + 1.7 * u), (v - 0.5) * 0.9 * (1 - u) + 0.10 * Math.sin(u * 6), 0.18 * Math.sin(u * 6)], m: [u, v] }), of(ENAMEL, GOLD, 1), [0, 0, 5], true); }
  // Corner flags of the end zone: golden paper on sticks.
  for (const f of [1, -1]) for (const zz of [-9]) { on.place(put(f * 10.6, 0, zz), false).lathe([[0.07, 0], [0.07, 1.7], [0, 1.72]], 6, of(DOUGH, WAFER)); on.surface(4, 1, (u, v) => ({ p: [f * 0.9 * u, 1.65 - 0.55 * v * (1 - u) - 0.27 * u, 0.06 * Math.sin(u * 5)], m: [u, v] }), of(LAMP, [1, 0.66, 0.14], 0.45), [0, 0, 5], true); }
  return on.done();
}
const FRONT = (x: number, z: number) => Math.atan2(-x, -z);
/** A marshmallow in a woolen hat. */
function fan(on: Sewing, x: number, y: number, z: number, roll: () => number): void {
  const at = put(x, y, z, FRONT(x, z) + (roll() - 0.5) * 0.4), beat = roll() * 6.28, s = 0.92 + roll() * 0.4, tall = 0.82 * s, w = 0.42 * s, n = coarse ? 6 : 9, white = roll() > 0.28, hats = [NAVY, GOLD, TEAL, PLUM, dye("#d8567c"), dye("#3f8a4a")];
  const line = coarse ? [[0.9, 0], [1, 0.5], [0.82, 1]] : [[0.88, 0], [1, 0.14], [1, 0.80], [0.84, 0.98]]; on.place(at, false).lathe(line.map(([r, h]) => [r * w, h * tall]), n, of(FAN, white ? WHITE : PINK, beat), (t, run) => [((t + 0.75 + 0.5) % 1 - 0.5) * 6.2832 * -1, run / 1]);
  const color = hats[Math.floor(roll() * hats.length)]; on.place(at, false).lathe(coarse ? [[1.03, 0.80], [0.6, 1.32], [0, 1.44]].map(([r, h]) => [r * w, h * tall]) : [[1.06, 0.80], [1.04, 0.98], [0.82, 1.24], [0.4, 1.42], [0, 1.46]].map(([r, h]) => [r * w, h * tall]), n, of(HAT, color, beat), (t, run) => [t, run]); if (!coarse) { on.place(at2(at, put(0, tall * 1.5, 0)), false).lathe([[0.02, -0.12], [0.13, 0], [0.02, 0.12]], 6, of(FAN, WHITE, beat), () => [3, 0]); }
}
/** Everything around the field, in one ring. */
export function buildRing(detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), roll = dice(41), { r, deep, rise, open } = STANDS, turns = coarse ? 30 : 60, id = new Matrix4();
  // Stands: three steps of cocoa wafer, with a rail of cream before them.
  const line: [number, number][] = [[r, 0], [r, rise]]; for (let i = 1; i < 3; i++) line.push([r + i * deep, rise * i], [r + i * deep, rise * (i + 1)]); line.push([r + 3 * deep, rise * 3], [r + 3 * deep, 0]);
  for (let i = 0; i + 1 < line.length; i++) { const [r0, h0] = line[i], [r1, h1] = line[i + 1], flat = h0 === h1; on.place(id, false).surface(turns, 1, (u, v) => { const a = (u - 0.5) * 2 * open, q = r0 + (r1 - r0) * v; return { p: [Math.sin(a) * q, h0 + (h1 - h0) * v, -Math.cos(a) * q], m: [a * q, v] }; }, of(flat ? ENAMEL : DOUGH, flat ? WAFER : i % 4 ? CRUST : COCOA), flat ? [0, -9, 0] : [0, 0, 0]); }
  on.place(id, false).tube(Array.from({ length: turns + 1 }, (_, i): V3 => { const a = (i / turns - 0.5) * 2 * open; return [Math.sin(a) * (r - 0.05), rise + 0.12, -Math.cos(a) * (r - 0.05)]; }), 0.17, coarse ? 4 : 7, of(ENAMEL, CREAM)); for (const f of [1, -1]) { const a = f * open; on.place(put(Math.sin(a) * (r + 1.5 * deep), 2.5, -Math.cos(a) * (r + 1.5 * deep), -a), false).block(7.4, 5, 0.6, 0.1, of(ENAMEL, NAVY)); }
  for (let k = 0; k < 3; k++) { const q = r + (k + 0.55) * deep, step = (coarse ? 2.1 : 1.35) / q, half = open - 0.06; for (let a = -half; a < half; a += step) { if (roll() < 0.1) continue; const b = a + (roll() - 0.5) * step * 0.4, p = q + (roll() - 0.5) * 0.4; if (k === 2 && Math.abs(b) < 0.24) continue; fan(on, Math.sin(b) * p, rise * (k + 1) - 0.02, -Math.cos(b) * p, roll); } }
  // Mugs of cocoa as high as houses, with a hill of cream.
  for (const [a, d, s, c] of [[-0.62, 37, 1.25, NAVY], [0.66, 38, 1.35, PLUM], [-1.25, 37, 1.1, GOLD], [1.3, 38, 1.15, TEAL], [-1.95, 38, 1.2, PLUM], [1.95, 37, 1.2, NAVY], [2.75, 36, 1, GOLD], [-2.75, 36, 1.05, TEAL]] as [number, number, number, number[]][]) {
    const x = Math.sin(a) * d, z = -Math.cos(a) * d, at = put(x, 0, z, FRONT(x, z)).multiply(new Matrix4().makeScale(s, s, s)), n = sides(20); on.place(at, false).lathe([[2.5, 0], [2.7, 0.4], [2.75, 5.4], [2.9, 5.6], [2.6, 5.7], [2.5, 5.2]], n, of(ENAMEL, c, 1)).lathe([[2.77, 1.6], [2.80, 1.7], [2.80, 2.6], [2.77, 2.7]], n, of(ENAMEL, CREAM, 1)); on.place(at, false).tube(Array.from({ length: 9 }, (_, i): V3 => { const q = -1.3 + i / 8 * 2.6; return [2.6 + Math.cos(q) * 1.7, 3 + Math.sin(q) * 1.6, 0]; }), 0.34, coarse ? 5 : 8, of(ENAMEL, c, 1));
    on.surface(n, coarse ? 5 : 9, (u, v) => { const t = u * 6.2832, q = 2.6 * (1 - v) ** 0.75 * (1 + 0.07 * Math.sin(t * 7 + v * 8)); return { p: [Math.cos(t) * q, 5.35 + 2.1 * v, Math.sin(t) * q], m: [u, v] }; }, of(SALT, WHITE), [0, 5, 0]);
  }
  // Snow banks where the stands are open.
  on.place(id, false).surface(coarse ? 14 : 30, 4, (u, v) => { const a = open + 0.04 + u * (2 * Math.PI - 2 * open - 0.08), q = 24.4 + v * 11, h = 2.7 * Math.sin(Math.min(1, v * 1.5) * 1.57) * (0.75 + 0.25 * Math.sin(a * 9)) * Math.min(1, Math.min(u, 1 - u) * 6 + 0.35); return { p: [Math.sin(a) * q, h * (v > 0 ? 1 : 0) - 0.05, -Math.cos(a) * q], m: [u, v] }; }, of(SALT, dye("#dfe8f6")), [0, -20, 0]);
  // The board: a tray of dough with four footballs.
  const { y, z, w, h } = BOARD, lay = (dx: number, dy: number, dz: number, turn = 0, lean = 0, tip = 0) => on.place(put(dx, y + dy, z + dz, turn, lean, tip), false); for (const f of [1, -1]) lay(f * 4.1, -5, -0.4).lathe([[0.4, -6], [0.4, 4]], sides(8), of(DOUGH, WAFER)); lay(0, 0, 0).block(w, h, 0.7, 0.15, of(ENAMEL, NAVY, 1)); for (const f of [1, -1]) { lay(0, f * h / 2, 0.1).block(w + 0.8, 0.5, 1.1, 0.12, of(DOUGH, WAFER)); lay(f * w / 2, 0, 0.1).block(0.5, h + 0.5, 1.1, 0.12, of(DOUGH, WAFER)); }
  for (let i = 0; i < 4; i++) { const at = put((i - 1.5) * 2.65, y - 0.1, z + 0.5, 0, 0, 0.5); ball(on, at, 1.18, of(SCORE, [1, 0.60, 0.13], i), coarse ? 10 : 18, 1, 0.62, 0.22); for (const [q, long] of [[0, 0.62], [-0.2, 0.16], [0, 0.16], [0.2, 0.16]] as [number, number][]) on.place(at2(at, put(q, 0, 0.27)), false).block(long === 0.62 ? 0.62 : 0.07, long === 0.62 ? 0.07 : 0.26, 0.06, 0.01, of(SCORE, [1, 0.95, 0.85], i)); }
  const lamps = coarse ? 9 : 18; for (let i = 0; i < lamps; i++) for (const f of [1, -1]) { lay((i / (lamps - 1) - 0.5) * w, f * h / 2, 0.68); on.lathe([[0.02, -0.13], [0.14, 0], [0.02, 0.13]], 5, of(LAMP, [1, 0.72, 0.30], 0.9)); }
  return on.done();
}
