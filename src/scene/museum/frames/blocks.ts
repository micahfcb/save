import { BoxGeometry, type BufferGeometry, CylinderGeometry, ExtrudeGeometry, Shape } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

/** Block Town: the picture stands in a gate of toy blocks. Two towers of painted blocks at the sides, a beam on top with an arch and two small roofs, and one gold block that sticks out: the loose one. */
const W = OPEN.w / 2, H = OPEN.h / 2, WOOD = "#e0b27a", TEAL = "#2fae9f", VIOLET = "#7a5cd0", ROSE = "#e58fb8", SKY = "#5f9fd6", GOLD = "#ffc91f", BLUE = "#3b62c8", CREAM = "#fbf1d8";
/** Bare wood shows at the edges, and the paint is on the faces. */
const block = (x: number, y: number, w: number, h: number, color: string, out = 0, turn = 0): Piece[] => [
  { shape: new BoxGeometry(w, h, 0.30), at: [x, y, 0.15 + out], turn: [0, 0, turn], color: WOOD }, { shape: new BoxGeometry(w - 0.05, h - 0.05, 0.03), at: [x, y, 0.302 + out], turn: [0, 0, turn], color }];
function cut(points: [number, number][], x: number, y: number, color: string, deep = 0.26): Piece {
  const s = new Shape(); points.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); return { shape: new ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), at: [x, y, 0.02], color };
}
const star = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const print = (points: [number, number][], x: number, y: number, z: number, color = CREAM): Piece => ({ ...cut(points, x, y, color, 0.01), at: [x, y, z] });
export function frame(): BufferGeometry {
  const all: Piece[] = [], w = 0.36, high = (H * 2 + 0.1) / 3;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const gold = s > 0 && i === 1, x = s * (W + 0.17 + (gold ? 0.09 : 0)), y = (i - 1) * high; all.push(...block(x, y, w, high - 0.015, gold ? GOLD : [[ROSE, SKY, TEAL], [TEAL, GOLD, VIOLET]][s > 0 ? 1 : 0][i], gold ? 0.08 : 0, gold ? -0.05 : 0));
    if (gold) all.push({ shape: new CylinderGeometry(0.13, 0.13, 0.02, 24), at: [x, y, 0.40], turn: [Math.PI / 2, 0, 0], color: CREAM }, { shape: new CylinderGeometry(0.085, 0.085, 0.024, 20), at: [x, y, 0.402], turn: [Math.PI / 2, 0, 0], color: GOLD }, { shape: new CylinderGeometry(0.045, 0.045, 0.028, 16), at: [x, y, 0.404], turn: [Math.PI / 2, 0, 0], color: CREAM });
    else if (i !== 1) all.push(print(star(0.13), x, y, 0.315));
  }
  for (const [x, color] of [[-1.15, VIOLET], [0, SKY], [1.15, ROSE]] as const) all.push(...block(x, -H - 0.19, 1.135, 0.30, color));
  all.push(...block(-0.98, H + 0.20, 1.92, 0.30, BLUE), ...block(0.98, H + 0.20, 1.92, 0.30, VIOLET));
  // On the beam: two roofs and an arch.
  const y = H + 0.36; for (const [x, color] of [[-1.5, TEAL], [1.5, ROSE]] as const) all.push(cut([[-0.3, 0], [0.3, 0], [0, 0.34]], x, y, color));
  all.push(cut([[0.2, 0], [0.42, 0], ...Array.from({ length: 13 }, (_, i): [number, number] => [Math.cos(i / 12 * Math.PI) * 0.42, Math.sin(i / 12 * Math.PI) * 0.42]).slice(1, 12), [-0.42, 0], [-0.2, 0], ...Array.from({ length: 13 }, (_, i): [number, number] => [-Math.cos(i / 12 * Math.PI) * 0.2, Math.sin(i / 12 * Math.PI) * 0.2]).slice(1, 12)], 0, y, GOLD));
  return frameOf(all);
}
