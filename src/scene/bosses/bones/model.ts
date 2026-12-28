/** T-Bone is a warm ivory toy dinosaur with a hinged jaw, open rib cage and jointed tail. Faces +z. */
import {
  CatmullRomCurve3, ConeGeometry, ExtrudeGeometry, Path, Shape, SphereGeometry, TubeGeometry, Vector3,
  type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { drawFossil, drawSocket, drawBoomerang } from "./fossils.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, mask: 7,
  jaw: 8, tail: 9, tailTip: 10, shinL: 11, shinR: 12, footL: 13, footR: 14 } as const;
export const JOINT = [
  [0, 1.24, -0.21], [0, 2.00, 0.37], [0.49, 1.79, 0.53], [-0.49, 1.79, 0.53],
  [0.44, 1.24, -0.10], [-0.44, 1.24, -0.10], [0, 1.83, -0.57], [0, 2.625, 1.39],
  [0, 2.122, 0.66], [0.08, 1.51, -0.76], [0.55, 1.47, -1.68],
  [0.75, 0.83, 0.232], [-0.75, 0.83, 0.232], [0.96, 0.31, 0.25], [-0.96, 0.31, 0.25],
] as const;
export const TALL = 3.04, JOINTS = JOINT.length + FACE;
export const SOCKET_BONES = [J.body, J.footR, J.tail, J.head] as const;
export const EYES = [0, 2.625, 1.446] as const;
export const IVORY = "#e0c18d", CHALK = "#f7ddb3", SAND = "#bb9364", SHALE = "#8b674e", TEAL = "#58aca5";
const INK = "#493c48", TAU = Math.PI * 2;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.233, apart: 0.346, long: 1.16, skin: IVORY,
  white: "#fff6df", dark: "#395b64", brow: INK, mouth: { down: 0.668, wide: 0.248, out: 0.161, color: "#704a59" }, fine,
});

type Point = readonly [number, number, number];
function bone(points: readonly Point[], r: number, fine: boolean, n = fine ? 16 : 8): TubeGeometry {
  const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
  return new TubeGeometry(curve, n, r, fine ? 8 : 5, false);
}

function pad(s: Shape, depth: number, fine: boolean): ExtrudeGeometry {
  return new ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelSegments: fine ? 2 : 1, bevelSize: depth * 0.45,
    bevelThickness: depth * 0.43, curveSegments: fine ? 9 : 5, steps: 1,
  });
}

function mask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.78, 0.18);
  s.quadraticCurveTo(-0.54, 0.33, 0, 0.18);
  s.quadraticCurveTo(0.54, 0.33, 0.78, 0.18);
  s.quadraticCurveTo(0.72, -0.29, 0.35, -0.27);
  s.quadraticCurveTo(0.12, -0.25, 0, -0.12);
  s.quadraticCurveTo(-0.12, -0.25, -0.35, -0.27);
  s.quadraticCurveTo(-0.72, -0.29, -0.78, 0.18);
  for (const x of [-0.346, 0.346]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.196, 0.225, 0, TAU, true);
    s.holes.push(hole);
  }
  return pad(s, 0.043, fine);
}

function cape(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.38, 1.86);
  s.quadraticCurveTo(-0.40, 1.36, -0.70, 0.49);
  s.quadraticCurveTo(-0.49, 0.30, -0.23, 0.43);
  s.quadraticCurveTo(0, 0.23, 0.23, 0.43);
  s.quadraticCurveTo(0.49, 0.30, 0.70, 0.49);
  s.quadraticCurveTo(0.40, 1.36, 0.38, 1.86);
  s.closePath();
  return pad(s, 0.026, fine);
}

function star(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU, r = i % 2 ? 0.105 : 0.225;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return pad(s, 0.031, fine);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 22 : 12, fine ? 15 : 8);
  const knob = new SphereGeometry(1, fine ? 13 : 8, fine ? 9 : 5);
  const fang = new ConeGeometry(1, 1, fine ? 12 : 8);
  const p: Piece[] = [
    { shape: bone([[0.08, 1.36, -0.89], [0, 1.61, -0.48], [-0.04, 1.93, 0.16], [0, 2.20, 0.37]], 0.126, fine), color: SAND, bone: J.body },
    { shape: bone([[0, 1.64, 0.52], [-0.08, 1.49, 0.53], [0.0, 1.37, 0.38], [0.06, 1.33, 0.12]], 0.066, fine), color: CHALK, bone: J.body },
    { shape: ball, at: [0, 2.365, 0.365], size: [0.705, 0.658, 0.632], color: IVORY, bone: J.head },
    { shape: ball, at: [0, 2.415, 0.820], size: [0.752, 0.49, 0.752], color: IVORY, bone: J.head },
    { shape: ball, at: [0, 2.245, 1.208], size: [0.629, 0.331, 0.421], color: "#e6c99d", bone: J.head },
    { shape: ball, at: [0, 2.055, 1.165], size: [0.586, 0.097, 0.398], color: "#6c4851", bone: J.jaw },
    { shape: bone([[-0.547, 2.05, 0.61], [-0.54, 1.921, 1.10], [-0.394, 1.893, 1.405],
      [0, 1.887, 1.552], [0.394, 1.893, 1.405], [0.54, 1.921, 1.10], [0.547, 2.05, 0.61]], 0.115, fine, fine ? 25 : 13), color: IVORY, bone: J.jaw },
    { shape: bone([[0.055, 1.50, -0.70], [0.25, 1.41, -1.051], [0.49, 1.32, -1.33],
      [0.53, 1.42, -1.77]], 0.137, fine), color: IVORY, bone: J.tail },
    { shape: bone([[0.53, 1.42, -1.71], [0.51, 1.47, -2.01], [0.35, 1.57, -2.35],
      [0.14, 1.61, -2.53]], 0.098, fine), color: SAND, bone: J.tailTip },
  ];

  for (let i = 0; i < 6; i++) {
    const z = -0.79 + i * 0.21, y = 1.40 + i * 0.101;
    p.push({ shape: knob, at: [0.015, y, z], size: [0.197 - 0.01 * i, 0.163, 0.155], color: i % 2 ? IVORY : SAND, bone: J.body });
    p.push({ shape: knob, at: [0.013, y + 0.125, z - 0.02], size: [0.069, 0.124, 0.104], turn: [0.23, 0, 0], color: CHALK, bone: J.body });
  }
  for (let i = 0; i < 5; i++) {
    const z = -0.90 - 0.32 * i, x = [0.15, 0.40, 0.53, 0.50, 0.31][i], y = [1.45, 1.37, 1.32, 1.47, 1.57][i];
    p.push({ shape: knob, at: [x, y, z], size: [0.164 - i * 0.016, 0.15 - i * .016, 0.15 - i * .009], color: i % 2 ? SAND : IVORY, bone: i < 3 ? J.tail : J.tailTip });
  }

  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    const shin = side > 0 ? J.shinL : J.shinR, foot = side > 0 ? J.footL : J.footR;
    for (let i = 0; i < 4; i++) {
      const z = -0.53 + i * 0.24, root = 1.54 + i * 0.096, r = 0.58 + 0.06 * i;
      p.push({
        shape: bone([[0.013, root, z], [r * side * 0.63, root - 0.05, z + 0.045],
          [r * side, root - 0.29, z + 0.16], [r * side * 0.92, root - 0.55, z + 0.23],
          [r * side * 0.53, root - 0.60, z + 0.31]], 0.066 + i * 0.007, fine), color: i % 2 ? IVORY : CHALK, bone: J.body,
      });
    }
    p.push(
      { shape: bone([[side * 0.14, 1.33, -0.58], [side * 0.48, 1.37, -0.49],
        [side * 0.58, 1.28, -0.21], [side * 0.42, 1.08, -0.10], [side * 0.24, 1.10, -0.31]], 0.111, fine), color: SAND, bone: J.body },
      { shape: knob, at: [side * 0.43, 1.223, -0.07], size: [0.203, 0.171, 0.201], color: IVORY, bone: leg },
      { shape: bone([[side * 0.44, 1.23, -0.09], [side * 0.58, 1.04, 0.054], [side * 0.75, 0.824, 0.223]], 0.126, fine), color: IVORY, bone: leg },
      { shape: knob, at: [side * 0.750, 0.818, 0.231], size: [0.189, 0.164, 0.144], color: CHALK, bone: shin },
      { shape: bone([[side * 0.75, 0.80, 0.22], [side * 0.79, 0.52, 0.16], [side * 0.96, 0.29, 0.25]], 0.104, fine), color: SAND, bone: shin },
      { shape: bone([[side * 0.85, 0.77, 0.25], [side * 0.886, 0.51, 0.20], [side * 0.96, 0.28, 0.26]], 0.057, fine), color: CHALK, bone: shin },
      { shape: knob, at: [side * 0.961, 0.269, 0.286], size: [0.155, 0.151, 0.199], color: IVORY, bone: foot },
      { shape: bone([[side * 0.49, 1.79, 0.50], [side * 0.64, 1.54, 0.602], [side * 0.72, 1.47, 0.806]], 0.073, fine, 8), color: IVORY, bone: arm },
      { shape: knob, at: [side * 0.720, 1.476, 0.814], size: [0.116, 0.093, 0.105], color: CHALK, bone: arm },
      { shape: ball, at: [side * 0.37, 2.632, 1.312], turn: [0, side * 0.29, 0], size: [0.303, 0.337, 0.137], color: "#594956", bone: J.head },
      { shape: knob, at: [side * 0.36, 2.623, 1.386], turn: [0, side * 0.24, 0], size: [0.252, 0.282, 0.096], color: "#826b68", bone: J.head },
      { shape: knob, at: [side * 0.238, 2.445, 1.535], turn: [0.16, side * 0.35, side * 0.23],
        size: [0.091, 0.072, 0.039], color: SHALE, bone: J.head },
      { shape: bone([[side * 0.59, 2.42, 0.532], [side * 0.73, 2.242, 0.76], [side * 0.68, 2.161, 1.03]], 0.105, fine), color: CHALK, bone: J.head },
    );
    for (let i = 0; i < 3; i++) {
      const x = side * 0.96 + (i - 1) * 0.155, z = i === 1 ? 0.839 : 0.763;
      p.push(
        { shape: bone([[side * 0.96, 0.234, 0.288], [x, 0.153, 0.489], [x, 0.119, z - 0.093]], 0.079, fine, 8), color: IVORY, bone: foot },
        { shape: knob, at: [x, 0.105, z - 0.055], size: [0.077, 0.069, 0.123], turn: [0.17, 0, 0], color: CHALK, bone: foot },
      );
    }
    for (const d of [0.035, 0.135]) p.push({
      shape: bone([[side * 0.72, 1.48, 0.82], [side * (0.71 + d), 1.426, 0.902], [side * (0.71 + d), 1.433, 0.954]], 0.037, fine, 6), color: CHALK, bone: arm,
    });
    for (let i = 0; i < 4; i++) {
      const x = side * [0.588, 0.477, 0.341, 0.176][i], z = [0.955, 1.13, 1.331, 1.49][i];
      p.push(
        { shape: fang, at: [x, 2.012 - i * 0.011, z], turn: [0.035, 0, Math.PI + side * 0.09],
          size: [0.071 - i * 0.005, 0.203 - i * 0.022, 0.063], color: CHALK, bone: J.head },
        { shape: fang, at: [x * 0.838, 1.99, z - 0.07], turn: [0.05, 0, -side * 0.076],
          size: [0.052, 0.137 - i * 0.013, 0.049], color: "#e3c596", bone: J.jaw },
      );
    }
  }
  p.push(
    { shape: bone([[-0.695, 2.473, 0.203], [-0.676, 2.441, 0.365], [-0.723, 2.373, 0.447],
      [-0.697, 2.320, 0.549]], 0.016, fine), color: "#af8767", bone: J.head },
    { shape: bone([[-0.710, 2.387, 0.420], [-0.733, 2.412, 0.342], [-0.688, 2.314, 0.278]], 0.013, fine), color: "#b88e6d", bone: J.head },
    ...face(fine).pieces,
  );
  if (hero) p.push(
    { shape: cape(fine), at: [0, 0, -0.70], color: "#517f9d", bone: J.cape },
    { shape: star(fine), at: [0, 1.19, -0.76], turn: [0, Math.PI, 0], color: "#edc975", glow: 0.09, bone: J.cape },
    { shape: star(fine), at: [0.066, 1.59, 0.641], size: 0.52, color: "#f4d179", glow: 0.1, bone: J.body },
    { shape: mask(fine), at: [0, EYES[1], 1.517], color: "#544761", bone: J.mask },
  );
  return piecesOf(p);
}
