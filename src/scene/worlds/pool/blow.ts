/** Blowing up toys: tubes, rings, balls and leaves of vinyl. Each is welded from panels that bulge between their seams. The points go into the workshop of ../racetrack/forge.ts. */
import { Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { type Forge, type Style, spot } from "../racetrack/forge.ts";
import { CLEAR, LEAF, RUBBER, VINYL } from "./vinyl.ts";

export const CORAL = "#ff5347", YELLOW = "#ffc61f", WHITE = "#fdf9ee", TURQ = "#10b9c6", PINK = "#ff7fb2", BLUE = "#2476e0", GREEN = "#35b552", ORANGE = "#ff8a26", NAVY = "#1b3570", LIME = "#a8dc3e", VIOLET = "#8f63dd";
export type Ways = { low: boolean };
const T = Math.PI * 2;
/** A skin along a line. `rx`: half its width to the side, `ry`: half its thickness. The ends may close to a point. */
export function skin(f: Forge, line: readonly V3[], rx: (k: number) => number, ry: (k: number) => number, sides: number, st: Style | ((k: number, a: number) => Style), up: V3 = [0, 1, 0]): Forge {
  const n = line.length, d = new Vector3(), s = new Vector3(), w = new Vector3(), u = new Vector3(...up); let last: Vector3 | null = null;
  const rows = line.map((p, i): V3[] => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], k = i / (n - 1); d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); s.crossVectors(d, u); if (s.lengthSq() < 1e-3) s.set(1, 0, 0); if (last && s.dot(last) < 0) s.negate(); s.normalize(); last = s.clone(); w.crossVectors(s, d).normalize(); return Array.from({ length: sides }, (_, j): V3 => { const q = (j / sides) * T, x = Math.sin(q) * rx(k), y = Math.cos(q) * ry(k); return [p[0] + s.x * x + w.x * y, p[1] + s.y * x + w.y * y, p[2] + s.z * x + w.z * y]; }); });
  return f.net(rows, typeof st === "function" ? (row, col) => st(row / (n - 1), (col % sides) / sides) : st, true);
}
/** A round pipe. (The one of the workshop is inside out.) */
export function pipe(f: Forge, line: readonly V3[], r: number | ((k: number) => number), sides: number, st: Style, closed = false): Forge { const q = typeof r === "number" ? () => r : r; return skin(f, closed ? [...line, line[0]] : line, q, q, sides, st, Math.abs(line[1][0] - line[0][0]) + Math.abs(line[1][2] - line[0][2]) < 1e-3 ? [0, 0, 1] : [0, 1, 0]); }
/** Panels one after the other along a line: each bulges, and there is a small groove at each weld. */
export function panels(f: Forge, at: (k: number) => V3, r: (k: number) => number, many: number, cols: number, sides: number, st: (i: number) => Style, flat = 1, deep = 0.12): Forge {
  for (let i = 0; i < many; i++) skin(f, Array.from({ length: cols + 1 }, (_, j) => at((i + j / cols) / many)), (k) => r((i + k) / many) * (1 - deep * (2 * Math.abs(k - 0.5)) ** 4), (k) => r((i + k) / many) * flat * (1 - deep * (2 * Math.abs(k - 0.5)) ** 4), sides, st(i)); return f;
}
/** A swim ring that lies on the water. */
export function donut(f: Forge, y: number, R: number, r: number, many: number, cols: number, sides: number, st: (i: number) => Style, flat = 1, from = 0): Forge {
  // Lay out each panel around the same set of radial planes. The first and last
  // rows meet exactly, even on a low-detail ring with two rows per panel.
  for (let i = 0; i < many; i++) {
    const rows = Array.from({ length: cols + 1 }, (_, j) => {
      const angle = ((i + j / cols) / many) * T + from;
      const width = r * (1 - .105 * (2 * j / cols - 1) ** 4);
      return Array.from({ length: sides }, (_, k): V3 => {
        const a = k * T / sides, d = R + width * Math.sin(a);
        return [Math.sin(angle) * d, y + width * Math.cos(a) * flat, Math.cos(angle) * d];
      });
    });
    f.net(rows, st(i), true);
  }
  return f;
}
/** A ball of gores, like a beach ball, with a cap at both ends. */
export function gores(f: Forge, at: V3, r: number, many: number, cols: number, rows: number, colors: readonly string[], cap: string): Forge {
  for (let i = 0; i < many; i++) f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, c): V3 => { const q = ((j / rows) * 0.92 + 0.04) * Math.PI - Math.PI / 2, a = ((i + c / cols) / many) * T, k = r * (1 + 0.054 * Math.sin((c / cols) * Math.PI)); return [at[0] + Math.sin(a) * Math.cos(q) * k, at[1] + Math.sin(q) * k, at[2] + Math.cos(a) * Math.cos(q) * k]; })), { c: colors[i % colors.length], k: VINYL, m: 0.25 });
  for (const s of [1, -1]) f.egg([at[0], at[1] + s * r * 0.965, at[2]], [r * 0.24, r * 0.06, r * 0.24], { c: cap, k: VINYL, m: 0 }, 10, 4); return f;
}
/** The little valve. No toy of vinyl is without one. It points along +y. */
export const valve = (f: Forge, low: boolean): Forge => (low ? f : f.lathe([[0.15, 0], [0.15, 0.03], [0.07, 0.05], [0.07, 0.16], [0.1, 0.17], [0.1, 0.24], [0, 0.25]], 8, { c: WHITE, k: CLEAR }));
/** A blown-up palm. */
export function palm(f: Forge, x: number, z: number, yaw: number, h: number, low: boolean, colors: readonly [string, string] = [ORANGE, YELLOW]): Forge {
  const lean = 0.16 * h, distant = h > 7, n = distant ? 4 : 5; f.place(spot(x, 0, z, yaw)); if (!distant) donut(f, 0.42, 1.0, 0.44, 6, low ? 2 : 3, low ? 6 : 9, (i) => ({ c: i % 2 ? WHITE : CORAL, k: VINYL }));
  panels(f, (k) => [lean * k * k, 0.3 + k * (h - 0.9), 0], (k) => (0.56 - 0.2 * k) * h * 0.2, n, low ? 2 : 4, low ? 5 : 11, (i) => ({ c: colors[i % 2], k: VINYL }), 1, 0.3);
  const leaves = low ? 5 : 7; for (let i = 0; i < leaves; i++) { const a = (i / leaves) * T + 0.3, long = h * (0.42 + 0.05 * (i % 2)), line = Array.from({ length: low ? 5 : 8 }, (_, j): V3 => { const k = j / (low ? 4 : 7), out = long * k; return [lean + Math.sin(a) * out, h - 0.68 + long * (0.42 * Math.sin(k * 2.5) - 0.42 * k * k), Math.cos(a) * out]; }); skin(f, line, (k) => h * 0.125 * Math.max(0.03, Math.sin(Math.PI * (0.12 + 0.88 * k)) ** 0.7), (k) => h * 0.045 * Math.max(0.05, Math.sin(Math.PI * (0.12 + 0.88 * k)) ** 0.6), low ? 5 : 8, { c: i % 2 ? GREEN : "#52c95a", k: VINYL, m: 0.7 }); }
  if (!distant) for (const a of [0.4, 2.4, 4.6]) f.egg([lean + Math.sin(a) * h * 0.075, h - 0.95, Math.cos(a) * h * 0.075], [h * 0.05, h * 0.055, h * 0.05], { c: "#a4602c", k: RUBBER }, 8, 6); return f;
}
/** A leafy tree or bush far behind the fence. */
export const bush = (f: Forge, at: V3, r: number, c: string, low: boolean): Forge => f.egg(at, [r, r * 0.86, r], { c, k: LEAF }, low ? 6 : 10, low ? 4 : 7);
