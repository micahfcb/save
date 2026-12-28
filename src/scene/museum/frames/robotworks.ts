/** A blued steel frame with cutaway hatching and a threaded brass spindle. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type V = [number, number, number];
const W = OPEN.w / 2, H = OPEN.h / 2;
const NAVY = "#2b4155", BLUE = "#50738b", EDGE = "#95aaa7", INK = "#344751";
const BRASS = "#ca9a5e", PAPER = "#e4c88a", RED = "#cb5a66", RED_LIGHT = "#f17976";

export function frame(): BufferGeometry {
  const p: Piece[] = [], cube = new BoxGeometry(), rivet = new CylinderGeometry(1, 1, 1, 7);
  const hoop = new TorusGeometry(.099, .013, 5, 18);
  const rail = (at: V, size: V, color: string, turn: V = [0, 0, 0]) => p.push({ shape: cube, at, size, color, turn });
  for (const s of [-1, 1]) {
    rail([0, s * (H + .167), .160], [OPEN.w + .672, .338, .320], NAVY);
    rail([s * (W + .168), 0, .160], [.339, OPEN.h, .320], NAVY);
    rail([0, s * (H + .178), .329], [OPEN.w + .625, .245, .039], BLUE);
    rail([s * (W + .182), 0, .328], [.248, OPEN.h + .621, .046], BLUE);
    rail([0, s * (H + .041), .363], [OPEN.w + .105, .037, .036], EDGE);
    rail([s * (W + .039), 0, .363], [.037, OPEN.h + .107, .036], EDGE);
    rail([0, s * (H + .300), .347], [OPEN.w + .594, .018, .015], BRASS);
    rail([s * (W + .300), 0, .348], [.018, OPEN.h + .592, .014], BRASS);
    for (let i = 0; i < 20; i++) {
      const x = (i - 9.5) * .137;
      const length = .099 + .027 * Math.sin(i * 2.1);
      rail([x, s * (H + .211), .356], [.013, length, .015], INK, [0, 0, -.56 + .034 * Math.sin(i)]);
    }
    for (let i = 0; i < 12; i++) {
      const y = (i - 5.5) * .148;
      rail([s * (W + .194), y, .356], [.013, .093 + .019 * Math.sin(i * 2.4), .015], INK, [0, 0, -.57]);
    }
    for (const t of [-1, 1]) {
      const x = s * (W + .176), y = t * (H + .177);
      rail([x, y, .364], [.245, .244, .047], NAVY, [0, 0, .093 * s * t]);
      p.push({ shape: hoop, at: [x, y, .391], color: BRASS });
      p.push({ shape: rivet, at: [x, y, .394], size: [.071, .033, .071], turn: [Math.PI / 2, 0, 0], color: EDGE });
      rail([x, y, .414], [.100, .018, .013], INK, [0, 0, .66 * t]);
    }
  }
  rail([0, -H - .186, .373], [.460, .225, .048], NAVY);
  rail([0, -H - .184, .409], [.361, .087, .040], BRASS);
  for (const x of [-.189, .189]) rail([x, -H - .185, .415], [.051, .169, .058], PAPER);
  const loop = new Shape();
  loop.moveTo(0, 0);
  loop.quadraticCurveTo(-.183, .135, -.219, .071);
  loop.quadraticCurveTo(-.247, .011, -.175, -.034);
  loop.quadraticCurveTo(-.102, -.049, 0, 0);
  const ribbon = new ExtrudeGeometry(loop, { depth: .014, bevelEnabled: true, bevelSize: .008, bevelThickness: .005, bevelSegments: 1, curveSegments: 9 });
  for (const s of [-1, 1]) {
    p.push({ shape: ribbon, at: [0, -H - .160, .443], size: [s, 1, 1], color: RED });
    rail([s * .082, -H - .237, .447], [.050, .135, .012], RED, [0, 0, s * .467]);
  }
  rail([0, -H - .165, .461], [.091, .068, .026], RED_LIGHT);
  return frameOf(p);
}
