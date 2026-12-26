/** What stands in the arena, and the land around it: glazed hills, lollipop trees, great cow bells, two glockenspiels that everybody bounces off, and a tea set as mountains. */
import type { BufferGeometry } from "three";
import type { Solid, WorldSpec } from "../../../contract.ts";
import { Kiln, KIND, WORDS, put, scaled, type Glaze } from "./kiln.ts";

const CREAM = "#f4e6c8", TEAL = "#17a39b", AQUA = "#58cdbf", GOLD = "#e0a92e", COBALT = "#2350b8", PINK = "#ee6fa3", BUTTER = "#f3c033", MINT = "#5cc08a", SKY = "#4faae4", LILAC = "#9a7be0";
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** A hill from the wheel: round, with a foot, and glaze that ran down from its top. */
function hill(on: Kiln, r: number, h: number, color: string, over = CREAM, around = 26): void {
  const way: [number, number][] = [[r * 0.98, 0], [r * 1.02, h * 0.05], [r * 1.02, h * 0.05], [r * 1.03, h * 0.2], [r * 0.98, h * 0.42], [r * 0.86, h * 0.64], [r * 0.62, h * 0.86], [r * 0.32, h * 0.97], [0.001, h]];
  on.wheel([0, 0, 0], way, { color, over, kind: KIND.drip, free: Math.min(255, Math.round(h * 0.62 / 0.02)) }, around);
}
function lolly(on: Kiln, h: number, color: string, over: string, fine = 1): void {
  on.wheel([0, 0, 0], [[0.62, 0], [0.62, 0.16], [0.62, 0.16], [0.5, 0.26], [0.16, 0.3], [0.13, 0.5], [0.11, h - 1.6], [0.1, h - 1.2]], { color: CREAM }, Math.round(14 * fine));
  // The sweet: a flat ball with a rolled line on both sides.
  on.ball([0, h - 1.0, 0], [1.05, 1.05, 0.36], { color, over }, Math.round(22 * fine), Math.round(12 * fine), 2.3);
  for (const s of [1, -1]) { const way = Array.from({ length: 16 }, (_, i): [number, number, number] => { const u = i / 15, a = u * Math.PI * 4.2, r = 0.08 + 0.72 * u; return [Math.sin(a) * r * s, h - 1.0 + Math.cos(a) * r, s * (0.36 * Math.sqrt(Math.max(0, 1 - (r / 1.02) ** 2.3)) + 0.02)]; }); on.roll(way, () => 0.085, { color: over }, Math.round(34 * fine), 5); }
}
function bell(on: Kiln, k: number, around: number): void {
  on.wheel([0, 0.05, 0], [[1.36 * k, 0], [1.42 * k, 0.1], [1.36 * k, 0.24], [1.22 * k, 0.34], [1.12 * k, 0.9], [0.98 * k, 1.5], [0.74 * k, 1.86], [0.3, 2.0], [0.001, 2.02]], { color: GOLD, kind: KIND.gold }, around);
  on.wheel([0, 0.05, 0], [[1.25 * k, 0.4], [1.27 * k, 0.4], [1.2 * k, 0.72], [1.18 * k, 0.72]], { color: COBALT }, around); on.roll([[-0.34, 1.98, 0], [-0.32, 2.4, 0], [0, 2.56, 0], [0.32, 2.4, 0], [0.34, 1.98, 0]], () => 0.12, { color: COBALT }, 10, 6);
}
/** Bars of a glockenspiel on two rails: teal, as everything that bounces. They tremble when somebody hits them (`free` is their number). */
function chime(on: Kiln, w: number, d: number, h: number, no: number, low: boolean): void {
  const many = 7; for (const z of [-0.36, 0.36]) on.ball([0, 0.34, z * d], [w * 0.5, 0.3, 0.16], { color: CREAM, free: no }, 14, 6, 5);
  for (let i = 0; i < many; i++) { const x = ((i + 0.5) / many - 0.5) * w, tall = h * (0.98 - 0.055 * i); on.ball([x, 0.5 + tall * 0.42, 0], [w / many * 0.42, tall * 0.5, d * 0.36], { color: i % 2 ? AQUA : TEAL, free: no }, low ? 8 : 12, low ? 5 : 8, 4.5); on.ball([x, 0.5 + tall * 0.72, d * 0.36], [0.055, 0.055, 0.05], { color: GOLD, kind: KIND.gold, free: no }, 8, 5); }
}
export function buildThings(spec: WorldSpec, low: boolean): BufferGeometry {
  const on = new Kiln(), springs = springsOf(spec), hills = [PINK, SKY, BUTTER, LILAC], sweets: [string, string][] = [[PINK, CREAM], [SKY, CREAM], [BUTTER, "#ee7fb0"], [MINT, CREAM], [LILAC, CREAM], ["#ee7fb0", BUTTER]]; let a = 0, b = 0;
  for (const s of spec.solids) {
    on.place(put(s.pos[0], 0, s.pos[2], s.shape.kind === "round" ? Math.atan2(-s.pos[0], 4 - s.pos[2]) : -s.turn));
    if (s.look === "hill" && s.shape.kind === "round") { hill(on, s.shape.r, s.h, hills[a++ % 4], CREAM, low ? 16 : 26); const sign = WORDS[a % 4]; on.place(put(s.pos[0], 0, s.pos[2], Math.atan2(-s.pos[0], 4 - s.pos[2]))); on.cut(scaled(sign.cut, 1.0, 0, s.h + 0.55), 0.2, { color: sign.color }, 0.06); }
    else if (s.look === "lolly") { const [p, q] = sweets[b++ % 6]; lolly(on, s.h, p, q, low ? 0.55 : 1); } else if (s.look === "bell") bell(on, 1, low ? 18 : 28);
    else if (s.shape.kind === "box") chime(on, s.shape.w, s.shape.d, s.h, springs.indexOf(s) + 1, low);
  }
  return on.done();
}
/** The mountains behind the rim. */
export function buildLand(low: boolean): BufferGeometry {
  const on = new Kiln(), fine = low ? 0.47 : 1, n = (k: number) => Math.round(k * fine); let seed = 23; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const at = (a: number, r: number, y = 0, size = 1, more = 0) => on.place(put(Math.sin(a) * r, y, -Math.cos(a) * r, Math.PI - a + more, size));
  const colors = [MINT, SKY, BUTTER, PINK, LILAC, "#86cf5e"];
  // The lip of the plate, and the meadow of glaze on which everything stands.
  on.place(); on.wheel([0, 0, 0], [[22.5, 0], [22.7, 0.34], [23, 0.62], [23, 0.62], [23.35, 0.68], [23.6, 0.56], [23.6, 0.56], [23.9, 0.1], [24.2, -0.05]], { color: CREAM, over: COBALT }, low ? 72 : 96); on.wheel([0, 0, 0], [[23.05, 0.63], [23.2, 0.72], [23.5, 0.66]], { color: GOLD, kind: KIND.gold }, low ? 72 : 96); for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2; on.ball([Math.sin(a) * 22.72, 0.36, Math.cos(a) * 22.72], [0.34, 0.2, 0.34], { color: k % 2 ? COBALT : PINK }, low ? 6 : 8, low ? 3 : 4); }
  on.wheel([0, 0, 0], [[24.1, -0.05], [34, -0.3], [50, -1.2], [70, -3]].reverse() as [number, number][], { color: "#7cc98c" }, 48);
  // Hills in two rows, larger toward the back.
  for (let i = 0; i < 22; i++) { const a = (i + 0.7 * roll()) / 22 * Math.PI * 2, r = 30 + roll() * 3; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.16) continue; at(a, r, -0.5); hill(on, 3.4 + roll() * 1.8, 3.2 + roll() * 2.4, colors[i % 6], CREAM, n(26)); }
  for (let i = 0; i < 17; i++) { const a = (i + 0.2 + 0.6 * roll()) / 17 * Math.PI * 2; at(a, 42 + roll() * 3, -0.8); hill(on, 6.4 + roll() * 2.6, 7 + roll() * 3.4, colors[(i * 5 + 2) % 6], i % 3 ? CREAM : "#fbe3ee", n(26)); }
  const many = low ? 16 : 26; for (let i = 0; i < many; i++) { const a = (i + 0.6 * roll()) / many * Math.PI * 2, r = 25.6 + roll() * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.2) continue; at(a, r, 0, 0.72 + roll() * 0.4, 0.5 * (roll() - 0.5)); lolly(on, 4 + roll() * 1.6, colors[(i * 3) % 6], i % 2 ? CREAM : BUTTER, fine * 0.75); }
  // A teapot, a jug and two cups, as large as houses.
  at(-0.47, 36, -0.4, 1); teapot(on, n); at(0.5, 35, -0.4, 1); jug(on, n); at(1.45, 33, -0.3, 1); cup(on, n, PINK); at(-1.55, 34, -0.3, 1); cup(on, n, SKY); at(2.7, 35, -0.4, 1.1); teapot(on, n); at(-2.6, 35, -0.4, 1.1); jug(on, n);
  // Clouds: flat loaves of white clay that hang in the air.
  for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.68 + 0.2 * roll(); at(a, 62, 17 + 8 * roll(), 2.6 + 1.6 * roll()); for (const [x, y, r] of [[-1.6, 0, 0.6], [-0.75, 0.25, 0.9], [0.35, 0.4, 1.08], [1.35, 0.08, 0.76]]) on.ball([x, y, 0.1 * r], [r, r * 0.82, 0.42], { color: i % 3 ? "#fff6e6" : "#fde4ec" }, n(14), n(8), 2.4); }
  return on.done();
}
const BLUE: Glaze = { color: COBALT };
function band(on: Kiln, r: number, y: number, n: (k: number) => number): void { on.wheel([0, 0, 0], [[r, y - 0.16], [r + 0.05, y - 0.16], [r + 0.05, y + 0.16], [r, y + 0.16]], BLUE, n(26)); }
function teapot(on: Kiln, n: (k: number) => number): void {
  on.wheel([0, 0, 0], [[2.6, 0], [2.7, 0.5], [4.2, 1.6], [5, 3.6], [4.7, 5.6], [3.5, 7.1], [2.4, 7.7], [2.5, 7.9], [2.5, 7.9], [2.2, 8.4], [1.1, 8.9], [0.4, 9.1], [0.4, 9.2]], { color: SKY, over: CREAM, kind: KIND.drip, free: 250 }, n(30)); on.ball([0, 9.6, 0], [0.7, 0.65, 0.7], BLUE, n(14), n(8)); band(on, 2.46, 7.8, n);
  on.roll([[4.4, 3, 0], [6.2, 3.6, 0], [6.8, 5.4, 0], [7.8, 7, 0]], (k) => 0.95 - 0.45 * k, { color: CREAM }, n(14), n(10)); on.roll([[-4.2, 6.2, 0], [-6.4, 6.8, 0], [-7.4, 5, 0], [-6.4, 3, 0], [-4.6, 2.6, 0]], () => 0.42, BLUE, n(18), n(8));
}
function jug(on: Kiln, n: (k: number) => number): void {
  on.wheel([0, 0, 0], [[2.3, 0], [2.4, 0.4], [3.5, 1.8], [3.7, 3.4], [2.9, 5.4], [2.4, 6.8], [2.8, 8.2], [3, 8.4], [2.7, 8.3], [2.2, 6.9]], { color: PINK, over: CREAM, kind: KIND.drip, free: 210 }, n(28)); band(on, 2.42, 6.6, n); on.roll([[2.4, 7.4, 0], [4.6, 7.6, 0], [5.2, 5.4, 0], [3.4, 3, 0]], () => 0.36, BLUE, n(16), n(8));
}
function cup(on: Kiln, n: (k: number) => number, color: string): void {
  on.wheel([0, 0, 0], [[3.2, 0], [5.6, 0.5], [5.7, 0.7], [5.4, 0.7], [2, 0.5], [2, 0.9], [3.6, 1.6], [4.2, 3.4], [4.4, 5], [4.1, 5], [3.9, 3.6]], { color, over: CREAM, kind: KIND.drip, free: 160 }, n(28)); on.roll([[4.1, 4.4, 0], [5.9, 4.5, 0], [6, 2.8, 0], [3.9, 2.2, 0]], () => 0.3, BLUE, n(14), n(8));
}
