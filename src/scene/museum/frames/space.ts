/** The frame of the Star Room: a rail of brass with night-blue velvet inside, little planets on brass arms at its corners, glowing stars, and on top a black hole with its belts. */
import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const GOLD = "#e7ab4c", OLD = "#b87732", NIGHT = "#2a2f8e", GLOW = "#ffe28a", W = OPEN.w / 2, H = OPEN.h / 2;
export function frame(): BufferGeometry {
  const ball = new SphereGeometry(1, 16, 10), small = new SphereGeometry(1, 10, 6), star = new Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.45 : 1; star[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  const starry = new ExtrudeGeometry(star, { depth: 0.24, bevelEnabled: false }), out: Piece[] = [], put = (shape: BufferGeometry, color: string, at: [number, number, number], more: Partial<Piece> = {}) => out.push({ shape, color, at, ...more });
  // Velvet, and a rail of brass on both sides of it.
  for (const s of [-1, 1]) {
    put(new BoxGeometry(OPEN.w + 0.62, 0.30, 0.20), NIGHT, [0, s * (H + 0.15), 0.12]); put(new BoxGeometry(0.30, OPEN.h, 0.20), NIGHT, [s * (W + 0.15), 0, 0.12]);
    for (const [d, r, z] of [[0.02, 0.045, 0.24], [0.31, 0.065, 0.17]]) { put(new CylinderGeometry(r, r, OPEN.w + d * 2, 8), GOLD, [0, s * (H + d), z], { turn: [0, 0, Math.PI / 2] }); put(new CylinderGeometry(r, r, OPEN.h + d * 2, 8), GOLD, [s * (W + d), 0, z]); for (const t of [-1, 1]) put(small, GOLD, [s * (W + d), t * (H + d), z], { size: r * 1.5 }); }
  }
  // Stars in the velvet.
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = (i - 4) * 0.37; if (s > 0 && Math.abs(x) < 0.6) continue; put(starry, i % 3 ? GLOW : "#9fe8ff", [x, s * (H + 0.165) + (i % 2 ? 0.05 : -0.05), 0.22], { size: 0.045 + 0.022 * (i % 3), turn: [0, 0, i * 0.7], glow: 0.9 }); }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) put(starry, i % 2 ? GLOW : "#9fe8ff", [s * (W + 0.165) + (i % 2 ? 0.05 : -0.05), (i - 2) * 0.36, 0.22], { size: 0.05 + 0.02 * (i % 2), turn: [0, 0, i], glow: 0.9 });
  // Little planets at the corners, on arms.
  const planet = (x: number, y: number, r: number, a: string, b: string, ring: string | null, lean: number) => { put(ball, a, [x, y, 0.32], { size: r, turn: [0, 0, lean] }); for (const k of [-0.4, 0.1, 0.55]) put(new TorusGeometry(Math.sqrt(1 - k * k) * 0.985, 0.07, 5, 20), b, [x - Math.sin(lean) * k * r, y + Math.cos(lean) * k * r, 0.32], { size: r, turn: [Math.PI / 2, lean, 0] }); if (ring) put(new TorusGeometry(1.55, 0.2, 4, 28), ring, [x, y, 0.32], { size: [r, r, r * 0.25], turn: [Math.PI / 2 - 0.45, lean, 0] }); };
  planet(-W - 0.2, H + 0.2, 0.25, "#f2d489", "#e9a24d", "#e58fb0", 0.35); planet(W + 0.2, -H - 0.2, 0.23, "#3aa6dd", "#6cc05a", null, -0.3); planet(-W - 0.2, -H - 0.2, 0.20, "#a77be0", "#6f46b8", null, 0.2); planet(W + 0.2, H + 0.2, 0.21, "#eb7f9c", "#fbe6cf", "#ffd06a", -0.4);
  // The black hole on top.
  put(ball, "#140a2e", [0, H + 0.24, 0.29], { size: 0.27 }); put(new TorusGeometry(0.30, 0.03, 6, 30), "#ffc22e", [0, H + 0.24, 0.29], { glow: 0.9 }); for (const [r, c] of [[0.40, "#2ff0d8"], [0.50, "#ff5fb0"]] as const) put(new TorusGeometry(r, 0.025, 5, 32), c, [0, H + 0.20, 0.27], { turn: [Math.PI / 2 - 0.32, 0.16, 0], size: [1, 0.42, 1], glow: 0.8 });
  for (const s of [-1, 1]) { put(small, "#ffffff", [s * 0.09, H + 0.31, 0.51], { size: [0.075, 0.085, 0.04] }); put(small, "#120a20", [s * 0.085, H + 0.305, 0.545], { size: [0.036, 0.042, 0.02] }); } put(new TorusGeometry(0.075, 0.022, 5, 16), "#ff7a3d", [0, H + 0.17, 0.53], { size: [1.2, 0.9, 1] });
  // Knobs of old brass below, where it hangs.
  for (const s of [-1, 0, 1]) put(new ConeGeometry(0.07, 0.16, 8), OLD, [s * 0.9, -H - 0.42, 0.17], { turn: [Math.PI, 0, 0] });
  return frameOf(out);
}
