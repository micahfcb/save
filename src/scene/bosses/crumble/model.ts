/** Two upright chocolate wafers around a layer of piped vanilla cream. Forward is +Z. */
import {
  CapsuleGeometry, CylinderGeometry, Matrix4, Path, Shape, ShapeGeometry, SphereGeometry, TorusGeometry,
  type BufferGeometry,
} from "three";
import { createFace, FACE, type MoodName } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, waferL: 7, waferR: 8, cream: 9 } as const;
export const TALL = 3.05;
export const WAFER_X = 0.62, WAFER_Y = 1.55, WAFER_R = 1.48;
export const JOINT = [
  [0, 0.45, 0], [0, 1.62, 0], [-0.91, 1.67, 0.40], [0.91, 1.67, 0.40],
  [-0.71, 0.44, 0.32], [0.71, 0.44, 0.32], [0, 1.68, -1.00],
  [-WAFER_X, WAFER_Y, 0], [WAFER_X, WAFER_Y, 0], [0, WAFER_Y, 0],
] as const;
export const JOINTS = JOINT.length + FACE * 2;
export const COCOA = "#6d382d", TOAST = "#ad6a43", CREAM = "#ffe3b4", JAM = "#c36b75";
export const CAPE = "#bc415c";
const EDGE = "#533026", SUGAR = "#f59973", GOLD = "#ffe07f";
const TEA = "#844632", CRISP = "#bd7849";
const { PI, sin, cos } = Math;

export type TwinMood = MoodName | readonly [MoodName, MoodName];

export function face(fine = true) {
  const left = createFace({
    first: JOINT.length, at: [-0.67, 1.99, 1.38], eye: 0.17, apart: 0.184, long: 1.21,
    skin: TOAST, dark: "#3a222b", brow: "#4c2827", mouth: { down: 0.40, wide: 0.23, out: 0.14, color: "#572637" }, fine,
  });
  const right = createFace({
    first: JOINT.length + FACE, at: [0.65, 1.96, 1.40], eye: 0.145, apart: 0.184, long: 1.03,
    skin: "#bd784f", dark: "#392333", brow: "#613828", mouth: { down: 0.35, wide: 0.25, out: 0.14, color: "#522633" }, fine,
  });
  return {
    pieces: [...left.pieces, ...right.pieces],
    frame(bones: Matrix4[], _head: Matrix4, mood: TwinMood, tick: number, look: readonly [number, number] = [0, 0], quick = 0.6) {
      const a = typeof mood === "string" ? mood : mood[0], b = typeof mood === "string" ? mood : mood[1];
      left.frame(bones, bones[J.waferL], a, tick, [0.18 + look[0] * 0.68, look[1]], quick);
      right.frame(bones, bones[J.waferR], b, tick + 21, [-0.23 + look[0] * 0.68, look[1]], quick);
    },
  };
}

const ball = (fine: boolean) => new SphereGeometry(1, fine ? 18 : 10, fine ? 12 : 7);
const disc = (r: number, d: number, fine: boolean) => new CylinderGeometry(r, r, d, fine ? 48 : 22).rotateZ(PI / 2);
const raisedRing = (r: number, d: number, fine: boolean) => new TorusGeometry(r, d, fine ? 7 : 5, fine ? 48 : 22).rotateY(PI / 2);

/** The standalone wafer is centered on the origin, its thin axis running along X. */
export function waferPieces(fine: boolean, side: -1 | 1, bone = 0, x = 0, y = 0): Piece[] {
  const r = WAFER_R, golden = side > 0, base = golden ? TEA : COCOA, toasted = golden ? CRISP : TOAST;
  const crumbs = new SphereGeometry(1, fine ? 10 : 7, fine ? 7 : 5), p: Piece[] = [
    { shape: disc(r * 0.96, 0.45, fine), at: [x, y, 0], color: base, bone },
    { shape: disc(r * 0.91, 0.04, fine), at: [x + side * 0.228, y, 0], color: toasted, bone },
    { shape: raisedRing(r * 0.923, 0.067, fine), at: [x + side * 0.162, y, 0], color: base, bone },
    { shape: raisedRing(r * 0.948, 0.032, fine), at: [x - side * 0.172, y, 0], color: EDGE, bone },
    { shape: raisedRing(r * 0.811, 0.030, fine), at: [x + side * 0.254, y, 0], color: base, bone },
    { shape: raisedRing(r * 0.647, 0.021, fine), at: [x + side * 0.254, y, 0], color: base, bone },
    { shape: disc(r * 0.966, 0.030, fine), at: [x, y, 0], color: EDGE, bone },
    { shape: raisedRing(r * 0.965, 0.022, fine), at: [x + side * 0.072, y, 0], color: toasted, bone },
    { shape: raisedRing(r * 0.967, 0.020, fine), at: [x - side * 0.077, y, 0], color: base, bone },
  ];
  const scallops = fine ? 28 : 14;
  for (let i = 0; i < scallops; i++) {
    const a = (i + 0.5) * 2 * PI / scallops;
    p.push({ shape: crumbs, at: [x, y + r * 0.953 * cos(a), r * 0.953 * sin(a)],
      turn: [a, 0, 0], size: [0.216, 0.067, 0.125], color: i % 4 === 1 ? toasted : base, bone });
  }
  const petals = golden ? 7 : 6;
  for (let i = 0; i < petals; i++) {
    const a = i * 2 * PI / petals;
    p.push({ shape: crumbs, at: [x + side * 0.253, y + 0.49 * cos(a), 0.49 * sin(a)],
      turn: [a, 0, 0], size: [0.023, 0.30, 0.094], color: base, bone });
    p.push({ shape: crumbs, at: [x + side * 0.253, y + 1.09 * cos(a), 1.09 * sin(a)],
      size: [0.025, 0.044, 0.044], color: EDGE, bone });
  }
  p.push({ shape: disc(0.21, 0.05, fine), at: [x + side * 0.25, y, 0], color: base, bone });
  return p;
}

export const drawWafer = (fine: boolean, side: -1 | 1 = 1): BufferGeometry => piecesOf(waferPieces(fine, side));

function drawCream(fine: boolean): Piece[] {
  const cream = new SphereGeometry(1, fine ? 13 : 8, fine ? 9 : 6), p: Piece[] = [
    { shape: disc(1.09, 0.88, fine), at: [0, WAFER_Y, 0], color: CREAM, bone: J.cream },
    { shape: raisedRing(1.09, 0.07, fine), at: [0.18, WAFER_Y, 0], color: "#ffedc8", bone: J.cream },
    { shape: raisedRing(1.09, 0.08, fine), at: [-0.19, WAFER_Y, 0], color: "#f3c992", bone: J.cream },
  ];
  const n = fine ? 21 : 12;
  for (let i = 0; i < n; i++) {
    const a = 2 * PI * i / n, swirl = 0.09 * sin(a * 3.0);
    for (const s of [-1, 1]) {
      p.push({ shape: cream, at: [s * 0.27 + swirl, WAFER_Y + 1.04 * cos(a), 1.04 * sin(a)],
        turn: [a, 0, -0.25 * s], size: [0.23, 0.14, 0.20], color: s < 0 ? "#fff0cb" : CREAM, bone: J.cream });
    }
    p.push({ shape: cream, at: [swirl, WAFER_Y + 1.048 * cos(a), 1.048 * sin(a)],
      turn: [a, 0, -0.13], size: [0.09, 0.12, 0.19], color: JAM, bone: J.cream });
  }
  for (const s of [-1, 1] as const) {
    const x = s * WAFER_X, bone = s < 0 ? J.waferL : J.waferR;
    p.push({ shape: disc(1.17, 0.14, fine), at: [x - s * 0.27, WAFER_Y, 0], color: "#f6d8a6", bone });
    p.push({ shape: raisedRing(1.09, 0.091, fine), at: [x - s * 0.35, WAFER_Y, 0], color: "#ffe9bd", bone });
  }
  return p;
}

function star(): ShapeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.46 : 1;
    if (i === 0) s.moveTo(r * cos(a), r * sin(a));
    else s.lineTo(r * cos(a), r * sin(a));
  }
  s.closePath();
  return new ShapeGeometry(s);
}

function cape(): ShapeGeometry {
  const s = new Shape();
  s.moveTo(-0.41, 0.67);
  s.quadraticCurveTo(-0.66, 0.05, -0.92, -0.61);
  s.quadraticCurveTo(-0.36, -0.47, 0, -0.70);
  s.quadraticCurveTo(0.42, -0.47, 0.91, -0.56);
  s.quadraticCurveTo(0.54, 0.01, 0.41, 0.67);
  s.quadraticCurveTo(0.07, 0.49, -0.41, 0.67);
  return new ShapeGeometry(s, 9);
}

export function drawMasks(): BufferGeometry {
  const s = new Shape();
  s.moveTo(-0.53, 0.15);
  s.quadraticCurveTo(-0.24, 0.32, 0, 0.22);
  s.quadraticCurveTo(0.23, 0.32, 0.53, 0.15);
  s.quadraticCurveTo(0.36, -0.29, 0, -0.148);
  s.quadraticCurveTo(-0.36, -0.29, -0.53, 0.15);
  for (const x of [-0.184, 0.184]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.147, 0.164, 0, PI * 2, true);
    s.holes.push(hole);
  }
  const mask = new ShapeGeometry(s, 16);
  return piecesOf([
    { shape: mask, at: [-0.67, 1.99, 1.467], size: [0.96, 1, 1], color: "#573f68", bone: J.waferL },
    { shape: mask, at: [0.65, 1.96, 1.477], size: [0.99, 0.91, 1], color: "#75546d", bone: J.waferR },
  ]);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const crumb = ball(fine), limb = new CapsuleGeometry(0.113, 0.27, 4, fine ? 12 : 7);
  const p: Piece[] = [
    ...waferPieces(fine, -1, J.waferL, -WAFER_X, WAFER_Y),
    ...waferPieces(fine, 1, J.waferR, WAFER_X, WAFER_Y),
    ...drawCream(fine),
  ];
  for (const s of [-1, 1]) {
    const bone = s < 0 ? J.waferL : J.waferR, arm = s < 0 ? J.armL : J.armR, leg = s < 0 ? J.legL : J.legR;
    const x = s < 0 ? -0.67 : 0.65, toasted = s < 0 ? TOAST : "#bd784f";
    p.push(
      { shape: crumb, at: [x, 1.86, 1.20], size: [0.355, 0.53, 0.29], color: toasted, bone },
      { shape: crumb, at: [x + s * 0.244, 1.73, 1.407], size: [0.079, 0.05, 0.031], color: SUGAR, bone },
      { shape: crumb, at: [x - s * 0.237, 1.73, 1.421], size: [0.064, 0.044, 0.031], color: SUGAR, bone },
      { shape: crumb, at: [x, 1.80, 1.49], size: s < 0 ? [0.13, 0.115, 0.155] : [0.087, 0.065, 0.120], color: s < 0 ? "#d68954" : "#f0a073", bone },
      { shape: limb, at: [s * 1.029, 1.47, 0.49], turn: [-0.28, 0, s * 0.43], color: toasted, bone: arm },
      { shape: crumb, at: [s * 1.145, 1.28, 0.57], size: [0.15, 0.148, 0.146], color: CREAM, bone: arm },
      { shape: crumb, at: [s * 1.096, 1.34, 0.64], size: [0.088, 0.076, 0.089], color: "#ffebc3", bone: arm },
      { shape: limb, at: [s * 0.71, 0.31, 0.30], turn: [-0.25, 0, 0], color: toasted, bone: leg },
      { shape: crumb, at: [s * 0.73, 0.127, 0.45], size: [0.23, 0.125, 0.32], color: EDGE, bone: leg },
      { shape: crumb, at: [s * 0.73, 0.20, 0.51], size: [0.21, 0.113, 0.249], color: toasted, bone: leg },
      { shape: crumb, at: [s * 0.73, 0.25, 0.64], size: [0.14, 0.059, 0.09], color: CREAM, bone: leg },
    );
    if (s < 0) {
      p.push({ shape: crumb, at: [x - 0.105, 2.22, 1.235], size: [0.086, 0.186, 0.114], turn: [0, 0, -0.32], color: "#76432d", bone });
    } else {
      for (const i of [-1, 0, 1]) p.push({ shape: crumb, at: [x + i * 0.087, 2.24 + 0.018 * i, 1.311], size: [0.024, 0.023, 0.019], color: "#814834", bone });
      p.push({ shape: crumb, at: [x + 0.014, 1.68, 1.515], size: [0.044, 0.037, 0.028], color: "#ffd99a", bone });
    }
  }
  p.push(...face(fine).pieces);
  if (hero) {
    const sheet = cape();
    p.push(
      { shape: sheet, at: [0, 1.19, -1.27], turn: [-0.15, PI, 0], color: CAPE, bone: J.cape },
      { shape: sheet, at: [0, 1.19, -1.263], turn: [-0.15, 0, 0], color: "#da667d", bone: J.cape },
      { shape: crumb, at: [0, 1.29, 1.23], size: [0.20, 0.19, 0.09], color: CAPE, bone: J.cream },
      { shape: star(), at: [0, 1.29, 1.343], size: [0.15, 0.15, 1], color: GOLD, bone: J.cream },
    );
  }
  return piecesOf(p);
}
