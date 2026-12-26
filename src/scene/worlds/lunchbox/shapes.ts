/** The four shapes, each about 1 high around the middle: a star, a ring, a long-necked dinosaur, and a flower that looks a lot like the star. The crumbs, the holes in the cups, the signs and the frame are all cut from these. */
import { CatmullRomCurve3, Vector3 } from "three";

type P = [number, number];
const smooth = (points: P[], each: number): P[] => { const c = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)), true, "centripetal"), n = points.length * each; return Array.from({ length: n }, (_, i) => { const p = c.getPoint(i / n); return [p.x, p.y]; }); };
const petals = (many: number, inside: number, outside: number, sharp: number, n: number): P[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = (0.5 + 0.5 * Math.cos(a * many)) ** sharp, r = inside + (outside - inside) * k; return [Math.sin(a) * r, Math.cos(a) * r]; });
const DINO: P[] = [[0.10, -0.5], [0.25, -0.5], [0.25, -0.24], [0.34, -0.02], [0.38, 0.19], [0.52, 0.19], [0.60, 0.30], [0.53, 0.43], [0.36, 0.47], [0.21, 0.37], [0.14, 0.13], [-0.06, 0.12], [-0.27, 0.04], [-0.44, -0.14], [-0.64, -0.24], [-0.43, -0.31], [-0.30, -0.29], [-0.30, -0.5], [-0.14, -0.5], [-0.11, -0.29], [0.08, -0.29]];
/** Outline of shape i, in the order of SHAPES in sim/bosses/nugget-cups.ts. The ring is round here, its middle is RING. */
export const OUTLINES = (fine: boolean): P[][] => [
  smooth(Array.from({ length: 10 }, (_, i): P => { const a = (i / 10) * Math.PI * 2, r = i % 2 ? 0.27 : 0.56; return [Math.sin(a) * r, Math.cos(a) * r - 0.03]; }), fine ? 4 : 2),
  petals(1, 0.5, 0.5, 1, fine ? 28 : 16),
  smooth(DINO, fine ? 3 : 1),
  petals(5, 0.33, 0.55, 0.55, fine ? 45 : 25),
];
export const RING = 0.21;
export const scaled = (line: P[], k: number, flip = false): P[] => line.map(([x, y]) => [x * k * (flip ? -1 : 1), y * k]);
