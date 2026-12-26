/** The frame of the Lunch Box: a tin tray with a braided loaf around the picture, a crumb in each corner, a napkin below, and his helmet with parsley on top. */
import { type BufferGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3 } from "three";
import { OUTLINES, scaled } from "../../worlds/lunchbox/shapes.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const STEEL = "#a9b8cc", GOLD = "#f3b72f", CRUST = "#e59a35", LIGHT = "#f6c067", BREAD = "#c9752a", LEAF = "#3f9a38", BLUE = "#3f7cc4", WHITE = "#fbf6ea", CUPS = ["#38a7f0", "#a071e8", "#35c08a", "#f58ab8"];
const plate = (w: number, h: number, d: number, soft = 0.03) => { const s = new Shape(), x = w / 2 - soft, y = h / 2 - soft; s.moveTo(-x, -y).lineTo(x, -y).lineTo(x, y).lineTo(-x, y).closePath(); return new ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: soft, bevelThickness: soft, bevelSegments: 1 }); };
/** A tray with round corners and the opening cut out of it. */
function tray(more: number, deep: number): BufferGeometry {
  const W = OPEN.w / 2, H = OPEN.h / 2, r = more * 0.75, x = W + more, y = H + more, s = new Shape(); s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y); const hole = new Path(); hole.moveTo(-W, -H).lineTo(-W, H).lineTo(W, H).lineTo(W, -H).closePath(); s.holes.push(hole); return new ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1, curveSegments: 5 });
}
export function frame(): BufferGeometry {
  const W = OPEN.w / 2, H = OPEN.h / 2, all: Piece[] = [{ shape: tray(0.44, 0.07), at: [0, 0, 0.03], color: STEEL }, { shape: tray(0.08, 0.1), at: [0, 0, 0.1], color: GOLD }];
  // Two strands of dough that run around each other.
  const a = W + 0.24, b = H + 0.24, long = 4 * (a + b), at = (u: number): [number, number] => { let d = ((u % 1) + 1) % 1 * long; for (const [x, y, dx, dy, l] of [[-a, -b, 1, 0, 2 * a], [a, -b, 0, 1, 2 * b], [a, b, -1, 0, 2 * a], [-a, b, 0, -1, 2 * b]] as const) { if (d <= l) return [x + dx * d, y + dy * d]; d -= l; } return [-a, -b]; };
  for (const s of [0, 1]) { const way = Array.from({ length: 150 }, (_, i) => { const u = i / 150, [x, y] = at(u), w = u * Math.PI * 2 * 17 + s * Math.PI, side = Math.abs(Math.abs(x) - a) < 0.001 ? 1 : 0, k = Math.cos(w) * 0.052; return new Vector3(x + (side ? k : 0), y + (side ? 0 : k), 0.19 + Math.sin(w) * 0.05); }); all.push({ shape: new TubeGeometry(new CatmullRomCurve3(way, true), 160, 0.075, 4, true), at: [0, 0, 0], color: s ? BREAD : "#dd9443" }); }
  // One crumb in each corner, on a cup of its color.
  OUTLINES(false).forEach((line, i) => {
    const x = (i % 2 ? 1 : -1) * (W + 0.22), y = (i < 2 ? 1 : -1) * (H + 0.2); all.push({ shape: new LatheGeometry([[0.001, 0], [0.28, 0], [0.34, 0.1], [0.33, 0.14], [0.28, 0.12], [0.001, 0.12]].map(([p, q]) => new Vector2(p, q)), 20), at: [x, y, 0.2], turn: [Math.PI / 2, 0, 0], color: CUPS[i] });
    if (i === 1) all.push({ shape: new TorusGeometry(0.15, 0.068, 7, 18), at: [x, y, 0.38], color: CRUST }); else all.push({ shape: new ExtrudeGeometry(new Shape(scaled(line, 0.46).map(([p, q]) => new Vector2(p, q))), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 1 }), at: [x, y, 0.33], color: i % 3 ? CRUST : LIGHT });
  });
  // His helmet above, between two carrots.
  all.push({ shape: new LatheGeometry([[0.36, 0], [0.42, 0], [0.36, 0.05], [0.33, 0.16], [0.24, 0.25], [0.1, 0.29], [0.001, 0.295]].map(([p, q]) => new Vector2(p, q)), 22), size: [1, 1, 0.6], at: [0, H + 0.26, 0.28], color: "#7f95b8" }, { shape: new TorusGeometry(0.40, 0.03, 6, 24), size: [1, 0.6, 1], at: [0, H + 0.27, 0.28], turn: [Math.PI / 2, 0, 0], color: GOLD }, { shape: new SphereGeometry(0.05, 8, 5), at: [0, H + 0.57, 0.28], color: GOLD });
  for (const [x, y, r] of [[0, 0.72, 0.1], [0.09, 0.66, 0.075], [-0.09, 0.66, 0.075]]) all.push({ shape: new SphereGeometry(r, 8, 6), at: [x, H + y, 0.28], color: LEAF });
  for (const s of [1, -1]) { all.push({ shape: new LatheGeometry([[0.001, 0], [0.09, 0.03], [0.085, 0.2], [0.04, 0.5], [0.001, 0.6]].map(([p, q]) => new Vector2(p, q)), 10), at: [s * 0.52, H + 0.3, 0.27], turn: [0, 0, -s * (Math.PI / 2 - 0.12)], color: "#f57f1c" }); all.push({ shape: new SphereGeometry(0.09, 7, 5), size: [1.3, 0.8, 0.7], at: [s * 0.48, H + 0.36, 0.25], color: LEAF }); }
  // A folded napkin below, blue and white.
  for (let i = -3; i <= 3; i++) all.push({ shape: plate(0.19, 0.2 - 0.02 * Math.abs(i), 0.06, 0.02), at: [i * 0.18, -H - 0.29, 0.28], turn: [0, 0, i * 0.03], color: i % 2 ? WHITE : BLUE });
  all.push({ shape: new SphereGeometry(0.085, 9, 6), at: [0, -H - 0.29, 0.38], color: CRUST });
  return frameOf(all);
}
