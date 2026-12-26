/** The frame of the Mirror Fair: a gilded arch as in the hall of mirrors, with lamps all around, two sugar-striped pillars, a crown with a star, and his top hat on the corner. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const p: Piece[] = [], gold = "#e0a336", plum = "#5b1f55", box = new BoxGeometry(1, 1, 1), ball = new SphereGeometry(1, 10, 7), lamp = new SphereGeometry(0.052, 7, 5), tube = new CylinderGeometry(1, 1, 1, 12), bar = new CylinderGeometry(0.06, 0.06, 1, 8), curl = new TorusGeometry(0.16, 0.045, 6, 14, 4.4);
  for (const f of [1, -1]) { p.push({ shape: box, at: [0, f * (H + 0.16), 0.12], size: [OPEN.w + 0.7, 0.32, 0.24], color: plum }, { shape: box, at: [f * (W + 0.16), 0, 0.12], size: [0.32, OPEN.h + 0.02, 0.24], color: plum }); for (const [q, r] of [[0.02, 0.06], [0.30, 0.05]]) p.push({ shape: bar, at: [0, f * (H + q), 0.25], turn: [0, 0, Math.PI / 2], size: [r / 0.06, OPEN.w + q * 2, r / 0.06], color: gold }, { shape: bar, at: [f * (W + q), 0, 0.25], size: [r / 0.06, OPEN.h + q * 2, r / 0.06], color: gold }); }
  // Lamps, all around.
  const X = W + 0.16, Y = H + 0.16, nx = 16, ny = 10; for (let i = 0; i <= nx; i++) for (const f of [1, -1]) p.push({ shape: lamp, at: [(i / nx * 2 - 1) * X, f * Y, 0.28], color: "#ffcf74", glow: 0.95 }); for (let i = 1; i < ny; i++) for (const f of [1, -1]) p.push({ shape: lamp, at: [f * X, (i / ny * 2 - 1) * Y, 0.28], color: "#ffcf74", glow: 0.95 });
  // Two pillars with stripes, and a lamp on each.
  for (const f of [1, -1]) { const x = f * (W + 0.44); for (let i = 0; i < 14; i++) p.push({ shape: tube, at: [x, -H - 0.2 + (i + 0.5) * (OPEN.h + 0.5) / 14, 0.2], turn: [0, i * 0.3, f * 0.0], size: [0.095, (OPEN.h + 0.5) / 14, 0.095], color: i % 2 ? "#f3e2c0" : "#a02458" }); p.push({ shape: ball, at: [x, H + 0.46, 0.2], size: 0.15, color: "#ffc766", glow: 0.9 }); for (const y of [H + 0.31, -H - 0.24]) p.push({ shape: tube, at: [x, y, 0.2], size: [0.15, 0.10, 0.15], color: gold }); }
  // The crown: curls to both sides and a star.
  for (const f of [1, -1]) p.push({ shape: curl, at: [f * 0.34, H + 0.42, 0.28], turn: [0, f > 0 ? 0 : Math.PI, 0.4], size: 1.1, color: gold }, { shape: curl, at: [f * 0.70, H + 0.36, 0.26], turn: [0, f > 0 ? 0 : Math.PI, 0.2], size: 0.7, color: gold }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; p.push({ shape: new CylinderGeometry(0.004, 0.085, 0.26, 4), at: [Math.sin(a) * 0.12, H + 0.50 + Math.cos(a) * 0.12, 0.32], turn: [0, 0, -a], color: "#ffd25e", glow: 0.55 }); } p.push({ shape: ball, at: [0, H + 0.50, 0.33], size: [0.11, 0.11, 0.07], color: "#ffd25e", glow: 0.55 });
  // His top hat hangs on the upper corner, and his moustache below the picture.
  p.push({ shape: tube, at: [W - 0.05, H + 0.36, 0.34], turn: [0.15, 0, -0.35], size: [0.30, 0.035, 0.24], color: "#43184a" }, { shape: tube, at: [W - 0.005, H + 0.52, 0.34], turn: [0.15, 0, -0.35], size: [0.19, 0.32, 0.17], color: "#43184a" }, { shape: tube, at: [W - 0.035, H + 0.41, 0.342], turn: [0.15, 0, -0.35], size: [0.197, 0.08, 0.177], color: gold });
  for (const f of [1, -1]) for (const [x, y, r] of [[0.06, 0, 0.062], [0.13, -0.025, 0.066], [0.21, -0.03, 0.056], [0.28, -0.01, 0.045], [0.335, 0.03, 0.036], [0.36, 0.085, 0.028]]) p.push({ shape: ball, at: [f * x, -H - 0.30 + y, 0.36], size: [r * 1.25, r, r], color: "#2b1712" });
  return frameOf(p);
}
