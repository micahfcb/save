/** Small tools for planning brush strokes: a fixed dice, paints, soft noise and a field that swirls. */
import { Strokes } from "./painter.ts";

export type Ink = [number, number, number];
export type Dice = () => number;

/** The same numbers in the same order every time, so the town looks the same on every visit. */
export function dice(seed: number): Dice {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** "#rrggbb" as linear light. */
export const ink = (hex: string): Ink => [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255)) as Ink;
export const mix = (a: readonly number[], b: readonly number[], k: number): Ink => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const dim = (a: readonly number[], k: number): Ink => [a[0] * k, a[1] * k, a[2] * k];
/** One paint out of a row, 0 to 1 along it. */
export const along = (row: readonly Ink[], k: number): Ink => { const x = Math.max(0, Math.min(0.9999, k)) * (row.length - 1), i = Math.floor(x); return mix(row[i], row[i + 1], x - i); };
/** Paint is never mixed twice in the same way: a little lighter or darker, a little warmer or cooler. */
export const vary = (a: readonly number[], d: Dice, light = 0.18, warm = 0.08): Ink => { const l = 1 + (d() - 0.5) * 2 * light, w = (d() - 0.5) * 2 * warm; return [a[0] * l * (1 + w), a[1] * l, a[2] * l * (1 - w)]; };
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const step = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const hash = (x: number, y: number) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Soft noise, 0 to 1. */
export function noise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  return (hash(ix, iy) * (1 - su) + hash(ix + 1, iy) * su) * (1 - sv) + (hash(ix, iy + 1) * (1 - su) + hash(ix + 1, iy + 1) * su) * sv;
}

/** A whirl at x, y with radius r. Power above 0 turns counter-clockwise. */
export type Whirl = { x: number; y: number; r: number; power: number };
/** Direction of the paint at a place: whirls on top of a steady drift. `round`: the length after which x repeats. */
export function field(whirls: readonly Whirl[], drift: (x: number, y: number) => readonly [number, number], round = 0): (x: number, y: number) => [number, number] {
  return (x, y) => {
    const base = drift(x, y); let fx = base[0], fy = base[1];
    for (const w of whirls) { let dx = x - w.x; const dy = y - w.y; if (round) dx -= Math.round(dx / round) * round; const q = Math.sqrt(dx * dx + dy * dy) / w.r, k = w.power * Math.exp(-q * q * 0.5) * 1.65 / w.r; fx -= dy * k; fy += dx * k; }
    const l = Math.hypot(fx, fy) || 1; return [fx / l, fy / l];
  };
}
/** Follows the field from a place and puts one stroke behind the other. `stroke` gets each place with its direction and number, and may say stop. */
export function follow(flow: (x: number, y: number) => readonly [number, number], x: number, y: number, len: number, count: number, stroke: (x: number, y: number, angle: number, bend: number, i: number) => boolean | void): void {
  let [dx, dy] = flow(x, y);
  for (let i = 0; i < count; i++) {
    const mx = x + dx * len * 0.5, my = y + dy * len * 0.5, [ex, ey] = flow(mx + dx * len * 0.3, my + dy * len * 0.3), [ax, ay] = flow(mx, my), turn = dx * ey - dy * ex;
    if (stroke(mx, my, Math.atan2(ay, ax), -turn, i) === false) return;
    x = mx + ax * len * 0.42; y = my + ay * len * 0.42; dx = ex; dy = ey;
  }
}
export { Strokes };
