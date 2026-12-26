/** The frame of the court: painted boards with scratches, an orange ring with its net on top, basketballs at two corners, a sneaker that hangs by its lace, and a string of bulbs below. */
import { BoxGeometry, type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

export function frame(): BufferGeometry {
  const w = OPEN.w / 2 + 0.17, h = OPEN.h / 2 + 0.17, ball = (n = 12) => new SphereGeometry(1, n, Math.round(n * 0.7)), list: Piece[] = [], CORAL = "#e8452f", CREAM = "#fff1d8", ORANGE = "#f2701c", TEAL = "#17a99c", INK = "#33203a";
  // Boards of a fence, each a little askew, coral outside with a cream line.
  for (const y of [-h, h]) { list.push({ shape: new BoxGeometry(w * 2 + 0.34, 0.32, 0.2), at: [0, y, 0.12], turn: [0, 0, Math.sign(y) * 0.006], color: CORAL }, { shape: new BoxGeometry(w * 2 + 0.1, 0.045, 0.03), at: [0, y, 0.235], color: CREAM }); }
  for (const x of [-w, w]) { list.push({ shape: new BoxGeometry(0.32, h * 2 + 0.3, 0.19), at: [x, 0, 0.115], turn: [0, 0, Math.sign(x) * 0.008], color: CORAL }, { shape: new BoxGeometry(0.045, h * 2 - 0.3, 0.03), at: [x, 0, 0.225], color: CREAM }); }
  for (const [x, y] of [[-w, -h], [w, -h], [-w, h], [w, h]]) list.push({ shape: new CylinderGeometry(0.07, 0.08, 0.05, 6), at: [x, y, 0.25], turn: [Math.PI / 2, 0, 0], color: "#b9b3c4" });
  // The ring over the middle, with its bracket and the ropes of its net.
  const top = h + 0.3; list.push({ shape: new BoxGeometry(0.34, 0.26, 0.09), at: [0, h + 0.2, 0.2], color: CREAM }, { shape: new TorusGeometry(0.3, 0.04, 8, 26), at: [0, top - 0.04, 0.52], turn: [Math.PI / 2 - 0.12, 0, 0], color: ORANGE, glow: 0.08 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; for (const lean of [0.42, -0.42]) list.push({ shape: new CylinderGeometry(0.012, 0.012, 0.4, 4), at: [Math.sin(a) * 0.245, top - 0.24, 0.52 + Math.cos(a) * 0.245], turn: [Math.cos(a) * 0.2, 0, lean * Math.cos(a) - Math.sin(a) * 0.2], color: "#fbf7ee" }); }
  list.push({ shape: new TorusGeometry(0.19, 0.014, 5, 18), at: [0, top - 0.43, 0.52], turn: [Math.PI / 2, 0, 0], color: "#fbf7ee" });
  // Basketballs at two corners.
  const basket = (x: number, y: number, r: number, color: string) => { list.push({ shape: ball(18), at: [x, y, 0.34], size: r, color }); for (const turn of [[0.2, 0.3, 0], [0.2, 0.3 + Math.PI / 2, 0], [Math.PI / 2 + 0.2, 0, 0.1]] as [number, number, number][]) list.push({ shape: new TorusGeometry(r * 1.0, r * 0.035, 5, 26), at: [x, y, 0.34], turn, color: INK }); };
  basket(-w + 0.02, -h + 0.05, 0.27, ORANGE); basket(w - 0.05, h + 0.2, 0.21, "#2f7df0");
  // A sneaker hangs on the left upper corner.
  const s = (x: number, y: number, z = 0): [number, number, number] => [-w - 0.14 + x, h - 0.42 + y, 0.32 + z]; list.push({ shape: new CylinderGeometry(0.013, 0.013, 0.5, 5), at: s(0.03, 0.34), color: CREAM }, { shape: ball(12), at: s(0, 0, 0), size: [0.12, 0.17, 0.11], color: TEAL }, { shape: ball(12), at: s(-0.13, -0.1, 0), size: [0.2, 0.1, 0.12], color: TEAL }, { shape: ball(10), at: s(-0.27, -0.12, 0), size: [0.1, 0.085, 0.11], color: CREAM }, { shape: new BoxGeometry(0.46, 0.055, 0.21), at: s(-0.13, -0.2, 0), color: CREAM }); for (let i = 0; i < 3; i++) list.push({ shape: new CylinderGeometry(0.014, 0.014, 0.18, 5), at: s(-0.1 - i * 0.055, 0.02 - i * 0.03, 0), turn: [Math.PI / 2, 0, 0], color: CREAM });
  // Bulbs on a cable below.
  for (let i = 0; i < 9; i++) { const k = i / 8, x = -w + 0.5 + k * (w * 2 - 0.7), sag = 0.16 * Math.sin(k * Math.PI); list.push({ shape: ball(8), at: [x, -h - 0.26 - sag, 0.22], size: [0.055, 0.07, 0.055], color: ["#ffd76a", "#ff8a5c", "#8fe3da"][i % 3], glow: 0.9 }, { shape: new CylinderGeometry(0.03, 0.03, 0.05, 6), at: [x, -h - 0.18 - sag, 0.22], color: INK }); if (i < 8) list.push({ shape: new CylinderGeometry(0.01, 0.01, (w * 2 - 0.7) / 8 + 0.01, 4), at: [x + (w * 2 - 0.7) / 16, -h - 0.155 - 0.16 * Math.sin((k + 1 / 16) * Math.PI), 0.22], turn: [0, 0, Math.PI / 2 - 0.12 * Math.cos((k + 1 / 16) * Math.PI)], color: INK }); }
  return frameOf(list);
}
