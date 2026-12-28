/** Enamel mirror cabinets, little barrel organs and gold-trimmed music boxes. */
import { OctahedronGeometry, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type V = readonly [number, number, number];
type Bar = (at: V, size: V, color: string, turn?: V, glow?: number) => void;
const INK = "#402e47", NAVY = "#333e60", TEAL = "#436879", POOL = "#608d94", RED = "#914860";
const GARNET = "#743950", BRASS = "#cc9955", GOLD = "#f1c87e", IVORY = "#f5dfae";
const FRONT = [Math.PI / 2, 0, 0] as const;
const TAU = Math.PI * 2;

function etched(s: Shape, depth: number, bevel: number, low: boolean) {
  return new ExtrudeGeometry(s, { depth, bevelEnabled: !low, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 1, curveSegments: low ? 4 : 8 });
}
function arch(w: number, y0: number, y1: number): Shape {
  const s = new Shape();
  s.moveTo(-w / 2, y0);
  s.lineTo(-w / 2, y0 + (y1 - y0) * .72);
  s.quadraticCurveTo(-w * .39, y1, 0, y1);
  s.quadraticCurveTo(w * .39, y1, w / 2, y0 + (y1 - y0) * .72);
  s.lineTo(w / 2, y0);
  s.closePath();
  return s;
}

function cabinet(p: Piece[], bar: Bar, bulb: BufferGeometry, post: BufferGeometry, bone: number, w: number, d: number, h: number, low: boolean) {
  const z = d * .5, face = z + .023;
  const main = arch(w * .969, .031, h - .034);
  p.push({ shape: etched(main, d * .90, .026, low), at: [0, 0, -d * .47], color: NAVY, bone });
  p.push({ shape: etched(arch(w * .893, h * .057, h * .940), .064, .029, low), at: [0, 0, z * .939], color: GARNET, bone });
  p.push({ shape: etched(arch(w * .682, h * .123, h * .823), .035, .017, low), at: [0, 0, face + .051], color: BRASS, bone });
  p.push({ shape: etched(arch(w * .605, h * .151, h * .787), .039, .010, low), at: [0, 0, face + .095], color: TEAL, bone });
  for (const s of [-1, 1]) {
    const x = s * w * .406;
    p.push({ shape: post, at: [x, h * .434, z + .064], size: [.101, h * .713, .098], color: NAVY, bone });
    p.push({ shape: post, at: [x, h * .116, z + .081], size: [.164, h * .082, .142], color: GOLD, bone });
    p.push({ shape: post, at: [x, h * .766, z + .081], size: [.142, h * .051, .144], color: GOLD, bone });
    bar([x, h * .438, z + .162], [.039, h * .585, .019], BRASS);
    bar([s * w * .223, h * .477, face + .140], [.027, h * .455, .017], POOL, [0, 0, -.230 * s]);
    bar([s * w * .107, h * .429, face + .142], [.019, h * .392, .018], "#80abaa", [0, 0, -.235 * s]);
    bar([s * w * .461, h * .408, -.214 * z], [.033, h * .602, d * .645], TEAL);
    bar([s * w * .468, h * .165, -.214 * z], [.027, .063, d * .638], BRASS);
    bar([s * w * .293, h * .344, -z * .938], [.062, h * .632, .038], BRASS);
  }
  const count = low ? 9 : 15;
  for (let i = 0; i < count; i++) {
    const a = Math.PI * (i / (count - 1));
    p.push({ shape: bulb, at: [w * .397 * Math.cos(a), h * (.690 + .158 * Math.sin(a)), face + .086],
      size: [.035, .045, .035], color: i % 3 ? GOLD : IVORY, glow: .21 + .05 * (i % 2), bone });
  }
  bar([0, h * .099, face + .105], [w * .794, .064, .118], GOLD);
  bar([0, h * .083, -z], [w * .897, .062, .052], GOLD);
  bar([0, h * .680, -z], [w * .593, .044, .061], TEAL);
}

function musicBox(p: Piece[], bar: Bar, trim: BufferGeometry, bulb: BufferGeometry, bone: number, w: number, d: number, h: number, low: boolean) {
  const face = d * .5;
  bar([0, h * .44, 0], [w, h * .88, d], INK);
  bar([0, h * .885, 0], [w, h * .224, d], RED);
  bar([0, h * .895, face], [w * .927, .066, .060], GOLD);
  bar([0, h * .106, face], [w * .940, .115, .067], BRASS);
  bar([0, h * .461, face], [w * .841, h * .523, .066], GARNET);
  bar([0, h * .447, face + .037], [w * .698, h * .391, .033], NAVY);
  for (const s of [-1, 1]) {
    bar([s * w * .352, h * .454, face + .071], [.066, h * .439, .077], GOLD);
    bar([s * w * .43, h * .592, face], [.086, h * .291, .068], BRASS);
  }
  const count = low ? 10 : 16;
  for (let i = 0; i < count; i++) {
    const f = i / (count - 1), x = (f - .5) * w * .531, y = h * (.412 + .045 * Math.sin(i * .68));
    bar([x, y, face + .067], [.034, h * (.159 + .048 * Math.cos(i * 1.07)), .037], i % 4 ? BRASS : IVORY);
  }
  p.push({ shape: trim, at: [0, h * .651, face + .071], size: [.170, .054, .170], turn: FRONT, color: GOLD, bone });
  p.push({ shape: bulb, at: [0, h * .650, face + .108], size: [.082, .086, .045], color: POOL, bone });
  p.push({ shape: trim, at: [-w * .130, h * .914, face * .691], size: [.083, .085, .083], turn: FRONT, color: GOLD, bone });
}

function barreled(p: Piece[], bar: Bar, post: BufferGeometry, bulb: BufferGeometry, bone: number, r: number, h: number, low: boolean) {
  p.push({ shape: post, at: [0, h * .087, 0], size: [r, h * .171, r], color: NAVY, bone });
  p.push({ shape: post, at: [0, h * .438, 0], size: [r * .912, h * .708, r * .912], color: bone % 2 ? GARNET : TEAL, bone });
  p.push({ shape: post, at: [0, h * .793, 0], size: [r * .994, h * .132, r * .994], color: BRASS, bone });
  p.push({ shape: post, at: [0, h * .857, 0], size: [r * .804, h * .108, r * .804], color: RED, bone });
  p.push({ shape: post, at: [0, h * .946, 0], size: [r * .314, h * .106, r * .314], color: GOLD, bone });
  const wheel = new TorusGeometry(r * .672, .027, 4, low ? 16 : 27);
  p.push({ shape: wheel, at: [0, h * .875, 0], turn: FRONT, color: GOLD, bone });
  const count = low ? 10 : 16;
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count, x = r * Math.sin(a), z = r * Math.cos(a);
    bar([x * .904, h * .432, z * .904], [.030, h * .550, .047], i % 3 ? BRASS : GOLD, [0, a, 0]);
    p.push({ shape: bulb, at: [x * .912, h * .795, z * .912], size: [.047, .056, .048],
      color: i % 2 ? IVORY : PALE, glow: .16, bone });
  }
}
const PALE = "#f4d49e";

export function carouselFixtures(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], cube = new BoxGeometry(), bulb = low ? new OctahedronGeometry(1) : new SphereGeometry(1, 12, 8);
  const drum = new CylinderGeometry(1, 1, 1, low ? 14 : 24), post = new CylinderGeometry(1, 1, 1, low ? 6 : 14);
  for (const [bone, s] of spec.solids.entries()) {
    const bar: Bar = (at, size, color, turn, glow) => p.push({ shape: cube, at, size, color, turn, glow, bone });
    if (s.shape.kind === "round") barreled(p, bar, drum, bulb, bone, s.shape.r, s.h, low);
    else if (s.look === "wall") cabinet(p, bar, bulb, post, bone, s.shape.w, s.shape.d, s.h, low);
    else musicBox(p, bar, post, bulb, bone, s.shape.w, s.shape.d, s.h, low);
  }
  return fixtures(spec, p, .41, .29);
}
