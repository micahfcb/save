/** A tile surround with clay slip stamps and the kiln's turquoise glaze. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const CLAY = "#aa613f", DARK = "#593937", SEAM = "#854b39", SLIP = "#f6d4a0", TEAL = "#3b979d", BLUE = "#357380";
const TILES = ["#a15a3e", "#b46947", "#c47a50", "#995a45", "#b86c45"];
const TAU = Math.PI * 2;

const press = (shape: Shape, depth = .045) => new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: .010, bevelThickness: .009, bevelSegments: 1, curveSegments: 6 });
function vaseBadge(): BufferGeometry {
  const s = new Shape();
  s.moveTo(-.21, -.23);
  s.bezierCurveTo(-.30, -.18, -.36, -.05, -.25, .07);
  s.bezierCurveTo(-.19, .135, -.17, .18, -.18, .21);
  s.lineTo(-.23, .252); s.quadraticCurveTo(-.21, .292, -.15, .29);
  s.lineTo(.15, .29); s.quadraticCurveTo(.21, .292, .23, .253);
  s.lineTo(.18, .21);
  s.bezierCurveTo(.17, .18, .19, .135, .25, .07);
  s.bezierCurveTo(.36, -.05, .30, -.18, .21, -.23);
  s.closePath();
  const mouth = new Path();
  mouth.absellipse(0, .247, .168, .024, 0, TAU, true);
  s.holes.push(mouth);
  return press(s, .052);
}

function dripBadge(): BufferGeometry {
  const s = new Shape();
  s.moveTo(-.25, .075);
  s.bezierCurveTo(-.195, .148, -.164, .189, -.181, .221);
  s.lineTo(.181, .221);
  s.bezierCurveTo(.163, .18, .2, .132, .253, .075);
  s.bezierCurveTo(.20, .114, .203, -.023, .149, -.028);
  s.bezierCurveTo(.113, -.027, .13, .066, .076, .062);
  s.bezierCurveTo(.026, .055, .048, -.062, -.009, -.054);
  s.bezierCurveTo(-.068, -.042, -.043, .057, -.092, .066);
  s.bezierCurveTo(-.143, .073, -.132, -.006, -.176, .022);
  s.lineTo(-.25, .075);
  return press(s, .015);
}

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(1, 1, 1), bead = new SphereGeometry(1, 5, 3), line = new CylinderGeometry(.010, .012, 1, 4);
  const put = (shape: BufferGeometry, color: string, at: Piece["at"], size?: Piece["size"], turn?: Piece["turn"]) => p.push({ shape, color, at, size, turn });
  for (const s of [-1, 1]) {
    put(box, DARK, [0, s * (H + .178), .13], [OPEN.w + .73, .36, .22]);
    put(box, DARK, [s * (W + .178), 0, .13], [.36, OPEN.h, .22]);
    put(box, SLIP, [0, s * (H + .021), .258], [OPEN.w + .04, .055, .047]);
    put(box, SLIP, [s * (W + .021), 0, .258], [.055, OPEN.h, .047]);
    for (let i = -6; i <= 6; i++) {
      const x = i * .236;
      put(box, TILES[(i + 11 + s) % 5], [x, s * (H + .192), .248], [.227, .272, .087], [0, 0, .014 * Math.sin(i * 1.86)]);
      if (s > 0) {
        put(bead, i % 3 === 0 ? BLUE : TEAL, [x, H + .262, .294], [.117, .052, .029]);
        put(bead, i % 2 === 0 ? BLUE : TEAL, [x + .022, H + .226 - .011 * (i % 3), .301], [.043, .067, .025]);
      } else {
        put(bead, SLIP, [x, -H - .146, .302], [.025, .026, .017]);
        put(line, SLIP, [x, -H - .208, .31], [.88, .086, .72]);
        for (const d of [-1, 1]) {
          put(line, SLIP, [x + d * .029, -H - .182, .31], [.88, .069, .72], [0, 0, d * -.92]);
          put(line, SLIP, [x + d * .021, -H - .246, .31], [.88, .055, .72], [0, 0, d * .55]);
        }
      }
    }
    for (let i = -4; i <= 4; i++) {
      const y = i * .212;
      put(box, TILES[(i + 9 + s) % 5], [s * (W + .181), y, .246], [.268, .199, .092], [0, 0, .012 * Math.cos(i * 2.0)]);
      put(bead, TEAL, [s * (W + .164), y, .304], [.040, .041, .018]);
      if (i % 2 === 0) put(new TorusGeometry(.049, .007, 3, 12), SLIP, [s * (W + .164), y, .316]);
    }
    for (const d of [-1, 1]) {
      put(box, SEAM, [s * (W + .177), d * (H + .176), .25], [.311, .307, .095]);
      put(new TorusGeometry(.102, .021, 4, 16), BLUE, [s * (W + .177), d * (H + .176), .317]);
      put(bead, TEAL, [s * (W + .177), d * (H + .176), .321], [.079, .075, .036]);
    }
  }

  const y = H + .321;
  put(vaseBadge(), CLAY, [0, y, .351]);
  put(dripBadge(), TEAL, [0, y, .402]);
  for (const s of [-1, 1]) {
    put(new TorusGeometry(.111, .020, 5, 18), TEAL, [s * .269, y + .027, .391], [1, .93, .72]);
    put(bead, DARK, [s * .068, y + .112, .438], [.023, .027, .017]);
    put(bead, SLIP, [s * .105, y + .058, .428], [.027, .014, .011]);
    for (const a of [-.59, .59]) put(line, SLIP, [s * .135, y - .118, .422], [1, .084, .72], [0, 0, a]);
  }
  put(new TorusGeometry(.048, .011, 4, 12, Math.PI), DARK, [0, y + .056, .435], 1, [0, 0, Math.PI]);
  return frameOf(p);
}
