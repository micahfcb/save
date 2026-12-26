/** Frame of the playground: thick bars of chipped paint with a tire at each corner, held together by ropes. A small tire swings from the upper bar beside the picture, and autumn leaves lie on the lower one. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const GOLD = "#e39a17", BLUE = "#2776ad", CREAM = "#f3e9d2", ROPE = "#cfa66a", DARK = "#33343a", PLUM = "#8b4f86", STEEL = "#c4cccf";
const HALF = { w: OPEN.w / 2, h: OPEN.h / 2 };
const ball = new SphereGeometry(1, 8, 5), pole = new CylinderGeometry(0.105, 0.105, 1, 10), band = new CylinderGeometry(0.122, 0.122, 1, 10), tire = new TorusGeometry(0.25, 0.115, 7, 18), wall = new TorusGeometry(0.25, 0.07, 4, 18), coil = new TorusGeometry(0.14, 0.036, 4, 8), box = new BoxGeometry(1, 1, 1);

function leafShape(r: number): BufferGeometry {
  const s = new Shape(), many = 15;
  for (let i = 0; i < many; i++) { const a = (i / many) * Math.PI * 2, q = r * (0.62 + 0.38 * Math.abs(Math.cos(a * 2.5))) * (Math.abs(a - Math.PI) < 0.2 ? 1.5 : 1); if (i) s.lineTo(Math.sin(a) * q, Math.cos(a) * q); else s.moveTo(0, q); }
  return new ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false });
}
const rope = (points: [number, number, number][], r: number, steps: number): BufferGeometry => new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), steps, r, 5);

export function frame(): BufferGeometry {
  const pieces: Piece[] = [], out = 0.17;
  // Four painted poles with bands, on a board of old wood.
  for (const s of [1, -1]) {
    pieces.push({ shape: box, at: [0, s * (HALF.h + out), 0.07], size: [OPEN.w + 0.66, 0.36, 0.14], color: "#7d5636" }, { shape: box, at: [s * (HALF.w + out), 0, 0.07], size: [0.36, OPEN.h + 0.1, 0.14], color: "#7d5636" });
    pieces.push({ shape: pole, at: [0, s * (HALF.h + out), 0.24], turn: [0, 0, Math.PI / 2], size: [1, OPEN.w + 0.5, 1], color: GOLD }, { shape: pole, at: [s * (HALF.w + out), 0, 0.24], size: [1, OPEN.h + 0.4, 1], color: BLUE });
    for (const x of [-1.05, -0.35, 0.35, 1.05]) pieces.push({ shape: band, at: [x, s * (HALF.h + out), 0.24], turn: [0, 0, Math.PI / 2], size: [1, 0.2, 1], color: CREAM });
    for (const y of [-0.48, 0, 0.48]) pieces.push({ shape: band, at: [s * (HALF.w + out), y, 0.24], size: [1, 0.16, 1], color: y ? CREAM : GOLD });
  }
  // Tires at the corners, and rope wound around the poles beside them.
  for (const x of [1, -1]) for (const y of [1, -1]) {
    const at: [number, number, number] = [x * (HALF.w + 0.2), y * (HALF.h + 0.2), 0.3], c = x * y > 0 ? GOLD : PLUM;
    pieces.push({ shape: tire, at, color: DARK }, { shape: wall, at: [at[0], at[1], 0.365], color: c }, { shape: ball, at: [at[0], at[1], 0.33], size: [0.15, 0.15, 0.06], color: STEEL });
    for (let i = 0; i < 4; i++) pieces.push({ shape: coil, at: [x * (HALF.w - 0.24 - i * 0.066), y * (HALF.h + out), 0.24], turn: [0, Math.PI / 2, 0.12], color: i % 2 ? "#b98a4c" : ROPE });
    for (let i = 0; i < 3; i++) pieces.push({ shape: coil, at: [x * (HALF.w + out), y * (HALF.h - 0.22 - i * 0.066), 0.24], turn: [Math.PI / 2, 0.1, 0], color: i % 2 ? "#b98a4c" : ROPE });
  }
  // A crown in the middle of the top, and a little swing that hangs in front of the right pole.
  for (let i = 0; i < 5; i++) pieces.push({ shape: new CylinderGeometry(0.004, 0.085, 0.24, 4), at: [(i - 2) * 0.13, HALF.h + 0.42 - Math.abs(i - 2) * 0.012, 0.28], turn: [0, 0.78, -(i - 2) * 0.09], color: "#ffc53d", glow: 0.15 }, { shape: ball, at: [(i - 2) * 0.152, HALF.h + 0.555 - Math.abs(i - 2) * 0.02, 0.28], size: 0.036, color: i % 2 ? PLUM : BLUE });
  pieces.push({ shape: box, at: [0, HALF.h + 0.3, 0.28], size: [0.7, 0.1, 0.12], color: "#ffc53d", glow: 0.15 });
  pieces.push({ shape: rope([[1.2, HALF.h + 0.1, 0.38], [1.3, HALF.h - 0.2, 0.42], [1.42, HALF.h - 0.62, 0.42]], 0.024, 8), at: [0, 0, 0], color: ROPE }, { shape: new TorusGeometry(0.15, 0.065, 6, 14), at: [1.475, HALF.h - 0.82, 0.42], turn: [0, 0.25, 0.25], color: DARK }, { shape: new TorusGeometry(0.15, 0.04, 4, 14), at: [1.485, HALF.h - 0.82, 0.46], turn: [0, 0.25, 0.25], color: GOLD });
  // Ropes that sag below the lower bar, and leaves on it.
  for (const s of [1, -1]) pieces.push({ shape: rope([[s * 1.3, -HALF.h - 0.2, 0.34], [s * 0.85, -HALF.h - 0.4, 0.38], [s * 0.35, -HALF.h - 0.2, 0.36]], 0.03, 12), at: [0, 0, 0], color: ROPE }, { shape: ball, at: [s * 0.35, -HALF.h - 0.2, 0.36], size: 0.06, color: "#b98a4c" });
  const leaf = leafShape(0.12); [[-1.2, -0.98, 0.5, "#dd8f2c"], [-0.72, -1.02, 2.1, "#b8562a"], [-0.1, -0.99, 1.1, "#e9b53c"], [0.62, -1.01, 3.4, "#c9772a"], [1.28, -0.97, 4.6, "#e0a22f"], [-1.72, 0.62, 0.9, "#e9b53c"], [1.8, -0.5, 2.6, "#b8562a"], [-0.75, 1.24, 5.2, "#dd8f2c"]].forEach(([x, y, a, c]) => pieces.push({ shape: leaf, at: [x as number, (y as number) - ((y as number) < -0.9 ? 0.08 : 0), 0.36], turn: [0.25, 0.2, a as number], color: c as string }));
  return frameOf(pieces);
}
