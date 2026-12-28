/** A coral pirate crab with a stitched tricorn, eye patch, and foam cutlass. Forward is +Z. */
import {
  CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Matrix4, Path, Quaternion, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry,
} from "three";
import type { V3 } from "../../../contract.ts";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { cutlassPieces } from "./cutlass.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, jawL: 4, jawR: 5, cutlass: 6, cape: 7, hat: 8 } as const;
export const TALL = 2.65, CLAW_SPAN = 3.69;
export const HILT: V3 = [1.68, 1.46, 0.56];
const CHEST: V3 = [0, 0.91, 0], NECK: V3 = [0, 1.58, 0.1];
export const SHELL = "#c55144", CORAL = "#e67c5a", BELLY = "#ffbf83", DARK = "#542b42", GOLD = "#e5b565", CAPE = "#755079";
const STRIPE = "#a23d4c", LIGHT = "#f69767", HAT = "#553147", HAT_EDGE = "#3d2942";
const { PI, sin, cos } = Math;

export const LEGS = ([-1, 1] as const).flatMap((side, s) => [0, 1, 2, 3].map(i => {
  const z = 0.45 - i * 0.29, upper = 9 + (s * 4 + i) * 2;
  const hip: V3 = [side * (0.82 - Math.abs(i - 1.35) * 0.045), 0.72 - (i === 3 ? 0.07 : 0), z];
  const knee: V3 = [side * (1.07 + (i === 1 || i === 2 ? 0.13 : 0)), 0.54 - 0.025 * i, z + 0.09 - i * 0.026];
  const foot: V3 = [side * (1.37 + (i === 1 || i === 2 ? 0.15 : 0)), 0.075, z + 0.12 - i * 0.10];
  return { side, i, hip, knee, foot, upper, lower: upper + 1 };
}));
export const JOINT = [
  CHEST, NECK, [0.84, 1.06, 0.18], [-0.84, 1.06, 0.18], [1.39, 1.208, 0.39], [-1.39, 1.208, 0.39],
  HILT, [0, 1.24, -0.55], [0, 1.94, 0],
  ...LEGS.flatMap(l => [l.hip, l.knee]),
] as const satisfies readonly V3[];
export const JOINTS = JOINT.length + FACE;

export function face(fine = true) {
  const f = createFace({ first: JOINT.length, at: [0, 1.753, 0.574], eye: 0.220, apart: 0.396, long: 1.25, skin: CORAL,
    dark: "#342739", brow: "#653344", mouth: { down: 0.589, wide: 0.326, out: 0.243, color: "#64273b" }, fine });
  const covered = new Set([1, 3, 5, 7].map(i => JOINT.length + i));
  for (const p of f.pieces) if (covered.has(p.bone ?? 0)) p.shape.dispose();
  return {
    pieces: f.pieces.filter(p => !covered.has(p.bone ?? 0)),
    frame(bones: Matrix4[], head: Matrix4, mood: MoodName, tick: number, look: readonly [number, number] = [0, 0], quick = 0.6) {
      f.frame(bones, head, mood, tick, look, quick);
    },
  };
}

function plaque(s: Shape, depth: number, fine: boolean, bevel: number): ExtrudeGeometry {
  return new ExtrudeGeometry(s, { depth, curveSegments: fine ? 11 : 6, bevelEnabled: bevel > 0,
    bevelSize: bevel, bevelThickness: bevel * 0.70, bevelSegments: fine ? 3 : 1 }).translate(0, 0, -depth / 2);
}

function strip(points: V3[], radius: number, fine: boolean): TubeGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map(p => new Vector3(...p))), fine ? 25 : 13, radius, fine ? 6 : 4, false);
}
function limb(a: V3, b: V3, large: number, small: number, fine: boolean): CylinderGeometry {
  const from = new Vector3(...a), to = new Vector3(...b), d = to.clone().sub(from);
  const g = new CylinderGeometry(small, large, d.length(), fine ? 12 : 7), center = from.addScaledVector(d, 0.5);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()));
  return g.translate(center.x, center.y, center.z);
}

function hatFront(): Shape {
  const s = new Shape();
  s.moveTo(-1.02, 0.12);
  s.bezierCurveTo(-0.81, -0.28, -0.29, -0.18, 0, -0.22);
  s.bezierCurveTo(0.47, -0.22, 0.87, -0.16, 0.99, 0.22);
  s.quadraticCurveTo(0.90, 0.34, 0.74, 0.33);
  s.quadraticCurveTo(0.55, 0.08, 0.37, 0.16);
  s.quadraticCurveTo(0.10, 0.42, -0.08, 0.53);
  s.quadraticCurveTo(-0.29, 0.36, -0.46, 0.17);
  s.quadraticCurveTo(-0.73, 0.05, -0.95, 0.29);
  s.quadraticCurveTo(-1.04, 0.25, -1.02, 0.12);
  return s;
}
function finger(s: number, upper: boolean): Shape {
  const q = new Shape();
  if (upper) {
    q.moveTo(0, -0.016);
    q.bezierCurveTo(0.19 * s, -0.103, 0.44 * s, -0.047, 0.47 * s, 0.019);
    q.bezierCurveTo(0.52 * s, 0.08, 0.37 * s, 0.086, 0.266 * s, 0.104);
    q.bezierCurveTo(0.24 * s, 0.324, 0.012 * s, 0.355, -0.14 * s, 0.252);
    q.quadraticCurveTo(-0.18 * s, 0.069, 0, -0.016);
  } else {
    q.moveTo(-0.078 * s, -0.10);
    q.bezierCurveTo(0.157 * s, -0.155, 0.391 * s, -0.008, 0.455 * s, 0.116);
    q.bezierCurveTo(0.477 * s, 0.211, 0.364 * s, 0.238, 0.31 * s, 0.153);
    q.bezierCurveTo(0.245 * s, 0.065, 0.111 * s, 0.103, -0.109 * s, 0.095);
    q.quadraticCurveTo(-0.18 * s, -0.001, -0.078 * s, -0.10);
  }
  q.closePath();
  return q;
}

function star(): ShapeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.44 : 1, x = r * cos(a), y = r * sin(a);
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return new ShapeGeometry(s);
}

export function drawMask(): BufferGeometry {
  const s = new Shape();
  s.moveTo(0.070, 0.15); s.quadraticCurveTo(0.33, 0.34, 0.78, 0.16);
  s.quadraticCurveTo(0.62, -0.27, 0.35, -0.198); s.quadraticCurveTo(0.13, -0.18, 0.07, 0.15);
  const hole = new Path();
  hole.absellipse(0.396, 0, 0.185, 0.214, 0, PI * 2, true);
  s.holes.push(hole);
  return piecesOf([{ shape: new ShapeGeometry(s, 14), at: [0, 1.753, 0.693], color: "#745081", bone: J.head }]);
}

export function draw(fine: boolean, hero = false, miniature = false): BufferGeometry {
  const n = fine ? 20 : 11, orb = new SphereGeometry(1, n, fine ? 13 : 8), detail = new SphereGeometry(1, fine ? 12 : 8, fine ? 7 : 5);
  const b = J.body, h = J.head, hat = J.hat;
  const brim = hatFront(), piping = brim.getPoints(fine ? 9 : 4).map(v => [v.x, v.y, 0.145] as V3);
  const p: Piece[] = [
    { shape: orb, at: [0, 1.034, -0.034], size: [1.07, 0.726, 0.667], color: SHELL, bone: b },
    { shape: orb, at: [0, 1.362, -0.11], size: [1.015, 0.473, 0.603], color: CORAL, bone: b },
    { shape: orb, at: [0, 0.94, 0.359], size: [0.785, 0.50, 0.429], color: BELLY, bone: b },
    { shape: orb, at: [0, 1.297, 0.532], size: [0.730, 0.386, 0.309], color: CORAL, bone: h },
    { shape: orb, at: [0, 1.416, 0.787], size: [0.125, 0.105, 0.102], color: LIGHT, bone: h },
    { shape: strip([[-0.61, .813, .603], [-0.28, .728, .746], [0, .707, .773], [.28, .728, .746], [.61, .813, .603]], .015, fine), color: "#de926d", bone: b },
    { shape: strip([[-0.52, .669, .581], [-0.24, .618, .674], [0, .597, .70], [.24, .618, .674], [.52, .669, .581]], .015, fine), color: "#e39a70", bone: b },
    { shape: orb, at: [0, 2.001, -0.034], size: [0.69, 0.389, 0.541], color: HAT, bone: hat },
    { shape: plaque(brim, 0.246, fine, 0.033), at: [0.028, 2.068, 0.377], turn: [-0.125, 0.06, -0.060], color: HAT, bone: hat },
    { shape: strip(piping, .031, fine), at: [0.028, 2.068, 0.377], turn: [-0.125, 0.06, -0.060], color: GOLD, bone: hat },
    { shape: plaque(brim, 0.163, fine, 0.028), at: [-0.045, 2.034, -0.325], size: [0.87, 0.77, 1],
      turn: [-0.30, PI, 0.10], color: HAT_EDGE, bone: hat },
    { shape: detail, at: [-0.053, 2.185, 0.549], size: [0.191, 0.159, 0.051], color: STRIPE, bone: hat },
    { shape: detail, at: [-0.053, 2.192, 0.582], size: [0.120, 0.102, 0.027], color: GOLD, bone: hat },
  ];
  for (const s of [-1, 1]) {
    const eye = s * 0.396, arm = s > 0 ? J.armL : J.armR, jaw = s > 0 ? J.jawL : J.jawR;
    p.push(
      { shape: orb, at: [eye, 1.573, 0.359], size: [0.214, 0.406, 0.255], turn: [-0.23, 0, -0.195 * s], color: CORAL, bone: h },
      { shape: orb, at: [eye, 1.756, 0.455], size: [0.256, 0.276, 0.242], color: CORAL, bone: h },
      { shape: detail, at: [s * 0.563, 1.328, 0.692], size: [0.118, 0.053, 0.041], color: "#ff9b74", bone: h },
      { shape: detail, at: [s * 0.728, 1.228, 0.552], size: [0.091, 0.067, 0.079], color: LIGHT, bone: b },
      { shape: detail, at: [s * 0.84, 1.352, 0.375], size: [0.084, 0.076, 0.079], color: LIGHT, bone: b },
      { shape: orb, at: [s * 0.975, 1.084, 0.244], size: [0.282, 0.212, 0.215], turn: [0, -0.18 * s, 0.39 * s], color: STRIPE, bone: arm },
      { shape: orb, at: [s * 1.251, 1.231, 0.309], size: [0.299, 0.263, 0.249], turn: [0, -0.12 * s, 0.38 * s], color: SHELL, bone: arm },
      { shape: orb, at: [s * (s < 0 ? 1.34 : 1.407), 1.42, 0.376],
        size: s < 0 ? [0.303, 0.301, 0.302] : [0.355, 0.347, 0.302], turn: [-0.13, 0, 0.26 * s], color: CORAL, bone: arm },
      { shape: plaque(finger(s, true), 0.274, fine, 0.070), at: [s * 1.398, 1.432, 0.368], color: CORAL, bone: arm },
      { shape: plaque(finger(s, false), 0.246, fine, 0.066), at: [s * 1.393, 1.224, 0.415], color: SHELL, bone: jaw },
      { shape: detail, at: [s * 1.376, 1.606, 0.631], size: [0.114, 0.078, 0.031], turn: [0, 0, -0.21 * s], color: LIGHT, bone: arm },
      { shape: detail, at: [s * 1.237, 1.351, 0.526], size: [0.087, 0.054, 0.031], color: LIGHT, bone: arm },
    );
  }
  for (const leg of LEGS) {
    p.push(
      { shape: limb(leg.hip, leg.knee, .12, .098, fine), color: SHELL, bone: leg.upper },
      { shape: detail, at: leg.hip, size: [.148,.132,.134], color: STRIPE, bone: leg.upper },
      { shape: limb(leg.knee, leg.foot, .092, .057, fine), color: CORAL, bone: leg.lower },
      { shape: detail, at: leg.knee, size: [.113,.104,.098], color: CORAL, bone: leg.lower },
      { shape: detail, at: leg.foot, size: [.087,.074,.081], color: STRIPE, bone: leg.lower },
    );
  }
  p.push(
    { shape: strip([[-0.911,1.853,.292], [-0.55,1.805,.608], [-0.318,1.712,.682], [-0.07,1.618,.702]], 0.034, fine), color: HAT_EDGE, bone: h },
    { shape: orb, at: [-0.396, 1.755, 0.658], size: [0.255, 0.292, 0.091], turn: [-0.075, 0.14, -0.24], color: HAT_EDGE, bone: h },
    { shape: new TorusGeometry(1, .048, 5, n), at: [-0.396, 1.76, 0.73], size: [0.207, 0.241, 0.16], turn: [-0.09, 0.08, -0.24], color: "#a96262", bone: h },
    { shape: strip([[-0.48,1.864,.756], [-0.418,1.886,.766], [-0.349,1.852,.775]], .018, fine), color: "#716079", bone: h },
  );
  for (let i = -2; i < 3; i++) p.push({ shape: detail, at: [-.055 + i * .032, 2.182 - Math.abs(i) * .006, .606],
    size: [.014, .047 + (.013 * (2 - Math.abs(i))), .016], turn: [0, 0, -i * .24], color: "#95624d", bone: hat });
  if (!miniature) p.push(...cutlassPieces(fine, J.cutlass, HILT));
  p.push(...face(fine).pieces);

  if (hero) {
    const cloth = new Shape();
    cloth.moveTo(-0.48, 0.44);
    cloth.quadraticCurveTo(-0.68, 0.03, -0.81, -0.41);
    cloth.quadraticCurveTo(-0.29, -0.29, 0, -0.48);
    cloth.quadraticCurveTo(0.48, -0.34, 0.79, -0.41);
    cloth.quadraticCurveTo(0.59, 0.09, 0.48, 0.44);
    cloth.quadraticCurveTo(-0.03, 0.30, -0.48, 0.44);
    p.push(
      { shape: plaque(cloth, 0.029, fine, 0.011), at: [0, 1.09, -0.605], color: CAPE, bone: J.cape },
      { shape: star(), at: [0, 1.11, -0.637], turn: [0, PI, 0], size: [.168,.168,1], color: GOLD, bone: J.cape },
      { shape: detail, at: [0.04, 0.892, 0.775], size: [.127,.130,.035], color: CAPE, bone: b },
      { shape: star(), at: [.04,.892,.813], size: [.10,.10,1], color: GOLD, bone: b },
    );
  }
  return piecesOf(p);
}
