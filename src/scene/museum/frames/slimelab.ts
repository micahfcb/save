/** Glass edges with suspended bubbles and a ring of brushed metal. */
import { BoxGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type V = [number, number, number];
const W = OPEN.w / 2, H = OPEN.h / 2;
const DARK = "#42627a", BLUE = "#688c91", GLASS = "#92bbb5", FROST = "#cce6cf";
const PEACH = "#cb9e94", GOLD = "#cbab78", PLUM = "#a289ad";

export function frame(): BufferGeometry {
  const p: Piece[] = [], cube = new BoxGeometry(), bead = new SphereGeometry(1, 12, 8);
  const ring = new TorusGeometry(1, .078, 4, 14);
  const rail = (at: V, size: V, color: string, turn: V = [0, 0, 0]) => p.push({ shape: cube, at, size, color, turn });
  for (const s of [-1, 1]) {
    rail([0, s * (H + .169), .150], [OPEN.w + .681, .340, .301], DARK);
    rail([s * (W + .170), 0, .151], [.343, OPEN.h, .302], DARK);
    rail([0, s * (H + .184), .317], [OPEN.w + .630, .248, .054], BLUE);
    rail([s * (W + .181), 0, .318], [.252, OPEN.h + .622, .057], BLUE);
    rail([0, s * (H + .285), .352], [OPEN.w + .606, .092, .029], GLASS);
    rail([s * (W + .286), 0, .353], [.093, OPEN.h + .609, .029], GLASS);
    rail([0, s * (H + .042), .364], [OPEN.w + .103, .041, .042], FROST);
    rail([s * (W + .043), 0, .364], [.041, OPEN.h + .099, .041], FROST);
    rail([0, s * (H + .106), .369], [OPEN.w + .218, .017, .020], GOLD);
    rail([s * (W + .104), 0, .369], [.017, OPEN.h + .221, .020], GOLD);
    for (const q of [-1, 1]) {
      const x = s * (W + .168), y = q * (H + .178);
      p.push({ shape: ring, at: [x, y, .385], size: [.118, .114, .108], color: FROST });
      p.push({ shape: bead, at: [x, y, .393], size: [.070, .067, .051], color: q === s ? PEACH : PLUM });
      p.push({ shape: bead, at: [x - .017, y + .022, .444], size: [.023, .018, .017], color: FROST });
    }
    for (let i = 0; i < 13; i++) {
      const x = (i - 6) * .213, r = .033 + .025 * (1 + Math.sin(i * 1.71)) * .5;
      const y = s * (H + .184 + .033 * Math.sin(i * 1.88));
      p.push({ shape: ring, at: [x, y, .375], size: [r, r * .916, .038], color: i % 3 === 0 ? GOLD : FROST });
    }
    for (let i = 0; i < 7; i++) {
      const y = (i - 3) * .250, x = s * (W + .191 + .032 * Math.cos(i * 2.14)), r = .033 + .013 * (1 + Math.sin(i * 1.64));
      p.push({ shape: ring, at: [x, y, .375], size: [r, r * .911, .042], color: PLUM });
    }
  }
  for (const [x, y, r, color] of [[-.163, -.024, .082, PLUM], [-.016, .058, .124, GLASS], [.139, -.009, .075, PEACH]] as const) {
    p.push({ shape: bead, at: [x, -H - .178 + y, .414], size: [r, r * .911, .050], color });
    p.push({ shape: ring, at: [x, -H - .178 + y, .432], size: [r, r * .898, .055], color: FROST });
  }
  return frameOf(p);
}
