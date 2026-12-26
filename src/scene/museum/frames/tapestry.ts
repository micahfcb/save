import { BoxGeometry, type BufferGeometry, BufferAttribute, LatheGeometry, SphereGeometry, Vector2 } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Banner Castle: a thick gold cord around the picture, a striped banner that is rolled up on a pole above it, with its fringe, and a long tassel at each side. */
const W = OPEN.w / 2, H = OPEN.h / 2, GOLD = "#e2a02c", ROYAL = "#2a55cc", IVORY = "#f3e8cc", OAK = "#b77a3c", NAVY = "#1c2c78";

/** A stripe of the rolled banner: a soft, thick ring along x. */
function roll(w: number, r: number): BufferGeometry {
  const g = new LatheGeometry([[r * 0.93, -w / 2], [r, -w * 0.3], [r, w * 0.3], [r * 0.93, w / 2]].map(([x, y]) => new Vector2(x, y)), 14); g.rotateZ(Math.PI / 2); return g;
}
/** A pennant that hangs from the roll: straight above, a round point below. */
function flap(w: number, h: number): BufferGeometry {
  const g = new BoxGeometry(w, h, 0.05, 5, 3, 1), p = g.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = (p.getX(i) / w) * 2, k = 0.5 - p.getY(i) / h; p.setY(i, h / 2 - k * h * (1 - 0.55 * x * x)); p.setZ(i, p.getZ(i) + 0.04 * k * Math.cos(x * 1.4)); }
  g.computeVertexNormals(); return g;
}
export function frame(): BufferGeometry {
  const all: Piece[] = [], strand = new SphereGeometry(1, 7, 5), out = 0.13, low = -H - out, up = H + out, side = W + out;
  // The cord: short fat strands that lean, one beside the other.
  const cord = (x0: number, y0: number, x1: number, y1: number) => { const long = Math.hypot(x1 - x0, y1 - y0), n = Math.round(long / 0.155), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; all.push({ shape: strand, at: [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0.15], turn: [0, 0, a + 0.75], size: [0.17, 0.085, 0.13], color: i % 6 === 5 ? ROYAL : GOLD }); } };
  cord(-side, low, side, low); cord(-side, low, -side, up); cord(side, low, side, up);
  for (const s of [-1, 1]) all.push({ shape: new SphereGeometry(0.21, 14, 10), at: [s * side, low, 0.17], color: ROYAL }, { shape: new SphereGeometry(0.09, 10, 7), at: [s * side, low, 0.36], color: GOLD });
  // The pole with its balls, and the banner on it.
  const pole = new LatheGeometry([[0.06, -W - 0.5], [0.06, W + 0.5]].map(([x, y]) => new Vector2(x, y)), 10); pole.rotateZ(Math.PI / 2); const top = H + 0.28, n = 11, w = (W * 2 + 0.44) / n; all.push({ shape: pole, at: [0, top, 0.24], color: OAK });
  for (const s of [-1, 1]) all.push({ shape: new SphereGeometry(0.15, 14, 10), at: [s * (W + 0.52), top, 0.24], color: GOLD });
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w, blue = i % 2 === 0; all.push({ shape: roll(w, 0.19), at: [x, top, 0.24], color: blue ? ROYAL : IVORY }); if (i < n) all.push({ shape: flap(w * 0.94, 0.26), at: [x, top - 0.25, 0.30], color: blue ? IVORY : ROYAL }, { shape: new SphereGeometry(0.035, 6, 5), at: [x, top - 0.40, 0.33], color: GOLD }); }
  // Two tassels hang down from the pole.
  const tassel = new LatheGeometry([[0, 0], [0.09, -0.03], [0.10, -0.12], [0.06, -0.19], [0.085, -0.22], [0.085, -0.28], [0.07, -0.31], [0.13, -0.42], [0.15, -0.80], [0, -0.78]].reverse().map(([x, y]) => new Vector2(x, y)), 12), string = new BoxGeometry(0.035, 0.9, 0.035);
  for (const s of [-1, 1]) all.push({ shape: string, at: [s * (W + 0.40), top - 0.5, 0.30], color: GOLD }, { shape: tassel, at: [s * (W + 0.40), top - 0.9, 0.30], color: GOLD }, { shape: new BoxGeometry(0.19, 0.055, 0.19), at: [s * (W + 0.40), top - 1.15, 0.30], color: NAVY });
  return frameOf(all);
}
