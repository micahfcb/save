/** The frame of the bathroom: brass pipes with nuts at the corners, foam that runs over the lower edge, a duck on top, and a chain that hangs down on the right. */
import { type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const w = OPEN.w / 2 + 0.16, h = OPEN.h / 2 + 0.16, pipe = (r: number, long: number) => new CylinderGeometry(r, r, long, 14, 1), ball = (n = 12) => new SphereGeometry(1, n, Math.round(n * 0.7)), list: Piece[] = [], BRASS = "#d99a35", WHITE = "#f7f4ee", YELLOW = "#f8c51f";
  for (const y of [-h, h]) list.push({ shape: pipe(0.13, w * 2), at: [0, y, 0.2], turn: [0, 0, Math.PI / 2], color: BRASS }); for (const x of [-w, w]) list.push({ shape: pipe(0.13, h * 2), at: [x, 0, 0.2], color: BRASS });
  for (const x of [-w, w]) for (const y of [-h, h]) { list.push({ shape: ball(14), at: [x, y, 0.21], size: 0.21, color: BRASS }); for (const [dx, dy, turn] of [[-Math.sign(x) * 0.27, 0, Math.PI / 2], [0, -Math.sign(y) * 0.27, 0]]) list.push({ shape: new CylinderGeometry(0.175, 0.175, 0.12, 8), at: [x + dx, y + dy, 0.2], turn: [0, 0, turn], color: "#b87a22" }); }
  // Foam over the lower edge.
  for (let i = 0; i < 17; i++) { const k = (i * 0.618) % 1, x = -w + 0.15 + (i / 16) * (w * 2 - 0.3), r = 0.1 + 0.11 * k; list.push({ shape: ball(9), at: [x, -h + 0.1 + 0.08 * ((i * 0.37) % 1), 0.3], size: [r, r * 0.9, r * 0.9], color: WHITE }); if (i % 3 === 0) list.push({ shape: ball(8), at: [x + 0.05, -h - 0.03 - 0.07 * k, 0.29], size: r * 0.72, color: WHITE }); }
  // The duck.
  const d = (x: number, y: number, z: number): [number, number, number] => [-1.0 + x, h + 0.12 + y, 0.26 + z]; list.push({ shape: ball(16), at: d(0, 0.14, 0), size: [0.27, 0.17, 0.2], color: YELLOW }, { shape: ball(8), at: d(0.27, 0.23, 0), size: [0.09, 0.08, 0.07], turn: [0, 0, 0.6], color: YELLOW }, { shape: ball(14), at: d(-0.15, 0.38, 0.02), size: 0.155, color: YELLOW }, { shape: ball(8), at: d(-0.29, 0.35, 0.07), size: [0.09, 0.035, 0.07], color: "#f0791b" }, { shape: ball(8), at: d(0.05, 0.17, 0.17), size: [0.13, 0.09, 0.05], color: "#eeb212" });
  for (const x of [-0.21, -0.1]) list.push({ shape: ball(7), at: d(x, 0.42, 0.15), size: [0.022, 0.032, 0.02], color: "#17151f" });
  // The crown lies on the upper right corner, and the chain hangs beside it.
  const c = [w - 0.36, h + 0.13] as const; list.push({ shape: new CylinderGeometry(0.2, 0.17, 0.12, 18, 1, true), at: [c[0], c[1] + 0.06, 0.24], color: "#ffc52e", glow: 0.1 }, { shape: new TorusGeometry(0.175, 0.024, 6, 20), at: [c[0], c[1], 0.24], turn: [Math.PI / 2, 0, 0], color: "#ffc52e", glow: 0.1 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; list.push({ shape: new CylinderGeometry(0, 0.075, 0.16, 5), at: [c[0] + Math.sin(a) * 0.19, c[1] + 0.18, 0.24 + Math.cos(a) * 0.19], color: "#ffc52e", glow: 0.1 }, { shape: ball(7), at: [c[0] + Math.sin(a) * 0.2, c[1] + 0.27, 0.24 + Math.cos(a) * 0.2], size: 0.032, color: i % 2 ? "#ef4f8c" : "#38c8da", glow: 0.15 }); }
  for (let i = 0; i < 9; i++) list.push({ shape: new TorusGeometry(0.042, 0.015, 5, 10), at: [w + 0.2, h - 0.22 - i * 0.082, 0.3], turn: [0, i % 2 ? Math.PI / 2 : 0, 0], size: [1, 1.25, 1], color: "#e8ab45" }); list.push({ shape: ball(12), at: [w + 0.2, h - 1.06, 0.3], size: [0.1, 0.115, 0.1], color: "#ea4d84" }, { shape: pipe(0.025, 0.24), at: [w + 0.1, h - 0.18, 0.28], turn: [0, 0, Math.PI / 2], color: BRASS });
  return frameOf(list);
}
