import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, SphereGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Paper Sky: strips of colored paper woven around the picture, a folded plane that flies over the top edge, a kite with its tail, clouds of tissue at the corners. */
const W = OPEN.w / 2, H = OPEN.h / 2, HUES = ["#ff6f5c", "#ffc93c", "#3fc9a2", "#4aa8f0", "#ff9dbb", "#8f6fe0"], CREAM = "#fbf4e2", CLOUD = "#eaf6ff";

/** Flat faces with three corners each. */
function faces(list: number[][][]): BufferGeometry { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(list.flat(2)), 3)); g.computeVertexNormals(); return g; }
const both = (q: number[][]): number[][][] => [q, [q[0], q[2], q[1]]];
const mirror = (q: number[][]) => q.map(([x, y, z]) => [-x, y, z]);

export function frame(): BufferGeometry {
  const all: Piece[] = [], out = 0.15, side = W + out, up = H + out;
  // Strips that go over and under each other: each is a short bent card.
  const row = (x0: number, y0: number, x1: number, y1: number, from: number) => { const long = Math.hypot(x1 - x0, y1 - y0), n = Math.round(long / 0.30), a = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, over = i % 2; all.push({ shape: new BoxGeometry(long / n * 1.02, 0.15, 0.05), at: [x - Math.sin(a) * 0.075, y + Math.cos(a) * 0.075, over ? 0.17 : 0.12], turn: [0, 0, a], color: HUES[(i + from) % 6] }, { shape: new BoxGeometry(long / n * 1.02, 0.15, 0.05), at: [x + Math.sin(a) * 0.075, y - Math.cos(a) * 0.075, over ? 0.12 : 0.17], turn: [0, 0, a], color: over ? CREAM : HUES[(i + from + 3) % 6] }); } };
  row(-side, -up, side, -up, 0); row(-side, up, side, up, 2); row(-side, -up, -side, up, 1); row(side, -up, side, up, 4);
  // Clouds: round tissue, one over the other.
  const puff = new SphereGeometry(1, 11, 8), cloud = (x: number, y: number, k: number) => { for (const [a, b, r, z] of [[-0.24, 0, 0.20, 0.20], [0, 0.09, 0.27, 0.24], [0.25, 0.01, 0.21, 0.20], [0.03, -0.09, 0.24, 0.27]]) all.push({ shape: puff, at: [x + a * k, y + b * k, z], size: [r * k, r * k, 0.13], color: b === 0.09 ? "#ffffff" : CLOUD }); };
  cloud(-side, -up, 1.15); cloud(side, -up, 1.15); cloud(side - 0.1, up + 0.02, 1.0);
  // The plane, with airmail stripes along its wings.
  const at: [number, number, number] = [-0.55, up + 0.30, 0.30], turn: [number, number, number] = [0.5, 0.9, 0.30], wing = [[0.02, 0, 0.62], [0.50, 0.08, -0.40], [0.05, 0, -0.46]], keel = [[0, 0, 0.62], [0.03, 0, -0.46], [0, -0.24, -0.42]];
  all.push({ shape: faces([...both(wing), ...both(mirror(wing))]), at, turn, color: CREAM }, { shape: faces([...both(keel), ...both(mirror(keel))]), at, turn, color: "#e9dcbc" });
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 0.55) / 6, p = (k: number, w: number) => [0.02 + 0.48 * k - w * (1 - k * 0.3), 0.012 + 0.08 * k, 0.62 - 1.02 * k - w * 0.4]; for (const m of [(q: number[][]) => q, mirror]) all.push({ shape: faces([...both(m([p(a, 0), p(b, 0), p(b, 0.09)])), ...both(m([p(a, 0), p(b, 0.09), p(a, 0.09)]))]), at, turn, color: i % 2 ? "#2b4a9c" : "#d93a34" }); }
  // Its way: small dashes in a curve.
  for (let i = 0; i < 7; i++) { const k = i / 6, x = -1.05 - k * 0.75, y = up + 0.22 + 0.22 * Math.sin(k * 3.4) - 0.5 * k * k; all.push({ shape: new BoxGeometry(0.085, 0.03, 0.03), at: [x, y, 0.26], turn: [0, 0, 0.5 - k * 1.2 + Math.cos(k * 3.4) * -0.6], color: "#ffffff" }); }
  // A kite at the right side, and a tail with bows.
  const kx = side + 0.16, ky = 0.42, top = [0, 0.36, 0], low = [0, -0.46, 0], arm = [0.30, 0.08, 0], mid = [0, 0.08, 0.10]; for (const [q, c] of [[[mid, arm, top], HUES[0]], [[mid, low, arm], HUES[1]]] as [number[][], string][]) { all.push({ shape: faces(both(q)), at: [kx, ky, 0.30], turn: [0, 0, -0.25], color: c }, { shape: faces(both(mirror(q))), at: [kx, ky, 0.30], turn: [0, 0, -0.25], color: c === HUES[0] ? HUES[3] : HUES[0] }); }
  const bow = (s: number) => faces(both([[0, 0, 0], [s * 0.11, 0.06, 0], [s * 0.11, -0.06, 0]])); for (let i = 0; i < 5; i++) { const x = kx - 0.12 + 0.05 * Math.sin(i * 1.7), y = ky - 0.56 - i * 0.17; all.push({ shape: bow(1), at: [x, y, 0.30], color: HUES[(i + 2) % 6] }, { shape: bow(-1), at: [x, y, 0.30], color: HUES[(i + 2) % 6] }, { shape: new CylinderGeometry(0.008, 0.008, 0.19, 4), at: [x, y - 0.05, 0.29], color: CREAM }); }
  return frameOf(all);
}
