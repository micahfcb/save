/** The frame of the pool: a swim ring in the form of a picture frame, welded from bulging panels, with splashes at its foot, a beach ball on a corner, a sailor hat on the other, and a valve. */
import { type BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const CORAL = "#ff5347", WHITE = "#fdf9ee", YELLOW = "#ffc61f", TURQ = "#10b9c6", NAVY = "#1b3570", WATER = "#5fd6f2";
export function frame(): BufferGeometry {
  const w = OPEN.w / 2 + 0.17, h = OPEN.h / 2 + 0.17, list: Piece[] = [], ball = (n = 12) => new SphereGeometry(1, n, Math.round(n * 0.7)), panel = ball(8), small = ball(6);
  // Panels like small pillows, all around.
  const side = (n: number, long: number, put: (t: number) => [number, number], turn: number, first: number) => { for (let i = 0; i < n; i++) { const [x, y] = put(((i + 0.5) / n - 0.5) * long); list.push({ shape: panel, at: [x, y, 0.2], turn: [0, 0, turn], size: [(long / n) * 0.62, 0.19, 0.19], color: (i + first) % 2 ? WHITE : CORAL }); } };
  for (const s of [1, -1]) { side(9, w * 2 - 0.2, (t) => [t, s * h], 0, 0); side(5, h * 2 - 0.2, (t) => [s * w, t], Math.PI / 2, 1); for (const q of [1, -1]) list.push({ shape: ball(10), at: [s * w, q * h, 0.21], size: 0.25, color: YELLOW }, { shape: new TorusGeometry(0.18, 0.03, 4, 12), at: [s * w, q * h, 0.4], color: TURQ }); }
  // Waves and drops at the foot.
  for (let i = 0; i < 15; i++) { const k = (i * 0.618) % 1, x = -w + 0.2 + (i / 14) * (w * 2 - 0.4), r = 0.10 + 0.07 * k; list.push({ shape: small, at: [x, -h - 0.10, 0.31], size: [0.17, r, 0.12], color: i % 3 ? WATER : WHITE }); if (i % 2) list.push({ shape: small, at: [x + 0.04, -h + 0.13 + 0.2 * k, 0.4], size: [0.035, 0.055, 0.035], color: WATER }); }
  // The beach ball: six gores around its own axis.
  for (let i = 0; i < 6; i++) list.push({ shape: new SphereGeometry(0.29, 3, 9, (i / 6) * Math.PI * 2, Math.PI / 3), at: [w - 0.1, h + 0.3, 0.245], turn: [0.7, 0.2, 0.35], color: [CORAL, WHITE, YELLOW, WHITE, TURQ, WHITE][i] }); list.push({ shape: small, at: [w - 0.27, h + 0.5, 0.43], size: [0.05, 0.05, 0.03], color: WHITE });
  // The sailor hat.
  const at = (y: number): [number, number, number] => [-w + 0.42 - y * 0.18, h + 0.14 + y, 0.26], turn: [number, number, number] = [0.12, 0, 0.18]; list.push({ shape: new CylinderGeometry(0.27, 0.24, 0.07, 14), at: at(0.04), turn, color: WHITE }, { shape: new CylinderGeometry(0.272, 0.272, 0.08, 14), at: at(0.11), turn, color: NAVY }, { shape: ball(10), at: at(0.22), turn, size: [0.335, 0.145, 0.26], color: WHITE }, { shape: small, at: at(0.36), size: [0.06, 0.045, 0.06], color: CORAL });
  const gold = { color: "#ffc62e", glow: 0.15 }, a = at(0.11); list.push({ shape: new CylinderGeometry(0.012, 0.012, 0.1, 6), at: [a[0], a[1], 0.535], turn: [0, 0, 0.18], ...gold }, { shape: new CylinderGeometry(0.01, 0.01, 0.06, 6), at: [a[0], a[1] + 0.025, 0.535], turn: [0, 0, Math.PI / 2 + 0.18], ...gold }, { shape: new TorusGeometry(0.04, 0.011, 5, 10, Math.PI), at: [a[0] + 0.004, a[1] - 0.01, 0.535], turn: [0, 0, Math.PI + 0.18], ...gold });
  // The valve.
  list.push({ shape: new CylinderGeometry(0.07, 0.07, 0.03, 12), at: [w * 0.35, h + 0.18, 0.24], color: WHITE }, { shape: new CylinderGeometry(0.035, 0.035, 0.12, 10), at: [w * 0.35, h + 0.25, 0.24], color: WHITE }, { shape: new CylinderGeometry(0.05, 0.05, 0.06, 10), at: [w * 0.35, h + 0.33, 0.24], color: CORAL });
  // Captain Splash's mask hangs off the corner below his sailor cap.
  for (const side of [-1,1]) {
    const x = -w + .421 + .115 * side;
    list.push({ shape: panel, at: [x, h + .072, .398], size: [.125,.12,.046], color: NAVY },
      { shape: new TorusGeometry(.098,.022,5,12), at: [x, h + .072, .44], color: TURQ },
      { shape: small, at: [x - .029, h + .095, .453], size: [.025,.032,.013], color: WHITE });
  }
  for (const [y, color] of [[.09, TURQ], [.22, WHITE], [.295, CORAL]] as const) {
    list.push({ shape: new CylinderGeometry(.041, .041, y < .1 ? .23 : .085, 8),
      at: [-w + .71 + .22 * y, h + y, .424], turn: [0, 0, -.22], color });
  }
  return frameOf(list);
}
