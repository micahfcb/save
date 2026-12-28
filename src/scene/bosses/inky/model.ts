/** Inky is a fountain pen with a split nib, an enamel barrel, and a glowing ink window. He faces +z. */
import {
  BoxGeometry, CapsuleGeometry, CatmullRomCurve3, ExtrudeGeometry, LatheGeometry, Path, Shape, SphereGeometry,
  TorusGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, mask: 7 } as const;
export const JOINT = [
  [0, 0.85, 0], [0, 1.62, 0], [0.49, 1.40, 0], [-0.49, 1.40, 0],
  [0.35, 0.64, 0], [-0.35, 0.64, 0], [0, 1.64, -0.36], [0, 2.05, 0.49],
] as const;
export const TALL = 2.82;
export const JOINTS = JOINT.length + FACE;

export const INK_MINT = "#53ffcf", INK_PINK = "#ff518f", INK_VIOLET = "#ad52f6";
const BARREL = "#6239a4", CAP = "#7242bc", SHADE = "#251836", LIGHT = "#f5e4ff", STEEL = "#abc2d1";
const EYES = [0, 2.05, 0.47] as const;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.205, apart: 0.232, long: 1.14, skin: CAP,
  white: "#fff2e9", dark: "#21152e", brow: SHADE, mouth: { down: 0.34, wide: 0.16, out: 0.025, color: "#391941" }, fine,
});

function lathe(points: readonly (readonly [number, number])[], n: number): LatheGeometry {
  return new LatheGeometry(points.map(([r, y]) => new Vector2(r, y)), n);
}

function tube(points: readonly (readonly [number, number, number])[], radius: number, n: number): TubeGeometry {
  const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
  return new TubeGeometry(curve, n, radius, 6, false);
}

function nib(side: number): ExtrudeGeometry {
  const blade = new Shape();
  blade.moveTo(side * 0.018, 0.115);
  blade.bezierCurveTo(side * 0.075, 0.216, side * 0.365, 0.52, side * 0.376, 0.675);
  blade.quadraticCurveTo(side * 0.382, 0.82, side * 0.29, 0.88);
  blade.lineTo(side * 0.018, 0.88);
  blade.closePath();
  return new ExtrudeGeometry(blade, { depth: 0.105, bevelSize: 0.014, bevelThickness: 0.022, bevelSegments: 2, curveSegments: 10, steps: 1 });
}

function capeShape(): ExtrudeGeometry {
  const cloth = new Shape();
  cloth.moveTo(-0.35, 1.64);
  cloth.quadraticCurveTo(-0.37, 1.04, -0.69, 0.38);
  cloth.quadraticCurveTo(-0.45, 0.17, -0.24, 0.34);
  cloth.quadraticCurveTo(0, 0.14, 0.19, 0.34);
  cloth.quadraticCurveTo(0.48, 0.18, 0.69, 0.38);
  cloth.quadraticCurveTo(0.37, 1.04, 0.35, 1.64);
  cloth.closePath();
  return new ExtrudeGeometry(cloth, { depth: 0.018, bevelSize: 0.017, bevelThickness: 0.02, bevelSegments: 1, curveSegments: 8 });
}

function star(radius: number): ExtrudeGeometry {
  const shape = new Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI * i / 5, r = radius * (i % 2 ? 0.47 : 1);
    const x = Math.sin(angle) * r, y = Math.cos(angle) * r;
    if (i) shape.lineTo(x, y);
    else shape.moveTo(x, y);
  }
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth: 0.026, bevelSize: 0.013, bevelThickness: 0.015, bevelSegments: 1 });
}

function mask(): ExtrudeGeometry {
  const shape = new Shape();
  shape.moveTo(-0.59, 0.19);
  shape.quadraticCurveTo(-0.29, 0.33, 0, 0.18);
  shape.quadraticCurveTo(0.29, 0.33, 0.59, 0.19);
  shape.quadraticCurveTo(0.55, -0.24, 0.31, -0.25);
  shape.quadraticCurveTo(0.12, -0.25, 0, -0.09);
  shape.quadraticCurveTo(-0.12, -0.25, -0.31, -0.25);
  shape.quadraticCurveTo(-0.55, -0.24, -0.59, 0.19);
  for (const s of [-1, 1]) {
    const hole = new Path();
    hole.absellipse(s * 0.24, 0, 0.172, 0.197, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  return new ExtrudeGeometry(shape, { depth: 0.025, bevelSize: 0.014, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 10 });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const round = fine ? 28 : 16, ball = new SphereGeometry(1, fine ? 20 : 11, fine ? 12 : 7), p: Piece[] = [];
  const spin = (points: readonly (readonly [number, number])[], color: string, bone: number, glow = 0) => {
    p.push({ shape: lathe(points, round), size: [1, 1, 0.85], color, bone, glow });
  };
  const halo = (y: number, r: number, wall: number, color: string, bone: number, glow = 0) => {
    p.push({ shape: new TorusGeometry(r, wall, 6, round), at: [0, y, 0], turn: [Math.PI / 2, 0, 0], size: [1, 0.85, 1], color, bone, glow });
  };

  // The two metal tines leave a seam from the point to the black breather hole.
  p.push(
    { shape: nib(-1), at: [0, 0, 0.16], color: STEEL, bone: J.body },
    { shape: nib(1), at: [0, 0, 0.16], color: LIGHT, bone: J.body },
    { shape: ball, at: [0, 0.57, 0.286], size: [0.077, 0.085, 0.017], color: SHADE, bone: J.body },
    { shape: ball, at: [0, 0.15, 0.207], size: [0.05, 0.081, 0.05], color: INK_MINT, glow: 0.57, bone: J.body },
  );
  spin([[0.03, 0.23], [0.14, 0.35], [0.29, 0.62], [0.30, 0.83]], SHADE, J.body);
  spin([[0.28, 0.68], [0.37, 0.72], [0.43, 0.80], [0.46, 1.12], [0.55, 1.44], [0.53, 1.65], [0.43, 1.73]], BARREL, J.body);
  halo(0.80, 0.408, 0.037, STEEL, J.body);
  halo(0.88, 0.431, 0.016, INK_MINT, J.body, 0.72);
  halo(1.55, 0.54, 0.028, INK_PINK, J.body, 0.4);
  halo(1.60, 0.532, 0.018, LIGHT, J.body);

  // The luminous reservoir is a rounded window set into the front of the barrel.
  const pane = new CapsuleGeometry(0.14, 0.32, 5, fine ? 14 : 9);
  p.push(
    { shape: pane, at: [0, 1.19, 0.414], size: [1.23, 1.08, 0.30], color: SHADE, bone: J.body },
    { shape: pane, at: [0, 1.17, 0.454], size: [0.78, 0.78, 0.16], color: INK_MINT, glow: 0.50, bone: J.body },
    { shape: ball, at: [-0.033, 1.30, 0.481], size: [0.022, 0.115, 0.011], color: "#e8ffff", glow: 0.26, bone: J.body },
  );
  for (const y of [1.04, 1.15, 1.26]) p.push({
    shape: new BoxGeometry(0.045, 0.018, 0.015), at: [0.083, y, 0.473], color: SHADE, bone: J.body,
  });

  // Cap, finial and the bent clip that gives him his silhouette in profile.
  spin([[0.42, 1.54], [0.53, 1.61], [0.59, 1.75], [0.60, 2.09], [0.57, 2.37], [0.51, 2.56], [0.30, 2.67], [0.08, 2.69], [0, 2.69]], CAP, J.head);
  halo(2.49, 0.535, 0.026, STEEL, J.head);
  halo(2.55, 0.49, 0.018, INK_MINT, J.head, 0.64);
  p.push(
    { shape: ball, at: [0, 2.67, 0], size: [0.18, 0.15, 0.16], color: INK_PINK, glow: 0.48, bone: J.head },
    { shape: ball, at: [-0.052, 2.746, 0.067], size: [0.041, 0.025, 0.02], color: LIGHT, glow: 0.15, bone: J.head },
    { shape: tube([[0.47, 2.56, 0.17], [0.67, 2.45, 0.22], [0.65, 2.19, 0.27], [0.68, 1.89, 0.30], [0.62, 1.79, 0.30]], 0.068, fine ? 22 : 12), color: STEEL, bone: J.head },
    { shape: tube([[0.667, 2.42, 0.275], [0.662, 2.22, 0.329], [0.675, 1.98, 0.347]], 0.026, 10), color: INK_MINT, glow: 0.55, bone: J.head },
  );

  for (const s of [-1, 1]) {
    const arm = s === 1 ? J.armL : J.armR, leg = s === 1 ? J.legL : J.legR;
    p.push(
      { shape: ball, at: [0.48 * s, 1.40, 0], size: [0.14, 0.14, 0.13], color: INK_PINK, bone: J.body },
      { shape: tube([[0.49 * s, 1.40, 0], [0.67 * s, 1.28, 0], [0.75 * s, 1.07, 0.025], [0.81 * s, 0.91, 0.075]], 0.088, fine ? 14 : 8), color: BARREL, bone: arm },
      { shape: ball, at: [0.81 * s, 0.91, 0.075], size: [0.13, 0.085, 0.11], color: INK_MINT, glow: 0.45, bone: arm },
      { shape: ball, at: [0.83 * s, 0.77, 0.08], size: [0.177, 0.155, 0.13], color: LIGHT, bone: arm },
      { shape: ball, at: [0.72 * s, 0.79, 0.13], size: [0.08, 0.115, 0.088], color: LIGHT, bone: arm },
      { shape: ball, at: [0.35 * s, 0.46, -0.10], size: [0.119, 0.29, 0.12], color: BARREL, bone: leg },
      { shape: ball, at: [0.39 * s, 0.19, 0.03], size: [0.201, 0.164, 0.26], color: INK_VIOLET, bone: leg },
      { shape: ball, at: [0.39 * s, 0.078, 0.075], size: [0.21, 0.06, 0.274], color: INK_MINT, glow: 0.38, bone: leg },
      { shape: ball, at: [0.39 * s, 0.143, 0.263], size: [0.159, 0.084, 0.092], color: LIGHT, bone: leg },
    );
  }
  p.push(...face(fine).pieces);
  if (hero) {
    p.push(
      { shape: capeShape(), at: [0, 0, -0.42], color: "#c03f97", bone: J.cape },
      { shape: star(0.265), at: [0, 0.95, -0.47], turn: [0, Math.PI, 0], color: "#ffcb55", bone: J.cape },
      { shape: mask(), at: [0, EYES[1], 0.544], color: "#2c163c", bone: J.mask },
      { shape: tube([[0, 2.16, -0.49], [-0.23, 2.01, -0.62], [-0.42, 1.92, -0.64]], 0.05, 10), color: "#2c163c", bone: J.mask },
    );
    for (const s of [-1, 1]) p.push({ shape: ball, at: [0.485 * s, 2.15, 0.568], size: [0.037, 0.037, 0.024], color: INK_PINK, glow: 0.42, bone: J.mask });
  }
  return piecesOf(p);
}
