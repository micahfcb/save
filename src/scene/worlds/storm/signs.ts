/** Bent glass tubes. Each sign is drawn as lines in its own plane, x right, y up, about 2 wide and 2 high. All shapes are made up for this town. */
import type { V3 } from "../../../contract.ts";
import type { P2 } from "../felt/shape.ts";
import { CYAN, LEMON, MINT, PINK, VIOLET, WHITE } from "./light.ts";

type Color = readonly number[];
export type Line = { points: P2[]; color: Color; closed?: boolean; /** Its tube is so many times as thick. */ thick?: number; chase?: number };
/** Where a sign hangs. `group`: it gets its light back with bulb number 0 to 3 of the world. */
export type Sign = { at: V3; turn: number; size: number; group: number; lines: Line[]; blank?: { rx:number; ry:number; shift:number }; lean?: number };

export const arc = (x: number, y: number, r: number, from: number, to: number, n = 14, ry = r): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * ry]; });
export const ring = (x: number, y: number, r: number, n = 18, ry = r): P2[] => arc(x, y, r, 0, Math.PI * 2, n, ry).slice(0, n);
const { PI } = Math;
const star = (r: number, k: number): P2[] => Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5, q = i % 2 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
/** A curve through the points. */
export function smooth(p: readonly P2[], closed = false, steps = 5): P2[] {
  const n = p.length, out: P2[] = [], at = (i: number) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < steps; k++) { const t = k / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)) as unknown as P2); }
  if (!closed) out.push(p[n - 1]); return out;
}
export const BOLT: P2[] = [[0.12, 1], [-0.5, -0.08], [-0.08, -0.08], [-0.26, -1], [0.52, 0.22], [0.08, 0.22], [0.42, 1]];
const CLOUD = smooth([[-0.95, -0.28], [-1.18, 0.05], [-0.86, 0.36], [-0.62, 0.34], [-0.42, 0.78], [0.06, 0.88], [0.4, 0.58], [0.72, 0.62], [0.98, 0.34], [1.2, 0.08], [1, -0.28]], false, 4);

export const DRAWN: Record<string, Line[]> = {
  cloud: [{ points: CLOUD, color: CYAN, thick: 1.2 }, { points: CLOUD.map(([x, y]): P2 => [x * 0.86, y * 0.82 + 0.02]), color: VIOLET }, { points: BOLT.map(([x, y]): P2 => [x * 0.72, y * 0.8 - 0.62]), color: LEMON, closed: true, thick: 1.5 }, { points: BOLT.map(([x, y]): P2 => [x * 0.34 + 0.01, y * 0.44 - 0.62]), color: WHITE, closed: true }],
  star: [{ points: star(1, 0.45), color: PINK, closed: true }, { points: star(0.62, 0.45), color: LEMON, closed: true }],
  moon: [{ points: [...arc(0, 0, 1, 0.75, 5.53, 18), ...arc(0.42, 0, 0.74, 5.05, 1.23, 14)], color: LEMON, closed: true }, { points: star(0.24, 0.42).map(([x, y]): P2 => [x + 0.62, y + 0.1]), color: CYAN, closed: true }],
  fish: [{ points: smooth([[-0.72, 0], [-0.3, 0.5], [0.4, 0.5], [0.95, 0], [0.4, -0.5], [-0.3, -0.5]], true), color: CYAN, closed: true }, { points: [[-0.72, 0], [-1.15, 0.45], [-1, 0], [-1.15, -0.45]], color: PINK, closed: true }, { points: ring(0.52, 0.12, 0.12, 8), color: WHITE, closed: true }, { points: arc(0.05, 0, 0.32, -1, 1, 6), color: MINT }, { points: ring(1.2, 0.5, 0.13, 8), color: WHITE, closed: true }, { points: ring(1.36, 0.92, 0.19, 8), color: WHITE, closed: true }],
  shoe: [{ points: smooth([[-0.9, 0.75], [-0.35, 0.72], [-0.1, 0.18], [0.6, -0.05], [1.05, -0.28], [1.08, -0.5], [-0.95, -0.5], [-0.98, 0.1]], true, 4), color: MINT, closed: true }, { points: [[-1.02, -0.72], [1.12, -0.72]], color: WHITE }, { points: [[-0.3, 0.42], [0.02, 0.5]], color: PINK }, { points: [[-0.12, 0.16], [0.24, 0.3]], color: PINK }, { points: [[0.14, 0.02], [0.46, 0.16]], color: PINK }, { points: BOLT.map(([x, y]): P2 => [x * 0.26 - 0.56, y * 0.34 - 0.02]), color: LEMON, closed: true }],
  umbrella: [{ points: [...arc(0, 0, 1.05, PI, 0, 16), ...arc(0.7, 0, 0.35, 0, PI, 6), ...arc(0, 0, 0.35, 0, PI, 6), ...arc(-0.7, 0, 0.35, 0, PI, 6)], color: PINK, closed: true }, { points: [[0, 0.35], [0, -0.75], ...arc(0.2, -0.78, 0.2, PI, PI * 2, 6)], color: CYAN }, { points: [[-0.9, -0.45], [-1, -0.75]], color: WHITE }, { points: [[0.75, -0.4], [0.65, -0.7]], color: WHITE }],
  cone: [{ points: [[-0.5, 0.05], [0, -1.05], [0.5, 0.05]], color: LEMON }, { points: smooth([[-0.62, 0.05], [-0.62, 0.42], [-0.3, 0.6], [-0.2, 0.95], [0.12, 1.12], [0.3, 0.7], [0.62, 0.45], [0.62, 0.05]], true, 4), color: PINK, closed: true }, { points: [[-0.24, -0.04], [0.16, -0.66]], color: LEMON }, { points: [[0.24, -0.04], [-0.16, -0.66]], color: LEMON }],
  planet: [{ points: ring(0, 0, 0.62, 18), color: VIOLET, closed: true }, { points: ring(0, 0, 1.2, 24, 0.3).map(([x, y]): P2 => [x * 0.95 - y * 0.3, y * 0.95 + x * 0.3]), color: CYAN, closed: true }, { points: arc(-0.05, 0.05, 0.38, 1.2, 2.8, 6), color: PINK }],
  cactus: [{ points: smooth([[-0.24, -0.9], [-0.24, -0.1], [-0.55, -0.05], [-0.6, 0.35], [-0.78, 0.4], [-0.9, 0.2], [-0.86, -0.35], [-0.3, -0.42]], false, 3), color: MINT }, { points: [[-0.24, -0.1], [-0.24, 0.7], ...arc(0, 0.75, 0.24, PI, 0, 8), [0.24, 0.1], [0.55, 0.16], [0.6, 0.5], [0.76, 0.56], [0.88, 0.36], [0.84, -0.12], [0.24, -0.2], [0.24, -0.9]], color: MINT }, { points: arc(0, 1.12, 0.16, 0, PI * 2, 7), color: PINK }, { points: [[-0.62, -0.95], [0.62, -0.95]], color: LEMON }],
  note: [{ points: ring(-0.45, -0.7, 0.3, 10, 0.24), color: CYAN, closed: true }, { points: ring(0.55, -0.5, 0.3, 10, 0.24), color: CYAN, closed: true }, { points: [[-0.16, -0.68], [-0.16, 0.72], [0.84, 0.95], [0.84, -0.48]], color: CYAN }, { points: [[-0.16, 0.42], [0.84, 0.65]], color: VIOLET }],
  cup: [{ points: [[-0.7, 0.2], [-0.52, -0.85], [0.42, -0.85], [0.6, 0.2]], color: CYAN, closed: true }, { points: arc(0.62, -0.25, 0.3, 1.5, -1.6, 8), color: CYAN }, { points: smooth([[-0.4, 0.42], [-0.52, 0.65], [-0.3, 0.85], [-0.42, 1.1]], false, 4), color: PINK }, { points: smooth([[0, 0.42], [-0.12, 0.65], [0.1, 0.85], [-0.02, 1.1]], false, 4), color: PINK }, { points: smooth([[0.36, 0.42], [0.24, 0.65], [0.46, 0.85], [0.34, 1.1]], false, 4), color: PINK }],
  rocket: [{ points: smooth([[0, 1.15], [0.36, 0.55], [0.36, -0.4], [-0.36, -0.4], [-0.36, 0.55]], true, 4), color: WHITE, closed: true }, { points: ring(0, 0.38, 0.17, 10), color: CYAN, closed: true }, { points: [[-0.36, -0.05], [-0.72, -0.62], [-0.32, -0.42]], color: PINK }, { points: [[0.36, -0.05], [0.72, -0.62], [0.32, -0.42]], color: PINK }, { points: [[-0.2, -0.58], [0, -1.1], [0.2, -0.58]], color: LEMON }],
};
