/** Shellacked poster boards, paper bunting and canvas pedestals. */
import { OctahedronGeometry, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type V = readonly [number, number, number];
type Bar = (at: V, size: V, color: string, turn?: V, glow?: number) => void;
const NAVY = "#37445c", INK = "#42374a", BLUE = "#5a707d", TEAL = "#648e89";
const RED = "#a75456", CORAL = "#ca7d6d", WINE = "#774453", GOLD = "#d6a666", IVORY = "#efdbac";
const DUST = "#af845e", PALE = "#f5cc85";
const FLAT = [Math.PI / 2, 0, 0] as const;
const TAU = Math.PI * 2;

function cut(s: Shape, depth: number, bevel: number, low: boolean) {
  return new ExtrudeGeometry(s, { depth, bevelEnabled: !low && bevel > 0, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 1, curveSegments: low ? 4 : 8 });
}
function star(r: number, teeth: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 2 * teeth; i++) {
    const a = Math.PI / 2 + i * Math.PI / teeth, reach = i % 2 ? r * .46 : r;
    if (i === 0) s.moveTo(Math.cos(a) * reach, Math.sin(a) * reach);
    else s.lineTo(Math.cos(a) * reach, Math.sin(a) * reach);
  }
  s.closePath();
  return s;
}

function poster(p: Piece[], bar: Bar, badge: BufferGeometry, bone: number, w: number, h: number, d: number, low: boolean) {
  const z = d * .5;
  const outline = new Shape();
  outline.moveTo(-w * .466, .065);
  outline.lineTo(w * .466, .065);
  outline.lineTo(w * .466, h * .858);
  outline.quadraticCurveTo(w * .359, h * .911, w * .270, h * .908);
  outline.quadraticCurveTo(w * .122, h * .904, 0, h * .983);
  outline.quadraticCurveTo(-w * .122, h * .904, -w * .270, h * .908);
  outline.quadraticCurveTo(-w * .359, h * .911, -w * .466, h * .858);
  outline.closePath();
  p.push({ shape: cut(outline, d * .885, .029, low), at: [0, 0, -.450 * d], color: INK, bone });
  p.push({ shape: cut(outline.clone(), .052, .017, low), at: [0, 0, z * .869], color: WINE, bone });
  bar([0, h * .463, z], [w * .807, h * .754, .065], IVORY);
  bar([0, h * .473, z + .042], [w * .729, h * .687, .052], bone % 2 ? RED : BLUE);
  bar([0, h * .137, z + .077], [w * .754, .105, .038], GOLD);
  bar([0, h * .813, z + .077], [w * .758, .081, .034], GOLD);
  bar([0, h * .932, z + .062], [w * .238, .052, .045], PALE);
  const points = new TorusGeometry(w * .205, w * .014, low ? 3 : 6, low ? 12 : 26);
  const emblem: V = [0, h * .500, z + .109];
  p.push({ shape: points, at: emblem, size: [1.0, 1.098, 1], color: IVORY, bone });
  p.push({ shape: points, at: emblem, size: [.884, .997, .72], color: GOLD, bone });
  p.push({ shape: cut(star(w * .145, 5), .022, low ? 0 : .006, low), at: [0, h * .501, z + .103],
    turn: [0, 0, bone % 2 ? .10 : -.12], color: IVORY, bone });
  for (const s of [-1, 1]) {
    bar([s * w * .399, h * .456, z + .073], [.059, h * .711, .073], GOLD);
    bar([s * w * .347, h * .475, z + .075], [.023, h * .669, .028], CORAL);
    bar([s * w * .390, h * .430, -.109], [.042, h * .743, .037], DUST, [0, 0, .20 * s]);
    bar([s * w * .328, h * .475, -z * .937], [.053, h * .691, .046], BLUE);
    p.push({ shape: badge, at: [s * w * .361, h * .135, z + .105], size: [.050, .045, .022], turn: FLAT, color: RED, bone });
    p.push({ shape: badge, at: [s * w * .361, h * .814, z + .104], size: [.058, .043, .024], turn: FLAT, color: RED, bone });
    for (let i = 0; i < (low ? 6 : 10); i++) {
      const y = h * (.244 + .046 * i), x = s * w * (.277 + .019 * Math.sin(i * .67));
      bar([x, y, z + .077], [.018, h * .061, .013], i % 2 ? INK : CORAL, [0, 0, -.48]);
    }
  }
}

function trunk(bar: Bar, w: number, h: number, d: number, low: boolean): void {
  const z = d * .5;
  bar([0, h * .457, 0], [w, h * .906, d], WINE);
  bar([0, h * .900, 0], [w, h * .198, d], RED);
  bar([0, h * .901, z + .023], [w * .922, .067, .051], PALE);
  bar([0, h * .133, z + .030], [w * .921, .064, .059], GOLD);
  bar([0, h * .491, z + .024], [w * .752, h * .552, .055], DUST);
  bar([0, h * .484, z + .048], [w * .639, h * .471, .026], BLUE);
  for (const side of [-1, 1]) {
    const x = side * w * .339;
    bar([x, h * .538, z + .065], [.179, h * .756, .069], GOLD);
    bar([x, h * .944, 0], [.178, .079, d], GOLD);
    bar([x, h * .702, z + .104], [.253, .151, .049], NAVY);
    bar([x, h * .702, z + .135], [.121, .061, .019], IVORY);
  }
  for (let i = 0; i < (low ? 7 : 13); i++) {
    const x = (i / (low ? 6 : 12) - .5) * w * .489;
    bar([x, h * .493, z + .073], [.021, h * .293, .013], i % 2 ? INK : TEAL, [0, 0, -.503]);
  }
  bar([0, h * .783, z + .085], [.311, .163, .036], GOLD);
  bar([0, h * .782, z + .106], [.121, .041, .014], INK);
}

function podium(p: Piece[], bar: Bar, drum: BufferGeometry, cap: BufferGeometry, bone: number, r: number, h: number, low: boolean) {
  p.push({ shape: drum, at: [0, h * .401, 0], size: [r * .944, h * .796, r * .944], color: bone % 2 ? RED : BLUE, bone });
  p.push({ shape: drum, at: [0, h * .071, 0], size: [r * .994, h * .142, r * .994], color: NAVY, bone });
  p.push({ shape: drum, at: [0, h * .828, 0], size: [r, h * .115, r], color: GOLD, bone });
  p.push({ shape: drum, at: [0, h * .925, 0], size: [r * .936, h * .146, r * .936], color: bone % 2 ? WINE : TEAL, bone });
  const rim = new TorusGeometry(r * .791, .027, low ? 3 : 4, low ? 12 : 31);
  p.push({ shape: rim, at: [0, h * .989, 0], turn: FLAT, color: PALE, bone });
  const n = low ? 10 : 15;
  for (let j = 0; j < n; j++) {
    const a = TAU * j / n, x = Math.sin(a) * r, z = Math.cos(a) * r;
    bar([x * .941, h * .483, z * .941], [.043, h * .606, .066], j % 3 ? GOLD : CORAL, [0, a, .298]);
    p.push({ shape: cap, at: [x * .928, h * .141, z * .928], size: [.061, .041, .061],
      turn: [.21, a, 0], color: IVORY, bone });
  }
  p.push({ shape: cut(star(r * .340, 5), .016, 0, low), at: [0, h * .992, 0], turn: [-Math.PI / 2, 0, .314],
    color: IVORY, bone });
}

export function circusFixtures(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], cube = new BoxGeometry(), drum = new CylinderGeometry(1, 1, 1, low ? 16 : 27);
  const cap = low ? new OctahedronGeometry(1) : new SphereGeometry(1,12,7), badge = new CylinderGeometry(1, 1, 1, low ? 5 : 12);
  for (const [bone, s] of spec.solids.entries()) {
    const bar: Bar = (at, size, color, turn, glow) => p.push({ shape: cube, at, size, color, turn, glow, bone });
    if (s.shape.kind === "round") podium(p, bar, drum, cap, bone, s.shape.r, s.h, low);
    else if (s.look === "wall") poster(p, bar, badge, bone, s.shape.w, s.h, s.shape.d, low);
    else trunk(bar, s.shape.w, s.h, s.shape.d, low);
  }
  return fixtures(spec, p, .28, .19);
}
