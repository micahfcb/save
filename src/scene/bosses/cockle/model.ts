/** A painted wooden rooster with laminated feathers and a hinged beak. */
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry,
  Shape, SphereGeometry, TorusGeometry, type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, jaw: 7, tail: 8, shades: 9 } as const;
export const JOINT = [
  [0, .54, 0], [0, 1.52, .10], [.56, 1.22, .035], [-.56, 1.22, .035],
  [.26, .49, .06], [-.26, .49, .06], [0, 1.37, -.34], [0, 1.50, .48],
  [0, 1.04, -.44], [0, 1.86, .60],
] as const;
export const TALL = 2.47;
export const JOINTS = JOINT.length + FACE;

const RED = "#b8333b", RED_PAINT = "#ef5649", OCHRE = "#eec058", PINE = "#956044";
const WOOD = "#e1aa6c", CREAM = "#ffe2a6", PARCHMENT = "#fff2cb";
const JADE = "#24675c", TEAL = "#3c9b89", INDIGO = "#264968", INK = "#292932";

type P2 = readonly [number, number];
const crest: readonly P2[] = [
  [-.34, .05], [-.41, .21], [-.37, .37], [-.28, .44], [-.18, .38],
  [-.11, .57], [-.01, .65], [.09, .59], [.16, .41], [.23, .53],
  [.34, .52], [.40, .39], [.35, .21], [.26, .04],
];
const wing: readonly P2[] = [
  [-.29, .13], [-.26, .28], [-.08, .36], [.13, .32], [.29, .16],
  [.37, -.10], [.26, -.25], [.16, -.31], [.04, -.23], [-.05, -.33],
  [-.22, -.24], [-.29, -.05],
];
const feather: readonly P2[] = [
  [-.12, -.08], [-.28, .22], [-.23, .51], [-.03, .73], [.28, .85],
  [.52, .84], [.65, .73], [.50, .64], [.36, .60], [.27, .49],
  [.17, .26], [.14, .04], [.05, -.10],
];
const star = (r: number, inner: number, turn = 0): P2[] => Array.from({ length: 10 }, (_, i) => {
  const a = i / 5 * Math.PI + turn, q = i % 2 ? inner : r;
  return [q * Math.sin(a), q * Math.cos(a)];
});

function cut(line: readonly P2[], depth: number, bevel = .019): BufferGeometry {
  const shape = new Shape();
  line.forEach(([x, y], i) => { if (i) shape.lineTo(x, y); else shape.moveTo(x, y); });
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 1 }).translate(0, 0, -depth / 2);
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.88, .464], eye: .145, apart: .232, long: 1.10,
  skin: CREAM, white: "#fff4c8", dark: INK, brow: "#754b35",
  mouth: { down: .36, wide: .178, out: .07, color: "#593123" }, fine,
});

export function draw(fine: boolean, hero = false): BufferGeometry {
  const n = fine ? 19 : hero ? 8 : 11;
  const ball = new SphereGeometry(1, n, fine ? 13 : hero ? 5 : 7), pin = new CylinderGeometry(1, 1, 1, fine ? 12 : 7);
  const box = new BoxGeometry(), hoop = new TorusGeometry(1, .115, 5, fine ? 15 : 9);
  const crestWood = cut(crest, .232, .026), crestPaint = cut(crest, .034, .014);
  const wingWood = cut(wing, .139, .024), wingPaint = cut(wing, .036, .012);
  const tailWood = cut(feather, .126, .022), tailPaint = cut(feather, .029, .012);
  const lens = cut(star(.255, .157, .045), .07, .012);
  const glass = cut(star(.214, .126, .045), .027, .009);
  const beak = new ConeGeometry(1, 1, fine ? 8 : 5);
  const notch = cut([[-.13, -.012], [.112, -.012], [.101, .013], [-.103, .022]], .005, .001);
  const p: Piece[] = [
    { shape: ball, at: [0, .99, -.08], size: [.629, .642, .52], color: JADE, bone: J.body },
    { shape: ball, at: [0, .945, .305], size: [.504, .496, .239], color: WOOD, bone: J.body },
    { shape: ball, at: [0, .96, .349], size: [.456, .444, .209], color: RED, bone: J.body },
    { shape: ball, at: [0, 1.375, .096], size: [.382, .335, .337], color: PINE, bone: J.body },
    { shape: ball, at: [0, 1.725, .12], size: [.431, .445, .359], color: CREAM, bone: J.head },
    { shape: ball, at: [0, 1.745, .224], size: [.413, .420, .283], color: PARCHMENT, bone: J.head },
    { shape: crestWood, at: [0, 1.924, .074], turn: [0, -.16, -.07], color: PINE, bone: J.head },
    { shape: crestPaint, at: [0, 1.924, .206], turn: [0, -.16, -.07], size: .958, color: RED_PAINT, bone: J.head },
    { shape: crestPaint, at: [0, 1.924, -.058], turn: [0, -.16, -.07], size: .958, color: RED, bone: J.head },
    { shape: beak, at: [0, 1.587, .591], turn: [Math.PI / 2, 0, 0], size: [.234, .467, .127], color: "#f09243", bone: J.head },
    { shape: beak, at: [0, 1.488, .580], turn: [Math.PI / 2, 0, 0], size: [.192, .388, .078], color: OCHRE, bone: J.jaw },
    { shape: ball, at: [0, 1.441, .426], size: [.122, .152, .093], color: "#a82f3c", bone: J.jaw },
    { shape: cut(star(.17, .075), .024, .008), at: [0, 1.027, .561], color: "#ffce63", bone: J.body },
  ];
  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    const x = side * .52;
    p.push(
      { shape: pin, at: [side * .55, 1.23, .052], turn: [0, 0, Math.PI / 2], size: [.115, .25, .115], color: WOOD, bone: arm },
      { shape: wingWood, at: [side * .69, 1.03, -.02], turn: [0, side * .48, side * .55], color: PINE, bone: arm },
      { shape: wingPaint, at: [side * .69, 1.026, .068], turn: [0, side * .48, side * .55], size: .96, color: side > 0 ? "#3b9376" : JADE, bone: arm },
      { shape: wingPaint, at: [side * .695, 1.03, -.108], turn: [0, side * .48, side * .55], size: .96, color: TEAL, bone: arm },
      { shape: ball, at: [side * .832, .833, .121], size: [.123, .099, .122], color: OCHRE, bone: arm },
      { shape: pin, at: [side * .26, .31, .055], size: [.093, .416, .093], color: WOOD, bone: leg },
      { shape: pin, at: [side * .26, .409, .115], turn: [Math.PI / 2, 0, 0], size: [.072, .071, .072], color: PINE, bone: leg },
      { shape: ball, at: [side * .26, .107, .132], size: [.148, .097, .211], color: "#d38744", bone: leg },
      { shape: lens, at: [side * .236, 1.896, .562], turn: [0, side * .12, side * -.065], color: OCHRE, bone: J.shades },
      { shape: glass, at: [side * .237, 1.896, .598], turn: [0, side * .12, side * -.065], color: INDIGO, bone: J.shades },
      { shape: notch, at: [side * .237, 1.949, .623], turn: [0, side * .12, .29], size: [.50, .58, .65], color: "#9fcbd0", bone: J.shades },
    );
    for (const toe of [-1, 0, 1]) {
      p.push({ shape: ball, at: [side * .26 + toe * .087, .073, .268 - .024 * Math.abs(toe)],
        turn: [0, toe * .32, 0], size: [.059, .055, .142 - Math.abs(toe) * .029], color: OCHRE, bone: leg });
    }
    for (let i = 0; i < 3; i++) {
      const line: readonly P2[] = [[-.136, .013], [.072, -.034], [.128, -.013], [.082, .019], [-.061, .046]];
      const short = cut(line, .011, .004), turn = [0, side * .47, side * (.52 + i * .095)] as const;
      p.push({ shape: short, at: [side * (.62 + .069 * i), 1.103 - .051 * i, .093], turn, size: [.71, .95, .85], color: i === 1 ? CREAM : OCHRE, bone: arm });
    }
    for (let i = 0; i < (fine ? 4 : 3); i++) {
      const lift = i * .195;
      const part = [x * .47, 1.13 + lift * .43, -.51 - i * .112] as const;
      const turn = [side * (.17 - i * .072), side < 0 ? Math.PI - .26 : .27, side * (.96 - i * .27)] as const;
      const scale = [1.03 - i * .075, 1 + i * .11, 1] as const;
      const dye = [INDIGO, TEAL, "#245654", RED_PAINT][i];
      const quill = cut([[-.11, .167], [-.037, .369], [.111, .567], [.316, .683], [.44, .708], [.398, .734], [.201, .687], [.042, .568], [-.083, .4]], .004, .002);
      p.push(
        { shape: tailWood, at: part, turn, size: scale, color: PINE, bone: J.tail },
        { shape: tailPaint, at: [part[0], part[1], part[2] + .075], turn, size: [scale[0] * .94, scale[1] * .95, 1], color: dye, bone: J.tail },
        { shape: tailPaint, at: [part[0], part[1], part[2] - .075], turn, size: [scale[0] * .94, scale[1] * .95, 1], color: dye, bone: J.tail },
        { shape: quill, at: [part[0], part[1], part[2] - .101], turn, size: scale, color: i % 2 ? "#d8b16e" : "#aeb98a", bone: J.tail },
      );
    }
  }
  p.push(
    { shape: box, at: [0, 1.913, .583], size: [.128, .044, .063], color: OCHRE, bone: J.shades },
    { shape: notch, at: [-.14, 2.245, .235], turn: [0, 0, .35], size: [.82, .73, .88], color: "#ff9b73", bone: J.head },
    { shape: notch, at: [.10, 2.199, .235], turn: [0, 0, -.15], size: [.64, .77, .85], color: "#ff9b73", bone: J.head },
    { shape: notch, at: [-.128, .73, .534], turn: [0, 0, .22], size: [.87, .85, 1], color: CREAM, bone: J.body },
    { shape: notch, at: [.147, .73, .534], turn: [0, 0, -.36], size: [.81, .83, 1], color: CREAM, bone: J.body },
    { shape: pin, at: [-.854, .843, .242], turn: [0, 0, -.34], size: [.069, .417, .069], color: INK, bone: J.armR },
    { shape: ball, at: [-.777, 1.045, .242], size: [.122, .112, .107], color: "#949695", bone: J.armR },
    { shape: hoop, at: [-.792, 1.013, .244], turn: [Math.PI / 2, 0, -.33], size: [.104, .103, .096], color: "#efbf66", bone: J.armR },
    { shape: hoop, at: [-.783, 1.064, .245], turn: [Math.PI / 2, 0, -.33], size: [.114, .100, .066], color: "#414850", bone: J.armR },
  );
  p.push(...face(fine).pieces);

  if (hero) {
    const cloth: readonly P2[] = [[-.40, .28], [-.56, -.34], [-.43, -.57], [-.11, -.61], [0, -.55], [.11, -.61], [.43, -.57], [.56, -.34], [.4, .28], [0, .13]];
    p.push(
      { shape: cut(cloth, .047, .012), at: [0, 1.04, -.62], turn: [.18, 0, 0], color: OCHRE, bone: J.cape },
      { shape: cut(cloth, .045, .012), at: [0, 1.04, -.652], turn: [.18, 0, 0], size: [.89, .92, .94], color: INDIGO, bone: J.cape },
      { shape: cut(star(.21, .093), .019, .008), at: [0, .86, -.709], turn: [.18, 0, 0], color: "#ffcc65", bone: J.cape },
    );
  }
  return piecesOf(p);
}

/** A wooden toy sheep, centred over its feet and facing +Z. */
export function sheep(fine: boolean): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 15 : 9, fine ? 10 : 6);
  const hoof = new CylinderGeometry(1, .91, 1, fine ? 10 : 6);
  const tuft = new IcosahedronGeometry(1, fine ? 1 : 0);
  const out: Piece[] = [
    { shape: ball, at: [0, .50, -.08], size: [.415, .359, .553], color: "#dcb584" },
    { shape: ball, at: [0, .523, -.10], size: [.423, .318, .535], color: "#f2dfb9" },
    { shape: ball, at: [0, .62, .475], size: [.256, .227, .218], color: "#664e45" },
    { shape: ball, at: [0, .545, .596], size: [.208, .108, .127], color: "#8e6251" },
    { shape: tuft, at: [0, .818, .381], size: [.242, .167, .201], color: "#fff0cf" },
    { shape: ball, at: [0, .48, -.59], size: [.126, .12, .143], color: CREAM },
  ];
  for (const side of [-1, 1]) {
    out.push(
      { shape: ball, at: [.247 * side, .684, .467], size: [.152, .067, .071], turn: [0, 0, -.37 * side], color: "#a67b63" },
      { shape: ball, at: [.106 * side, .665, .664], size: [.063, .057, .027], color: "#fff5dc" },
      { shape: ball, at: [.111 * side, .663, .688], size: [.026, .028, .017], color: "#3e3736" },
      { shape: tuft, at: [.152 * side, .790, .37], size: [.14, .151, .182], color: "#f4e3bd" },
    );
    for (const z of [-.321, .206]) {
      out.push(
        { shape: hoof, at: [side * .225, .199, z], size: [.074, .319, .082], color: PINE },
        { shape: hoof, at: [side * .226, .062, z], size: [.091, .123, .102], color: "#685347" },
      );
    }
    for (let k = 0; k < (fine ? 6 : 4); k++) {
      const z = -.48 + .70 * k / (fine ? 5 : 3);
      out.push({ shape: tuft, at: [side * (.32 + .023 * Math.cos(k * 2)), .526 + .079 * Math.sin(k * 1.3), z], size: [.13, .146, .15],
        turn: [k * .45, k * .23, -side * .12], color: k % 3 === 0 ? "#fff0cf" : CREAM });
    }
  }
  return piecesOf(out);
}
