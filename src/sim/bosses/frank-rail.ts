/** Arc-length samples keep Frank, the tabletop paint, and onion contact on one curve. */
import type { V3 } from "../../contract.ts";
import { FRANK_START } from "../../worlds/grillpark.ts";

type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];
const start: Point = [FRANK_START[0], FRANK_START[2]];
const join: Point = [0, -2.4];
const lead: Curve = [start, [-2.4, -5.2], [-1.4, -3.6], join];
const curves: Curve[] = [
  [join, [1.7, -1.0], [-7, -3.4], [-7, 2.6]],
  [join, [2.25, -0.5], [7, -2.8], [7, 2.6]],
  [join, [2.6, -4.2], [7, -8.4], [7, 2.6]],
];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function point(c: Curve, t: number): Point {
  const m = 1 - t, weights = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
  return [c.reduce((sum, v, i) => sum + v[0] * weights[i], 0), c.reduce((sum, v, i) => sum + v[1] * weights[i], 0)];
}
function build(exit: Curve) {
  const samples = [{ pos: start, d: 0 }];
  for (const curve of [lead, exit]) for (let i = 1; i <= 64; i++) {
    const p = point(curve, i / 64), last = samples.at(-1)!;
    samples.push({ pos: p, d: last.d + Math.hypot(p[0] - last.pos[0], p[1] - last.pos[1]) });
  }
  return samples;
}
const paths = curves.map(build);
export const FRANK_JOIN = paths[0][64].d;
const path = (route: number) => paths[route] ?? paths[1];
export const frankLength = (route: number): number => path(route).at(-1)!.d;
export function frankSample(route: number, distance: number): V3 {
  const points = path(route), end = points.at(-1)!;
  let lo = 0, hi = points.length - 1;
  if (distance >= end.d) lo = hi - 1;
  else if (distance <= 0) hi = 1;
  else while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].d <= distance) lo = mid;
    else hi = mid;
  }
  const a = points[lo], b = points[hi], t = (distance - a.d) / (b.d - a.d);
  return [mix(a.pos[0], b.pos[0], t), 0.06, mix(a.pos[1], b.pos[1], t)];
}
export const FRANK_ONION_DIST = frankLength(1) - 5.3;
