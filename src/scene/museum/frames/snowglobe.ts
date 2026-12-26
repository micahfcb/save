/** The frame of the Snow Globe: a garland of fir with glass balls and lights, snow along the top, and a large golden bow. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2, BALLS = ["#c01f35", "#f2b632", "#2f6fc4", "#8a2f8a", "#f4ead2"], LAMPS = ["#ffcf70", "#ff6a55", "#74e87c", "#7ab2ff"];
export function frame(): BufferGeometry {
  const p: Piece[] = [], wood = "#7a2430", side = new BoxGeometry(1, 1, 1), needle = new ConeGeometry(0.095, 0.30, 4), ball = new SphereGeometry(1, 10, 7), lamp = new SphereGeometry(0.045, 6, 4), snow = new SphereGeometry(1, 9, 5), cane = new CylinderGeometry(0.052, 0.052, 1, 7);
  for (const f of [1, -1]) { p.push({ shape: side, at: [0, f * (H + 0.15), 0.12], size: [OPEN.w + 0.6, 0.30, 0.24], color: wood }, { shape: side, at: [f * (W + 0.15), 0, 0.12], size: [0.30, OPEN.h + 0.02, 0.24], color: wood }); p.push({ shape: side, at: [0, f * (H + 0.02), 0.2], size: [OPEN.w + 0.08, 0.05, 0.14], color: "#e3ab3c" }, { shape: side, at: [f * (W + 0.02), 0, 0.2], size: [0.05, OPEN.h + 0.08, 0.14], color: "#e3ab3c" }); }
  // All around, from the middle of the top. Every twig points another way.
  const around: [number, number, number][] = [], X = W + 0.15, Y = H + 0.15, long = [X, Y * 2, X * 2, Y * 2, X], start: [number, number][] = [[0, Y], [X, Y], [X, -Y], [-X, -Y], [-X, Y]], way: [number, number][] = [[1, 0], [0, -1], [-1, 0], [0, 1], [1, 0]];
  long.forEach((l, k) => { const n = Math.round(l / 0.115); for (let i = 0; i < n; i++) around.push([start[k][0] + way[k][0] * l * i / n, start[k][1] + way[k][1] * l * i / n, Math.atan2(way[k][1], way[k][0])]); });
  around.forEach(([x, y, a], i) => {
    for (const s of [0, 1, 2]) { const off = [-0.75, 0.75, 0][s] + ((i * 37) % 11 - 5) * 0.05; p.push({ shape: needle, at: [x + Math.cos(a + off) * 0.07, y + Math.sin(a + off) * 0.07, 0.29 + s * 0.02], turn: [((i * 13) % 7 - 3) * 0.12 + (s === 2 ? 0.5 : 0), 0, a + off - Math.PI / 2], color: (i + s) % 3 ? "#1f6b3c" : "#2f8a4c" }); }
    if (i % 5 === 2) p.push({ shape: ball, at: [x, y, 0.40], size: 0.085 + (i % 3) * 0.014, color: BALLS[(i / 5 | 0) % 5] }); else if (i % 2 === 0) p.push({ shape: lamp, at: [x + Math.sin(i * 9) * 0.08, y + Math.cos(i * 7) * 0.08, 0.40], color: LAMPS[(i >> 1) % 4], glow: 0.9 });
  });
  for (let i = 0; i < 11; i++) { const x = (i / 10 - 0.5) * (OPEN.w + 0.62); if (Math.abs(x) > 0.3) p.push({ shape: snow, at: [x, H + 0.33, 0.2], size: [0.22, 0.07 + (i % 3) * 0.02, 0.17], color: "#f3f6fb" }); }
  // The bow, and two sugar canes that hang from it.
  const loop = new TorusGeometry(0.21, 0.055, 6, 14); for (const f of [1, -1]) { p.push({ shape: loop, at: [f * 0.23, H + 0.27, 0.42], turn: [0, f * 0.35, f * 0.35], size: [1.05, 0.72, 1.3], color: "#f2b632" }, { shape: side, at: [f * 0.15, H - 0.02, 0.42], turn: [0, 0, f * 0.45], size: [0.12, 0.40, 0.03], color: "#e09f22" }); p.push({ shape: cane, at: [f * (W + 0.02), H - 0.12, 0.45], turn: [0, 0, f * 0.35], size: [1, 0.62, 1], color: "#f6efe2" }); for (let i = -2; i <= 2; i++) p.push({ shape: cane, at: [f * (W + 0.02) - f * Math.sin(0.35) * i * 0.12, H - 0.12 + Math.cos(0.35) * i * 0.12, 0.45], turn: [0, 0, f * 0.35], size: [1.1, 0.06, 1.1], color: "#c01f35" }); }
  p.push({ shape: ball, at: [0, H + 0.24, 0.46], size: [0.10, 0.12, 0.08], color: "#f2b632" }); return frameOf(p);
}
