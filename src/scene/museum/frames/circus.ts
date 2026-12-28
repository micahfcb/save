/** A lithograph border in brick red and cream, with the seal's balancing ball. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type V = [number, number, number];
const W = OPEN.w / 2, H = OPEN.h / 2;
const INK = "#493949", RED = "#a35555", WINE = "#784652", BLUE = "#597781", GOLD = "#d0a367", PAPER = "#e9d4a3";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), stamp = new CylinderGeometry(1, 1, 1, 12);
  const pearl = new SphereGeometry(1, 11, 7);
  const bar = (at: V, size: V, color: string, turn: V = [0, 0, 0]) => p.push({ shape: box, at, size, color, turn });
  for (const s of [-1, 1]) {
    bar([0, s * (H + .175), .150], [OPEN.w + .704, .349, .300], INK);
    bar([s * (W + .169), 0, .150], [.350, OPEN.h, .300], INK);
    bar([0, s * (H + .191), .317], [OPEN.w + .651, .273, .064], RED);
    bar([s * (W + .180), 0, .319], [.254, OPEN.h + .644, .065], BLUE);
    bar([0, s * (H + .044), .361], [OPEN.w + .104, .044, .037], PAPER);
    bar([s * (W + .041), 0, .361], [.042, OPEN.h + .115, .037], PAPER);
    bar([0, s * (H + .308), .356], [OPEN.w + .646, .018, .022], GOLD);
    bar([s * (W + .300), 0, .355], [.019, OPEN.h + .631, .022], GOLD);
    for (let i = 0; i < 20; i++) {
      const x = (i - 9.5) * .155;
      bar([x, s * (H + .194), .358], [.018, .125 + .023 * Math.cos(i * 2.1), .015], i % 3 ? WINE : GOLD,
        [0, 0, -.55 + .052 * Math.sin(i)]);
    }
    for (let i = 0; i < 13; i++) {
      const y = (i - 6) * .154;
      bar([s * (W + .181), y, .362], [.014, .093, .019], i % 2 ? PAPER : INK, [0, 0, s * .56]);
    }
    for (const t of [-1, 1]) {
      const x = s * (W + .179), y = t * (H + .184);
      p.push({ shape: stamp, at: [x, y, .370], size: [.116, .063, .120], turn: [Math.PI / 2, 0, 0], color: GOLD });
      p.push({ shape: pearl, at: [x, y, .407], size: [.078, .080, .039], color: t > 0 ? PAPER : RED });
    }
  }
  const top = new Shape();
  top.moveTo(-.389, .096);
  top.quadraticCurveTo(-.215, .015, 0, .081);
  top.quadraticCurveTo(.234, .011, .387, .096);
  top.quadraticCurveTo(.211, -.067, 0, -.015);
  top.quadraticCurveTo(-.215, -.065, -.389, .096);
  p.push({ shape: new ExtrudeGeometry(top, { depth: .027, bevelEnabled: true, bevelSize: .011, bevelThickness: .007, bevelSegments: 1, curveSegments: 11 }),
    at: [0, H + .235, .378], color: PAPER });
  p.push({ shape: stamp, at: [0, -H - .169, .365], size: [.139, .066, .139], turn: [Math.PI / 2, 0, 0], color: PAPER });
  p.push({ shape: pearl, at: [0, -H - .169, .424], size: [.110, .112, .078], color: RED });
  for (const s of [-1, 1]) {
    p.push({ shape: pearl, at: [s * .082, -H - .163, .433], size: [.044, .075, .052], turn: [0, 0, s * .243], color: GOLD });
  }
  bar([0, -H - .290, .408], [.153, .039, .067], BLUE);
  return frameOf(p);
}
