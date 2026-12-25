/**
 * The pictures that the Scribble draws on the floor, as lines in meters: x to the right, z toward the reader, the middle at 0. Their order is the order in which he draws.
 * They are stretched toward the reader (DEEP), because the camera of the game looks at them from low behind the hero. The rules and the picture both read them from here.
 */
type P2 = readonly [number, number];
/** No line is farther from the middle than this, along x and along z. A line is `THICK` wide, and the short ones of a face are thinner. */
export const REACH = 8, THICK = 0.6;
const DEEP = 1.5;

const ring = (x: number, z: number, r: number, ry = r, from = -1.5, turns = 1.03, n = 22): P2[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + i / n * turns * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * ry]; });
/** A smooth line through all points. */
function curve(line: readonly P2[], closed = false, step = 5): P2[] {
  const n = line.length, get = (i: number) => (closed ? line[(i + n) % n] : line[Math.max(0, Math.min(n - 1, i))]), out: P2[] = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < step; k++) { const t = k / step, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)], at = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); out.push([at(0), at(1)]); }
  out.push(closed ? out[0] : line[n - 1]); return out;
}
/** Two large eyes that look at the reader. Every picture that will stand up has them. */
const eyes = (x: number, z: number, r: number): P2[][] => [-x, x].flatMap((side) => [ring(side, z, r, r * 1.1, -1.5, 1.05, 16), ring(side + r * 0.08, z + r * 0.12, r * 0.22, r * 0.22, 0, 1.2, 8)]);
const smile = (z: number, w: number, deep: number): P2[] => curve([[-w, z], [-w * 0.55, z + deep * 0.8], [0, z + deep], [w * 0.55, z + deep * 0.8], [w, z]]);

const LION: P2[][] = [
  // The sharp hair all around the face makes him a lion.
  Array.from({ length: 23 }, (_, i): P2 => { const a = i / 22 * Math.PI * 2 - 1.71, r = i % 2 ? 4.4 : 3.2; return [Math.cos(a) * r, -1.1 + Math.sin(a) * r * 0.83]; }),
  ...eyes(1.25, -1.8, 1.08), [[-0.4, -0.35], [0.4, -0.35], [0, 0.05], [-0.4, -0.35]], smile(0.25, 1.7, 0.75),
  curve([[-1.7, 2.1], [-2.3, 3.4], [-2.9, 4.6], [-0.7, 4.65], [-0.2, 3.5], [0.2, 3.5], [0.7, 4.65], [2.9, 4.6], [2.3, 3.4], [1.7, 2.1]]), curve([[2.6, 3.9], [3.9, 4.1], [4.6, 3.1], [4.2, 2.4]]),
];
const ROCKET: P2[][] = [
  // The camera makes the far end small and flat, so the tip is long and the face sits low.
  [...curve([[-1.3, 2.9], [-1.7, 1], [-1.6, -1.2], [-0.95, -3.4], [0, -5.2]]), ...curve([[0, -5.2], [0.95, -3.4], [1.6, -1.2], [1.7, 1], [1.3, 2.9]]), [-1.3, 2.9]], ...eyes(0.8, 0, 0.78), smile(1.4, 1, 0.65),
  [[1.7, 0.6], [3.2, 3.5], [1.45, 2.6]], [[-1.7, 0.6], [-3.2, 3.5], [-1.45, 2.6]], [[-1.1, 3], [-1.4, 4.6], [-0.5, 3.7], [0, 5.1], [0.5, 3.7], [1.4, 4.6], [1.1, 3]],
];
const BUTTERFLY: P2[][] = [
  ring(0, -1.7, 2.25, 1.9), ...eyes(1, -2, 0.88), smile(-0.75, 0.95, 0.5), curve([[2, -0.9], [3.4, -3.8], [4.9, -3.4], [4.7, -0.9], [2.9, 0.6], [0.8, 0.5]]), curve([[0.8, 1], [3.6, 1.2], [4.2, 3], [2.8, 4.4], [0.9, 2.9]]),
  curve([[-2, -0.9], [-3.4, -3.8], [-4.9, -3.4], [-4.7, -0.9], [-2.9, 0.6], [-0.8, 0.5]]), curve([[-0.8, 1], [-3.6, 1.2], [-4.2, 3], [-2.8, 4.4], [-0.9, 2.9]]), ring(0, 2, 0.75, 2.1), curve([[0.6, -3.2], [0.9, -4.2], [1.8, -4.8]]), curve([[-0.6, -3.2], [-0.9, -4.2], [-1.8, -4.8]]),
];
/** Only a doodle: it has no eyes, so it never stands up. */
const FLOWER: P2[][] = [
  Array.from({ length: 44 }, (_, i): P2 => { const a = i * 0.36, r = 1.45 * i / 43; return [Math.cos(a) * r, -1.7 + Math.sin(a) * r]; }), curve(Array.from({ length: 24 }, (_, i): P2 => { const a = i / 24 * Math.PI * 2, r = i % 4 === 0 ? 1.8 : i % 4 === 2 ? 4.1 : 3.4; return [Math.cos(a) * r, -1.7 + Math.sin(a) * r * 0.82]; }), true, 3),
  curve([[0.1, 0.2], [-0.2, 2.4], [0.1, 4.9]]), curve([[0, 3.8], [1.6, 2.2], [3.4, 2.3], [2.2, 3.7], [0.1, 4.1]]), curve([[0, 4.1], [-1.6, 2.6], [-3.4, 2.7], [-2.2, 4], [0, 4.4]]),
];
/** The Scribble himself: a tangle, two eyes, two feet, and his crayon. */
const SELF: P2[][] = [
  Array.from({ length: 70 }, (_, i): P2 => { const a = i / 69 * Math.PI * 4.6 - 1.4, r = 3.1 + 0.5 * Math.sin(a * 1.43 + 0.6); return [Math.cos(a) * r - 1, -0.9 + Math.sin(a) * r]; }), ...eyes(1.25, -1.4, 1.15).map((line) => line.map(([x, z]): P2 => [x - 1, z])), smile(0.6, 1.5, 0.9).map(([x, z]): P2 => [x - 1, z]),
  [[-2.2, 2.4], [-2.4, 4.5], [-3.7, 4.7]], [[0.2, 2.4], [0.4, 4.5], [1.7, 4.7]], curve([[2, 0.6], [2.8, 1.3], [3.7, 0.7]]), [[3.7, 3.6], [3.7, -2.4], [4.35, -4.6], [5, -2.4], [5, 3.6], [3.7, 3.6]], [[3.7, -2.2], [5, -2.2]],
];
/** Stretches a picture toward the reader, and makes it as wide as an upright phone shows from 6 meters before it: about 8.5 meters. */
const fit = (lines: P2[][], wide = 1, aside = 0): P2[][] => lines.map((line) => line.map(([x, z]): P2 => [(x + aside) * wide, z * DEEP]));
export const DRAWINGS = { lion: fit(LION, 0.94), rocket: fit(ROCKET), butterfly: fit(BUTTERFLY, 0.83), flower: fit(FLOWER), self: fit(SELF, 0.9, -0.45) } as const;
/** In the order of `pic` in the state: 1 is the first. */
export const PICTURES: readonly (readonly (readonly P2[])[])[] = Object.values(DRAWINGS);

const step = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** How long all lines of a picture are together, in meters. Jumps from line to line do not count. */
export const longOf = (which: number): number => PICTURES[which].reduce((sum, line) => line.reduce((s, p, i) => s + (i ? step(line[i - 1], p) : 0), sum), 0);
/** The place of his crayon when `k` of the picture is drawn, 0 to 1. */
export function along(which: number, k: number): P2 {
  let left = Math.min(1, k) * longOf(which); for (const line of PICTURES[which]) for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]], d = step(a, b); if (left <= d) { const f = d ? left / d : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; } left -= d; }
  return PICTURES[which].at(-1)!.at(-1)!;
}
/** Places on the lines about `gap` meters apart, in the order of drawing. Of n places, place j is drawn when more than (j + 0.5) / n of the picture is. */
export function dotsOf(which: number, gap = 2): P2[] { const many = Math.round(longOf(which) / gap); return Array.from({ length: many }, (_, i) => along(which, (i + 0.5) / many)); }
