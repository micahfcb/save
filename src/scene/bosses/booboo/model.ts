/** Boo-Boo Bear is a honey-colored stuffed toy. His face points along +z and his left paw is +x. */
import {
  CatmullRomCurve3, ExtrudeGeometry, Path, Shape, SphereGeometry, TubeGeometry, Vector3,
  type BufferGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, mask: 7, foreL: 8, foreR: 9, pawL: 10, pawR: 11, tipL: 12, tipR: 13 } as const;
export const JOINT = [
  [0, 1.15, 0], [0, 1.94, 0.06], [0.72, 1.73, 0.08], [-0.72, 1.73, 0.08],
  [0.51, 0.81, 0.06], [-0.51, 0.81, 0.06], [0, 1.74, -0.53], [0, 2.31, 0.63],
  [0.98, 1.31, 0.11], [-0.98, 1.31, 0.11], [1.04, 0.93, 0.22], [-1.04, 0.93, 0.22],
  [1.04, 0.93, 0.22], [-1.04, 0.93, 0.22],
] as const;
export const TALL = 3.01, JOINTS = JOINT.length + FACE;
/** The patches follow these bones in WOUNDS order. */
export const WOUND_BONES = [J.head, J.foreL, J.legR, J.body] as const;
export const EYES = [0, 2.32, 0.627] as const;
export const PLASTER_COLORS = ["#ed6f70", "#55bef3", "#ffc22d"] as const;
const HONEY = "#bd7b4d", EAR = "#e7ae8f", TUMMY = "#edc89a", CREAM = "#ffe4bd", INK = "#492d32", CAPE = "#53bdad";
const TAU = Math.PI * 2;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.194, apart: 0.292, long: 1.14, skin: HONEY,
  white: "#fff2dc", dark: "#4a2d34", brow: INK, mouth: { down: 0.412, wide: 0.245, out: 0.258, color: "#633346" }, fine,
});

export function bearMaterial() {
  const rig = jointed(JOINTS, { rim: 0.55, gloss: 0.12, tight: 12 });
  const base = rig.material.onBeforeCompile, key = rig.material.customProgramCacheKey;
  rig.material.customProgramCacheKey = () => `${key()} teddy`;
  rig.material.onBeforeCompile = (shader, renderer) => {
    base.call(rig.material, shader, renderer);
    const cloth = "varying vec3 vPlush; varying float vSoft;";
    shader.vertexShader = shader.vertexShader.replace("void main() {", `${cloth}
      void main() {
        vPlush = position;
        vSoft = 1. - step(${JOINT.length - 0.5}, aPiece.x);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `${cloth}\nvoid main() {`)
      .replace("float shine = ", `
        float loops = sin(dot(vPlush, vec3(140., 174., 67.))) * sin(dot(vPlush, vec3(99., -84., 146.)));
        float curled = sin(68. * vPlush.x + 85. * vPlush.y + 105. * vPlush.z + loops * 2.);
        float sharp = 1. - smoothstep(.2, 2.4, length(fwidth(vPlush)) * 145.);
        albedo *= 1. + vSoft * sharp * (.13 * loops + .075 * curled);
        float shine = `);
  };
  return rig;
}

function rounded(s: Shape, thickness: number, fine: boolean, seam = thickness * 0.55): ExtrudeGeometry {
  return new ExtrudeGeometry(s, {
    depth: thickness, bevelEnabled: true, bevelSize: seam, bevelThickness: thickness * 0.35,
    bevelSegments: fine ? 3 : 1, curveSegments: fine ? 14 : 8, steps: 1,
  });
}

function starShape(size: number): Shape {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5, r = i % 2 ? size * 0.53 : size;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return s;
}

function capsuleShape(width: number, height: number): Shape {
  const s = new Shape(), x = width / 2, y = height / 2;
  s.moveTo(-x + y, -y);
  s.lineTo(x - y, -y);
  s.quadraticCurveTo(x, -y, x, 0);
  s.quadraticCurveTo(x, y, x - y, y);
  s.lineTo(-x + y, y);
  s.quadraticCurveTo(-x, y, -x, 0);
  s.quadraticCurveTo(-x, -y, -x + y, -y);
  s.closePath();
  return s;
}

function plasterShape(index: number): Shape {
  if (index === 1) return capsuleShape(0.99, 0.43);
  if (index === 2) return starShape(0.47);
  const s = new Shape();
  s.absarc(0, 0, 0.37, 0, TAU, false);
  return s;
}

function seam(points: readonly (readonly [number, number, number])[], radius: number, fine: boolean): TubeGeometry {
  return new TubeGeometry(
    new CatmullRomCurve3(points.map(([x, y, z]) => new Vector3(x, y, z))),
    fine ? 17 : 9, radius, 5, false,
  );
}

function mask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.62, 0.18);
  s.quadraticCurveTo(-0.38, 0.31, 0, 0.16);
  s.quadraticCurveTo(0.38, 0.31, 0.62, 0.18);
  s.quadraticCurveTo(0.61, -0.26, 0.29, -0.24);
  s.quadraticCurveTo(0.12, -0.24, 0, -0.08);
  s.quadraticCurveTo(-0.12, -0.24, -0.29, -0.24);
  s.quadraticCurveTo(-0.61, -0.26, -0.62, 0.18);
  for (const x of [-0.292, 0.292]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.17, 0.197, 0, TAU, true);
    s.holes.push(hole);
  }
  return rounded(s, 0.044, fine, 0.015);
}

function cape(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.46, 1.77);
  s.quadraticCurveTo(-0.50, 1.27, -0.76, 0.37);
  s.quadraticCurveTo(-0.47, 0.19, -0.23, 0.35);
  s.quadraticCurveTo(0, 0.17, 0.23, 0.35);
  s.quadraticCurveTo(0.47, 0.19, 0.76, 0.37);
  s.quadraticCurveTo(0.50, 1.27, 0.46, 1.77);
  s.closePath();
  return rounded(s, 0.022, fine);
}

function nose(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, 0.09);
  s.bezierCurveTo(0.19, 0.12, 0.21, 0.033, 0.10, -0.05);
  s.quadraticCurveTo(0, -0.15, -0.10, -0.05);
  s.bezierCurveTo(-0.21, 0.033, -0.19, 0.12, 0, 0.09);
  return rounded(s, 0.037, fine, 0.028);
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const b = new SphereGeometry(1, fine ? 22 : 12, fine ? 15 : 8);
  const small = new SphereGeometry(1, fine ? 12 : 8, fine ? 8 : 5);
  const p: Piece[] = [
    { shape: b, at: [0, 1.16, 0], size: [0.94, 0.986, 0.64], color: HONEY, bone: J.body },
    { shape: b, at: [0, 1.14, 0.49], size: [0.67, 0.77, 0.333], color: TUMMY, bone: J.body },
    { shape: b, at: [0, 2.19, 0.031], size: [0.753, 0.646, 0.65], color: HONEY, bone: J.head },
    { shape: b, at: [0, 2.01, 0.58], size: [0.463, 0.296, 0.257], color: CREAM, bone: J.head },
    { shape: nose(fine), at: [0, 2.147, 0.811], color: INK, bone: J.head },
    { shape: small, at: [-0.047, 2.201, 0.879], size: [0.067, 0.02, 0.015], color: "#896164", bone: J.head },
    { shape: b, at: [0, 0.58, -0.57], size: [0.27, 0.27, 0.37], color: HONEY, bone: J.body },
  ];
  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, elbow = side > 0 ? J.foreL : J.foreR;
    const paw = side > 0 ? J.pawL : J.pawR, tip = side > 0 ? J.tipL : J.tipR;
    const leg = side > 0 ? J.legL : J.legR;
    p.push(
      { shape: b, at: [side * 0.652, 2.65, -0.047], size: [0.345, 0.36, 0.222], turn: [0, 0, side * -0.27], color: HONEY, bone: J.head },
      { shape: b, at: [side * 0.658, 2.61, 0.133], size: [0.244, 0.268, 0.102], turn: [0, 0, side * -0.27], color: EAR, bone: J.head },
      { shape: small, at: [side * 0.50, 2.045, 0.624], size: [0.106, 0.061, 0.03], color: "#d98980", bone: J.head },
      { shape: b, at: [side * 0.837, 1.57, 0.089], size: [0.295, 0.367, 0.30], turn: [0, 0, side * 0.48], color: HONEY, bone: arm },
      { shape: b, at: [side * 0.994, 1.219, 0.154], size: [0.329, 0.305, 0.315], turn: [0, 0, side * 0.13], color: HONEY, bone: elbow },
      { shape: b, at: [side * 1.041, 0.964, 0.199], size: [0.293, 0.279, 0.263], color: HONEY, bone: paw },
      { shape: small, at: [side * 1.029, 0.939, 0.431], size: [0.192, 0.167, 0.047], color: TUMMY, bone: paw },
      { shape: small, at: [side * 1.04, 0.694, 0.22], size: [0.082, 0.176, 0.085], color: HONEY, bone: tip },
      { shape: b, at: [side * 0.51, 0.57, 0.124], size: [0.382, 0.494, 0.382], color: HONEY, bone: leg },
      { shape: b, at: [side * 0.51, 0.213, 0.246], size: [0.41, 0.225, 0.481], color: HONEY, bone: leg },
      { shape: b, at: [side * 0.51, 0.197, 0.648], size: [0.296, 0.139, 0.088], color: TUMMY, bone: leg },
      { shape: seam([[side * 0.37, 0.327, 0.616], [side * 0.53, 0.363, 0.608], [side * 0.67, 0.329, 0.603]], 0.018, fine), color: "#98643c", bone: leg },
    );
    for (let i = 0; i < 3; i++) p.push({
      shape: small, at: [side * 0.51 + (i - 1) * 0.135, 0.282, 0.686], size: [0.041, 0.032, 0.021],
      color: "#d39b72", bone: leg,
    });
  }
  // Chocolate thread stitches together the light belly panel.
  const count = fine ? 23 : 13;
  for (let i = 0; i < count; i++) {
    const a = i * TAU / count, x = Math.sin(a) * 0.574, y = Math.cos(a) * 0.65;
    p.push({
      shape: small, at: [x, 1.14 + y, 0.657], turn: [0.14 * Math.cos(a), 0.23 * Math.sin(a), -a - 0.28],
      size: [0.038, 0.014, 0.019], color: "#ab765b", bone: J.body,
    });
  }
  p.push(...face(fine).pieces);
  if (hero) p.push(
    { shape: cape(fine), at: [0, 0, -0.63], color: CAPE, bone: J.cape },
    { shape: rounded(starShape(0.29), 0.027, fine), at: [0, 1.20, -0.68], turn: [0, Math.PI, 0], color: "#ffcf59", glow: 0.1, bone: J.cape },
    { shape: rounded(starShape(0.154), 0.027, fine), at: [0, 1.42, 0.814], color: "#ffcf59", glow: 0.07, bone: J.body },
    { shape: mask(fine), at: [0, EYES[1], 0.697], color: "#3f3a52", bone: J.mask },
  );
  return piecesOf(p);
}

/** Same size and color in the throw, on the bearing and on its floor mat. The face lies in the xy plane. */
export function drawPlaster(index: number, fine: boolean): BufferGeometry {
  const dots = new SphereGeometry(1, fine ? 10 : 7, fine ? 6 : 5), p: Piece[] = [
    { shape: rounded(plasterShape(index), 0.056, fine, 0.019), color: PLASTER_COLORS[index] },
    { shape: rounded(plasterShape(index), 0.012, fine, 0.012), at: [0, 0, 0.054], size: [0.88, 0.88, 1], color: PLASTER_COLORS[index], glow: 0.05 },
    { shape: rounded(capsuleShape(0.29, 0.20), 0.015, fine, 0.025), at: [0, 0, 0.080], turn: [0, 0, index === 1 ? 0 : Math.PI / 6], color: "#fff4db", glow: 0.08 },
  ];
  for (const side of [-1, 1]) for (const y of [-0.065, 0.065]) p.push({
    shape: dots, at: [side * (index === 1 ? 0.36 : 0.24), y, 0.077], size: [0.022, 0.018, 0.009],
    color: index === 2 ? "#bc7c29" : index === 1 ? "#277faa" : "#a94058",
  });
  return piecesOf(p);
}

/** A soft cloth appliqué in precisely the silhouette that covers it. */
export function drawWound(index: number, fine: boolean): BufferGeometry {
  const shade = ["#a34a55", "#246d97", "#aa6f25"];
  return piecesOf([
    { shape: rounded(plasterShape(index), 0.021, fine, 0.013), color: shade[index] },
    { shape: rounded(plasterShape(index), 0.011, fine, 0.009), at: [0, 0, 0.024], size: [0.78, 0.78, 1], color: PLASTER_COLORS[index], glow: 0.12 },
  ]);
}
