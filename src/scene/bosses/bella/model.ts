/** An enamel packing machine with an open gear bay and a working ribbon spool. */
import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Path, Shape, TorusGeometry, type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { belt, BELT_WIDTH, BELT_LENGTH } from "./belt.ts";

type V = readonly [number, number, number];
type P = readonly [number, number];
export const J = {
  body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6,
  spool: 7, drive: 8, pinion: 9, bowL: 10, bowR: 11,
} as const;
export const JOINT = [
  [0, .54, -.045], [.035, 1.42, -.055], [.54, 1.17, .02], [-.54, 1.17, .02],
  [.29, .46, .02], [-.29, .46, .02], [0, 1.28, -.43],
  [-.63, 2.00, -.015], [-.17, .89, .40], [.212, .779, .402], [0, .56, .60], [0, .56, .60],
] as const;
export const JOINTS = JOINT.length + FACE;
export const TALL = 2.30;

const NAVY = "#243345", BLUE = "#356c9c", COBALT = "#2c5079", EDGE = "#6a9bab", PALE = "#a9c5be";
const PAPER = "#f5e3ba", CREAM = "#fbedd5", INK = "#334151", SHADE = "#374957";
const BRASS = "#db993e", GOLD = "#f6c666", BRONZE = "#8a5440", STEEL = "#889d9c";
const RED = "#d84f60", ROSY = "#f0817d", WINE = "#923c50", DARK = "#263039";
const XY = [Math.PI / 2, 0, 0] as const;
const TAU = Math.PI * 2;

const outline = (points: readonly P[]): Shape => {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  for (const xy of points.slice(1)) shape.lineTo(...xy);
  shape.closePath();
  return shape;
};
function opening(shape: Shape, points: readonly P[]): Shape {
  const hole = new Path();
  hole.moveTo(...points[0]);
  for (const xy of points.slice(1)) hole.lineTo(...xy);
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}
const press = (shape: Shape, depth: number, bevel: number, fine: boolean) => new ExtrudeGeometry(shape, {
  depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
  bevelSegments: 1, curveSegments: fine ? 9 : 5,
});

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [.064, 1.818, .404], eye: .148, apart: .213, long: 1.02,
  skin: PAPER, white: CREAM, brow: SHADE, dark: NAVY,
  mouth: { down: .235, wide: .174, out: .046, color: WINE }, fine,
});

function hatch(p: Piece[], box: BufferGeometry, at: V, count: number, span: number, bone: number, color = INK): void {
  for (let i = 0; i < count; i++) {
    const k = (i - (count - 1) / 2) * .044, y = at[1] + .006 * Math.sin(i * 2.4);
    p.push({ shape: box, at: [at[0] + k, y, at[2]], size: [.010, span * (.80 + .17 * Math.cos(i * 1.7)), .010],
      turn: [0, 0, -.56 + .045 * Math.sin(i * 3.4)], bone, color });
  }
}

function bonnet(p: Piece[], box: BufferGeometry, drum: BufferGeometry, fine: boolean): void {
  const hull: P[] = [[-.555, 1.530], [-.448, 1.451], [.540, 1.465], [.652, 1.575],
    [.641, 1.985], [.489, 2.167], [-.388, 2.098], [-.538, 1.974]];
  const plate: P[] = [[-.384, 1.559], [.500, 1.559], [.562, 1.627], [.559, 1.941],
    [.434, 2.068], [-.313, 2.019], [-.429, 1.926], [-.432, 1.657]];
  const lining = plate.map(([x, y]): P => [x * 1.078, 1.82 + (y - 1.82) * 1.10]);
  const body = J.head;
  p.push({ shape: press(outline(hull), .675, .038, fine), at: [0, 0, -.405], color: BLUE, bone: body });
  p.push({ shape: press(outline(lining), .088, .022, fine), at: [0, 0, .278], color: NAVY, bone: body });
  p.push({ shape: press(outline(plate), .026, .017, fine), at: [0, 0, .359], color: PAPER, bone: body });
  p.push({ shape: box, at: [.100, 2.109, .061], size: [.72, .028, .306], turn: [0, 0, .078], color: EDGE, bone: body });
  p.push({ shape: box, at: [.277, 2.188, -.140], size: [.268, .108, .328], turn: [0, 0, .06], color: NAVY, bone: body });
  p.push({ shape: box, at: [.290, 2.249, -.147], size: [.260, .030, .343], turn: [0, 0, .06], color: BRASS, bone: body });
  for (const [x, y] of [[-.332, 1.621], [.462, 1.622], [.455, 1.971], [-.301, 1.961]]) {
    p.push({ shape: drum, at: [x, y, .399], size: [.028, .024, .028], turn: XY, color: BRONZE, bone: body });
    p.push({ shape: box, at: [x, y, .414], size: [.032, .007, .005], turn: [0, 0, -.40], color: PAPER, bone: body });
  }
  for (const s of [-1, 1]) {
    p.push({ shape: box, at: [.064 + s * .387, 1.698, .400], size: [.064, .032, .008], turn: [0, 0, s * .085], color: "#de9d84", bone: body });
    p.push({ shape: box, at: [.064 + s * .363, 1.716, .401], size: [.011, .013, .009], color: "#d18879", bone: body });
  }
  hatch(p, box, [.441, 1.590, .404], 4, .024, body, "#c69e76");
  hatch(p, box, [-.330, 1.945, .404], 3, .024, body, "#c69e76");
  for (let i = 0; i < (fine ? 8 : 5); i++) {
    const z = -.303 + .071 * i;
    p.push({ shape: box, at: [.657 - Math.max(0, i - 4) * .002, 1.843 - i * .006, z], size: [.009, .129, .012],
      turn: [.49, 0, 0], color: INK, bone: body });
  }

  const [x, y, z] = JOINT[J.spool];
  p.push({ shape: box, at: [-.538, 1.897, -.139], size: [.185, .183, .477], color: COBALT, bone: body });
  p.push({ shape: drum, at: [x, y, z], size: [.198, .367, .198], turn: XY, color: RED, bone: J.spool });
  for (const delta of [-.189, .189]) {
    p.push({ shape: drum, at: [x, y, z + delta], size: [.266, .049, .266], turn: XY, color: BRASS, bone: J.spool });
    p.push({ shape: drum, at: [x, y, z + delta * 1.16], size: [.169, .040, .169], turn: XY, color: NAVY, bone: J.spool });
  }
  p.push({ shape: drum, at: [x, y, z + .255], size: [.075, .061, .075], turn: XY, color: GOLD, bone: J.spool });
  for (let i = 0; i < 6; i++) {
    const a = TAU * i / 6;
    p.push({ shape: box, at: [x + Math.cos(a) * .203, y + Math.sin(a) * .203, z + .221], size: [.069, .020, .014],
      turn: [0, 0, a], color: GOLD, bone: J.spool });
  }
  for (const dz of [-.127, -.036, .064, .130]) {
    p.push({ shape: new TorusGeometry(.198, .010, 4, fine ? 26 : 14), at: [x, y, z + dz], color: ROSY, bone: J.spool });
  }
  const strap = outline([[-.749, 1.967], [-.777, 1.800], [-.716, 1.640], [-.662, 1.674],
    [-.680, 1.767], [-.671, 1.950]]);
  p.push({ shape: press(strap, .015, .005, fine), at: [0, 0, .026], color: RED, bone: body });
  p.push({ shape: box, at: [-.716, 1.765, .053], size: [.012, .210, .006], turn: [0, 0, -.176], color: ROSY, bone: body });
}

function teeth(p: Piece[], box: BufferGeometry, drum: BufferGeometry, bone: number, r: number, n: number, tone: string, fine: boolean): void {
  const [x, y, z] = JOINT[bone];
  p.push({ shape: drum, at: [x, y, z + .006], size: [r * .94, .073, r * .94], turn: XY, color: BRONZE, bone });
  p.push({ shape: drum, at: [x, y, z + .042], size: [r * .83, .026, r * .83], turn: XY, color: tone, bone });
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n;
    p.push({ shape: box, at: [x + r * .938 * Math.cos(a), y + r * .938 * Math.sin(a), z + .032],
      size: [r * .370, r * .25, .053], turn: [0, 0, a], color: i % 3 === 1 ? tone : GOLD, bone });
  }
  p.push({ shape: new TorusGeometry(r * .46, .013, 4, fine ? 21 : 12), at: [x, y, z + .063], color: BRONZE, bone });
  p.push({ shape: drum, at: [x, y, z + .067], size: [r * .225, .049, r * .225], turn: XY, color: PALE, bone });
  p.push({ shape: box, at: [x, y, z + .093], size: [r * .261, .012, .011], turn: [0, 0, .44], color: DARK, bone });
}

function chassis(p: Piece[], box: BufferGeometry, drum: BufferGeometry, fine: boolean): void {
  const body: P[] = [[-.523, .414], [.512, .412], [.560, .602], [.530, 1.212],
    [.365, 1.405], [-.410, 1.364], [-.571, 1.141], [-.571, .584]];
  const bay: P[] = [[-.414, .610], [.414, .607], [.426, 1.112], [.231, 1.258],
    [-.387, 1.234], [-.443, 1.102]];
  const b = J.body;
  p.push({ shape: press(outline(body), .575, .037, fine), at: [0, 0, -.367], color: COBALT, bone: b });
  p.push({ shape: press(outline(bay), .019, .015, fine), at: [0, 0, .237], color: NAVY, bone: b });
  p.push({ shape: press(opening(outline(body), bay), .121, .027, fine), at: [0, 0, .201], color: BLUE, bone: b });
  p.push({ shape: box, at: [-.010, .514, .327], size: [.947, .038, .047], color: PALE, bone: b });
  p.push({ shape: box, at: [-.037, 1.298, .284], size: [.559, .048, .090], turn: [0, 0, .037], color: EDGE, bone: b });
  p.push({ shape: box, at: [0, 1.443, -.04], size: [.560, .218, .490], color: NAVY, bone: b });
  p.push({ shape: box, at: [-.012, .681, .268], size: [.700, .066, .047], turn: [0, 0, -.024], color: STEEL, bone: b });
  p.push({ shape: box, at: [.100, .922, .304], size: [.451, .066, .060], turn: [0, 0, -.349], color: BRONZE, bone: b });
  p.push({ shape: box, at: [-.165, .550, .389], size: [.799, .076, .072], color: WINE, bone: b });
  p.push({ shape: box, at: [-.146, .564, .432], size: [.793, .065, .020], color: RED, bone: b });
  p.push({ shape: box, at: [-.121, .586, .444], size: [.745, .010, .014], color: ROSY, bone: b });
  p.push({ shape: box, at: [.297, .551, .400], size: [.104, .114, .130], color: BRASS, bone: b });
  teeth(p, box, drum, J.drive, .238, 10, BRASS, fine);
  teeth(p, box, drum, J.pinion, .162, 8, "#dbb069", fine);
  for (const s of [-1, 1]) {
    for (const y of [.481, 1.131, 1.255]) {
      const x = s * (y > 1.2 ? .377 : .486);
      p.push({ shape: drum, at: [x, y, .348], size: [.027, .036, .027], turn: XY, color: BRASS, bone: b });
      p.push({ shape: box, at: [x, y, .369], size: [.036, .008, .006], turn: [0, 0, s * .404], color: DARK, bone: b });
    }
    p.push({ shape: box, at: [s * .537, .864, -.073], size: [.022, .368, .177], color: EDGE, bone: b });
  }
  hatch(p, box, [-.226, 1.182, .278], 5, .072, b, STEEL);
  hatch(p, box, [.439, .553, .345], 3, .056, b, INK);
  hatch(p, box, [-.411, 1.307, .261], 3, .059, b, PALE);
  for (let i = 0; i < 6; i++) {
    p.push({ shape: box, at: [.11 + i * .045, 1.208, .307], size: [.024, .041, .024],
      color: i === 4 ? "#eed071" : i % 2 === 0 ? "#83b5af" : "#5d878b", glow: i === 4 ? .20 : 0, bone: b });
  }
}

function limbs(p: Piece[], box: BufferGeometry, drum: BufferGeometry, fine: boolean): void {
  const tread = outline([[-.209, .021], [.209, .021], [.246, .088], [.217, .217], [.115, .288],
    [-.145, .280], [-.226, .193], [-.246, .075]]);
  const cuff = outline([[-.146, .662], [.131, .672], [.174, .742], [.131, .918],
    [-.132, .925], [-.191, .855], [-.177, .718]]);
  for (const s of [-1, 1]) {
    const arm = s > 0 ? J.armL : J.armR, leg = s > 0 ? J.legL : J.legR;
    const x = s * .29, ax = s * .716;
    const armColor = s > 0 ? BLUE : EDGE;
    p.push({ shape: drum, at: [s * .607, 1.152, .023], size: [.142, .266, .142], turn: [0, 0, Math.PI / 2], color: NAVY, bone: arm });
    p.push({ shape: drum, at: [s * .715, 1.152, .023], size: [.105, .107, .105], turn: [0, 0, Math.PI / 2], color: BRASS, bone: arm });
    p.push({ shape: box, at: [ax, .970, .052], size: [.153, .389, .206], turn: [0, 0, .107 * s], color: STEEL, bone: arm });
    p.push({ shape: press(cuff.clone(), .293, .021, fine), at: [ax, 0, -.090], color: armColor, bone: arm });
    p.push({ shape: box, at: [ax, .798, .219], size: [.165, .083, .029], color: PALE, bone: arm });
    for (const dx of [-.078, .078]) {
      p.push({ shape: box, at: [ax + dx, .628, .120], size: [.091, .164, .134], turn: [0, 0, dx * 2.7], color: NAVY, bone: arm });
      p.push({ shape: box, at: [ax + dx * .84, .578, .210], size: [.081, .062, .146], turn: [0, 0, -dx * 2.9], color: BRASS, bone: arm });
    }
    hatch(p, box, [ax, .812, .237], 3, .045, arm, INK);
    p.push({ shape: box, at: [x, .361, .040], size: [.246, .348, .257], color: STEEL, bone: leg });
    p.push({ shape: box, at: [x, .370, .169], size: [.281, .079, .052], color: BRONZE, bone: leg });
    p.push({ shape: press(tread.clone(), .637, .017, fine), at: [x, 0, -.288], color: NAVY, bone: leg });
    p.push({ shape: box, at: [x, .195, .235], size: [.333, .091, .197], color: armColor, bone: leg });
    p.push({ shape: box, at: [x, .092, .356], size: [.363, .059, .034], color: EDGE, bone: leg });
    for (let i = 0; i < 4; i++) {
      const z = -.215 + .157 * i;
      p.push({ shape: box, at: [x + s * .237, .098, z], size: [.039, .082, .067], turn: [.33, 0, 0], color: i % 2 ? SHADE : STEEL, bone: leg });
    }
    p.push({ shape: drum, at: [x + s * .221, .173, -.059], size: [.077, .076, .077], turn: [0, 0, Math.PI / 2], color: BRASS, bone: leg });
  }
}

function ribbon(p: Piece[], box: BufferGeometry, fine: boolean): void {
  const knot = outline([[-.062, -.062], [.051, -.066], [.096, -.009], [.048, .071], [-.049, .065], [-.095, .006]]);
  p.push({ shape: press(knot, .052, .012, fine), at: [0, .56, .582], color: RED, bone: J.body });
  p.push({ shape: box, at: [0, .594, .649], size: [.082, .014, .010], turn: [0, 0, .104], color: ROSY, bone: J.body });
  for (const side of [-1, 1]) {
    const bone = side > 0 ? J.bowL : J.bowR, loop = new Shape();
    loop.moveTo(0, 0);
    loop.quadraticCurveTo(side * .15, .171, side * .283, .158);
    loop.quadraticCurveTo(side * .364, .150, side * .352, .062);
    loop.quadraticCurveTo(side * .343, -.056, side * .251, -.047);
    loop.quadraticCurveTo(side * .095, -.045, 0, 0);
    p.push({ shape: press(loop, .026, .012, fine), at: [0, .574, .566], color: RED, bone });
    p.push({ shape: box, at: [side * .219, .642, .603], size: [.149, .019, .012], turn: [0, 0, side * .226], color: ROSY, bone });
    const tail = outline([[0, 0], [side * .076, -.019], [side * .188, -.264], [side * .112, -.240],
      [side * .059, -.298], [side * .040, -.132]]);
    p.push({ shape: press(tail, .017, .004, fine), at: [0, .560, .555], color: side > 0 ? WINE : RED, bone });
  }
}

function heroCape(p: Piece[], fine: boolean): void {
  const cloth = new Shape();
  cloth.moveTo(-.35, 1.298);
  cloth.quadraticCurveTo(0, 1.278, .346, 1.298);
  cloth.quadraticCurveTo(.405, .881, .514, .313);
  cloth.quadraticCurveTo(.135, .217, -.024, .305);
  cloth.quadraticCurveTo(-.285, .222, -.510, .328);
  cloth.quadraticCurveTo(-.395, .637, -.350, 1.298);
  p.push({ shape: press(cloth, .063, .014, fine), at: [0, 0, -.605], color: WINE, bone: J.cape });
  p.push({ shape: press(cloth.clone(), .019, .012, fine), at: [0, 0, -.629], color: RED, bone: J.cape });
  const star = outline(Array.from({ length: 10 }, (_, i): P => {
    const a = Math.PI * .5 + i * Math.PI / 5, r = i % 2 === 0 ? .280 : .130;
    return [r * Math.cos(a), r * Math.sin(a)];
  }));
  p.push({ shape: press(star, .032, .013, fine), at: [0, .783, -.677], color: GOLD, bone: J.cape });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), drum = new CylinderGeometry(1, 1, 1, fine ? 20 : 11);
  chassis(p, box, drum, fine);
  bonnet(p, box, drum, fine);
  limbs(p, box, drum, fine);
  ribbon(p, box, fine);
  if (hero) heroCape(p, fine);
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
