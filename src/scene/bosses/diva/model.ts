/** Velvet, plumage and gold braid for the lead singer of Choir Hill. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry,
  IcosahedronGeometry, Shape, SphereGeometry, TorusGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

type Point = readonly [number, number, number];
type Profile = readonly [number, number, number, number];
export const J = { body: 0, head: 1, wingL: 2, wingR: 3, legL: 4, legR: 5, cape: 6, jaw: 7, crest: 8, tail: 9 } as const;
export const JOINT = [
  [0, 1.18, -.025], [.018, 1.936, .054], [.547, 1.600, -.010], [-.547, 1.600, -.010],
  [.288, .518, .065], [-.288, .518, .065], [0, 1.678, -.404],
  [.019, 2.080, .405], [.033, 2.568, -.097], [0, 1.236, -.490],
] as const;
export const JOINTS = JOINT.length + FACE;
export const TALL = 3.05;

const TAU = Math.PI * 2;
const CREAM = "#f4dcad", IVORY = "#f9eecf", DOWN = "#b8a5cb", HEAD = "#b8afd4", IRIS = "#31213d";
const VELVET = "#5b245c", PLUM = "#51204d", SHADOW = "#3a223f", PETROL = "#255260", LAKE = "#3f7882";
const BERRY = "#a5416a", CORAL = "#d87188", GOLD = "#e6b969", PALE = "#ffdea0", BRONZE = "#ac654c", ORANGE = "#e58b4b";

const shapeOf = (s: Shape, depth: number, fine: boolean, bevel = .011) => new ExtrudeGeometry(s, {
  depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel,
  bevelSegments: 1, curveSegments: fine ? 9 : 4,
});
function stitch(p: Piece[], box: BufferGeometry, a: Point, b: Point, color: string, bone: number = J.body, width = .014): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  p.push({ shape: box, at: [(a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5],
    size: [width, Math.hypot(dx, dy, dz), width], turn: [Math.atan2(dz, Math.hypot(dx, dy)), 0, -Math.atan2(dx, dy)], color, bone });
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [.016, 2.345, .462], eye: .143, apart: .236, long: 1.03,
  skin: DOWN, white: IVORY, dark: IRIS, brow: "#70466c",
  mouth: { down: .270, wide: .138, out: .001, color: "#6e3549" }, fine,
});

function surface(points: number[], index: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

type ClothRow = readonly [number, number, number, number];
function skirtPoint(row: ClothRow, a: number, flutes: number, hem: number, slim: number): Point {
  const [y, rx, rz, depth] = row;
  const p = Math.cos(a * flutes + hem);
  return [(rx + depth * p) * Math.sin(a) * slim, y + depth * .50 * (1 + p),
    (rz + depth * p) * Math.cos(a) * slim - .023];
}
function gown(rows: ClothRow[], folds: number, phase: number, slim: number, fine: boolean): BufferGeometry {
  const slices = fine ? folds * 6 : folds * 4;
  const points: number[] = [], index: number[] = [];
  for (let nz = 0; nz < rows.length; nz++) {
    for (let n = 0; n < slices; n++) {
      points.push(...skirtPoint(rows[nz], n * TAU / slices, folds, phase, slim));
      if (nz === 0) continue;
      const a = (nz - 1) * slices + n, b = (nz - 1) * slices + (n + 1) % slices;
      index.push(a, b, b + slices, a, b + slices, a + slices);
    }
  }
  return surface(points, index);
}
function costume(p: Piece[], box: BufferGeometry, fine: boolean, hero: boolean): void {
  const slim = hero ? .86 : 1, folds = fine ? 12 : 6;
  const tiers: [ClothRow[], string, number][] = [
    [[[.485, .390, .361, .018], [.552, 1.080, .681, .088], [.700, 1.124, .714, .116],
      [.933, .727, .443, .054], [1.103, .467, .347, .022]], BERRY, .22],
    [[[.730, .514, .390, .030], [.787, 1.128, .707, .072], [.936, .990, .631, .094],
      [1.087, .753, .513, .090], [1.299, .440, .349, .019]], VELVET, .47],
    [[[1.035, .472, .347, .018], [1.080, .905, .593, .049], [1.192, .724, .499, .081],
      [1.400, .543, .388, .044], [1.593, .433, .317, .020]], PETROL, .77],
  ];
  for (const [n, [rows, color, phase]] of tiers.entries()) {
    p.push({ shape: gown(rows, folds, phase, slim, fine), color, bone: J.body });
    const along = rows[1];
    const border: ClothRow[] = [
      [along[0] - .011, along[1] + .009, along[2] + .008, along[3]],
      [along[0] + .015, along[1] + .008, along[2] + .010, along[3]],
    ];
    p.push({ shape: gown(border, folds, phase, slim, fine), color: n === 0 ? CORAL : n === 1 ? BRONZE : LAKE, bone: J.body });
    const count = fine ? 36 : 18;
    for (let i = 0; i < count; i++) {
      const a = i * TAU / count, delta = .017 + .004 * Math.cos(i * 2.9);
      const line: ClothRow = [along[0] + .036, along[1] + .004, along[2] + .012, along[3]];
      const dt = skirtPoint(line, a - delta, folds, phase, slim), end = skirtPoint(line, a + delta, folds, phase, slim);
      stitch(p, box, dt, end, n === 0 ? "#eb9c9e" : n === 1 ? "#dba16f" : GOLD, J.body, n === 2 ? .014 : .010);
    }
  }
  const orb = new SphereGeometry(1, fine ? 19 : 11, fine ? 12 : 7);
  p.push({ shape: orb, at: [0, 1.537, -.060], size: [.545, .610, .442], color: PETROL, bone: J.body });
  p.push({ shape: orb, at: [.011, 1.586, .271], size: [.377, .473, .260], color: PLUM, bone: J.body });
  for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
    const y = 1.709 + j * .091, x = side * (.330 - j * .052);
    stitch(p, box, [x - side * .11, y - .079, .492 - .021 * j], [x, y, .498 - .020 * j], CORAL);
    stitch(p, box, [x - side * .038, y - .047, .505 - .020 * j], [x + side * .051, y + .052, .474 - .018 * j], GOLD, J.body, .010);
  }
  const clasp = new IcosahedronGeometry(1, fine ? 2 : 0);
  p.push({ shape: clasp, at: [.012, 1.702, .522], size: [.132, .159, .049], color: GOLD, bone: J.body });
  p.push({ shape: clasp, at: [.013, 1.704, .563], size: [.073, .105, .039], color: "#85c7b7", glow: .13, bone: J.body });
}

function beak(rows: Profile[], fine: boolean): BufferGeometry {
  const around = fine ? 20 : 11, points: number[] = [], index: number[] = [];
  for (const [i, [z, width, low, high]] of rows.entries()) for (let n = 0; n < around; n++) {
    const a = n * TAU / around, c = Math.cos(a);
    points.push(.016 + width * Math.sin(a), (high + low) * .5 + (high - low) * .5 * c, z);
    if (!i) continue;
    const old = (i - 1) * around + n, next = (i - 1) * around + (n + 1) % around;
    index.push(old, old + around, next + around, old, next + around, next);
  }
  return surface(points, index);
}

function feather(fine: boolean): BufferGeometry {
  const s = new Shape();
  s.moveTo(0, .018);
  s.quadraticCurveTo(-.109, -.139, -.153, -.426);
  s.quadraticCurveTo(-.170, -.627, -.019, -.873);
  s.quadraticCurveTo(.124, -.768, .154, -.511);
  s.quadraticCurveTo(.140, -.260, 0, .018);
  return shapeOf(s, .044, fine, fine ? .008 : 0);
}
function wings(p: Piece[], box: BufferGeometry, fine: boolean, hero: boolean): void {
  const shape = feather(fine), orb = new SphereGeometry(1, fine ? 13 : 8, fine ? 9 : 5);
  for (const side of [-1, 1]) {
    const bone = side > 0 ? J.wingL : J.wingR, x = .55 * side;
    p.push({ shape: orb, at: [x, 1.528, -.007], size: [.258, .292, .321], color: DOWN, bone });
    p.push({ shape: orb, at: [x + .053 * side, 1.500, .081], size: [.229, .332, .261], color: LAKE, bone });
    for (let i = 0; i < 5; i++) {
      const y = 1.548 - i * .051, z = -.177 + i * .105;
      const a = side * (.315 - i * .121), f = [1.005, 1.11, 1.10, 1.015, .853][i] * (hero ? .91 : 1);
      p.push({ shape, at: [x + side * (.107 + i * .021), y, z], size: [.98, f, 1], turn: [.16 - i * .057, -.08 * side, a],
        color: [SHADOW, PLUM, VELVET, PETROL, LAKE][i], bone });
    }
    const a: Point = [x + side * .132, 1.486, .263], b: Point = [x + side * .095, 1.160, .275];
    stitch(p, box, a, b, GOLD, bone, .016);
    stitch(p, box, [x + side * .184, 1.392, .254], [x + side * .146, 1.252, .258], CORAL, bone, .015);
  }
}

function singer(p: Piece[], box: BufferGeometry, fine: boolean): void {
  const orb = new SphereGeometry(1, fine ? 20 : 11, fine ? 13 : 8), small = new SphereGeometry(1, fine ? 12 : 7, fine ? 8 : 5);
  p.push({ shape: orb, at: [.019, 2.294, -.013], size: [.493, .475, .487], color: HEAD, bone: J.head });
  p.push({ shape: orb, at: [.018, 2.287, .164], size: [.395, .336, .348], color: CREAM, bone: J.head });
  p.push({ shape: orb, at: [.020, 1.998, -.035], size: [.342, .326, .333], color: DOWN, bone: J.head });
  p.push({ shape: beak([[.365, .201, 2.050, 2.156], [.514, .290, 2.049, 2.286],
    [.689, .275, 2.037, 2.322], [.838, .231, 2.022, 2.258], [.960, .143, 1.995, 2.169],
    [1.033, .058, 1.984, 2.085], [1.053, .006, 1.998, 2.017]], fine), color: GOLD, bone: J.head });
  p.push({ shape: beak([[.409, .175, 1.971, 2.046], [.573, .254, 1.916, 2.048],
    [.765, .229, 1.914, 2.036], [.899, .161, 1.951, 2.022], [.997, .032, 1.987, 2.005]], fine), color: ORANGE, bone: J.jaw });
  p.push({ shape: small, at: [.016, 1.995, .745], size: [.169, .024, .190], color: "#a54753", bone: J.jaw });
  p.push({ shape: small, at: [.018, 2.085, .507], size: [.190, .055, .136], color: "#6e364f", bone: J.head });
  for (const side of [-1, 1]) {
    p.push({ shape: small, at: [.016 + side * .145, 2.231, .718], size: [.042, .014, .025], turn: [.31, 0, side * .296], color: BRONZE, bone: J.head });
    p.push({ shape: small, at: [.016 + side * .366, 2.216, .349], size: [.073, .046, .029], turn: [0, .27 * side, .11 * side], color: "#dd9da3", bone: J.head });
    p.push({ shape: small, at: [side * .393, 2.135, .216], size: [.082, .116, .073], color: PLUM, bone: J.head });
    p.push({ shape: new TorusGeometry(.065, .013, 5, fine ? 16 : 9), at: [side * .430, 2.093, .256],
      turn: [.20, side * .51, .11 * side], color: GOLD, bone: J.head });
  }
  p.push({ shape: orb, at: [.016, 2.588, -.109], size: [.448, .184, .363], turn: [-.111, .083, -.078], color: VELVET, bone: J.head });
  p.push({ shape: small, at: [.088, 2.656, .202], size: [.126, .083, .046], turn: [0, 0, .128], color: GOLD, bone: J.head });
  p.push({ shape: small, at: [.09, 2.662, .234], size: [.067, .057, .029], color: "#76b6b2", glow: .15, bone: J.head });
  const plumes = feather(fine);
  const crown: [Point, Point, number, string][] = [
    [[-.039, 2.636, -.112], [.916, .452, 1], 2.728, PLUM],
    [[.023, 2.636, -.105], [.960, .506, 1], 3.465, PETROL],
    [[.090, 2.626, -.025], [.815, .515, 1], 3.781, BERRY],
    [[.130, 2.639, .061], [.541, .396, 1], 3.848, CORAL],
  ];
  for (const [at, size, z, color] of crown) {
    p.push({ shape: plumes, at, size, turn: [-.180, -.142, z], color, bone: J.crest });
  }
  stitch(p, box, [.105, 2.670, .116], [-.075, 2.936, .100], GOLD, J.crest, .013);
  stitch(p, box, [.091, 2.721, .112], [.017, 2.887, .109], "#e48d9f", J.crest, .014);
}

function tailAndShoes(p: Piece[], box: BufferGeometry, fine: boolean, hero: boolean): void {
  const orb = new SphereGeometry(1, fine ? 13 : 8, fine ? 9 : 5), plumes = feather(fine);
  const sock = new CylinderGeometry(.93, 1, 1, fine ? 11 : 7);
  for (const s of [-1, 1]) {
    const x = s * .288, b = s > 0 ? J.legL : J.legR;
    p.push({ shape: sock, at: [x, .409, .213], size: [.129, .492, .153], color: BRONZE, bone: b });
    p.push({ shape: sock, at: [x, .400, .228], size: [.145, .102, .156], color: GOLD, bone: b });
    p.push({ shape: orb, at: [x + s * .027, .179, .251], size: [.231, .176, .379], turn: [0, s * .155, 0], color: VELVET, bone: b });
    p.push({ shape: orb, at: [x + s * .034, .115, .347], size: [.208, .111, .297], turn: [0, s * .155, 0], color: PETROL, bone: b });
    p.push({ shape: box, at: [x + s * .036, .175, .541], size: [.214, .042, .066], turn: [.15, .143 * s, 0], color: GOLD, bone: b });
    p.push({ shape: box, at: [x + s * .036, .202, .540], size: [.119, .022, .045], turn: [.15, .143 * s, 0], color: PALE, bone: b });
  }
  if (hero) return;
  for (let i = 0; i < 5; i++) {
    const x = i - 2;
    p.push({ shape: plumes, at: [x * .123, 1.093, -.495], size: [1.37, 1.07 - .111 * Math.abs(x), 1],
      turn: [1.19 - .068 * Math.abs(x), 0, Math.PI + x * .284], color: [PLUM, VELVET, BERRY, VELVET, PLUM][i], bone: J.tail });
  }
}

function cape(p: Piece[], fine: boolean): void {
  const cloth = new Shape();
  cloth.moveTo(-.370, 1.669);
  cloth.quadraticCurveTo(0, 1.616, .370, 1.669);
  cloth.quadraticCurveTo(.436, 1.207, .631, .486);
  cloth.quadraticCurveTo(.320, .415, .019, .496);
  cloth.quadraticCurveTo(-.317, .419, -.628, .484);
  cloth.quadraticCurveTo(-.454, 1.091, -.370, 1.669);
  p.push({ shape: shapeOf(cloth, .049, fine, .012), at: [0, 0, -.644], color: SHADOW, bone: J.cape });
  p.push({ shape: shapeOf(cloth.clone(), .016, fine, .014), at: [0, 0, -.672], color: "#357e83", bone: J.cape });
  const star = new Shape();
  for (let j = 0; j < 10; j++) {
    const a = Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? .166 : .337;
    if (j === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  star.closePath();
  p.push({ shape: shapeOf(star, .026, fine, .013), at: [0, 1.064, -.719], color: PALE, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry();
  costume(p, box, fine, hero);
  wings(p, box, fine, hero);
  singer(p, box, fine);
  tailAndShoes(p, box, fine, hero);
  if (hero) cape(p, fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
