/** The frame of the Clock Tower: teal iron with rivets, cogs of brass at the corners that mesh along the edges, two bells on top with a dial and its moustache, and a pendulum below. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const GOLD = "#dca03c", OLD = "#a9662c", COPPER = "#c8643c", IRON = "#1d5a5c", STEEL = "#8aa3a0", RED = "#d81f4a", INK = "#1b2350", W = OPEN.w / 2, H = OPEN.h / 2;
/** A flat cog of radius 1 with `n` teeth and holes. */
function cog(n: number, arms: number): BufferGeometry {
  const s = new Shape(), step = Math.PI * 2 / n; for (let i = 0; i < n; i++) for (const [k, r] of [[0, 0.84], [0.22, 1], [0.5, 1], [0.72, 0.84]]) { const a = (i + k) * step; s[i || k ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  for (let i = 0; i < arms; i++) { const a = i / arms * Math.PI * 2, w = Math.PI / arms * 0.66, h = new Path(), p = (b: number, r: number) => [Math.cos(b) * r, Math.sin(b) * r] as const; h.moveTo(...p(a - w * 0.5, 0.34)); h.lineTo(...p(a - w, 0.64)); h.lineTo(...p(a, 0.67)); h.lineTo(...p(a + w, 0.64)); h.lineTo(...p(a + w * 0.5, 0.34)); s.holes.push(h); }
  return new ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false });
}
export function frame(): BufferGeometry {
  const ball = new SphereGeometry(1, 11, 7), small = new SphereGeometry(1, 8, 5), rivet = new SphereGeometry(1, 5, 3), big = cog(14, 5), mid = cog(11, 4), tiny = cog(8, 3), out: Piece[] = [], put = (shape: BufferGeometry, color: string, at: [number, number, number], more: Partial<Piece> = {}) => out.push({ shape, color, at, ...more });
  for (const s of [-1, 1]) {
    put(new BoxGeometry(OPEN.w + 0.6, 0.29, 0.18), IRON, [0, s * (H + 0.145), 0.11]); put(new BoxGeometry(0.29, OPEN.h, 0.18), IRON, [s * (W + 0.145), 0, 0.11]);
    for (const [d, r, z] of [[0.015, 0.04, 0.22], [0.295, 0.05, 0.17]]) { put(new CylinderGeometry(r, r, OPEN.w + d * 2, 6), GOLD, [0, s * (H + d), z], { turn: [0, 0, Math.PI / 2] }); put(new CylinderGeometry(r, r, OPEN.h + d * 2, 6), GOLD, [s * (W + d), 0, z]); }
    for (let i = 0; i < 9; i++) if (s < 0 || Math.abs(i - 4) > 1) put(rivet, OLD, [(i - 4) * 0.36, s * (H + 0.155), 0.2], { size: 0.035 }); for (let i = 0; i < 5; i++) put(rivet, OLD, [s * (W + 0.155), (i - 2) * 0.36, 0.2], { size: 0.035 });
  }
  // Cogs at the corners and along the edges.
  const wheel = (shape: BufferGeometry, color: string, hub: string, x: number, y: number, r: number, turn: number, z = 0.2) => { put(shape, color, [x, y, z], { size: [r, r, r * 0.8], turn: [0, 0, turn] }); put(small, hub, [x, y, z + r * 0.13], { size: [r * 0.2, r * 0.2, r * 0.16] }); };
  wheel(big, GOLD, COPPER, -W - 0.15, H + 0.12, 0.36, 0.1); wheel(mid, COPPER, GOLD, -W + 0.40, H + 0.24, 0.25, 0.22, 0.23); wheel(tiny, STEEL, GOLD, -W - 0.17, H - 0.38, 0.18, 0.3, 0.23); wheel(mid, STEEL, GOLD, W + 0.14, H + 0.12, 0.31, 0.4); wheel(tiny, GOLD, COPPER, W - 0.30, H + 0.19, 0.18, 0.1, 0.23); wheel(tiny, COPPER, GOLD, W + 0.17, H - 0.34, 0.19, 0, 0.23);
  wheel(mid, COPPER, GOLD, -W - 0.12, -H - 0.12, 0.29, 0); wheel(tiny, GOLD, COPPER, -W + 0.30, -H - 0.17, 0.17, 0.2, 0.23); wheel(big, GOLD, COPPER, W + 0.12, -H - 0.12, 0.35, 0.3); wheel(mid, STEEL, GOLD, W - 0.40, -H - 0.2, 0.22, 0.1, 0.23);
  // Tick Tock on top: two bells, his dial and his moustache.
  for (const s of [-1, 1]) put(new SphereGeometry(1, 11, 5, 0, Math.PI * 2, 0, Math.PI / 2), GOLD, [s * 0.24, H + 0.47, 0.24], { size: [0.17, 0.15, 0.17], turn: [0, 0, -s * 0.5] });
  put(new CylinderGeometry(1, 1, 1, 26), RED, [0, H + 0.2, 0.24], { size: [0.36, 0.22, 0.36], turn: [Math.PI / 2, 0, 0] }); put(new TorusGeometry(0.31, 0.035, 5, 22), GOLD, [0, H + 0.2, 0.35]); put(new CylinderGeometry(1, 1, 1, 24), "#fff0d2", [0, H + 0.2, 0.35], { size: [0.29, 0.03, 0.29], turn: [Math.PI / 2, 0, 0], glow: 0.3 });
  for (const s of [-1, 1]) { put(ball, "#ffffff", [s * 0.10, H + 0.28, 0.37], { size: [0.085, 0.095, 0.05] }); put(small, INK, [s * 0.095, H + 0.27, 0.415], { size: [0.036, 0.042, 0.02] }); put(ball, INK, [s * 0.12, H + 0.13, 0.38], { size: [0.13, 0.042, 0.03], turn: [0, 0, s * -0.35] }); put(ball, INK, [s * 0.235, H + 0.135, 0.38], { size: [0.055, 0.022, 0.02], turn: [0, 0, s * 0.7] }); } put(small, GOLD, [0, H + 0.19, 0.41], { size: 0.045 });
  // The pendulum.
  put(new CylinderGeometry(0.018, 0.018, 0.3, 6), OLD, [0, -H - 0.4, 0.19]); put(new CylinderGeometry(1, 1, 1, 22), GOLD, [0, -H - 0.58, 0.2], { size: [0.13, 0.05, 0.13], turn: [Math.PI / 2, 0, 0] });
  return frameOf(out);
}
