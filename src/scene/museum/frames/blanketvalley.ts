/** The frame of Blanket Valley: four rolled blankets tied at the corners, star buttons on them, two stuffed horns above and one below, and the red pillow on a corner. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const p: Piece[] = [], blue = "#2f6bd8", pale = "#a9cdf6", cream = "#f3e6c8", butter = "#f4cf78", pink = "#f3a9c0", ball = new SphereGeometry(1, 12, 8), roll = new CylinderGeometry(0.19, 0.19, 1, 14), band = new TorusGeometry(0.2, 0.035, 5, 16), box = new BoxGeometry(1, 1, 1), horn = new ConeGeometry(0.13, 0.62, 10, 1);
  // Rolls with soft lumps all along, two blue and two pale.
  for (const f of [1, -1]) {
    p.push({ shape: roll, at: [f * (W + 0.16), 0, 0.18], size: [1, OPEN.h + 0.3, 1], color: blue }, { shape: roll, at: [0, f * (H + 0.16), 0.20], turn: [0, 0, Math.PI / 2], size: [1, OPEN.w + 0.75, 1], color: pale });
    for (let i = 0; i < 9; i++) p.push({ shape: ball, at: [f * (W + 0.16) + 0.02 * Math.sin(i * 2.3), (i / 8 - 0.5) * OPEN.h, 0.20], size: [0.205, 0.155, 0.19], color: blue }); for (let i = 0; i < 14; i++) p.push({ shape: ball, at: [(i / 13 - 0.5) * (OPEN.w + 0.5), f * (H + 0.16) + 0.02 * Math.sin(i * 1.9), 0.22], size: [0.155, 0.205, 0.19], color: pale });
    // The ends show the turns of the blanket.
    for (const g of [1, -1]) { p.push({ shape: ball, at: [g * (W + 0.55), f * (H + 0.16), 0.20], size: [0.06, 0.19, 0.19], color: cream }, { shape: band, at: [g * (W + 0.60), f * (H + 0.16), 0.20], turn: [0, Math.PI / 2, 0], size: [0.55, 0.55, 0.6], color: blue }, { shape: band, at: [g * (W + 0.16), f * (H + 0.16), 0.20], turn: [0, Math.PI / 2, 0], size: [1.06, 1.06, 1.3], color: butter }, { shape: ball, at: [g * (W + 0.16), f * (H + 0.16), 0.42], size: [0.08, 0.07, 0.06], color: butter }); for (const k of [1, -1]) p.push({ shape: ball, at: [g * (W + 0.16) + k * 0.15, f * (H + 0.16) + 0.05, 0.40], turn: [0, 0, k * 0.4], size: [0.13, 0.08, 0.055], color: butter }); }
  }
  const star = (x: number, y: number, z: number, r: number, color: string) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832; p.push({ shape: ball, at: [x + Math.sin(a) * r * 0.45, y + Math.cos(a) * r * 0.45, z], turn: [0, 0, -a], size: [r * 0.30, r * 0.55, 0.045], color }); } for (const k of [1, -1]) p.push({ shape: ball, at: [x + k * r * 0.18, y, z + 0.045], size: [r * 0.10, r * 0.10, 0.02], color: "#4a2a3c" }); };
  for (const [x, y, c] of [[-0.95, H + 0.16, pink], [0.95, H + 0.16, butter], [-0.6, -H - 0.16, butter], [0.75, -H - 0.16, pink]] as const) star(x, y, 0.42, 0.15, c); for (const f of [1, -1]) { star(f * (W + 0.16), 0.48, 0.40, 0.14, cream); star(f * (W + 0.16), -0.42, 0.40, 0.14, cream); }
  // His collar looks over the upper edge, with the two horns.
  for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.7; p.push({ shape: ball, at: [Math.sin(a) * 0.52, H + 0.30 + Math.cos(a) * 0.42, 0.12], size: [0.19, 0.19, 0.08], color: blue }); } p.push({ shape: ball, at: [0, H + 0.34, 0.15], size: [0.50, 0.40, 0.08], color: butter });
  for (const f of [1, -1]) { p.push({ shape: horn, at: [f * 0.23, H + 0.62, 0.30], turn: [0.35, 0, -f * 0.22], color: cream }); for (const k of [0.10, 0.26, 0.40]) p.push({ shape: band, at: [f * (0.18 + k * 0.22), H + 0.36 + k * 0.95, 0.215 + k * 0.33], turn: [Math.PI / 2 + 0.35, 0, 0], size: [0.62 - k * 0.8, 0.62 - k * 0.8, 0.5], color: "#d9b98a" }); }
  // The red pillow on the lower corner, with its gold tassels.
  const x = W + 0.1, y = -H - 0.02; p.push({ shape: ball, at: [x, y, 0.40], turn: [0, 0, 0.3], size: [0.26, 0.22, 0.09], color: "#d81f2c" }, { shape: box, at: [x, y, 0.40], turn: [0, 0, 0.3], size: [0.44, 0.36, 0.07], color: "#d81f2c" }); for (const a of [1, -1]) for (const b of [1, -1]) { const c = Math.cos(0.3), s = Math.sin(0.3), dx = a * 0.24, dy = b * 0.20; p.push({ shape: ball, at: [x + dx * c - dy * s, y + dx * s + dy * c, 0.41], size: [0.05, 0.05, 0.05], color: "#ffc845" }); }
  return frameOf(p);
}
