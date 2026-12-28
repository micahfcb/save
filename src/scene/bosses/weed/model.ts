/** Wally's bright, ragged dandelion crown grows above a stem, taproots and cleft leaves. He faces +z. */
import {
  CatmullRomCurve3, ExtrudeGeometry, Path, Shape, SphereGeometry, TubeGeometry, Vector3,
  type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, mask: 7, outer: 8, inner: 9, seed: 10 } as const;
export const JOINT = [
  [0, 0.81, 0.02], [0, 1.72, 0.02], [0.37, 1.38, 0.03], [-0.37, 1.35, 0.01],
  [0.26, 0.56, 0], [-0.26, 0.56, 0], [0, 1.57, -0.32], [0, 2.31, 0.56],
  [0, 2.19, -0.07], [0, 2.19, 0.14], [0, 2.23, -0.13],
] as const;
export const TALL = 3.27, JOINTS = JOINT.length + FACE;
export const EYES = [0, 2.30, 0.567] as const;
export const MOUTH = [0, 1.91, 0.685] as const;
export const MOSS = "#598d36", GRASS = "#78ac34", LIME = "#bad958", GOLD = "#ffbd34", PAPPUS = "#fffae3";
const SUN = "#df8b1c", CRUST = "#835734", FACE_COLOR = "#efa83a", INK = "#4f2d2b", TAU = Math.PI * 2;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.206, apart: 0.268, long: 1.09, skin: FACE_COLOR,
  white: "#fff9df", dark: "#563032", brow: INK, mouth: { down: EYES[1] - MOUTH[1], wide: 0.254, out: MOUTH[2] - EYES[2], color: "#78332b" }, fine,
});

type Point = readonly [number, number, number];

function brush(points: readonly Point[], radius: number, fine: boolean, length = fine ? 16 : 9): TubeGeometry {
  const curve = new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z)));
  return new TubeGeometry(curve, length, radius, fine ? 7 : 5, false);
}

function padded(shape: Shape, thickness: number, fine: boolean, edge = thickness * 0.36): ExtrudeGeometry {
  return new ExtrudeGeometry(shape, {
    depth: thickness, bevelEnabled: true, bevelThickness: thickness * 0.35, bevelSize: edge,
    bevelSegments: fine ? 2 : 1, curveSegments: fine ? 10 : 6, steps: 1,
  });
}

function petal(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.045, 0);
  s.quadraticCurveTo(-0.116, 0.32, -0.121, 0.65);
  s.quadraticCurveTo(-0.123, 0.75, -0.088, 0.82);
  s.lineTo(-0.057, 0.772);
  s.lineTo(-0.014, 0.837);
  s.lineTo(0.021, 0.782);
  s.lineTo(0.066, 0.828);
  s.quadraticCurveTo(0.112, 0.773, 0.115, 0.684);
  s.quadraticCurveTo(0.14, 0.36, 0.053, 0);
  s.closePath();
  return new ExtrudeGeometry(s, {
    depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.013,
    bevelSegments: 1, curveSegments: fine ? 6 : 4, steps: 1,
  });
}

/** A tooth-cut leaf with a bowed tip and a central vein when used by the hands. */
function leaf(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(-0.088, 0.17, -0.26, 0.20, -0.32, 0.31);
  s.lineTo(-0.172, 0.32); s.lineTo(-0.39, 0.54); s.lineTo(-0.168, 0.54);
  s.lineTo(-0.323, 0.72); s.lineTo(-0.126, 0.72);
  s.quadraticCurveTo(-0.145, 0.86, 0.035, 1.00);
  s.quadraticCurveTo(0.228, 0.86, 0.158, 0.72);
  s.lineTo(0.342, 0.74); s.lineTo(0.176, 0.55); s.lineTo(0.392, 0.54);
  s.lineTo(0.188, 0.32); s.lineTo(0.32, 0.28);
  s.quadraticCurveTo(0.17, 0.12, 0, 0); s.closePath();
  return padded(s, 0.049, fine, 0.022);
}

function star(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.127 : 0.255;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return padded(s, 0.025, fine, 0.014);
}

function cape(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.32, 1.60);
  s.quadraticCurveTo(-0.36, 1.1, -0.64, 0.26);
  s.quadraticCurveTo(-0.48, 0.14, -0.22, 0.24);
  s.quadraticCurveTo(0, 0.12, 0.23, 0.24);
  s.quadraticCurveTo(0.48, 0.14, 0.64, 0.26);
  s.quadraticCurveTo(0.36, 1.1, 0.32, 1.60);
  s.closePath();
  return padded(s, 0.022, fine);
}

function mask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.62, 0.16);
  s.quadraticCurveTo(-0.41, 0.29, 0, 0.16);
  s.quadraticCurveTo(0.41, 0.29, 0.62, 0.16);
  s.quadraticCurveTo(0.56, -0.24, 0.29, -0.25);
  s.quadraticCurveTo(0.12, -0.25, 0, -0.075);
  s.quadraticCurveTo(-0.12, -0.25, -0.29, -0.25);
  s.quadraticCurveTo(-0.56, -0.24, -0.62, 0.16);
  for (const x of [-0.268, 0.268]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.177, 0.185, 0, TAU, true);
    s.holes.push(hole);
  }
  return padded(s, 0.034, fine, 0.012);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 22 : 12, fine ? 15 : 9);
  const small = new SphereGeometry(1, fine ? 12 : 8, fine ? 8 : 5), blade = leaf(fine);
  const p: Piece[] = [
    { shape: brush([[-0.045, 0.32, 0.053], [0.15, 0.65, 0.046], [0.061, 1.28, 0.027], [0, 1.80, 0.06]], 0.25, fine), color: MOSS, bone: J.body },
    { shape: brush([[0, 0.37, 0.274], [0.19, 0.66, 0.278], [0.084, 1.25, 0.273], [0.017, 1.69, 0.267]], 0.026, fine), color: "#97bb45", bone: J.body },
    { shape: ball, at: [0, 1.66, 0.05], size: [0.448, 0.195, 0.318], color: GRASS, bone: J.body },
    { shape: blade, at: [0.25, 0.93, 0.1], turn: [-0.52, -0.28, -1.16], size: [0.62, 0.91, 1], color: "#70a938", bone: J.body },
    { shape: blade, at: [-0.17, 0.79, -0.04], turn: [-0.53, 0.39, 1.35], size: [0.55, 0.82, 1], color: "#83af48", bone: J.body },
    { shape: ball, at: [0, 2.17, 0.031], size: [0.665, 0.588, 0.578], color: SUN, bone: J.head },
    { shape: ball, at: [0, 2.14, 0.213], size: [0.574, 0.463, 0.421], color: FACE_COLOR, bone: J.head },
    { shape: ball, at: [0.046, 2.103, 0.655], size: [0.143, 0.093, 0.098], color: "#dc8331", bone: J.head },
    { shape: small, at: [0.126, 1.968, 0.679], size: [0.052, 0.087, 0.032], turn: [0, 0, -0.13], color: "#fff1cc", bone: J.head },
  ];
  const tuft = petal(fine), colors = ["#f6ac25", "#fcb132", "#ffcf45", "#de8318", "#ffdc61"];
  for (const ring of [0, 1]) {
    const count = fine ? (ring ? 24 : 19) : (ring ? 17 : 13);
    for (let i = 0; i < count; i++) {
      const a = (i + ring * 0.5) * TAU / count, drift = Math.sin(i * 6.4 + ring);
      const r = ring ? 0.387 : 0.437;
      p.push({
        shape: tuft, at: [Math.sin(a) * r, 2.16 + Math.cos(a) * r, ring ? 0.154 : -0.079],
        turn: [0.15 + drift * (ring ? 0.20 : 0.31), 0.2 * Math.cos(a + 0.86), -a + 0.07 * drift],
        size: [0.73 + 0.12 * drift, (ring ? 0.51 : 0.78) + 0.12 * drift, 1],
        color: colors[(i + ring * 2) % colors.length], bone: ring ? J.inner : J.outer,
      });
    }
  }
  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    p.push(
      { shape: brush([[0.32 * side, 1.38, 0.03], [0.60 * side, 1.18, 0.08], [0.87 * side, 1.06, 0.139]], 0.11, fine, 8), color: MOSS, bone: arm },
      { shape: blade, at: [0.78 * side, 1.09, 0.14], turn: [0.31, 0.22 * side, -side * 1.99], size: [0.51, 0.57, 0.90], color: side > 0 ? "#a1c346" : GRASS, bone: arm },
      { shape: brush([[0.80 * side, 1.094, 0.194], [1.06 * side, 0.983, 0.182], [1.25 * side, 0.895, 0.222]], 0.016, fine, 7), color: LIME, bone: arm },
      { shape: brush([[side * 0.22, 0.61, 0.012], [side * 0.33, 0.31, 0.062], [side * 0.34, 0.15, 0.174]], 0.131, fine, 8), color: "#6a7836", bone: leg },
      { shape: ball, at: [0.35 * side, 0.131, 0.22], size: [0.228, 0.128, 0.31], color: CRUST, bone: leg },
      { shape: blade, at: [side * 0.34, 0.133, 0.13], size: [0.38, 0.43, 1], turn: [1.19, 0, side * 0.16], color: GRASS, bone: leg },
    );
    for (let i = 0; i < 3; i++) p.push({
      shape: small, at: [side * (0.35 + i * 0.041), 2.075 - 0.028 * i, 0.539 - i * 0.024],
      size: [0.025, 0.020, 0.014], color: "#a86227", bone: J.head,
    });
  }

  // A few seed umbrellas linger behind his crown. They flutter separately when he blows.
  const filament = [[0, 0, 0], [0.028, 0.21, 0.012], [0, 0.39, 0]] as const;
  for (const [i, x, y, tilt] of [[0, -0.52, 2.64, 0.24], [1, 0.31, 2.77, -0.23], [2, 0.65, 2.52, -0.40]] as const) {
    p.push({ shape: brush(filament, 0.019, fine, 7), at: [x, y, -0.14], turn: [0.17, 0, tilt], color: PAPPUS, bone: J.seed });
    const top = [x - Math.sin(tilt) * 0.37, y + Math.cos(tilt) * 0.37, -0.078] as const;
    for (let j = 0; j < 6; j++) {
      const a = j * TAU / 6 + i * 0.4, r = (i === 1 ? 0.17 : 0.134);
      p.push({
        shape: brush([[0, 0, 0], [Math.sin(a) * r * 0.51, 0.028, Math.cos(a) * r * 0.51],
          [Math.sin(a) * r, 0.086, Math.cos(a) * r]], 0.011, fine, 5),
        at: top, color: j % 2 ? PAPPUS : "#f5ddaf", bone: J.seed,
      });
    }
    p.push({ shape: small, at: top, size: 0.036, color: "#fff7d5", glow: 0.07, bone: J.seed });
  }

  p.push(...face(fine).pieces);
  if (hero) p.push(
    { shape: cape(fine), at: [0, 0, -0.43], color: "#6556b8", bone: J.cape },
    { shape: star(fine), at: [0, 0.93, -0.48], turn: [0, Math.PI, 0], color: "#ffdc58", bone: J.cape },
    { shape: star(fine), at: [0.09, 1.39, 0.302], size: 0.46, color: "#ffdf61", glow: 0.09, bone: J.body },
    { shape: mask(fine), at: [0, EYES[1], 0.625], color: "#4b385f", bone: J.mask },
  );
  return piecesOf(p);
}

/** Brown seed, thin stem and its umbrella of cream pappus. Local origin is the seed itself. */
export function drawSeed(fine: boolean): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 16 : 9, fine ? 11 : 7);
  const p: Piece[] = [
    { shape: ball, at: [0, -0.127, 0], size: [0.126, 0.241, 0.101], turn: [0, 0, -0.19], color: "#a96643" },
    { shape: ball, at: [0.032, -0.148, 0.085], size: [0.036, 0.112, 0.016], color: "#deb66e" },
    { shape: brush([[0, 0.018, 0], [0.042, 0.35, 0.012], [0, 0.66, 0]], 0.021, fine, 12), color: "#f5d999" },
  ];
  const many = fine ? 14 : 8;
  for (let i = 0; i < many; i++) {
    const a = i * TAU / many, r = 0.36 + 0.047 * Math.cos(i * 4);
    p.push({
      shape: brush([[0, 0.66, 0], [Math.sin(a) * r * 0.52, 0.755, Math.cos(a) * r * 0.52],
        [Math.sin(a) * r, 0.87 + 0.038 * Math.sin(i * 4), Math.cos(a) * r]], 0.019, fine, 7),
      color: i % 3 ? PAPPUS : "#fff0c7", glow: 0.12,
    });
  }
  p.push({ shape: ball, at: [0, 0.673, 0], size: 0.052, color: "#fffcf0", glow: 0.13 });
  return piecesOf(p);
}

/** The seed power makes these little shoots spring out of the ground. */
export function drawSprout(fine: boolean): BufferGeometry {
  const sides = leaf(fine), ball = new SphereGeometry(1, fine ? 14 : 9, fine ? 9 : 6);
  const p: Piece[] = [
    { shape: brush([[0, 0, 0], [-0.053, 0.29, 0.018], [0.081, 0.68, 0.10], [0.05, 0.91, 0.08]], 0.067, fine), color: "#729d37" },
    { shape: sides, at: [-0.029, 0.35, 0.021], turn: [-0.76, 0.27, 1.03], size: [0.44, 0.61, 0.8], color: "#9ad049" },
    { shape: sides, at: [0.012, 0.52, 0.071], turn: [-0.48, -0.35, -1.11], size: [0.40, 0.58, 0.9], color: "#6fb63a" },
    { shape: ball, at: [0.05, 0.89, 0.08], size: [0.137, 0.176, 0.125], color: GOLD, glow: 0.15 },
    { shape: ball, at: [0.014, 0.957, 0.155], size: [0.055, 0.073, 0.045], color: "#ffdd80", glow: 0.07 },
  ];
  return piecesOf(p);
}
