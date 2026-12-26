/** Frame of the race track: a toy road with curbs runs around the picture, with a real rubber wheel at each corner. Small cars race on it, and the first one is below the flag of checks. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const ROAD = "#22a9b8", CREAM = "#fff1cf", RED = "#e0194f", GOLD = "#ffc93c", DARK = "#2a2036", PLUM = "#5c3a8c";
const HALF = { w: OPEN.w / 2, h: OPEN.h / 2 };
const box = new BoxGeometry(1, 1, 1);
const ball = new SphereGeometry(1, 10, 6);
const rubber = new TorusGeometry(0.27, 0.115, 8, 18);
const hub = new CylinderGeometry(0.17, 0.2, 0.1, 14);
const nut = new CylinderGeometry(0.05, 0.06, 0.08, 6);
const small = new CylinderGeometry(0.055, 0.055, 0.05, 10);

function starShape(r: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const q = i % 2 ? r * 0.46 : r;
    if (i) s.lineTo(Math.sin(a) * q, Math.cos(a) * q);
    else s.moveTo(0, q);
  }
  return s;
}
/** A car seen from above. `turn` 0 drives to the right. */
function car(x: number, y: number, turn: number, color: string): Piece[] {
  const put = (shape: BufferGeometry, a: number, b: number, z: number, size: [number, number, number], c: string): Piece => ({ shape, at: [x + a * Math.cos(turn) - b * Math.sin(turn), y + a * Math.sin(turn) + b * Math.cos(turn), z], turn: [0, 0, turn], size, color: c });
  return [
    put(box, 0, 0, 0.31, [0.4, 0.17, 0.09], color), put(ball, -0.02, 0, 0.36, [0.13, 0.08, 0.07], "#bfe9ff"), put(box, -0.18, 0, 0.39, [0.05, 0.24, 0.03], CREAM), put(box, 0.09, 0, 0.36, [0.2, 0.045, 0.012], CREAM),
    ...[[0.12, 0.1], [0.12, -0.1], [-0.12, 0.1], [-0.12, -0.1]].map(([a, b]) => put(small, a, b, 0.28, [1, 1, 1], DARK)),
  ];
}
export function frame(): BufferGeometry {
  const pieces: Piece[] = [], out = 0.19, wide = 0.3;
  // The road, and a dark board below it.
  for (const s of [1, -1]) {
    pieces.push({ shape: box, at: [0, s * (HALF.h + out), 0.1], size: [OPEN.w + 0.86, 0.44, 0.2], color: PLUM }, { shape: box, at: [s * (HALF.w + out), 0, 0.1], size: [0.44, OPEN.h + 0.1, 0.2], color: PLUM });
    pieces.push({ shape: box, at: [0, s * (HALF.h + out), 0.21], size: [OPEN.w + 0.5, wide, 0.06], color: ROAD }, { shape: box, at: [s * (HALF.w + out), 0, 0.21], size: [wide, OPEN.h + 0.3, 0.06], color: ROAD });
    for (let i = 0; i < 9; i++) pieces.push({ shape: box, at: [(i - 4) * 0.37, s * (HALF.h + out), 0.24], size: [0.17, 0.028, 0.012], color: CREAM });
    for (let i = 0; i < 5; i++) pieces.push({ shape: box, at: [s * (HALF.w + out), (i - 2) * 0.37, 0.24], size: [0.028, 0.17, 0.012], color: CREAM });
  }
  // Curbs, red and cream, on both sides of the road.
  for (const s of [1, -1]) for (const e of [0.025, 0.375]) {
    for (let i = 0; i < 16; i++) pieces.push({ shape: box, at: [(i - 7.5) * 0.203, s * (HALF.h + e), 0.24], size: [0.19, 0.055, 0.08], color: i % 2 ? CREAM : RED });
    for (let i = 0; i < 9; i++) pieces.push({ shape: box, at: [s * (HALF.w + e), (i - 4) * 0.207, 0.24], size: [0.055, 0.19, 0.08], color: i % 2 ? CREAM : RED });
  }
  for (const x of [1, -1]) for (const y of [1, -1]) {
    const at = (z: number): [number, number, number] => [x * (HALF.w + 0.22), y * (HALF.h + 0.2), z];
    pieces.push({ shape: rubber, at: at(0.33), color: DARK }, { shape: new TorusGeometry(0.265, 0.02, 4, 18), at: at(0.44), color: CREAM }, { shape: hub, at: at(0.35), turn: [Math.PI / 2, 0, 0], color: GOLD }, { shape: nut, at: at(0.43), turn: [Math.PI / 2, 0, 0], color: RED });
  }
  pieces.push(...car(-0.95, HALF.h + out + 0.02, 0, RED), ...car(HALF.w + out, 0.25, -Math.PI / 2, GOLD), ...car(0.55, -HALF.h - out, Math.PI, "#a5cf3c"), ...car(-HALF.w - out, -0.35, Math.PI / 2, "#f283b0"));
  // The flag over the finish, with a golden star.
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) pieces.push({ shape: box, at: [(i - 4) * 0.115 + 0.35, HALF.h + 0.3 + j * 0.115, 0.36 + 0.03 * Math.sin(i * 0.9)], size: [0.115, 0.115, 0.04], color: (i + j) % 2 ? CREAM : DARK });
  for (const s of [1, -1]) pieces.push({ shape: new CylinderGeometry(0.035, 0.035, 0.6, 8), at: [0.35 + s * 0.55, HALF.h + 0.3, 0.33], color: GOLD }, { shape: ball, at: [0.35 + s * 0.55, HALF.h + 0.62, 0.33], size: 0.06, color: RED });
  pieces.push({ shape: new ExtrudeGeometry(starShape(0.2), { depth: 0.05, bevelEnabled: false }), at: [0.35, HALF.h + 0.42, 0.4], color: GOLD, glow: 0.25 });
  return frameOf(pieces);
}
