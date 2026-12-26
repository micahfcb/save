import { BoxGeometry, type BufferGeometry, BufferAttribute, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Night Bedroom: a small bed. Two turned posts, a patchwork blanket that hangs over the top board, an arrow of the remote control at each lower corner, and the key of the toy between them. */
const W = OPEN.w / 2, H = OPEN.h / 2, WOOD = "#efe2c8", BLUE = "#7fa6d8", NAVY = "#31407f", LIME = "#a8f25a";
const QUILT = ["#5a71b8", "#d483a0", "#eadfc8", "#1fa79f", "#9a86cf", "#7fa6d8"];

/** One patch of the blanket, stuffed. */
function patch(w: number, h: number): BufferGeometry {
  const g = new BoxGeometry(w, h, 1, 4, 4, 1), p = g.getAttribute("position") as BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, y = p.getY(i) / h * 2, puff = Math.sqrt(Math.max(0, (1 - x * x) * (1 - y * y))); p.setZ(i, p.getZ(i) > 0 ? 0.05 + puff * 0.09 : 0); }
  g.computeVertexNormals(); return g;
}
/** An arrow, up. */
function arrow(): BufferGeometry {
  const head = new CylinderGeometry(0.105, 0.105, 0.03, 3); head.rotateX(Math.PI / 2); return head;
}
export function frame(): BufferGeometry {
  const post = new LatheGeometry(([[0, -1.52], [0.15, -1.52], [0.17, -1.46], [0.17, -1.25], [0.12, -1.18], [0.12, -1.08], [0.155, -0.9], [0.165, -0.6], [0.13, -0.25], [0.12, 0], [0.13, 0.25], [0.165, 0.6], [0.155, 0.9], [0.12, 1.08], [0.12, 1.18], [0.17, 1.25], [0.17, 1.46], [0.08, 1.52], [0.06, 1.56]] as const).map(([x, y]) => new Vector2(x, y)), 14);
  const all: Piece[] = [];
  for (const s of [-1, 1]) {
    all.push({ shape: post, at: [s * (W + 0.17), 0, 0.2], color: WOOD }, { shape: new SphereGeometry(0.17, 16, 10), at: [s * (W + 0.17), 1.7, 0.2], color: BLUE });
    for (const y of [-1.13, 1.13]) all.push({ shape: new TorusGeometry(0.125, 0.035, 6, 16), at: [s * (W + 0.17), y, 0.2], turn: [Math.PI / 2, 0, 0], color: BLUE });
  }
  all.push({ shape: new BoxGeometry(W * 2 + 0.1, 0.3, 0.2), at: [0, -H - 0.15, 0.16], color: WOOD }, { shape: new BoxGeometry(W * 2 + 0.1, 0.05, 0.26), at: [0, -H - 0.29, 0.17], color: BLUE }, { shape: new BoxGeometry(W * 2 + 0.1, 0.4, 0.14), at: [0, H + 0.2, 0.13], color: WOOD });
  // The blanket: two rows, the lower patches hang down in a wavy edge outside the opening.
  const n = 10, w = (W * 2 + 0.06) / n;
  for (let i = 0; i < n; i++) for (let row = 0; row < 2; row++) { const h = row ? 0.26 : 0.24; all.push({ shape: patch(w * 0.985, h), at: [-W - 0.03 + w * (i + 0.5), H + (row ? 0.39 : 0.14) + 0.012 * Math.sin(i * 1.7), 0.21 + 0.02 * Math.sin(i * 1.3)], color: QUILT[(i * 2 + row * 3 + (i >> 2)) % QUILT.length] }); }
  // Two arrows of the remote control, on the lower board.
  for (const s of [-1, 1]) {
    all.push({ shape: new CylinderGeometry(0.165, 0.18, 0.09, 26), at: [s * 1.05, -H - 0.15, 0.3], turn: [Math.PI / 2, 0, 0], color: "#1c1c28" });
    all.push({ shape: arrow(), at: [s * 1.09, -H - 0.15, 0.355], turn: [0, 0, s * Math.PI / 2], color: LIME, glow: 0.7 }, { shape: new BoxGeometry(0.11, 0.065, 0.03), at: [s * 0.99, -H - 0.15, 0.355], color: LIME, glow: 0.7 });
  }
  // The key of the toy lies between them.
  const low = -H - 0.15, steel = "#c9d2e4"; all.push({ shape: new CylinderGeometry(0.035, 0.035, 0.34, 12), at: [0.2, low, 0.3], turn: [0, 0, Math.PI / 2], color: steel }, { shape: new CylinderGeometry(0.075, 0.09, 0.07, 18), at: [0.38, low, 0.3], turn: [0, 0, Math.PI / 2], color: NAVY }, { shape: new SphereGeometry(0.055, 14, 10), at: [0.04, low, 0.3], color: steel });
  for (const s of [-1, 1]) all.push({ shape: new TorusGeometry(0.095, 0.032, 8, 20), at: [-0.03, low + s * 0.11, 0.3], color: steel });
  return frameOf(all);
}
