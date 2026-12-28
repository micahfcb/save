/** A porcelain music-box queen with brass braid and an exposed clock spring. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry,
  IcosahedronGeometry, Shape, SphereGeometry, TorusGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { pony } from "./pony.ts";
export { palace, PALACE_TOP } from "./palace.ts";

type V = readonly [number, number, number];
type P = readonly [number, number];
export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, skirt: 7, crown: 8, spring: 9 } as const;
export const JOINT = [
  [0, .754, -.026], [.011, 1.577, .030], [.455, 1.414, .029], [-.455, 1.414, .029],
  [.286, .529, .023], [-.286, .529, .023], [0, 1.514, -.310],
  [0, .841, -.037], [.030, 2.262, -.053], [0, .372, -.114],
] as const;
export const JOINTS = JOINT.length + FACE;
export const TALL = 2.80;

const TAU = Math.PI * 2;
const WINE = "#6c2d59", GARNET = "#a1395f", ROSE = "#d87482", CORAL = "#e99b90", INK = "#3f3051";
const NAVY = "#294c69", TEAL = "#497981", AQUA = "#98bdad", CREAM = "#f9e3c4", PORCELAIN = "#f2d6af";
const BRONZE = "#a5764d", GOLD = "#d5a15c", PALE = "#ffda91", AUBURN = "#724257", HAIR = "#9b655f";
const FRONT = [Math.PI / 2, 0, 0] as const;

function outline(points: readonly P[]): Shape {
  const s = new Shape();
  s.moveTo(...points[0]);
  for (const point of points.slice(1)) s.lineTo(...point);
  s.closePath();
  return s;
}
function relief(shape: Shape, depth: number, fine: boolean, edge = .012): BufferGeometry {
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: edge > 0, bevelSize: edge, bevelThickness: edge,
    bevelSegments: 1, curveSegments: fine ? 9 : 4 });
}
function line(p: Piece[], box: BufferGeometry, a: V, b: V, color: string, bone: number, width = .015) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  p.push({ shape: box, at: [(a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5],
    size: [width, Math.hypot(dx, dy, dz), width], turn: [Math.atan2(dz, Math.hypot(dx, dy)), 0, -Math.atan2(dx, dy)], color, bone });
}

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [.010, 1.969, .412], eye: .133, apart: .183, long: 1.05,
  skin: PORCELAIN, white: "#fff1d9", dark: "#3c354e", brow: AUBURN,
  mouth: { down: .222, wide: .136, out: .037, color: "#90455b" }, fine,
});

type Row = readonly [number, number, number, number];
function pane(row: Row, a: number, scale: number): V {
  const [y, x, z, fold] = row, flute = Math.cos(a * 12 + .31);
  return [Math.sin(a) * (x + fold * flute) * scale, y + fold * .25 * flute,
    Math.cos(a) * (z + fold * flute) * scale - .025];
}
function fabric(rows: Row[], n: number, scale: number): BufferGeometry {
  const points: number[] = [], at: number[] = [];
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < n; j++) {
      points.push(...pane(rows[i], j * TAU / n, scale));
      if (!i) continue;
      const a = (i - 1) * n + j, b = (i - 1) * n + (j + 1) % n;
      at.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  g.setIndex(at);
  g.computeVertexNormals();
  return g;
}
function skirt(p: Piece[], box: BufferGeometry, fine: boolean, hero: boolean) {
  const b = J.skirt, scale = hero ? .84 : 1, facets = fine ? 72 : 36;
  const skirtIn: Row[] = [[.430, .510, .339, .021], [.508, .892, .535, .036], [.653, .848, .486, .035], [.845, .591, .336, .018], [1.076, .301, .269, .012]];
  const skirtOut: Row[] = [[.516, .569, .393, .022], [.605, .976, .593, .065], [.757, .936, .547, .061], [.971, .646, .455, .048], [1.183, .305, .265, .015]];
  p.push({ shape: fabric(skirtIn, facets, scale), color: ROSE, bone: b });
  p.push({ shape: fabric(skirtOut, facets, scale), color: GARNET, bone: b });
  const hem: Row[] = [[.591, .978, .600, .065], [.621, .980, .604, .065]];
  const fineHem: Row[] = [[.663, .962, .578, .062], [.676, .961, .575, .062]];
  p.push({ shape: fabric(hem, facets, scale), color: GOLD, bone: b });
  p.push({ shape: fabric(fineHem, facets, scale), color: CORAL, bone: b });

  // Gold lozenges come from the punched paper strip in the music box.
  const brocade = outline([[0, .078], [.042, .014], [.019, -.054], [0, -.087], [-.026, -.051], [-.043, .014]]);
  const patch = relief(brocade, .008, fine, fine ? .005 : 0);
  for (let j = 0; j < 12; j++) {
    const a = j * TAU / 12 + .083;
    const hi = pane([.925, .734, .506, .049], a, scale), lo = pane([.728, .957, .573, .062], a, scale);
    line(p, box, hi, lo, j % 3 === 0 ? PALE : BRONZE, b, .014);
    const place = pane([.807, .879, .566, .063], a + .213, scale);
    p.push({ shape: patch, at: place, turn: [-.48, a + .213, 0], color: j % 2 ? GOLD : CORAL, bone: b });
    if (fine) {
      const mid = pane([.742, .911, .570, .062], a + .277, scale);
      line(p, box, [mid[0] - .022, mid[1], mid[2]], [mid[0] + .023, mid[1] + .006, mid[2]], PALE, b, .010);
    }
  }
}

function bodice(p: Piece[], box: BufferGeometry, orb: BufferGeometry, fine: boolean) {
  const b = J.body, s = new Shape();
  s.moveTo(-.383, 1.468);
  s.quadraticCurveTo(-.320, 1.550, -.228, 1.528);
  s.quadraticCurveTo(0, 1.437, .225, 1.528);
  s.quadraticCurveTo(.365, 1.526, .410, 1.434);
  s.lineTo(.279, 1.101);
  s.quadraticCurveTo(0, .997, -.274, 1.095);
  s.closePath();
  p.push({ shape: orb, at: [0, 1.294, -.040], size: [.428, .370, .330], color: WINE, bone: b });
  p.push({ shape: relief(s, .067, fine, .012), at: [.012, 0, .225], color: GARNET, bone: b });
  p.push({ shape: orb, at: [.014, 1.587, .010], size: [.156, .253, .161], color: PORCELAIN, bone: b });
  const collar = outline([[-.249, 1.545], [-.153, 1.713], [-.061, 1.564], [0, 1.530],
    [.069, 1.564], [.153, 1.710], [.260, 1.552], [.185, 1.482], [0, 1.450], [-.185, 1.487]]);
  p.push({ shape: relief(collar, .050, fine, .010), at: [0, 0, .205], color: CREAM, bone: b });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y = 1.370 - i * .060, x = s * (.298 - i * .027);
      line(p, box, [x, y + .053, .312], [x * .834, y, .318], GOLD, b, .011);
      if (i < 3) line(p, box, [x * .85, y + .018, .322], [x * .68, y - .025, .324], CORAL, b, .009);
    }
  }
  const medallion = new IcosahedronGeometry(1, fine ? 1 : 0);
  p.push({ shape: medallion, at: [0, 1.439, .326], size: [.116, .127, .060], color: GOLD, bone: b });
  p.push({ shape: medallion, at: [0, 1.438, .379], size: [.068, .085, .037], color: AQUA, glow: .09, bone: b });
  p.push({ shape: box, at: [0, 1.116, .316], size: [.447, .049, .045], color: GOLD, bone: b });
}

function porcelain(p: Piece[], box: BufferGeometry, orb: BufferGeometry, fine: boolean) {
  const h = J.head, ring = new TorusGeometry(1, .087, fine ? 7 : 5, fine ? 23 : 12);
  p.push({ shape: orb, at: [.016, 1.976, -.055], size: [.411, .422, .359], color: AUBURN, bone: h });
  p.push({ shape: orb, at: [.012, 1.938, .094], size: [.350, .368, .332], color: PORCELAIN, bone: h });
  p.push({ shape: orb, at: [0, 2.131, -.012], size: [.389, .284, .387], turn: [.01, .16, -.10], color: HAIR, bone: h });
  p.push({ shape: orb, at: [.197, 2.129, .120], size: [.221, .158, .295], turn: [.29, -.096, .37], color: AUBURN, bone: h });
  for (const side of [-1, 1]) {
    const x = side * .303;
    p.push({ shape: orb, at: [x, 2.066, .042], size: [.124, .236, .256], turn: [0, side * .100, side * .235], color: side > 0 ? HAIR : AUBURN, bone: h });
    p.push({ shape: orb, at: [x - side * .033, 1.945, .267], size: [.053, .038, .039], turn: [0, side * .27, 0], color: CORAL, bone: h });
    p.push({ shape: ring, at: [side * .346, 1.852, .199], size: [.048, .073, .062], turn: [.05, side * .67, .08 * side], color: GOLD, bone: h });
    p.push({ shape: orb, at: [side * .349, 1.810, .213], size: [.032, .045, .022], color: PALE, bone: h });
    if (fine) {
      line(p, box, [side * .313, 2.197, .287], [side * .371, 2.080, .222], CORAL, h, .012);
      line(p, box, [side * .322, 2.144, .287], [side * .368, 2.023, .224], HAIR, h, .010);
    }
  }
}

function tiara(p: Piece[], box: BufferGeometry, fine: boolean) {
  const b = J.crown;
  const crown = outline([[-.366, 2.274], [-.368, 2.504], [-.216, 2.434], [-.144, 2.679], [-.049, 2.574],
    [0, 2.775], [.064, 2.595], [.162, 2.657], [.217, 2.434], [.369, 2.521], [.351, 2.279]]);
  p.push({ shape: relief(crown, .118, fine, .017), at: [0, 0, .143], color: GOLD, bone: b });
  const lace = outline([[-.359, 2.299], [-.308, 2.420], [-.199, 2.381], [-.117, 2.504], [-.065, 2.447],
    [0, 2.613], [.065, 2.447], [.126, 2.505], [.204, 2.381], [.309, 2.429], [.349, 2.301]]);
  p.push({ shape: relief(lace, .013, fine, .009), at: [0, 0, .270], color: WINE, bone: b });
  p.push({ shape: box, at: [0, 2.299, .287], size: [.707, .057, .036], color: PALE, bone: b });
  p.push({ shape: box, at: [0, 2.358, .284], size: [.689, .024, .027], color: GOLD, bone: b });
  const glass = new IcosahedronGeometry(1, fine ? 1 : 0);
  p.push({ shape: glass, at: [0, 2.513, .297], size: [.076, .105, .045], color: ROSE, bone: b, glow: .10 });
  p.push({ shape: glass, at: [0, 2.766, .210], size: [.045, .041, .038], color: PALE, bone: b });
  for (const s of [-1, 1]) {
    p.push({ shape: glass, at: [s * .157, 2.467, .296], size: [.048, .071, .032], color: AQUA, bone: b });
    p.push({ shape: glass, at: [s * .292, 2.405, .295], size: [.038, .047, .021], color: CORAL, bone: b });
    p.push({ shape: glass, at: [s * .153, 2.656, .207], size: [.029, .034, .026], color: PALE, bone: b });
  }
}

function glovesAndFeet(p: Piece[], box: BufferGeometry, orb: BufferGeometry, fine: boolean) {
  const cuff = new CylinderGeometry(.91, 1, 1, fine ? 15 : 8);
  const heel = outline([[-.132, .013], [.127, .013], [.165, .092], [.126, .203],
    [-.111, .210], [-.153, .112]]);
  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    const x = side * .479, ax = side * .599, lx = side * .281;
    p.push({ shape: orb, at: [x, 1.394, .026], size: [.211, .193, .237], color: ROSE, bone: arm });
    p.push({ shape: cuff, at: [x + side * .073, 1.304, .051], size: [.167, .113, .173], turn: [.0, 0, side * .210], color: GOLD, bone: arm });
    p.push({ shape: cuff, at: [ax, 1.098, .061], size: [.104, .368, .112], turn: [.086, 0, side * .243], color: PORCELAIN, bone: arm });
    p.push({ shape: cuff, at: [ax + side * .057, .918, .088], size: [.117, .081, .117], turn: [.110, 0, side * .212], color: TEAL, bone: arm });
    p.push({ shape: orb, at: [ax + side * .074, .827, .142], size: [.106, .128, .102], turn: [.23, 0, side * .220], color: CREAM, bone: arm });
    p.push({ shape: orb, at: [ax - side * .001, .843, .230], size: [.054, .073, .052], turn: [0, 0, -side * .362], color: PORCELAIN, bone: arm });
    for (let i = 0; i < 3; i++) {
      line(p, box, [x + side * .085, 1.431 + i * .029, .245], [x + side * .132, 1.352 + i * .031, .251], PALE, arm, .013);
    }
    p.push({ shape: cuff, at: [lx, .315, .148], size: [.121, .393, .130], color: CREAM, bone: leg });
    p.push({ shape: relief(heel.clone(), .432, fine, .011), at: [lx, 0, -.126], turn: [0, side * .132, 0], color: NAVY, bone: leg });
    p.push({ shape: orb, at: [lx + side * .034, .124, .280], size: [.145, .118, .246], turn: [0, side * .157, 0], color: WINE, bone: leg });
    p.push({ shape: box, at: [lx + side * .044, .124, .433], size: [.157, .048, .057], turn: [-.085, side * .159, 0], color: GOLD, bone: leg });
  }
}

function spring(p: Piece[], fine: boolean) {
  const post = new CylinderGeometry(1, 1, 1, fine ? 14 : 8), b = J.spring;
  p.push({ shape: post, at: [0, .251, -.073], size: [.196, .102, .199], color: TEAL, bone: b });
  p.push({ shape: post, at: [0, .466, -.066], size: [.139, .389, .142], color: BRONZE, bone: b });
  const coil = new TorusGeometry(.179, .027, fine ? 6 : 4, fine ? 21 : 12);
  for (let j = 0; j < 4; j++) {
    p.push({ shape: coil, at: [.017 * Math.sin(j), .294 + .071 * j, -.065], turn: FRONT, color: j % 2 ? GOLD : PALE, bone: b });
  }
}

function rearCape(p: Piece[], fine: boolean) {
  const cloth = new Shape();
  cloth.moveTo(-.298, 1.523);
  cloth.quadraticCurveTo(0, 1.461, .295, 1.523);
  cloth.quadraticCurveTo(.381, 1.195, .499, .532);
  cloth.quadraticCurveTo(.239, .466, .009, .528);
  cloth.quadraticCurveTo(-.248, .468, -.501, .541);
  cloth.quadraticCurveTo(-.393, 1.012, -.298, 1.523);
  p.push({ shape: relief(cloth, .047, fine, .014), at: [0, 0, -.562], color: NAVY, bone: J.cape });
  p.push({ shape: relief(cloth.clone(), .015, fine, .012), at: [0, 0, -.592], color: TEAL, bone: J.cape });
  const star = outline(Array.from({ length: 10 }, (_, j): P => {
    const a = Math.PI / 2 + j * Math.PI / 5, r = j % 2 ? .137 : .288;
    return [r * Math.cos(a), r * Math.sin(a)];
  }));
  p.push({ shape: relief(star, .023, fine, .012), at: [0, 1.060, -.636], color: PALE, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), orb = new SphereGeometry(1, fine ? 17 : 9, fine ? 12 : 7);
  skirt(p, box, fine, hero);
  bodice(p, box, orb, fine);
  porcelain(p, box, orb, fine);
  tiara(p, box, fine);
  glovesAndFeet(p, box, orb, fine);
  if (hero) rearCape(p, fine);
  else spring(p, fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
