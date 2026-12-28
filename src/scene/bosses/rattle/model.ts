/** Rattle is a stuffed velvet shark. His snout points along +z and his left fin extends to +x. */
import {
  BufferAttribute, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, ExtrudeGeometry, Path, Shape,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, tail: 4, dorsal: 5, cape: 6, mask: 7 } as const;
export const JOINT = [
  [0, 1.00, -0.20], [0, 1.26, 1.01], [0.72, 0.94, 0.37], [-0.72, 0.94, 0.37],
  [0, 1.05, -1.62], [0, 1.62, -0.71], [0, 1.38, -0.39], [0, 1.38, 1.22],
] as const;
export const TALL = 2.56, JOINTS = JOINT.length + FACE;
export const TOY_CORAL = "#ff546d", TOY_GOLD = "#ffca50";
const VELVET = "#8198aa", FIN = "#628195", BELLY = "#e1dcd0", INK = "#243246", SEAM = "#bdd0d5";
const EYES = [0, 1.40, 1.33] as const;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.225, apart: 0.388, long: 1.10, skin: VELVET,
  white: "#fcf1dd", dark: "#23324a", brow: INK, mouth: { down: 0.45, wide: 0.38, out: 0.240, color: "#4a2135" }, fine,
});

/** Show the rounded nap on the shark while the stitched seams remain part of the geometry. */
export function sharkMaterial() {
  const rig = jointed(JOINTS, { rim: 0.62, gloss: 0.11, tight: 14 });
  const base = rig.material.onBeforeCompile, key = rig.material.customProgramCacheKey;
  rig.material.customProgramCacheKey = () => `${key()} velvet`;
  rig.material.onBeforeCompile = (shader, renderer) => {
    base.call(rig.material, shader, renderer);
    const nap = "varying vec3 vNap; varying float vFabric;";
    shader.vertexShader = shader.vertexShader.replace("void main() {", `${nap}
      void main() {
        vNap = position;
        vFabric = 1. - step(${JOINT.length - 0.5}, aPiece.x);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `${nap}\nvoid main() {`)
      .replace("float shine = ", `
        float yarn = sin(vNap.x * 165. + vNap.z * 31.) * sin(vNap.y * 194. - vNap.z * 52.);
        float fleck = sin(dot(vNap, vec3(84., 126., 174.)));
        float cloth = vFabric * (1. - smoothstep(.18, 2.7, length(fwidth(vNap)) * 140.));
        albedo *= 1. + cloth * (.08 * yarn + .07 * fleck);
        float shine = `);
  };
  return rig;
}

/** Longitudinal body sections: depth, width, height and middle above the sand. */
const SILHOUETTE = [
  [-2.07, 0.07, 0.11, 1.05], [-1.78, 0.24, 0.28, 1.05], [-1.28, 0.51, 0.49, 1.09],
  [-0.74, 0.79, 0.67, 1.12], [-0.19, 0.94, 0.78, 1.12], [0.36, 1.02, 0.77, 1.10],
  [0.84, 0.93, 0.65, 1.06], [1.18, 0.73, 0.52, 1.01], [1.47, 0.47, 0.33, 0.98], [1.57, 0.026, 0.034, 0.97],
] as const;
const TAU = Math.PI * 2, SEAM_ANGLE = 2.10;

function bodyPoint(u: number, angle: number): [number, number, number] {
  const n = SILHOUETTE.length, i = Math.min(n - 2, Math.floor(u)), k = u - i;
  const a = SILHOUETTE[Math.max(0, i - 1)], b = SILHOUETTE[i], c = SILHOUETTE[i + 1], d = SILHOUETTE[Math.min(n - 1, i + 2)];
  const blend = (j: 1 | 2 | 3) => (
    2 * b[j] + (-a[j] + c[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k +
    (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * k * k * k
  ) * 0.5;
  return [Math.sin(angle) * blend(1), blend(3) + Math.cos(angle) * blend(2), b[0] + (c[0] - b[0]) * k];
}

function barrel(from: number, to: number, around: number, along: number): BufferGeometry {
  const position: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const u = i / along * (SILHOUETTE.length - 1);
    for (let j = 0; j <= around; j++) position.push(...bodyPoint(u, from + (to - from) * j / around));
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {
    const a = i * (around + 1) + j, b = a + around + 1;
    index.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  out.setIndex(index);
  out.computeVertexNormals();
  return out;
}

function thread(points: readonly (readonly [number, number, number])[], radius: number, segments: number): TubeGeometry {
  return new TubeGeometry(new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))), segments, radius, 5, false);
}

function puff(shape: Shape, thick: number, fine: boolean): ExtrudeGeometry {
  return new ExtrudeGeometry(shape, {
    depth: thick, bevelEnabled: true, bevelSize: thick * 0.68, bevelThickness: thick * 0.5,
    bevelSegments: fine ? 3 : 2, curveSegments: fine ? 12 : 7, steps: 1,
  });
}

function sideFin(side: number, fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, 0.24);
  s.bezierCurveTo(0.40 * side, 0.21, 0.91 * side, -0.20, 1.04 * side, -0.53);
  s.quadraticCurveTo(1.08 * side, -0.70, 0.84 * side, -0.65);
  s.bezierCurveTo(0.56 * side, -0.59, 0.16 * side, -0.38, 0, -0.24);
  s.closePath();
  return puff(s, 0.11, fine);
}

function dorsal(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.72, 0);
  s.quadraticCurveTo(-0.50, 0.39, -0.50, 0.77);
  s.quadraticCurveTo(-0.53, 0.91, -0.37, 0.85);
  s.quadraticCurveTo(0.28, 0.66, 0.68, 0);
  s.closePath();
  return puff(s, 0.13, fine);
}

function tail(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0.17, 0.12);
  s.quadraticCurveTo(-0.14, 0.40, -0.57, 0.73);
  s.quadraticCurveTo(-0.74, 0.85, -0.75, 0.66);
  s.quadraticCurveTo(-0.74, 0.28, -0.55, -0.03);
  s.quadraticCurveTo(-0.70, -0.27, -0.74, -0.53);
  s.quadraticCurveTo(-0.76, -0.67, -0.60, -0.62);
  s.quadraticCurveTo(-0.14, -0.34, 0.19, -0.14);
  s.closePath();
  return puff(s, 0.122, fine);
}

function badge(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? 0.119 : 0.24;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return puff(s, 0.033, fine);
}

function mask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.72, 0.19);
  s.quadraticCurveTo(-0.38, 0.39, 0, 0.22);
  s.quadraticCurveTo(0.38, 0.39, 0.72, 0.19);
  s.quadraticCurveTo(0.71, -0.29, 0.36, -0.25);
  s.quadraticCurveTo(0.14, -0.27, 0, -0.1);
  s.quadraticCurveTo(-0.14, -0.27, -0.36, -0.25);
  s.quadraticCurveTo(-0.71, -0.29, -0.72, 0.19);
  for (const x of [-0.388, 0.388]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.191, 0.194, 0, TAU, true);
    s.holes.push(hole);
  }
  return puff(s, 0.04, fine);
}

/** A cape that trails below the tail without hiding the dorsal fin. */
function cape(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.37, 0);
  s.quadraticCurveTo(-0.47, -0.60, -0.85, -1.83);
  s.quadraticCurveTo(-0.63, -1.96, -0.37, -1.79);
  s.quadraticCurveTo(0, -2.06, 0.37, -1.79);
  s.quadraticCurveTo(0.63, -1.96, 0.85, -1.83);
  s.quadraticCurveTo(0.47, -0.60, 0.37, 0);
  s.closePath();
  return puff(s, 0.026, fine);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const n = fine ? 34 : 18, ball = new SphereGeometry(1, fine ? 18 : 11, fine ? 13 : 7);
  const stitch = new SphereGeometry(1, 8, 5);
  const p: Piece[] = [
    { shape: barrel(-SEAM_ANGLE, SEAM_ANGLE, n, n), color: VELVET, bone: J.body },
    { shape: barrel(SEAM_ANGLE, TAU - SEAM_ANGLE, n - 6, n), color: BELLY, bone: J.body },
    { shape: dorsal(fine), at: [0.067, 1.60, -0.68], turn: [0, -Math.PI / 2, 0], color: FIN, bone: J.dorsal },
    { shape: tail(fine), at: [0.064, 1.03, -2.04], turn: [0, -Math.PI / 2, 0], color: FIN, bone: J.tail },
    { shape: ball, at: [0, 0.787, 1.17], size: [0.69, 0.33, 0.376], color: BELLY, bone: J.body },
    { shape: ball, at: [0, 1.056, 1.51], size: [0.42, 0.19, 0.14], color: VELVET, bone: J.head },
  ];
  // Contrasting stitches pull the two velvet panels together just under his fins.
  for (const side of [-1, 1]) {
    const bone = side === 1 ? J.armL : J.armR;
    p.push({ shape: sideFin(side, fine), at: [0.71 * side, 0.975, 0.40], turn: [Math.PI / 2, 0, 0], color: FIN, bone });
    const stitches = fine ? 18 : 10;
    for (let i = 0; i < stitches; i++) {
      const u = 0.48 + i * (SILHOUETTE.length - 2.18) / (stitches - 1);
      const [x, y, z] = bodyPoint(u, side * SEAM_ANGLE);
      p.push({ shape: stitch, at: [x + side * 0.013, y - 0.015, z], size: [0.02, 0.041, 0.013], turn: [0.57, 0, -0.65 * side], color: SEAM, bone: J.body });
    }
    p.push({ shape: thread([[0.83 * side, 1.018, 0.58], [1.15 * side, 1.024, 0.47], [1.48 * side, 1.007, 0.23], [1.66 * side, 0.998, -0.06]], 0.018, fine ? 18 : 9), color: SEAM, bone });

    for (let i = 0; i < 3; i++) {
      const z = 0.39 - i * 0.19, x = (1.024 - i * 0.021) * side;
      p.push({ shape: thread([[x * 0.95, 1.37, z + 0.025], [x, 1.22, z], [x * 0.97, 1.06, z + 0.05]], 0.022, 7), color: "#455d71", bone: J.body });
    }
    p.push(
      { shape: ball, at: [0.31 * side, 0.947, 1.563], size: [0.069, 0.102, 0.043], turn: [0, 0, side * 0.14], color: "#fef1dc", bone: J.head },
      { shape: ball, at: [0.52 * side, 1.10, 1.411], size: [0.107, 0.06, 0.027], color: "#b18e99", bone: J.head },
    );
  }
  p.push(...face(fine).pieces);
  if (hero) p.push(
    { shape: cape(fine), at: [0, 1.05, 0.05], turn: [1.36, 0, 0], color: "#1faabb", bone: J.cape },
    { shape: badge(fine), at: [0, 0.759, 1.556], color: TOY_GOLD, glow: 0.13, bone: J.body },
    { shape: mask(fine), at: [0, EYES[1], 1.384], color: "#27384f", bone: J.mask },
  );
  return piecesOf(p);
}

/** Coral pink rattle with a golden handle, centered at its head for spins and tosses. */
export function drawToy(fine: boolean): BufferGeometry {
  const n = fine ? 26 : 14, ball = new SphereGeometry(1, n, fine ? 16 : 9);
  const p: Piece[] = [
    { shape: ball, size: [0.46, 0.47, 0.45], color: TOY_CORAL },
    { shape: new TorusGeometry(0.425, 0.053, 8, n), turn: [Math.PI / 2, 0, 0], color: TOY_GOLD, glow: 0.07 },
    { shape: new CapsuleGeometry(0.113, 0.42, 4, n), at: [0, -0.49, 0], color: TOY_GOLD },
    { shape: new TorusGeometry(0.171, 0.063, 8, n), at: [0, -0.735, 0], color: TOY_GOLD },
    { shape: ball, at: [-0.11, 0.26, 0.358], size: [0.105, 0.057, 0.023], turn: [0, 0, 0.35], color: "#ffece4", glow: 0.12 },
  ];
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    p.push({ shape: ball, at: [Math.cos(a) * 0.344, 0.29, Math.sin(a) * 0.344], size: 0.069, color: "#cd3656" });
  }
  return piecesOf(p);
}
