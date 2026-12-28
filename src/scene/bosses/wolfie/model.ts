/** A small theater mouse wearing a big wolf made of hinged paper. Both faces point along +z. */
import { CatmullRomCurve3, ExtrudeGeometry, Path, Shape, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import type { Matrix4 } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
export { drawShadow, shadowOutline } from "./shadow.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, mask: 7,
  tail: 8, earL: 9, earR: 10, costume: 11, wolf: 12, clawsL: 13, clawsR: 14, wolfTail: 15 } as const;
export const JOINT = [
  [0, 0.56, 0], [0, 1.12, 0.06], [0.36, 0.98, 0.035], [-0.36, 0.98, 0.035],
  [0.196, 0.40, 0.04], [-0.196, 0.40, 0.04], [0, 1.02, -0.27], [0, 1.48, 0.50],
  [0, 0.43, -0.31], [0.35, 1.63, 0.045], [-0.35, 1.63, 0.045],
  [0, 0.55, 0.19], [0, 1.81, 0.53], [0.74, 1.34, 0.31], [-0.74, 1.34, 0.31], [0.43, 0.60, -0.19],
] as const;
export const TALL = 3.14, MOUSE_TALL = 1.99, JOINTS = JOINT.length + FACE * 2;
export const FUR = "#a08a92", PINK = "#e39d9f", CREAM = "#f7dcbc", MULBERRY = "#813c53", PAPER = "#49384e";
const INK = "#372737", PALE = "#bfa6a4", GOLD = "#e9b95b", BACK = "#a48570", TAU = Math.PI * 2;
const MOUSE_EYES = [0, 1.484, 0.477] as const;

function mouseFace(fine: boolean) {
  return createFace({
    first: JOINT.length, at: MOUSE_EYES, apart: 0.193, eye: 0.142, long: 1.09,
    skin: FUR, white: "#fff5e5", dark: "#453449", brow: "#5a4353", mouth: { down: 0.259, wide: 0.143, out: 0.067, color: "#6e3d57" }, fine,
  });
}
function wolfFace(fine: boolean) {
  return createFace({
    first: JOINT.length + FACE, at: [0, 2.235, 0.731], apart: 0.340, eye: 0.200, long: 0.98,
    skin: PAPER, white: "#fff0ce", dark: "#4d303c", brow: "#221a2b", mouth: { down: 0.41, wide: 0.225, out: 0.079, color: "#261d2c" }, fine,
  });
}

/** One jointed draw call for both faces. The costume face follows its own paper hinge. */
export function face(fine = true, hero = false) {
  const mouse = mouseFace(fine), wolf = hero ? null : wolfFace(fine);
  return {
    pieces: wolf ? [...mouse.pieces, ...wolf.pieces] : mouse.pieces,
    frame(bones: Matrix4[], head: Matrix4, mood: MoodName, tick: number, look: readonly [number, number] = [0, 0], quick = 0.6) {
      mouse.frame(bones, head, mood, tick, look, quick);
      wolf?.frame(bones, bones[J.wolf], mood, tick, look, quick);
    },
  };
}

type Point = readonly [number, number, number];
function curve(points: readonly Point[], radius: number, fine: boolean, n = fine ? 16 : 8): TubeGeometry {
  const path = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
  return new TubeGeometry(path, n, radius, fine ? 7 : 5, false);
}

function outline(points: readonly (readonly [number, number])[]): Shape {
  const s = new Shape();
  for (const [i, [x, y]] of points.entries()) {
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return s;
}

function card(shape: Shape, depth: number, fine: boolean, edge = depth * 0.39): ExtrudeGeometry {
  return new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: edge, bevelThickness: edge,
    bevelSegments: fine ? 2 : 1, curveSegments: fine ? 10 : 6, steps: 1,
  });
}

function cape(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.29, 1.021);
  s.quadraticCurveTo(-0.33, 0.68, -0.51, 0.19);
  s.quadraticCurveTo(-0.23, 0.11, 0, 0.18);
  s.quadraticCurveTo(0.23, 0.11, 0.51, 0.19);
  s.quadraticCurveTo(0.33, 0.68, 0.29, 1.021);
  s.closePath();
  return card(s, 0.020, fine);
}

function star(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU, r = i % 2 ? 0.082 : 0.173;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return card(s, 0.022, fine);
}

function eyeMask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.428, 0.11);
  s.quadraticCurveTo(-0.25, 0.235, 0, 0.11);
  s.quadraticCurveTo(0.25, 0.235, 0.428, 0.11);
  s.quadraticCurveTo(0.43, -0.17, 0.20, -0.16);
  s.quadraticCurveTo(0.10, -0.16, 0, -0.073);
  s.quadraticCurveTo(-0.10, -0.16, -0.20, -0.16);
  s.quadraticCurveTo(-0.43, -0.17, -0.428, 0.11);
  for (const x of [-0.193, 0.193]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.113, 0.127, 0, TAU, true);
    s.holes.push(hole);
  }
  return card(s, 0.034, fine, 0.012);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 19 : 11, fine ? 14 : 8);
  const small = new SphereGeometry(1, fine ? 11 : 7, fine ? 8 : 5);
  const p: Piece[] = [
    { shape: ball, at: [0, 0.663, 0.02], size: [0.405, 0.459, 0.315], color: FUR, bone: J.body },
    { shape: ball, at: [0, 0.641, 0.209], size: [0.295, 0.348, 0.159], color: CREAM, bone: J.body },
    { shape: ball, at: [0, 1.399, 0.08], size: [0.472, 0.437, 0.412], color: FUR, bone: J.head },
    { shape: ball, at: [0, 1.304, 0.397], size: [0.292, 0.180, 0.159], color: CREAM, bone: J.head },
    { shape: small, at: [0.015, 1.369, 0.568], size: [0.081, 0.062, 0.053], color: "#bb687c", bone: J.head },
    { shape: small, at: [-0.012, 1.391, 0.607], size: [0.027, 0.012, 0.010], color: "#ffd7b8", bone: J.head },
    { shape: small, at: [0, 1.226, 0.527], size: [0.064, 0.075, 0.030], color: "#fff4ce", bone: J.head },
    { shape: curve([[0, 0.439, -0.288], [0.117, 0.288, -0.555], [0.358, 0.250, -0.766],
      [0.574, 0.354, -0.903], [0.668, 0.577, -0.860]], 0.052, fine), color: "#cf8d95", bone: J.tail },
    { shape: ball, at: [0, 1.034, 0.057], size: [0.349, 0.088, 0.309], color: MULBERRY, bone: J.body },
    { shape: ball, at: [-0.199, 0.952, 0.286], size: [0.159, 0.108, 0.081], turn: [0.12, 0, -0.35], color: "#a94e63", bone: J.body },
    { shape: curve([[-0.19, 0.96, 0.32], [-0.23, 0.76, 0.30], [-0.35, 0.68, 0.20]], 0.063, fine), color: MULBERRY, bone: J.body },
  ];
  for (const side of [-1, 1]) {
    const ear = side > 0 ? J.earL : J.earR, arm = side > 0 ? J.armL : J.armR, foot = side > 0 ? J.legL : J.legR;
    p.push(
      { shape: ball, at: [side * 0.357, 1.752, 0.016], size: [0.235, 0.239, 0.122], turn: [0, side * 0.18, side * -0.18], color: FUR, bone: ear },
      { shape: ball, at: [side * 0.362, 1.747, 0.113], size: [0.167, 0.173, 0.049], turn: [0, side * 0.18, side * -0.18], color: PINK, bone: ear },
      { shape: small, at: [side * 0.303, 1.324, 0.456], size: [0.084, 0.043, 0.030], color: "#cd8993", bone: J.head },
      { shape: curve([[side * 0.329, 0.963, 0.017], [side * 0.441, 0.79, 0.094],
        [side * 0.466, 0.658, 0.122]], 0.089, fine, 9), color: FUR, bone: arm },
      { shape: ball, at: [side * 0.471, 0.668, 0.13], size: [0.12, 0.105, 0.101], color: PALE, bone: arm },
      { shape: ball, at: [side * 0.191, 0.280, 0.046], size: [0.148, 0.245, 0.147], color: FUR, bone: foot },
      { shape: ball, at: [side * 0.235, 0.086, 0.148], size: [0.187, 0.091, 0.223], color: "#bba1a0", bone: foot },
    );
    for (let i = 0; i < 3; i++) {
      const dy = (i - 1) * 0.035;
      p.push({
        shape: curve([[side * 0.190, 1.309 + dy, 0.513], [side * 0.370, 1.321 + dy * 1.18, 0.47],
          [side * 0.545, 1.327 + dy * 1.65, 0.419]], 0.0105, fine, 8), color: "#795e70", bone: J.head,
      });
    }
  }
  if (hero) p.push(
    { shape: cape(fine), at: [0, 0, -0.336], color: "#67548b", bone: J.cape },
    { shape: star(fine), at: [0, 0.649, -0.373], turn: [0, Math.PI, 0], color: GOLD, glow: 0.1, bone: J.cape },
    { shape: star(fine), at: [0.04, 0.802, 0.379], size: 0.56, color: GOLD, glow: 0.09, bone: J.body },
    { shape: eyeMask(fine), at: [0, MOUSE_EYES[1], 0.524], color: "#4d385d", bone: J.mask },
  );
  else suit(p, small, fine);
  p.push(...face(fine, hero).pieces);
  return piecesOf(p);
}

function suit(p: Piece[], dot: SphereGeometry, fine: boolean): void {
  const torso = [[-0.57, 0.35], [-0.82, 0.49], [-0.68, 0.87], [-0.86, 1.30], [-0.67, 1.66],
    [-0.41, 1.84], [0.45, 1.83], [0.77, 1.64], [0.89, 1.27], [0.66, 0.89], [0.80, 0.47],
    [0.61, 0.34], [0.40, 0.53], [0.18, 0.36], [-0.018, 0.52], [-0.29, 0.34]] as const;
  const wolf = [[-0.64, 1.80], [-0.94, 2.02], [-0.79, 2.211], [-0.91, 2.48], [-0.82, 3.08],
    [-0.37, 2.68], [0.35, 2.69], [0.80, 3.13], [0.91, 2.51], [0.76, 2.23],
    [0.95, 2.07], [0.64, 1.83], [0.38, 1.79], [0.19, 1.61], [-0.21, 1.64], [-0.39, 1.81]] as const;
  p.push(
    { shape: card(outline(torso), 0.069, fine), at: [0, 0, 0.302], color: BACK, bone: J.costume },
    { shape: card(outline(torso), 0.031, fine, 0.012), at: [0, 0, 0.370], color: "#59425b", bone: J.costume },
    { shape: card(outline([[-0.39, 1.51], [0, 1.29], [0.43, 1.54], [0.31, 0.89], [0, 0.64], [-0.27, 0.92]]), 0.022, fine),
      at: [0, 0, 0.432], color: "#7b5e78", bone: J.costume },
    { shape: card(outline(wolf), 0.078, fine, 0.037), at: [0, 0, 0.508], color: "#b79578", bone: J.wolf },
    { shape: card(outline(wolf), 0.031, fine, 0.017), at: [0, 0, 0.586], color: PAPER, bone: J.wolf },
    { shape: card(outline([[-0.591, 2.085], [-0.33, 1.899], [-0.382, 1.823], [-0.65, 1.89]]), 0.022, fine),
      at: [0, 0, 0.651], color: "#72586b", bone: J.wolf },
    { shape: card(outline([[0.599, 2.10], [0.37, 1.92], [0.39, 1.85], [0.662, 1.92]]), 0.022, fine),
      at: [0, 0, 0.651], color: "#84657a", bone: J.wolf },
    { shape: card(outline([[-0.32, 2.035], [0, 2.134], [0.31, 2.036], [0.245, 1.899], [0, 1.853], [-0.234, 1.91]]), 0.030, fine),
      at: [0, 0, 0.715], color: "#947a8e", bone: J.wolf },
    { shape: card(outline([[-0.148, 2.063], [0.133, 2.073], [0.059, 1.986], [0, 1.968], [-0.077, 1.986]]), 0.038, fine),
      at: [0, 0, 0.787], color: INK, bone: J.wolf },
    { shape: card(outline([[0.44, 0.74], [0.76, 0.55], [0.92, 0.65], [0.99, 0.89],
      [1.18, 1.13], [1.39, 1.19], [1.35, 0.79], [1.12, 0.43], [0.81, 0.36]]), 0.067, fine),
      at: [0, 0, -0.184], color: "#634353", bone: J.wolfTail },
    { shape: card(outline([[1.17, 1.127], [1.389, 1.19], [1.352, 0.817], [1.113, 0.812], [1.193, 0.944]]), 0.023, fine),
      at: [0, 0, -0.101], color: "#8e6374", bone: J.wolfTail },
  );
  for (const side of [-1, 1]) {
    const clav = side > 0 ? J.clawsL : J.clawsR;
    p.push(
      { shape: card(outline([[side * 0.47, 2.627], [side * 0.774, 2.95], [side * 0.775, 2.565],
        [side * 0.696, 2.517]]), 0.024, fine),
        at: [0, 0, 0.651], color: "#947489", bone: J.wolf },
      { shape: card(outline([[side * 0.62, 1.58], [side * 0.98, 1.41], [side * 1.28, 1.23],
        [side * 1.34, 1.041], [side * 1.20, 1.09], [side * 1.11, 0.903],
        [side * 1.045, 1.071], [side * 0.913, 0.987], [side * 0.83, 1.151], [side * 0.60, 1.18]]), 0.060, fine),
        at: [0, 0, 0.34], color: "#513c53", bone: clav },
      { shape: dot, at: [side * 0.65, 1.48, 0.433], size: [0.075, 0.071, 0.028], color: GOLD, bone: clav },
      { shape: dot, at: [side * 0.49, 1.801, 0.667], size: [0.047, 0.048, 0.019], color: GOLD, bone: J.wolf },
      { shape: card(outline([[side * 0.30, 1.883], [side * 0.141, 1.875], [side * 0.218, 1.756]]), 0.021, fine),
        at: [0, 0, 0.766], color: "#ffe6ba", bone: J.wolf },
      { shape: curve([[side * 0.368, 2.56, 0.648], [side * 0.416, 2.444, 0.653], [side * 0.586, 2.386, 0.653]], 0.012, fine),
        color: "#ae827e", bone: J.wolf },
    );
  }
  for (const y of [0.73, 0.91, 1.10]) p.push({ shape: dot, at: [0, y, 0.476], size: 0.042, color: GOLD, bone: J.costume });
}
