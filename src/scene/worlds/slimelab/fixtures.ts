/** Frosted sample cabinets and bent borosilicate coils around the open lab. */
import {
  OctahedronGeometry, BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Path, Shape,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry,
} from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type V = readonly [number, number, number];
type Bar = (at: V, size: V, color: string, turn?: V, glow?: number) => void;
const INK = "#394c65", SLATE = "#44687a", TEAL = "#547f85", DARK = "#344b5f", GLASS = "#80b3b2";
const FROST = "#c1dfcc", RADIO = "#9abaad", AMBER = "#d3a375", PLUM = "#9b80a0", GREEN = "#8abd98";
const IVORY = "#eacda4", PEACH = "#cc9993";
const FLAT = [Math.PI / 2, 0, 0] as const;
const TAU = Math.PI * 2;

function pipe(p: Piece[], line: readonly V[], thickness: number, color: string, bone: number, low: boolean, glow = 0) {
  const path = new CatmullRomCurve3(line.map((v) => new Vector3(...v)));
  p.push({ shape: new TubeGeometry(path, low ? 7 : 22, thickness, low ? 3 : 6), color, glow, bone });
}
function pane(w: number, a: number, b: number, trim = 0): Shape {
  const s = new Shape();
  s.moveTo(-w / 2, a + .112);
  s.quadraticCurveTo(-w / 2, a, -w * .35, a);
  s.lineTo(w * .35, a);
  s.quadraticCurveTo(w / 2, a, w / 2, a + .112);
  s.lineTo(w / 2, b - .192);
  s.quadraticCurveTo(w / 2, b, w * .31, b);
  s.lineTo(-w * .31, b);
  s.quadraticCurveTo(-w / 2, b, -w / 2, b - .192);
  s.closePath();
  if (trim > 0) {
    const w2 = w * .5 - trim, a2 = a + trim, b2 = b - trim, hole = new Path();
    hole.moveTo(-w2, a2 + .076);
    hole.lineTo(-w2, b2 - .127);
    hole.quadraticCurveTo(-w2, b2, -.76 * w2, b2);
    hole.lineTo(.76 * w2, b2);
    hole.quadraticCurveTo(w2, b2, w2, b2 - .127);
    hole.lineTo(w2, a2 + .076);
    hole.quadraticCurveTo(w2, a2, .79 * w2, a2);
    hole.lineTo(-.79 * w2, a2);
    hole.quadraticCurveTo(-w2, a2, -w2, a2 + .076);
    hole.closePath();
    s.holes.push(hole);
  }
  return s;
}
function slice(s: Shape, d: number, low: boolean, bevel = .012) {
  return new ExtrudeGeometry(s, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 1, curveSegments: low ? 4 : 8 });
}

function cabinet(p: Piece[], bar: Bar, orb: BufferGeometry, drum: BufferGeometry, bone: number, w: number, d: number, h: number, low: boolean) {
  const z = d * .5, wall = z + .028;
  bar([0, h / 2, 0], [w, h, d], INK);
  p.push({ shape: slice(pane(w * .929, h * .067, h * .934), .056, low), at: [0, 0, z * .953], color: TEAL, bone });
  p.push({ shape: slice(pane(w * .808, h * .145, h * .800), .036, low), at: [0, 0, wall + .025], color: DARK, bone });
  p.push({ shape: slice(pane(w * .733, h * .170, h * .773, .045), .023, low, .006),
    at: [0, 0, wall + .062], color: FROST, bone });
  bar([0, h * .844, wall + .054], [w * .823, .078, .063], AMBER);
  bar([0, h * .113, wall + .054], [w * .849, .074, .053], RADIO);
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * w * .100;
    p.push({ shape: orb, at: [x, h * .836, wall + .101], size: [.034, .032, .017], color: i % 3 ? RADIO : IVORY, glow: .10, bone });
  }

  // Thin light and dark strips make the empty bends visible without blocking the liquid.
  const y = h * .46, w2 = w * .32, lead = bone % 2 ? GREEN : PLUM;
  const path: V[] = [[-w2, h * .643, wall + .122], [-w * .180, h * .641, wall + .121], [-w * .121, y + .581, wall + .118],
    [-w * .108, y + .241, wall + .119], [w * .029, y + .171, wall + .120], [w * .151, y + .109, wall + .119],
    [w * .144, y - .357, wall + .119], [w * .043, y - .403, wall + .121],
    [-w * .035, y - .551, wall + .121], [w * .185, y - .581, wall + .121], [w2, y - .593, wall + .120]];
  pipe(p, path, low ? .088 : .094, "#648e94", bone, low);
  pipe(p, path.map(([x, y, z]): V => [x, y + .051, z + .031]), .027, FROST, bone, low, .082);
  pipe(p, path.slice(4, 10).map(([x, y, z]): V => [x + .016, y - .030, z + .084]), .037, lead, bone, low, .13);
  for (const [x, socketY] of [[-w2, h * .643], [w2, y - .593]]) {
    p.push({ shape: drum, at: [x, socketY, wall + .155], size: [.105, .091, .105], turn: FLAT, color: AMBER, bone });
    p.push({ shape: drum, at: [x, socketY, wall + .210], size: [.045, .025, .043], turn: FLAT, color: IVORY, bone });
  }
  const ring = new TorusGeometry(.092, .013, low ? 3 : 5, low ? 7 : 16);
  for (const [x, dz, gy] of [[-.48, .01, .330], [-.54, .01, .518], [-.35, .02, .478], [.51, .04, .600], [.73, .03, .568], [.61, .01, .386]]) {
    p.push({ shape: ring, at: [x, h * gy, wall + .119 + dz], size: gy > .5 ? 1.28 : .83, color: gy > .5 ? GLASS : FROST, bone });
  }
  for (const s of [-1, 1]) {
    const x = s * w * .422;
    bar([x, h * .473, wall + .050], [.043, h * .678, .093], AMBER);
    bar([s * w * .467, h * .408, -d * .090], [.036, h * .574, d * .710], SLATE);
    bar([s * w * .473, h * .680, -d * .085], [.024, .054, d * .580], GLASS);
    bar([s * w * .475, h * .137, -d * .092], [.026, .073, d * .713], AMBER);
  }
}

function bench(bar: Bar, w: number, d: number, h: number, low: boolean) {
  const z = d * .5;
  bar([0, h * .371, 0], [w, h * .740, d], DARK);
  bar([0, h * .879, -.071], [w, h * .226, d * .926], SLATE);
  bar([0, h * .668, z], [w * .945, .080, .064], AMBER);
  bar([0, h * .122, z + .027], [w * .949, .091, .049], GLASS);
  bar([0, h * .404, z + .036], [w * .729, h * .448, .043], TEAL);
  bar([0, h * .474, z + .064], [w * .651, h * .160, .023], NAVY);
  const m = low ? 5 : 11;
  for (let i = 0; i < m; i++) {
    const x = (i / (m - 1) - .5) * w * .526, y = h * (.504 - (i % 3) * .021);
    bar([x, y, z + .081], [.079, .095, .020], i % 2 ? PLUM : GREEN, [0, 0, 0], i % 5 === 0 ? .19 : .06);
    bar([x, h * .348, z + .067], [.026, h * (.069 + .022 * Math.sin(i)), .019], AMBER);
  }
  for (const side of [-1, 1]) {
    bar([side * w * .391, h * .483, z + .051], [.041, h * .472, .037], GLASS);
  }
}
const NAVY = "#354f68";

function tank(p: Piece[], bar: Bar, orb: BufferGeometry, drum: BufferGeometry, bone: number, r: number, h: number, low: boolean) {
  p.push({ shape: drum, at: [0, h * .071, 0], size: [r, h * .142, r], color: DARK, bone });
  p.push({ shape: drum, at: [0, h * .494, 0], size: [r * .903, h * .719, r * .903], color: TEAL, bone });
  p.push({ shape: drum, at: [0, h * .313, 0], size: [r * .926, h * .365, r * .926], color: bone % 2 ? GREEN : PLUM, bone });
  p.push({ shape: drum, at: [0, h * .866, 0], size: [r * .947, h * .166, r * .947], color: SLATE, bone });
  p.push({ shape: drum, at: [0, h * .973, 0], size: [r * .471, h * .052, r * .471], color: AMBER, bone });
  const gasket = new TorusGeometry(r * .907, .025, 4, low ? 12 : 26);
  for (const y of [h * .112, h * .514, h * .810]) {
    p.push({ shape: gasket, at: [0, y, 0], turn: FLAT, color: FROST, bone });
  }
  for (let i = 0; i < 9; i++) {
    const a = TAU * i / 9, x = r * Math.sin(a), z = r * Math.cos(a);
    const xx = .894 + .014 * Math.cos(i);
    bar([x * xx, h * .605, z * xx], [.034, h * .392, .047], i % 3 ? GLASS : IVORY, [0, a, .121]);
    p.push({ shape: orb, at: [x * .931, h * (.262 + i % 3 * .094), z * .931],
      size: [.063, .045, .066], color: IVORY, glow: .093, bone });
  }
}

export function slimelabFixtures(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], cube = new BoxGeometry(), orb = low ? new OctahedronGeometry(1) : new SphereGeometry(1,12,7);
  const drum = new CylinderGeometry(1, 1, 1, low ? 14 : 26), join = new CylinderGeometry(1, 1, 1, low ? 8 : 13);
  for (const [bone, s] of spec.solids.entries()) {
    const bar: Bar = (at, size, color, turn, glow) => p.push({ shape: cube, at, size, color, turn, glow, bone });
    if (s.shape.kind === "round") tank(p, bar, orb, drum, bone, s.shape.r, s.h, low);
    else if (s.look === "wall") cabinet(p, bar, orb, join, bone, s.shape.w, s.shape.d, s.h, low);
    else bench(bar, s.shape.w, s.shape.d, s.h, low);
  }
  return fixtures(spec, p, .36, .29);
}
