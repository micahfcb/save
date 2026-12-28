/** Long Sally is a snake in wax-dyed fabric. Her trail pieces keep the same dye and selvedge. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, ConeGeometry, ExtrudeGeometry,
  Shape, ShapeGeometry, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, jaw: 7, tongue: 8 } as const;
export const JOINT = [
  [0, .53, 0], [0, 1.32, .12], [.62, 1.15, 0], [-.62, 1.15, 0],
  [.28, .5, 0], [-.28, .5, 0], [0, 1.13, -.32], [0, 1.31, .19], [0, 1.22, .61],
] as const;
export const TALL = 2.24;
export const JOINTS = JOINT.length + FACE;

const INK = "#203045", DEEP = "#25385a", INDIGO = "#3d4e82", TEAL = "#25696d";
const MINT = "#86c7ac", PALM = "#4cad96", CREAM = "#f4d29c", LIGHT = "#fff0c7";
const RUST = "#ac4758", SUN = "#ffc269", PINK = "#e68491", ORCHID = "#b4558a";
type P2 = readonly [number, number];

const LEAF: readonly P2[] = [
  [-.48, 0], [-.30, -.24], [-.02, -.35], [.26, -.30], [.54, -.03],
  [.26, .20], [.006, .32], [-.26, .26],
];
const PETAL: readonly P2[] = [
  [-.14, 0], [-.28, .31], [-.22, .61], [0, .83], [.23, .68], [.29, .39], [.18, .16], [.11, -.03],
];
const star = (r: number, inner: number): P2[] => Array.from({ length: 10 }, (_, i) => {
  const a = i * Math.PI / 5, q = i % 2 ? inner : r;
  return [q * Math.sin(a), q * Math.cos(a)];
});

function lineShape(points: readonly P2[]): Shape {
  const s = new Shape();
  points.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); });
  s.closePath();
  return s;
}

function patch(points: readonly P2[], depth: number, bevel = .012): BufferGeometry {
  return new ExtrudeGeometry(lineShape(points), { depth, bevelEnabled: true, bevelSegments: 1, bevelThickness: bevel, bevelSize: bevel })
    .translate(0, 0, -depth / 2);
}

function cord(points: readonly V3[], r: number, fine: boolean): BufferGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map((q) => new Vector3(...q))), fine ? 18 : 12, r, fine ? 8 : 5, false);
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.769, .598], eye: .190, apart: .272, long: 1.14,
  skin: TEAL, white: "#fff2c5", dark: "#2c2140", brow: "#333b61",
  mouth: { down: .34, wide: .20, out: .07, color: "#441f46" }, fine,
});

function scarfShape(fine: boolean, end: boolean): BufferGeometry {
  const span = (z: number) => end ? .40 * (.21 + .79 * Math.pow(z + .5, .42)) : .40;
  const silk = (_x: number, z: number) => Math.cos(z * Math.PI * 2) * .022;
  const p: Piece[] = [];
  const sheet = (a: number, b: number, z0: number, z1: number, y: number, reverse = false) => {
    const n = fine ? 7 : 4, vertices: number[] = [], indices: number[] = [];
    for (let i = 0; i <= n; i++) {
      const z = z0 + (z1 - z0) * (i / n);
      for (const u of [a, b]) {
        const x = u * span(z);
        vertices.push(x, silk(x, z) + y, z);
      }
      if (i) {
        const j = i * 2 - 2;
        if (reverse) indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
        else indices.push(j, j + 2, j + 1, j + 1, j + 2, j + 3);
      }
    }
    const mesh = new BufferGeometry();
    mesh.setAttribute("position", new BufferAttribute(new Float32Array(vertices), 3));
    mesh.setIndex(indices); mesh.computeVertexNormals();
    return mesh;
  };
  const paint = (line: readonly P2[], x: number, z: number, rx: number, rz: number, color: string, angle = 0) => {
    const mesh = new ShapeGeometry(lineShape(line)), g = mesh.getAttribute("position");
    const sn = Math.sin(angle), cn = Math.cos(angle);
    for (let i = 0; i < g.count; i++) {
      const a = g.getX(i) * rx, b = g.getY(i) * rz;
      const px = x + a * cn - b * sn, pz = z + a * sn + b * cn;
      g.setXYZ(i, px, silk(px, pz) + .026, pz);
    }
    const order = mesh.index!;
    for (let i = 0; i < order.count; i += 3) {
      const j = order.getX(i + 1);
      order.setX(i + 1, order.getX(i + 2));
      order.setX(i + 2, j);
    }
    mesh.computeVertexNormals();
    p.push({ shape: mesh, color });
  };
  p.push(
    { shape: sheet(-1, 1, -.5, .5, -.016, true), color: INK },
    { shape: sheet(-1, 1, -.5, .5, 0), color: end ? RUST : INDIGO },
    { shape: sheet(-1, -.82, -.5, .5, .012), color: INK },
    { shape: sheet(.82, 1, -.5, .5, .012), color: INK },
    { shape: sheet(-.82, -.754, -.5, .5, .013), color: CREAM },
    { shape: sheet(.754, .82, -.5, .5, .013), color: CREAM },
  );
  if (end) {
    p.push({ shape: sheet(-.83, .83, -.48, -.32, .014), color: SUN });
    p.push({ shape: sheet(-.85, .85, -.31, -.232, .014), color: ORCHID });
  }
  for (const side of [-1, 1]) {
    paint(LEAF, .126 * side, end ? .17 + .068 * side : .178 * side, end ? .28 : .38, .445, end ? CREAM : MINT, side * .98);
    paint([[-.46, 0], [.45, .014], [.45, .032], [-.46, .035]], .126 * side, end ? .17 + .068 * side : .178 * side, end ? .28 : .38, .445, INK, side * .98);
  }
  paint([[0, -.8], [.51, 0], [0, .8], [-.51, 0]], 0, end ? -.095 : 0, .067, .067, SUN);
  if (fine && !end) {
    for (const x of [-.276, .276]) for (const z of [-.382, .368]) {
      paint([[-.43, -.20], [.41, -.20], [.41, .15], [-.43, .15]], x, z, .067, .058, CREAM, x * -2.9);
    }
  }
  return piecesOf(p);
}

/** One metre on local Z, cloth face up. Headward end is +Z. */
export const scarf = (fine: boolean): BufferGeometry => scarfShape(fine, false);
/** Same segment axes. The wide +Z edge joins the trail and the −Z end is the warm bite target. */
export const tail = (fine: boolean): BufferGeometry => scarfShape(fine, true);

function wreath(fine: boolean, wear: boolean): Piece[] {
  const z0 = wear ? -.245 : 0;
  const known: V3[] = Array.from({ length: 24 }, (_, i) => {
    const k = i / 23, a = .55 + k * Math.PI * 3.2, radius = .469 - k * .094;
    return [Math.sin(a) * radius, .19 + .34 * k, z0 + Math.cos(a) * radius * .88];
  });
  const edge = known.map(([x, y, z]): V3 => [x * 1.04, y + .13, z0 + (z - z0) * 1.04]);
  const stitch = known.map(([x, y, z]): V3 => [x * 1.102, y + .045, z0 + (z - z0) * 1.10]);
  return [
    { shape: cord(known, .164, fine).scale(1, .83, 1), color: INK, bone: J.body },
    { shape: cord(edge, .086, fine).scale(1, .89, 1), color: INDIGO, bone: J.body },
    { shape: cord(stitch, .024, fine), color: CREAM, bone: J.body },
    ...([[2, 5, RUST], [9, 12, PALM], [17, 20, RUST]] as const).map(([a, b, color]): Piece => ({
      shape: cord(known.slice(a, b + 1), .176, false).scale(1, .835, 1), color, bone: J.body,
    })),
    ...[-1, 1].map((sign): Piece => ({
      shape: patch(LEAF, .012, .007), at: [.427 * sign, .347, z0 + .035],
      turn: [0, sign * Math.PI / 2, .43 * sign], size: [.33, .40, .90], color: sign > 0 ? MINT : SUN, bone: J.body,
    })),
  ];
}

/** A compact wearable twist around the model origin, between y≈0.05 and 0.66. */
export const coil = (fine: boolean): BufferGeometry => piecesOf(wreath(fine, false));

export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 20 : hero ? 8 : 11, fine ? 14 : hero ? 5 : 7);
  const hood = patch([[-.53, -.23], [-.58, .07], [-.50, .30], [-.25, .42], [.13, .46], [.43, .31], [.57, .02], [.48, -.27], [.16, -.39], [-.26, -.36]], .43, .03);
  const petal = patch(PETAL, .044, .011), leaf = patch(LEAF, .019, .008);
  const tooth = new ConeGeometry(1, 1, 6), brooch = new TorusGeometry(1, .108, 5, fine ? 20 : 13);
  const muzzle: readonly P2[] = [[-.33, .29], [-.36, .42], [-.31, .62], [-.202, .79], [-.092, .89], [.092, .89], [.202, .79], [.31, .62], [.36, .42], [.33, .29]];
  const lower: readonly P2[] = [[-.30, .34], [-.31, .52], [-.239, .671], [-.129, .844], [.129, .844], [.239, .671], [.31, .52], [.30, .34]];
  const tab = patch([[-.15, .269], [.119, .281], [.266, .12], [.270, -.247], [.101, -.393], [-.131, -.295], [-.252, -.089], [-.235, .115]], .043, .014);
  const seed = patch([[0, -.095], [.061, 0], [0, .095], [-.061, 0]], .011, .004);
  const band = cord([[-.324, 1.170, .14], [-.272, 1.132, .314], [0, 1.102, .428], [.246, 1.157, .32], [.328, 1.24, .197]], .112, fine);
  const snake: V3[] = [[0, .27, -.68], [0, .34, -.45], [0, .54, -.28], [0, .86, -.19], [0, 1.12, -.055], [0, 1.44, .09]];
  const chest: V3[] = [[0, .46, -.20], [0, .66, -.019], [0, .92, .129], [0, 1.18, .227], [0, 1.40, .31]];
  const hoodSeam: V3[] = [
    [-.506, 1.65, .443], [-.478, 1.837, .439], [-.371, 1.960, .421],
    [-.203, 2.018, .412], [.012, 2.046, .416], [.237, 2.011, .426], [.416, 1.902, .437], [.493, 1.714, .459],
  ];
  const collarSeam: V3[] = [[-.37, 1.158, .384], [-.22, 1.101, .475], [0, 1.086, .532], [.21, 1.113, .507], [.358, 1.176, .410]];
  const paisley = patch([
    [-.41, -.283], [-.31, -.19], [-.174, .164], [.035, .386], [.292, .42],
    [.484, .276], [.435, .017], [.260, -.170], [.075, -.218], [-.141, -.167],
  ], .018, .004);
  const p: Piece[] = [
    { shape: cord(snake, .31, fine), color: INDIGO, bone: J.body },
    { shape: cord(chest, .143, fine), color: MINT, bone: J.body },
    { shape: ball, at: [0, .93, .16], size: [.319, .309, .204], color: TEAL, bone: J.body },
    { shape: hood, at: [0, 1.55, .165], turn: [-.09, 0, -.065], color: TEAL, bone: J.head },
    { shape: ball, at: [0, 1.597, .298], size: [.488, .359, .398], color: PALM, bone: J.head },
    { shape: patch(muzzle, .143, .029).rotateX(Math.PI / 2), at: [0, 1.465, 0], color: "#70a99a", bone: J.head },
    { shape: patch(muzzle, .045, .017).rotateX(Math.PI / 2), at: [0, 1.373, .012], size: [.965, 1, .993], color: MINT, bone: J.head },
    { shape: patch(lower, .056, .025).rotateX(Math.PI / 2), at: [0, 1.293, .063], color: "#5d2942", bone: J.jaw },
    { shape: patch(lower, .088, .025).rotateX(Math.PI / 2), at: [0, 1.226, .05], color: "#e5b487", bone: J.jaw },
    { shape: band, color: INK, bone: J.body },
    { shape: band, at: [0, .017, .046], size: [.905, .96, .953], color: RUST, bone: J.body },
    { shape: tab, at: [-.236, .880, .407], turn: [.13, -.26, -.16], color: DEEP, bone: J.body },
    { shape: tab, at: [.228, .855, .381], turn: [.11, .27, .30], size: [.93, 1.01, .89], color: RUST, bone: J.body },
    { shape: ball, at: [0, 1.282, .735], size: [.159, .022, .168], color: "#db6c86", bone: J.tongue },
    { shape: patch([[0, -.098], [.079, 0], [0, .101], [-.079, 0]], .011, .004), at: [.024, 1.973, .483], turn: [-.53, 0, .08], color: "#f2c16d", bone: J.head },
    { shape: cord(hoodSeam, .020, fine), color: CREAM, bone: J.head },
    { shape: cord(collarSeam, .031, fine), color: SUN, bone: J.body },
    { shape: paisley, at: [-.060, .699, .205], turn: [.21, -.06, -.29], size: [.33, .41, .80], color: SUN, bone: J.body },
    { shape: leaf, at: [.087, .535, .074], turn: [.25, -.07, -.52], size: [.26, .35, .76], color: MINT, bone: J.body },
  ];
  for (const side of [-1, 1]) {
    p.push(
      { shape: leaf, at: [.367 * side, 1.48, .52], turn: [0, side * .34, side * .50], size: [.335, .33, .48], color: "#52a59a", bone: J.head },
      { shape: ball, at: [.102 * side, 1.550, .801], size: [.036, .020, .032], turn: [-.22, 0, .16 * side], color: "#513b58", bone: J.head },
      { shape: tooth, at: [side * .20, 1.344, .76], turn: [Math.PI, 0, side * -.10], size: [.041, .097, .035], color: LIGHT, bone: J.head },
      { shape: ball, at: [.279 * side, 1.462, .703], size: [.076, .040, .033], color: PINK, bone: J.head },
      { shape: ball, at: [.064 * side, 1.281, .878], size: [.037, .017, .108], turn: [0, side * .17, 0], color: "#db6c86", bone: J.tongue },
      { shape: leaf, at: [side * .254, .828, .468], turn: [.19, side * .29, side * .58], size: [.362, .451, .66], color: side > 0 ? SUN : MINT, bone: J.body },
      { shape: leaf, at: [side * .393, 1.748, .489], turn: [-.24, side * .51, side * .66], size: [.409, .494, .65], color: DEEP, bone: J.head },
      { shape: leaf, at: [side * .412, 1.563, .524], turn: [.13, side * .46, -side * .71], size: [.246, .307, .65], color: CREAM, bone: J.head },
      { shape: brooch, at: [side * .380, 1.275, .329], turn: [.26, .31 * side, side * .20], size: [.104, .104, .068], color: SUN, bone: J.head },
      { shape: paisley, at: [side * .524, 1.653, .259], turn: [0, side * 1.19, side * .31], size: [.455, .532, .55], color: SUN, bone: J.head },
      { shape: paisley, at: [side * .541, 1.651, .264], turn: [0, side * 1.19, side * .31], size: [.333, .377, .55], color: ORCHID, bone: J.head },
      { shape: paisley, at: [side * .427, 1.427, .476], turn: [0, .43 * side, -.83 * side], size: [.27, .285, .52], color: side > 0 ? SUN : PINK, bone: J.head },
      { shape: seed, at: [side * .217, .842, .502], turn: [.13, .31 * side, -.56 * side], color: INK, bone: J.body },
      { shape: paisley, at: [side * .193, 1.611, -.095], turn: [0, Math.PI, -.73 * side], size: [.445, .52, .65], color: side > 0 ? MINT : SUN, bone: J.head },
      { shape: seed, at: [side * .177, 1.635, -.112], turn: [0, Math.PI, -.73 * side], size: .60, color: TEAL, bone: J.head },
    );
    for (let i = 0; i < 3; i++) {
      p.push(
        { shape: ball, at: [side * (.348 + i * .048), 1.542 - i * .065, .578 - i * .031], size: [.025, .025, .028], color: LIGHT, bone: J.head },
        { shape: ball, at: [side * (.062 + i * .068), 1.982 - i * .011, .454 + .018 * i], size: [.021, .019, .023], color: SUN, bone: J.head },
      );
    }
  }

  // A dyed cloth orchid fixes her scarf knot to one side, so the face reads in profile.
  const petals = fine ? 6 : 5;
  for (let i = 0; i < petals; i++) {
    const a = i / petals * Math.PI * 2 + .20, x = -.466 + .065 * Math.sin(a), y = 1.904 + .068 * Math.cos(a);
    p.push({ shape: petal, at: [x, y, .259 + .049 * Math.sin(a)], turn: [.17 * Math.cos(a), -.41, -a],
      size: [.262, .292, .43], color: i % 2 ? PINK : ORCHID, bone: J.head });
  }
  p.push({ shape: ball, at: [-.476, 1.915, .312], size: [.068, .055, .058], color: SUN, bone: J.head });

  const looks = face(fine);
  for (const piece of looks.pieces) if ((piece.bone ?? 0) < JOINTS - 2) p.push(piece);
  // The unused face-mouth meshes do not belong to the articulated textile jaw.
  for (const piece of looks.pieces) if ((piece.bone ?? 0) >= JOINTS - 2) piece.shape.dispose();

  if (hero) {
    p.push(...wreath(fine, true));
    const pennant = patch([[-.27, .25], [-.35, .09], [-.32, -.37], [0, -.24], [.32, -.37], [.35, .09], [.27, .25]], .035, .012);
    p.push(
      { shape: pennant, at: [0, .78, -.578], turn: [-.14, 0, 0], color: RUST, bone: J.cape },
      { shape: pennant, at: [0, .78, -.606], turn: [-.14, 0, 0], size: .88, color: INDIGO, bone: J.cape },
      { shape: patch(star(.181, .079), .012, .004), at: [0, .739, -.631], turn: [-.14, 0, 0], color: SUN, bone: J.cape },
    );
  }
  return piecesOf(p);
}
