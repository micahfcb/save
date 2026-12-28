/** A blue-black circus seal with paper ruff, whiskers and a jaunty pillbox. */
import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry,
  Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { juggle, JUGGLE_RADIUS } from "./juggle.ts";

type Point = readonly [number, number, number];
type P = readonly [number, number];
export const J = { body: 0, head: 1, flipperL: 2, flipperR: 3, tailL: 4, tailR: 5, cape: 6, hat: 7, ruff: 8 } as const;
export const JOINT = [
  [0, .631, -.060], [.023, 1.453, .099], [.466, 1.051, .021], [-.466, 1.051, .021],
  [.212, .229, -.435], [-.212, .229, -.435], [0, 1.281, -.425], [0, 1.986, -.106], [0, 1.410, .035],
] as const;
export const JOINTS = JOINT.length + FACE;
export const TALL = 2.35;

const INK = "#29344d", NIGHT = "#38435b", SLATE = "#53647a", BLUE = "#748998", POWDER = "#a0adab";
const IVORY = "#f4e2b2", BUFF = "#e1c49c", RED = "#ad535f", CORAL = "#d98782", WINE = "#743e58";
const GOLD = "#cf9c59", PALE = "#f4c97d", TEAL = "#3c7d80";
const FRONT = [Math.PI / 2, 0, 0] as const;
const TAU = Math.PI * 2;

function outline(points: readonly P[]): Shape {
  const s = new Shape();
  s.moveTo(...points[0]);
  for (const xy of points.slice(1)) s.lineTo(...xy);
  s.closePath();
  return s;
}
function cut(s: Shape, depth: number, fine: boolean, edge = .011): BufferGeometry {
  return new ExtrudeGeometry(s, { depth, bevelEnabled: edge > 0, bevelSize: edge, bevelThickness: edge,
    bevelSegments: 1, curveSegments: fine ? 9 : 4 });
}
function ink(p: Piece[], box: BufferGeometry, a: Point, b: Point, color: string, bone: number, width: number): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  p.push({ shape: box, at: [(a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5],
    size: [width, Math.hypot(dx, dy, dz), width], turn: [Math.atan2(dz, Math.hypot(dx, dy)), 0, -Math.atan2(dx, dy)], color, bone });
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [.020, 1.821, .491], eye: .149, apart: .205, long: 1.06,
  skin: SLATE, white: "#fcf1d0", dark: "#352b42", brow: INK,
  mouth: { down: .312, wide: .162, out: .108, color: "#84374a" }, fine,
});

function sealBody(p: Piece[], orb: BufferGeometry, fine: boolean): void {
  p.push({ shape: orb, at: [0, .613, -.070], size: [.612, .605, .624], turn: [.38, 0, 0], color: NIGHT, bone: J.body });
  p.push({ shape: orb, at: [.016, 1.031, .060], size: [.421, .587, .447], turn: [-.221, 0, 0], color: SLATE, bone: J.body });
  p.push({ shape: orb, at: [.022, .860, .286], size: [.406, .641, .326], turn: [.105, -.030, .003], color: POWDER, bone: J.body });
  p.push({ shape: orb, at: [0, .258, -.376], size: [.395, .252, .407], color: INK, bone: J.body });
  const patch = new IcosahedronGeometry(1, fine ? 1 : 0);
  for (const [y, z, r] of [[1.212, .565, .055], [1.076, .598, .049], [.946, .617, .042]]) {
    p.push({ shape: patch, at: [.015, y, z], size: [r, r, .021], color: y > 1.1 ? GOLD : TEAL, bone: J.body });
  }
  // The coarse pale spots keep the fur readable under the dusk wash.
  for (const s of [-1, 1]) {
    for (let j = 0; j < (fine ? 6 : 4); j++) {
      const x = s * (.495 + j * .012 - .0016 * j * j), y = .515 + .061 * j, z = .296 - .075 * j;
      p.push({ shape: patch, at: [x, y, z], size: [.011, .027 + .002 * (j % 3), .030], color: j % 2 ? BLUE : SLATE, bone: J.body });
    }
  }
}

function headAndMuzzle(p: Piece[], box: BufferGeometry, orb: BufferGeometry, small: BufferGeometry, fine: boolean): void {
  const h = J.head;
  p.push({ shape: orb, at: [.026, 1.717, .080], size: [.475, .460, .463], turn: [.055, .022, .06], color: SLATE, bone: h });
  p.push({ shape: orb, at: [.038, 1.655, .337], size: [.352, .314, .283], color: BLUE, bone: h });
  p.push({ shape: small, at: [.020, 1.489, .485], size: [.270, .112, .204], color: BUFF, bone: h });
  p.push({ shape: orb, at: [.025, 1.620, .586], size: [.364, .206, .222], turn: [0, .017, .040], color: BUFF, bone: h });
  for (const sign of [-1, 1]) {
    const x = .026 + sign * .157;
    p.push({ shape: small, at: [x, 1.622, .662], size: [.206, .129, .176], turn: [0, .105 * sign, .150 * sign], color: IVORY, bone: h });
    p.push({ shape: small, at: [sign * .453, 1.735, .151], size: [.079, .123, .105], turn: [.148, -.31 * sign, .19 * sign], color: NIGHT, bone: h });
    for (let i = 0; i < 3; i++) {
      const yy = 1.610 + (i - 1) * .039, from: Point = [.030 + sign * (.233 + .023 * i), yy, .788 - i * .011];
      const central: Point = [(.378 + i * .016) * sign, yy + .034 * (i - 1), .767 - .021 * i];
      const end: Point = [(.563 + .035 * i) * sign, yy + .078 * (i - 1), .715 - .035 * i];
      p.push({ shape: small, at: from, size: [.013, .012, .010], color: GOLD, bone: h });
      if (fine) {
        const path = new CatmullRomCurve3([from, central, end].map((pt) => new Vector3(...pt)));
        p.push({ shape: new TubeGeometry(path, 8, .010, 4), color: "#e7cda4", bone: h });
      } else {
        ink(p, box, from, central, "#ddc39e", h, .015);
        ink(p, box, central, end, "#e7cda4", h, .012);
      }
    }
  }
  p.push({ shape: small, at: [.022, 1.718, .809], size: [.145, .079, .099], turn: [.118, 0, -.035], color: INK, bone: h });
  p.push({ shape: small, at: [-.022, 1.750, .882], size: [.041, .012, .013], turn: [-.332, 0, .102], color: "#bab1b0", bone: h });
}
function flippers(p: Piece[], box: BufferGeometry, orb: BufferGeometry, fine: boolean): void {
  const front = new Shape();
  front.moveTo(0, .098);
  front.quadraticCurveTo(-.208, -.070, -.195, -.317);
  front.quadraticCurveTo(-.169, -.605, .019, -.738);
  front.quadraticCurveTo(.153, -.760, .202, -.504);
  front.quadraticCurveTo(.227, -.201, 0, .098);
  const fin = cut(front, .082, fine, fine ? .022 : .011);
  const tail = new Shape();
  tail.moveTo(-.114, .105);
  tail.quadraticCurveTo(-.203, -.220, -.186, -.433);
  tail.quadraticCurveTo(-.129, -.554, -.033, -.424);
  tail.quadraticCurveTo(.022, -.540, .116, -.438);
  tail.quadraticCurveTo(.202, -.537, .203, -.303);
  tail.quadraticCurveTo(.136, -.089, .114, .105);
  tail.closePath();
  const pair = cut(tail, .096, fine, fine ? .017 : .009);
  for (const s of [-1, 1]) {
    const x = s * .519, f = s > 0 ? J.flipperL : J.flipperR, b = s > 0 ? J.tailL : J.tailR;
    p.push({ shape: orb, at: [x, .907, .045], size: [.253, .266, .210], color: NIGHT, bone: f });
    p.push({ shape: fin, at: [x, .997, .049], turn: [-.261, -.065 * s, .388 * s], color: INK, bone: f });
    p.push({ shape: fin, at: [x + .038 * s, .982, .117], size: [.771, .876, .390], turn: [-.263, -.078 * s, .395 * s], color: SLATE, bone: f });
    for (let j = 0; j < 3; j++) {
      ink(p, box, [x + s * (.229 + .024 * j), .544 - .042 * j, .247 + .015 * j],
        [x + s * (.252 + .017 * j), .488 - .034 * j, .272 + .013 * j], BLUE, f, .010);
    }
    p.push({ shape: pair, at: [s * .236, .163, -.416], turn: [1.47, -.035 * s, .244 * s], size: [1, .81, 1], color: NIGHT, bone: b });
    p.push({ shape: pair, at: [s * .239, .158, -.441], turn: [1.47, -.045 * s, .250 * s], size: [.824, .720, .345],
      color: SLATE, bone: b });
  }
}

function collar(p: Piece[], box: BufferGeometry, fine: boolean): void {
  const b = J.ruff;
  const fold = outline([[-.051, .052], [-.094, -.111], [-.005, -.275], [.134, -.247], [.173, -.094], [.104, .047]]);
  const leaf = cut(fold, .036, fine, .006);
  const n = fine ? 18 : 12;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n, y = 1.392 + .023 * Math.cos(a);
    const x = .392 * Math.sin(a), z = .361 * Math.cos(a) + .062;
    p.push({ shape: leaf, at: [x, y, z], turn: [-.489, a, .084 * Math.sin(a * 3)], color: i % 3 === 1 ? CORAL : i % 3 === 2 ? IVORY : RED, bone: b });
    if (i % 2 === 0) {
      const inner: Point = [.427 * Math.sin(a), y - .088, .394 * Math.cos(a) + .064];
      const outer: Point = [.475 * Math.sin(a), y - .195, .452 * Math.cos(a) + .067];
      ink(p, box, inner, outer, PALE, b, .014);
    }
  }
  const braid = new TorusGeometry(1, .049, fine ? 6 : 4, fine ? 22 : 15);
  p.push({ shape: braid, at: [0, 1.422, .067], turn: FRONT, size: [.402, .380, .396], color: GOLD, bone: b });
  const button = new IcosahedronGeometry(1, fine ? 1 : 0);
  p.push({ shape: button, at: [.012, 1.322, .538], size: [.080, .079, .036], color: WINE, bone: b });
  p.push({ shape: button, at: [.012, 1.326, .567], size: [.035, .038, .018], color: GOLD, bone: b });
}

function hat(p: Piece[], box: BufferGeometry, fine: boolean): void {
  const cap = new CylinderGeometry(.86, 1, 1, fine ? 19 : 10), disk = new CylinderGeometry(1, 1, 1, fine ? 18 : 10);
  const b = J.hat, x = -.154, z = -.074, lean: Point = [.035, .014, -.245];
  p.push({ shape: disk, at: [x, 2.041, z], size: [.305, .054, .259], turn: lean, color: WINE, bone: b });
  p.push({ shape: cap, at: [x - .011, 2.143, z], size: [.244, .224, .213], turn: lean, color: RED, bone: b });
  p.push({ shape: disk, at: [x + .003, 2.234, z], size: [.199, .045, .188], turn: lean, color: GOLD, bone: b });
  for (let i = 0; i < 9; i++) {
    const a = TAU * i / 9;
    p.push({ shape: box, at: [x + .218 * Math.sin(a), 2.140 - .045 * Math.sin(a), z + .202 * Math.cos(a)], size: [.039, .162, .022],
      turn: [.025, a, -.212 * Math.cos(a)], color: i % 2 ? PALE : CORAL, bone: b });
  }
  const flower = new IcosahedronGeometry(1, fine ? 1 : 0);
  p.push({ shape: flower, at: [x - .084, 2.145, z + .211], size: [.081, .095, .034], color: TEAL, bone: b });
  p.push({ shape: flower, at: [x - .084, 2.149, z + .239], size: [.045, .050, .025], color: PALE, bone: b });
}

function heroCape(p: Piece[], fine: boolean): void {
  const cloak = new Shape();
  cloak.moveTo(-.329, 1.282);
  cloak.quadraticCurveTo(0, 1.241, .323, 1.282);
  cloak.quadraticCurveTo(.374, .784, .509, .331);
  cloak.quadraticCurveTo(.199, .282, .001, .352);
  cloak.quadraticCurveTo(-.251, .288, -.506, .329);
  cloak.quadraticCurveTo(-.362, .764, -.329, 1.282);
  p.push({ shape: cut(cloak, .067, fine, .016), at: [0, 0, -.664], color: WINE, bone: J.cape });
  p.push({ shape: cut(cloak.clone(), .021, fine, .010), at: [0, 0, -.687], color: RED, bone: J.cape });
  const star = outline(Array.from({ length: 10 }, (_, i): P => {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .141 : .278;
    return [Math.cos(a) * r, Math.sin(a) * r];
  }));
  p.push({ shape: cut(star, .023, fine, .010), at: [0, .811, -.728], color: PALE, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], orb = new SphereGeometry(1, fine ? 18 : 11, fine ? 12 : 8);
  const small = new SphereGeometry(1, fine ? 12 : 8, fine ? 8 : 5), box = new BoxGeometry();
  sealBody(p, orb, fine);
  headAndMuzzle(p, box, orb, small, fine);
  flippers(p, box, orb, fine);
  collar(p, box, fine);
  hat(p, box, fine);
  if (hero) heroCape(p, fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
