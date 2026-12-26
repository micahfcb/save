import { BoxGeometry, type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Zap City: a dark sign box, two glowing tubes around the opening, big round bulbs on its corners and a bolt of glass on top. */
const W = OPEN.w / 2, H = OPEN.h / 2;
function loop(out: number, z: number, thick: number, color: string): Piece {
  const x = W + out, y = H + out, r = 0.16, p: Vector3[] = [];
  for (const [cx, cy, from] of [[x - r, y - r, 0], [-x + r, y - r, 1], [-x + r, -y + r, 2], [x - r, -y + r, 3]]) for (let i = 0; i <= 4; i++) { const a = ((from + i / 4) * Math.PI) / 2; p.push(new Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0)); }
  return { shape: new TubeGeometry(new CatmullRomCurve3(p, true, "catmullrom", 0.1), 84, thick, 6, true), at: [0, 0, z], color, glow: 1 };
}
export function frame(): BufferGeometry {
  const bar = (w: number, h: number, x: number, y: number): Piece => ({ shape: new BoxGeometry(w, h, 0.26), at: [x, y, 0.15], color: "#2b2460" }), all: Piece[] = [bar(W * 2 + 0.72, 0.36, 0, H + 0.18), bar(W * 2 + 0.72, 0.36, 0, -H - 0.18), bar(0.36, H * 2, W + 0.18, 0), bar(0.36, H * 2, -W - 0.18, 0)];
  // A rim of brass inside and outside, so that the box has an edge.
  for (const [w, h, x, y] of [[W * 2 + 0.80, 0.05, 0, H + 0.36], [W * 2 + 0.80, 0.05, 0, -H - 0.36], [0.05, H * 2 + 0.76, W + 0.36, 0], [0.05, H * 2 + 0.76, -W - 0.36, 0]]) all.push({ shape: new BoxGeometry(w, h, 0.32), at: [x, y, 0.16], color: "#d9b25a" });
  all.push(loop(0.12, 0.33, 0.034, "#45e6ff"), loop(0.25, 0.33, 0.034, "#ff5fd0"));
  for (const x of [-1, 1]) for (const y of [-1, 1]) all.push({ shape: new CylinderGeometry(0.13, 0.15, 0.12, 14), at: [x * (W + 0.18), y * (H + 0.18), 0.32], turn: [Math.PI / 2, 0, 0], color: "#d9b25a" }, { shape: new SphereGeometry(0.15, 14, 10), at: [x * (W + 0.18), y * (H + 0.18), 0.45], size: [1, 1, 0.62], color: "#ffe07a", glow: 0.9 });
  // The bolt: two leaves in a ring.
  const tip = H + 0.2; all.push({ shape: new CylinderGeometry(0.42, 0.42, 0.10, 26), at: [0, tip, 0.36], turn: [Math.PI / 2, 0, 0], color: "#2b2460" }, { shape: new TorusGeometry(0.42, 0.045, 8, 30), at: [0, tip, 0.42], color: "#45e6ff", glow: 1 });
  for (const s of [1, -1]) all.push({ shape: leaf(), at: [0, tip, 0.44], turn: [0, 0, s > 0 ? 0 : Math.PI], size: [0.34, 0.34, 0.14], color: "#ffe45c", glow: 1 });
  return frameOf(all);
}
/** Half of a bolt, a wedge of three sides. */
function leaf(): BufferGeometry { const g = new CylinderGeometry(1, 1, 1, 3, 1).toNonIndexed(), p = g.getAttribute("position"), corner = [[0.24, 1], [-0.46, -0.1], [0.12, -0.1]]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.round((Math.atan2(x, z) / (Math.PI * 2)) * 3 + 3) % 3, mid = Math.hypot(x, z) < 0.01, c = mid ? [-0.03, 0.27] : corner[a]; p.setXYZ(i, c[0], c[1], y); } g.computeVertexNormals(); g.setIndex(Array.from({ length: p.count }, (_, i) => i)); return g; }
