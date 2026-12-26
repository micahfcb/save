/** The frame of the Snow Bowl: a goal of pretzel sticks with grains of salt, snow on its upper edge, a football in the middle, lamps on both posts, and his small helmet on the corner. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const p: Piece[] = [], crust = "#b8702f", dark = "#8f4f1e", salt = "#f7f4ee", snow = "#eef3fc", navy = "#27356e", purple = "#6a2f8f", box = new BoxGeometry(1, 1, 1), ball = new SphereGeometry(1, 12, 8), stick = new CylinderGeometry(0.15, 0.15, 1, 12), ring = new TorusGeometry(0.2, 0.024, 5, 16, Math.PI);
  let seed = 9; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // Four sticks of pretzel, tied crosswise. The posts reach over the top like a goal.
  for (const f of [1, -1]) { p.push({ shape: stick, at: [f * (W + 0.14), 0.10, 0.16], size: [1, OPEN.h + 0.95, 1], color: crust }, { shape: stick, at: [0, f * (H + 0.14), 0.20], turn: [0, 0, Math.PI / 2], size: [1, OPEN.w + 0.8, 1], color: f > 0 ? crust : dark }); for (const g of [1, -1]) p.push({ shape: box, at: [f * (W + 0.14), g * (H + 0.14), 0.24], turn: [0, 0, 0.78], size: [0.42, 0.10, 0.30], color: navy }, { shape: box, at: [f * (W + 0.14), g * (H + 0.14), 0.24], turn: [0, 0, -0.78], size: [0.42, 0.10, 0.30], color: "#f0e4cf" }); }
  for (let i = 0; i < 46; i++) { const side = i % 4, k = (roll() - 0.5) * 0.92, a = roll() * 1.6 - 0.8, r = 0.15, at: [number, number, number] = side < 2 ? [(side ? 1 : -1) * (W + 0.14) + Math.sin(a) * r, k * OPEN.h, 0.16 + Math.cos(a) * r] : [k * OPEN.w, (side > 2 ? 1 : -1) * (H + 0.14) + Math.sin(a) * r, 0.20 + Math.cos(a) * r]; p.push({ shape: box, at, turn: [roll() * 3, roll() * 3, roll() * 3], size: [0.07, 0.05, 0.06], color: salt }); }
  // Snow lies on the upper stick.
  for (let i = 0; i < 13; i++) { const k = i / 12 - 0.5; p.push({ shape: ball, at: [k * (OPEN.w + 0.2), H + 0.28 + 0.02 * Math.sin(i * 2.1), 0.20], size: [0.20, 0.075 + 0.035 * Math.abs(Math.sin(i * 1.7)), 0.15], color: snow }); }
  // A lamp of the stadium on each post.
  for (const f of [1, -1]) { p.push({ shape: box, at: [f * (W + 0.14), H + 0.72, 0.20], turn: [0.2, 0, -f * 0.12], size: [0.50, 0.32, 0.08], color: "#59607c" }); for (let x = -1; x <= 1; x++) for (const y of [-1, 1]) p.push({ shape: ball, at: [f * (W + 0.14) + x * 0.15, H + 0.72 + y * 0.075 - x * f * 0.02, 0.26], size: [0.055, 0.055, 0.03], color: "#fff1cf", glow: 0.95 }); }
  // The ball in the middle of the upper edge, with its laces.
  p.push({ shape: ball, at: [0, H + 0.42, 0.32], turn: [0, 0, 0.18], size: [0.42, 0.25, 0.22], color: "#a2521f" }); for (const f of [1, -1]) p.push({ shape: ball, at: [f * 0.265, H + 0.42 + f * 0.048, 0.32], turn: [0, 0, 0.18], size: [0.035, 0.203, 0.180], color: salt }); p.push({ shape: box, at: [0, H + 0.44, 0.535], turn: [0, 0, 0.18], size: [0.26, 0.022, 0.03], color: salt }); for (let i = -2; i <= 2; i++) p.push({ shape: box, at: [i * 0.055, H + 0.44 + i * 0.010, 0.54], turn: [0, 0, 0.18], size: [0.018, 0.09, 0.03], color: salt });
  // His helmet, far too small, hangs on the lower corner, and his gloves hold the other one.
  const hx = W + 0.05, hy = -H + 0.02; p.push({ shape: ball, at: [hx, hy, 0.40], size: [0.27, 0.27, 0.27], color: purple }, { shape: ball, at: [hx, hy + 0.012, 0.402], size: [0.055, 0.272, 0.272], color: "#f1e6d0" }); for (const y of [-0.10, -0.19]) p.push({ shape: ring, at: [hx, hy + y, 0.46], turn: [Math.PI / 2, 0, 0], size: [1.25, 1.35, 1.25], color: "#f1e6d0" });
  for (const [x, y] of [[-W - 0.18, -0.10], [-W - 0.18, 0.02], [-W - 0.18, 0.14]]) p.push({ shape: ball, at: [x + 0.12, y - 0.35, 0.36], size: [0.13, 0.065, 0.09], color: "#f1e6d0" }); p.push({ shape: ball, at: [-W - 0.24, -0.33, 0.28], size: [0.16, 0.22, 0.14], color: "#f1e6d0" });
  return frameOf(p);
}
