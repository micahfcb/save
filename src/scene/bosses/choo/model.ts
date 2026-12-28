/** Painted wooden engine. +Z is the front, and the wheels rest on a 1.2 m track gauge. */
import {
  BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Matrix4, Path, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = {
  body: 0, head: 1, armL: 2, armR: 3, cape: 4, stack: 5, tie: 6,
  driveL1: 7, driveL2: 8, leadL: 9, driveR1: 10, driveR2: 11, leadR: 12, rodL: 13, rodR: 14,
} as const;
export const TALL = 2.08, GAUGE = 1.20;
export const DRIVER_R = 0.335, LEAD_R = 0.233, CRANK = 0.138;
export const STACK_TOP = [0, 2.065, 0.69] as const;
export const JOINT = [
  [0, 0.50, -0.06], [0, 1.15, 1.10], [0.56, 0.91, 0.47], [-0.56, 0.91, 0.47],
  [0, 1.53, -1.25], [0, 1.55, 0.69], [0, 0.674, 1.38],
  [0.60, DRIVER_R, -0.83], [0.60, DRIVER_R, 0.075], [0.60, LEAD_R, 0.921],
  [-0.60, DRIVER_R, -0.83], [-0.60, DRIVER_R, 0.075], [-0.60, LEAD_R, 0.921],
  [0.753, DRIVER_R + CRANK, -0.3775], [-0.753, DRIVER_R + CRANK, -0.3775],
] as const;
export const JOINTS = JOINT.length + FACE;
export const TEAL = "#237779", BLUE = "#284653", RED = "#be4e49", BRASS = "#dda857";
export const CREAM = "#ffe0aa", CAPE = "#a74769";
const IRON = "#32393b", DARK = "#27323a", PALE = "#f7ca78", INSET = "#153e4a", PAINT = "#5eac9d";
const { PI, cos, sin } = Math;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: [0, 1.299, 1.292], eye: 0.162, apart: 0.190, long: 1.17,
  skin: CREAM, dark: "#3b3035", brow: "#734439", mouth: { down: 0.365, wide: 0.245, out: 0.11, color: "#642b37" }, fine,
});

const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z);
const rounded = (w: number, h: number, r: number): Shape => {
  const x = w / 2, y = h / 2, s = new Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};
function plaque(s: Shape, depth: number, fine: boolean, bevel = 0.016): ExtrudeGeometry {
  const g = new ExtrudeGeometry(s, { depth, curveSegments: fine ? 8 : 4, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: fine ? 2 : 1 });
  return g.translate(0, 0, -depth / 2);
}

function roof(fine: boolean, width: number, length: number): ExtrudeGeometry {
  const x = width / 2, s = new Shape();
  s.moveTo(-x, 0); s.quadraticCurveTo(0, 0.335, x, 0);
  s.lineTo(x, -0.056); s.quadraticCurveTo(0, 0.235, -x, -0.056); s.lineTo(-x, 0);
  return plaque(s, length, fine, 0.013);
}

function star(): ShapeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.44 : 1, x = r * cos(a), y = r * sin(a);
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

export function drawMasks(): BufferGeometry {
  const s = new Shape();
  s.moveTo(-0.51, 0.19); s.quadraticCurveTo(-0.26, 0.33, 0, 0.22);
  s.quadraticCurveTo(0.26, 0.33, 0.51, 0.19); s.quadraticCurveTo(0.39, -0.29, 0, -0.18);
  s.quadraticCurveTo(-0.39, -0.29, -0.51, 0.19);
  for (const x of [-0.19, 0.19]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.143, 0.179, 0, PI * 2, true);
    s.holes.push(hole);
  }
  return piecesOf([{ shape: new ShapeGeometry(s, 14), at: [0, 1.30, 1.392], color: "#665075", bone: J.head }]);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const n = fine ? 30 : 14, details = fine ? 16 : 9, round = new SphereGeometry(1, details, fine ? 10 : 6);
  const nose = new SphereGeometry(1, details, fine ? 10 : 6);
  const drum = (r: number, length: number) => new CylinderGeometry(r, r, length, n).rotateX(PI / 2);
  const band = (r: number, d: number) => new TorusGeometry(r, d, fine ? 7 : 5, n);
  const p: Piece[] = [
    { shape: box(1.12, 0.23, 2.48), at: [0, 0.56, -0.07], color: DARK, bone: J.body },
    { shape: box(1.24, 0.12, 2.52), at: [0, 0.694, -0.06], color: RED, bone: J.body },
    { shape: box(1.22, 0.041, 2.54), at: [0, 0.744, -0.05], color: PALE, bone: J.body },
    { shape: drum(0.486, 1.56), at: [0, 1.132, 0.338], color: TEAL, bone: J.body },
    { shape: drum(0.477, 0.21), at: [0, 1.132, 0.943], color: INSET, bone: J.body },
    { shape: band(0.473, 0.032), at: [0, 1.132, -0.276], color: BRASS, bone: J.body },
    { shape: band(0.476, 0.027), at: [0, 1.132, 0.382], color: BRASS, bone: J.body },
    { shape: band(0.478, 0.029), at: [0, 1.132, 0.893], color: BRASS, bone: J.body },
    { shape: drum(0.504, 0.155), at: [0, 1.138, 1.10], color: BRASS, bone: J.head },
    { shape: round, at: [0, 1.145, 1.179], size: [0.478, 0.477, 0.167], color: CREAM, bone: J.head },
    { shape: band(0.461, 0.022), at: [0, 1.145, 1.229], color: PALE, bone: J.head },
    { shape: nose, at: [0, 1.126, 1.387], size: [0.103, 0.088, 0.099], color: "#edaa6e", bone: J.head },
    { shape: plaque(rounded(1.08, 0.92, 0.07), 0.83, fine), at: [0, 1.199, -0.795], color: TEAL, bone: J.body },
    { shape: box(1.13, 0.07, 0.87), at: [0, 0.844, -0.801], color: RED, bone: J.body },
    { shape: roof(fine, 1.20, 0.99), at: [0, 1.793, -0.797], color: RED, bone: J.body },
    { shape: roof(fine, 1.225, 0.068), at: [0, 1.798, -0.293], color: BRASS, bone: J.body },
    { shape: roof(fine, 1.225, 0.068), at: [0, 1.798, -1.307], color: BRASS, bone: J.body },
    { shape: box(1.095, 0.11, 0.89), at: [0, 1.692, -0.797], color: INSET, bone: J.body },
    { shape: new CylinderGeometry(0.12, 0.15, 0.36, n), at: [0, 1.749, 0.69], color: RED, bone: J.stack },
    { shape: new CylinderGeometry(0.216, 0.143, 0.13, n), at: [0, 1.945, 0.69], color: RED, bone: J.stack },
    { shape: new CylinderGeometry(0.217, 0.208, 0.066, n), at: [0, 2.014, 0.69], color: BRASS, bone: J.stack },
    { shape: new CylinderGeometry(0.153, 0.159, 0.024, n), at: [0, 2.049, 0.69], color: DARK, bone: J.stack },
    { shape: band(0.182, 0.024), at: [0, 2.044, 0.69], turn: [PI / 2, 0, 0], color: PALE, bone: J.stack },
    { shape: new CylinderGeometry(0.117, 0.146, 0.16, n), at: [0, 1.644, -0.03], color: BRASS, bone: J.body },
    { shape: round, at: [0, 1.716, -0.03], size: [0.118, 0.093, 0.118], color: BRASS, bone: J.body },
    { shape: box(1.13, 0.148, 0.18), at: [0, 0.515, 1.242], color: RED, bone: J.body },
    { shape: box(0.98, 0.07, 0.245), at: [0, 0.285, 1.32], color: INSET, bone: J.body },
    { shape: box(0.59, 0.10, 0.09), at: [0, 0.34, -1.30], color: IRON, bone: J.body },
  ];

  for (const x of [-0.38,-0.19,0,0.19,0.38]) {
    p.push({ shape: box(0.071, 0.28, 0.112), at: [x, 0.345, 1.329], turn: [0.39, 0, -0.24 * x], color: x === 0 ? BRASS : RED, bone: J.body });
  }
  for (const s of [-1, 1]) {
    const arm = s > 0 ? J.armL : J.armR;
    p.push(
      { shape: plaque(rounded(0.52, 0.43, 0.096), 0.026, fine), at: [0.54 * s, 1.43, -0.79], turn: [0, s * PI / 2, 0], color: BRASS, bone: J.body },
      { shape: plaque(rounded(0.428, 0.332, 0.073), 0.020, fine, 0.007), at: [0.557 * s, 1.445, -0.79], turn: [0, s * PI / 2, 0], color: INSET, bone: J.body },
      { shape: box(0.022, 0.317, 0.036), at: [0.572 * s, 1.445, -0.79], color: PAINT, bone: J.body },
      { shape: box(0.025, 0.032, 0.50), at: [0.573 * s, 1.24, -0.79], color: PAINT, bone: J.body },
      { shape: box(0.024, 0.028, 1.26), at: [0.53 * s, 0.827, 0.36], color: BRASS, bone: J.body },
      { shape: round, at: [0.319 * s, 1.067, 1.299], size: [0.091, 0.046, 0.036], color: "#e69a77", bone: J.head },
      { shape: round, at: [0.47 * s, 0.53, 1.369], size: [0.094, 0.095, 0.082], color: BRASS, bone: J.body },
      { shape: new CapsuleGeometry(0.070, 0.18, 4, details), at: [s * 0.63, 0.849, 0.504], turn: [0.85, 0, s * 0.44], color: PAINT, bone: arm },
      { shape: round, at: [s * 0.704, 0.81, 0.599], size: [0.10, 0.104, 0.096], color: CREAM, bone: arm },
    );
    const tie = new Shape();
    tie.moveTo(0, 0.03); tie.quadraticCurveTo(0.105, 0.071, 0.256, 0.129); tie.quadraticCurveTo(0.306, 0.007, 0.252, -0.121);
    tie.quadraticCurveTo(0.077, -0.065, 0, -0.017); tie.closePath();
    p.push({ shape: plaque(tie, 0.095, fine, 0.020), at: [0, 0.695, 1.381],
      turn: [0, s < 0 ? PI : 0, s * 0.04], color: RED, bone: J.tie });
    p.push({ shape: round, at: [s * 0.159, 0.701, 1.442], size: [0.092, 0.019, 0.014], turn: [0, 0, s * 0.26], color: "#e6775d", bone: J.tie });
  }
  p.push({ shape: plaque(rounded(0.115, 0.157, 0.043), 0.102, fine, 0.012), at: [0, 0.695, 1.433], color: hero ? CAPE : "#a63d3c", bone: J.tie });

  for (const i of [J.driveL1, J.driveL2, J.leadL, J.driveR1, J.driveR2, J.leadR]) {
    const [x, y, z] = JOINT[i], s = Math.sign(x), r = y, lead = i === J.leadL || i === J.leadR;
    const axle = (radius: number, depth: number) => new CylinderGeometry(radius, radius, depth, n).rotateZ(PI / 2);
    p.push(
      { shape: axle(r, 0.181), at: [x, y, z], color: IRON, bone: i },
      { shape: axle(r * 0.844, 0.025), at: [x + s * 0.103, y, z], color: RED, bone: i },
      { shape: axle(r * 0.60, 0.029), at: [x + s * 0.120, y, z], color: INSET, bone: i },
      { shape: axle(r * 0.245, 0.061), at: [x + s * 0.128, y, z], color: BRASS, bone: i },
      { shape: axle(r * 0.22, 0.091), at: [x - s * 0.093, y, z], color: IRON, bone: i },
    );
    const spokes = lead ? 5 : 7;
    for (let b = 0; b < spokes; b++) {
      const a = PI * 2 * b / spokes;
      p.push({ shape: box(0.024, r * 0.58, r * 0.105), at: [x + s * 0.138, y + cos(a) * r * 0.46, z + sin(a) * r * 0.46],
        turn: [a, 0, 0], color: BRASS, bone: i });
    }
    if (!lead) p.push({ shape: axle(0.052, 0.063), at: [x + s * 0.145, y + CRANK, z], color: PALE, bone: i });
  }
  for (const i of [J.rodL, J.rodR]) {
    const [x, y, z] = JOINT[i];
    p.push({ shape: box(0.064, 0.077, 0.938), at: [x, y, z], color: BRASS, bone: i });
    for (const d of [-0.4525, 0.4525]) p.push({ shape: round, at: [x, y, z + d], size: [0.043, 0.065, 0.067], color: PALE, bone: i });
  }
  if (hero) {
    const cloth = new Shape();
    cloth.moveTo(-0.31, 0.38); cloth.quadraticCurveTo(-0.43, 0.02, -0.57, -0.38);
    cloth.quadraticCurveTo(-0.21, -0.28, 0, -0.41); cloth.quadraticCurveTo(0.23, -0.29, 0.56, -0.38);
    cloth.quadraticCurveTo(0.41, 0.01, 0.31, 0.38); cloth.quadraticCurveTo(0, 0.29, -0.31, 0.38);
    p.push({ shape: plaque(cloth, 0.021, fine, 0.006), at: [0, 1.19, -1.288], color: CAPE, bone: J.cape });
    p.push({ shape: star(), at: [0, 1.14, -1.310], turn: [0, PI, 0], size: [0.15, 0.15, 1], color: PALE, bone: J.cape });
    p.push({ shape: star(), at: [0, 0.699, 1.491], size: [0.068, 0.068, 1], color: PALE, bone: J.tie });
  }
  p.push(...face(fine).pieces);
  return piecesOf(p);
}
