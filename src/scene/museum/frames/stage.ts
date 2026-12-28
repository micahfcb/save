/** Frame of the rock stage: a tour case in indigo with chrome edges and ball corners. Piano keys lie along the lower side, strings with pegs run up both sides, and a winged lightning badge sits between two plectrums. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { FLASH, TINTS } from "../../worlds/stage/finish.ts";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const CASE = "#3e2e65", DARK = "#1c1626", CHROME = "#dfe6ee", IVORY = TINTS.pearl, GOLD = TINTS.gold, TEAL = TINTS.mint, BLUE = "#526cbd", PINK = TINTS.rose;
const W = OPEN.w / 2, H = OPEN.h / 2, box = new BoxGeometry(1, 1, 1), ball = new SphereGeometry(1, 12, 8), bead = new SphereGeometry(1, 7, 4), knob = new CylinderGeometry(0.05, 0.05, 0.12, 10), string = new CylinderGeometry(0.009, 0.009, 1, 5), bulb = new SphereGeometry(0.045, 7, 4);
const shape = (points: [number, number][]): Shape => { const s = new Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
const press = (points: [number, number][], depth: number) => new ExtrudeGeometry(shape(points), { depth, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
const PLECTRUM: [number, number][] = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, q = 0.2 * (1 + 0.16 * Math.cos(3 * a + Math.PI)); return [Math.sin(a) * q, Math.cos(a) * q]; });

export function frame(): BufferGeometry {
  const p: Piece[] = [], put = (shape: BufferGeometry, x: number, y: number, z: number, size: Piece["size"], color: string, turn?: Piece["turn"], glow?: number) => { p.push({ shape, at: [x, y, z], size, color, turn, glow }); };
  for (const s of [1, -1]) {
    // The case and its chrome edges.
    put(box, 0, s * (H + 0.2), 0.14, [OPEN.w + 0.8, 0.4, 0.28], CASE); put(box, s * (W + 0.2), 0, 0.14, [0.4, OPEN.h, 0.28], CASE); put(box, 0, s * (H + 0.015), 0.27, [OPEN.w + 0.06, 0.05, 0.08], CHROME); put(box, s * (W + 0.015), 0, 0.27, [0.05, OPEN.h, 0.08], CHROME); put(box, 0, s * (H + 0.4), 0.27, [OPEN.w + 0.8, 0.05, 0.08], CHROME); put(box, s * (W + 0.4), 0, 0.27, [0.05, OPEN.h + 0.8, 0.08], CHROME);
    // The sides are necks: dark wood, frets, and four strings that end at pegs.
    put(box, s * (W + 0.205), -0.04, 0.3, [0.25, OPEN.h - 0.1, 0.07], "#3a1a12"); for (let i = 0; i < 7; i++) put(box, s * (W + 0.205), -0.88 + i * 0.27, 0.345, [0.25, 0.022, 0.025], CHROME); for (const [i, c] of [[1, IVORY], [3, IVORY], [5, GOLD]] as const) put(bead, s * (W + 0.205), -0.745 + i * 0.27, 0.335, [0.035, 0.035, 0.012], c); for (let i = 0; i < 4; i++) put(string, s * (W + 0.205) + (i - 1.5) * 0.055, 0, 0.37, [1, OPEN.h + 0.12, 1], GOLD);
    for (let i = 0; i < 4; i++) { put(knob, s * (W + 0.41), H - 0.52 + i * 0.16, 0.34, 1, CHROME, [0, 0, Math.PI / 2]); put(bead, s * (W + 0.5), H - 0.52 + i * 0.16, 0.34, [0.05, 0.062, 0.035], i % 2 ? TEAL : PINK); }
    // Ball corners.
    for (const y of [1, -1]) { put(box, s * (W + 0.3), y * (H + 0.3), 0.27, [0.3, 0.3, 0.1], CHROME); put(ball, s * (W + 0.3), y * (H + 0.3), 0.34, 0.15, GOLD); for (const [a, b] of [[0.11, 0.11], [-0.11, 0.11], [0.11, -0.11], [-0.11, -0.11]]) put(bead, s * (W + 0.3) + a, y * (H + 0.3) + b, 0.32, 0.022, DARK); }
    // Plectrums on the upper side, with faces like those of the audience.
    const x = s * 0.92; put(press(PLECTRUM, 0.08), x, H + 0.3, 0.3, 1.25, s > 0 ? TEAL : BLUE, [0, 0, s * -0.2]); for (const e of [1, -1]) { put(bead, x + e * 0.085, H + 0.35, 0.41, [0.05, 0.06, 0.03], IVORY); put(bead, x + e * 0.08, H + 0.345, 0.435, [0.022, 0.028, 0.015], DARK); } put(new TorusGeometry(0.07, 0.017, 5, 10, Math.PI), x, H + 0.27, 0.41, 1, DARK, [0, 0, Math.PI]);
  }
  // Enamel stripes and the tour badge repeat the finish of the stage.
  put(box, 0, H + 0.29, 0.289, [OPEN.w + 0.07, 0.055, 0.02], PINK);
  put(box, 0, H + 0.22, 0.289, [OPEN.w + 0.07, 0.033, 0.02], TEAL);
  for (const [size, z, colors] of [[0.50, 0.31, [CHROME, CHROME, CHROME]], [0.43, 0.37, [TEAL, PINK, IVORY]]] as const) {
    FLASH.forEach((line, i) => put(press(line.map(([x, y]) => [x, y]), 0.044), 0, H + 0.32, z, size, colors[i]));
  }
  // Piano keys.
  const n = 15, w = (OPEN.w - 0.1) / n; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w; put(box, x, -H - 0.215, i === 6 ? 0.3 : 0.325, [w - 0.016, 0.33, 0.12], IVORY); if ([0, 1, 3, 4, 5].includes(i % 7) && i < n - 1) put(box, x + w / 2, -H - 0.15, 0.4, [w * 0.55, 0.2, 0.1], DARK); }
  // Lamps along the upper side.
  for (let i = 0; i < 13; i++) if (Math.abs(i - 6) > 1 && Math.abs(Math.abs(i - 6) - 4) > 0) put(bulb, (i - 6) * 0.235, H + 0.2, 0.31, 1, "#ffe6a0", undefined, 0.6);
  return frameOf(p);
}
