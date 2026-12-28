/** Zippy is a sewn crocodile. Coordinates in meters, with his snout toward +Z. */
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, ConeGeometry, ExtrudeGeometry,
  Float32BufferAttribute, Matrix4, Shape, SphereGeometry, TorusGeometry,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { jointed, piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = { body: 0, head: 1, armL: 2, armR: 3, legL: 4, legR: 5, cape: 6, jaw: 7, tail: 8, tailTip: 9, pull: 10 } as const;
export const JOINT = [
  [0, 0.89, 0], [0, 1.81, 0.06], [0.63, 1.55, 0.04], [-0.63, 1.55, 0.04],
  [0.48, 0.63, 0], [-0.48, 0.63, 0], [0, 1.86, -0.48],
  [0, 2.11, 0.21], [0, 0.52, -0.48], [0, 0.3, -1.12], [0, 1.51, 0.74],
] as const;
export const TALL = 3.02;
export const JOINTS = JOINT.length + FACE;
export const FABRIC = {
  teal: "#31a89b", pale: "#92ddba", sea: "#237d83", dark: "#204b6a",
  denim: "#435d99", bias: "#536fa8", thread: "#c4fff2", belly: "#ffe08a",
  gold: "#ffa947", glint: "#fff2ba", coral: "#e96972", pink: "#e9a0ab",
};

export function face(fine = true) {
  const base = createFace({
    first: JOINT.length, at: [0, 2.64, 0.61], eye: 0.256, apart: 0.295, long: 1.13,
    skin: FABRIC.teal, dark: "#202038", brow: "#2a5464", white: "#fff8eb", fine,
  });
  const lowerBrow = new Matrix4().makeTranslation(0, -0.064, -0.06);
  return {
    // Keep both eyes, pupils, eyelids and brows. The snout supplies its own mouth.
    pieces: base.pieces.filter(({bone}) => bone !== undefined && bone < JOINT.length + 8),
    frame(...args: Parameters<typeof base.frame>) {
      base.frame(...args);
      for (const i of [JOINT.length + 6, JOINT.length + 7]) {
        args[0][i].multiply(lowerBrow);
      }
    },
  };
}

export function plushMaterial() {
  const rig = jointed(JOINTS, { rim: 0.56, gloss: 0.16, tight: 11 });
  const turned = { value: 0 }, compile = rig.material.onBeforeCompile;
  rig.material.customProgramCacheKey = () => "Zippy plush";
  rig.material.onBeforeCompile = (shader, renderer) => {
    compile.call(rig.material, shader, renderer);
    shader.uniforms.uZippyTurned = turned;
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "varying vec4 vZippyCloth;\nvoid main() {")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvZippyCloth = vec4(position, 1. - step(10.5, aPiece.x));");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying vec4 vZippyCloth;\nuniform float uZippyTurned;\nvoid main() {")
      .replace("//@surface", `
        vec3 fiberUv = vZippyCloth.xyz * vec3(91., 76., 83.);
        vec3 fiber = cos(fiberUv);
        vec3 fineWeave = vec3(fiber.x * fiber.y, fiber.y * fiber.z, fiber.x * fiber.z);
        float area = length(fwidth(fiberUv));
        float cloth = vZippyCloth.w * (1. - smoothstep(1.2, 3.7, area));
        albedo *= 1. + cloth * dot(fineWeave, vec3(.078));
        albedo = mix(albedo, albedo * vec3(.49, .41, .79) + vec3(.047, .04, .113), uZippyTurned * vZippyCloth.w * .78);
        shine *= mix(1.4, .76, vZippyCloth.w);
      `);
  };
  return { ...rig, turned };
}

type Point = [number, number, number];
function stitch(p: Piece[], shape: BufferGeometry, a: Point, b: Point, color: string, bone: number, width = 0.017): void {
  const [dx, dy, dz] = b.map((v, i) => v - a[i]);
  const long = Math.hypot(dx, dy, dz);
  p.push({
    shape, color, bone,
    at: a.map((v, i) => (v + b[i]) / 2) as Point,
    size: [width, width, long / 2 + width * 0.3],
    turn: [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0],
  });
}

function capeCloth(fine: boolean): BufferGeometry {
  const rows = fine ? 10 : 6, cols = fine ? 12 : 8, coords: number[] = [], indices: number[] = [];
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols * 2 - 1;
      coords.push(u * (0.46 + 0.25 * v), 1.83 - 1.12 * v + 0.14 * u * u * v, -0.4 - 0.4 * v + 0.065 * Math.cos(u * Math.PI * 2.5) * v);
      if (!col || !row) continue;
      const i = row * (cols + 1) + col, a = i - cols - 2, b = a + 1, c = i - 1;
      indices.push(a, b, c, b, i, c, c, b, a, c, i, b);
    }
  }
  const g = new BufferGeometry().setAttribute("position", new Float32BufferAttribute(coords, 3));
  g.setIndex(indices);
  const front = g.toNonIndexed();
  front.computeVertexNormals();
  g.dispose();
  return front;
}

function goldStar(): BufferGeometry {
  const outline = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI * (0.5 + i / 5), r = i % 2 ? 0.086 : 0.19;
    if (i) outline.lineTo(r * Math.cos(a), r * Math.sin(a));
    else outline.moveTo(r * Math.cos(a), r * Math.sin(a));
  }
  outline.closePath();
  const g = new ExtrudeGeometry(outline, { depth: 0.03, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -0.015);
  return g;
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const ball = new SphereGeometry(1, fine ? 32 : 18, fine ? 22 : 12);
  const dash = new SphereGeometry(1, fine ? 8 : 6, 4);
  const p: Piece[] = [];
  const plush = (at: Point, size: Point, color: string, bone: number, turn?: Point) => {
    p.push({ shape: ball, at, size, color, bone, turn });
  };

  plush([0, 1.05, -0.14], [0.81, 0.99, 0.66], FABRIC.teal, J.body);
  plush([0, 0.99, 0.18], [0.655, 0.836, 0.515], FABRIC.belly, J.body);
  plush([0, 1.12, -0.51], [0.67, 0.83, 0.36], FABRIC.sea, J.body);
  for (let i = 0; i < 32; i++) {
    const point = (a: number): Point => [0.607 * Math.cos(a), 0.99 + 0.771 * Math.sin(a), 0.383];
    stitch(p, dash, point(i * Math.PI / 16), point((i + 0.55) * Math.PI / 16), "#bb8f56", J.body, 0.014);
  }
  // Denim tape and little metal teeth sewn into his chest.
  const tooth = new BoxGeometry(1, 1, 1);
  for (let i = 0; i < 15; i++) {
    const y = 0.595 + i * 0.065, z = 0.194 + 0.517 * Math.sqrt(1 - ((y - 0.99) / 0.837) ** 2);
    p.push({ shape: tooth, at: [0, y, z], size: [0.127, 0.067, 0.028], color: FABRIC.dark, bone: J.body });
    p.push({ shape: tooth, at: [(i % 2 ? 1 : -1) * 0.016, y, z + 0.023], size: [0.093, 0.039, 0.036], color: i % 2 ? FABRIC.glint : "#de9961", bone: J.body });
  }
  plush([0, 1.524, 0.626], [0.11, 0.09, 0.058], "#b6683a", J.body);
  const pullRing = new TorusGeometry(1, 0.22, 8, fine ? 22 : 12);
  p.push({ shape: pullRing, at: [0, 1.4, 0.735], size: [0.078, 0.115, 0.055], color: FABRIC.gold, bone: J.pull });

  for (const side of [-1, 1]) {
    const arm = side > 0 ? J.armL : J.armR, leg = side > 0 ? J.legL : J.legR;
    plush([side * 0.73, 1.27, 0.085], [0.257, 0.468, 0.26], FABRIC.teal, arm, [0, 0, side * 0.37]);
    plush([side * 0.881, 0.987, 0.19], [0.252, 0.227, 0.257], FABRIC.pale, arm);
    plush([side * 0.47, 0.505, -0.01], [0.315, 0.43, 0.33], FABRIC.sea, leg);
    plush([side * 0.497, 0.233, 0.235], [0.346, 0.235, 0.465], FABRIC.teal, leg, [0, side * 0.12, 0]);
    for (let i = -1; i <= 1; i++) {
      plush([side * 0.5 + i * 0.151, 0.21, 0.561 - Math.abs(i) * 0.045], [0.097, 0.112, 0.123], FABRIC.pale, leg);
      plush([side * 0.88 + i * 0.103, 0.9, 0.352 - Math.abs(i) * 0.024], [0.073, 0.088, 0.086], FABRIC.sea, arm);
    }
  }

  plush([0, 0.456, -0.85], [0.413, 0.35, 0.74], FABRIC.sea, J.tail, [-0.24, 0, 0]);
  plush([0, 0.281, -1.4], [0.26, 0.224, 0.59], FABRIC.teal, J.tailTip, [-0.08, 0, 0]);
  plush([0, 0.24, -1.82], [0.152, 0.156, 0.258], FABRIC.pale, J.tailTip);
  const spike = new ConeGeometry(1, 1, fine ? 12 : 7);
  for (const [z, y, s, bone] of [[-0.59, 0.83, 0.97, J.tail], [-0.91, 0.751, 0.86, J.tail], [-1.23, 0.635, 0.72, J.tailTip], [-1.51, 0.535, 0.58, J.tailTip]]) {
    p.push({ shape: spike, at: [0, y, z], size: [0.14 * s, 0.29 * s, 0.183 * s], turn: [-0.22, 0, 0], color: FABRIC.belly, bone });
  }
  // A diagonal denim repair has big stitches near the seam.
  plush([0.383, 1.146, -0.643], [0.244, 0.292, 0.077], FABRIC.denim, J.body, [-0.08, -0.5, -0.35]);
  for (let i = 0; i < 12; i++) {
    const at = (a: number): Point => [0.383 + 0.191 * Math.cos(a), 1.146 + 0.231 * Math.sin(a), -0.696 - 0.095 * Math.cos(a)];
    stitch(p, dash, at(i * Math.PI / 6), at((i + 0.58) * Math.PI / 6), FABRIC.thread, J.body, 0.013);
  }

  plush([0, 2.296, 0.032], [0.742, 0.583, 0.63], FABRIC.teal, J.head);
  plush([0, 2.244, 0.828], [0.655, 0.333, 0.81], FABRIC.teal, J.head, [-0.094, 0, 0]);
  plush([0, 2.336, 1.26], [0.52, 0.255, 0.39], FABRIC.pale, J.head);
  plush([0, 1.99, 0.512], [0.504, 0.276, 0.375], "#58334e", J.head);
  plush([0, 2.076, 0.859], [0.592, 0.095, 0.757], "#633b55", J.head);
  plush([0, 1.996, 0.884], [0.586, 0.157, 0.727], FABRIC.belly, J.jaw, [-0.07, 0, 0]);
  plush([0, 2.076, 0.936], [0.512, 0.046, 0.634], "#854666", J.jaw);
  plush([0, 2.107, 1.207], [0.288, 0.047, 0.293], FABRIC.pink, J.jaw);
  const rumpEar = new CapsuleGeometry(0.165, 0.12, 4, fine ? 12 : 8);
  for (const side of [-1, 1]) {
    plush([side * 0.295, 2.622, 0.422], [0.326, 0.391, 0.313], FABRIC.teal, J.head);
    p.push({ shape: rumpEar, at: [side * 0.49, 2.75, -0.223], turn: [0.54, 0, side * -0.43], color: FABRIC.sea, bone: J.head });
    plush([side * 0.251, 2.521, 1.429], [0.105, 0.036, 0.078], FABRIC.dark, J.head, [0.15, side * 0.2, side * 0.08]);
    plush([side * 0.582, 2.299, 0.723], [0.071, 0.109, 0.184], FABRIC.pink, J.head, [-0.05, side * 0.12, 0]);
    for (let i = 0; i < 3; i++) {
      plush([side * (0.605 - 0.019 * i), 2.322 + 0.022 * (i % 2), 0.948 + i * 0.135], [0.032, 0.027, 0.033], FABRIC.sea, J.head);
    }
    for (const [x, z, size] of [[0.528, 0.899, 0.083], [0.419, 1.299, 0.098]]) {
      p.push({ shape: spike, at: [side * x, 2.046, z], size: [size, size * 2, size * 0.85], turn: [0, 0, Math.PI + side * 0.08], color: "#fff6d9", bone: J.head });
    }
  }
  // Cloth piping and embroidery across the top of the snout.
  for (let i = 0; i < 7; i++) {
    const at = (a: number): Point => [Math.sin(a) * 0.5, 2.553 - 0.087 * Math.sin(a) ** 2, 1.222 + 0.258 * Math.cos(a)];
    stitch(p, dash, at(-1.2 + i * 0.4), at(-0.99 + i * 0.4), "#deffdc", J.head, 0.014);
  }
  p.push(...face(fine).pieces);

  if (hero) {
    p.push({ shape: capeCloth(fine), color: "#da4f73", bone: J.cape });
    p.push({ shape: goldStar(), at: [0, 1.18, -0.689], color: FABRIC.belly, bone: J.cape });
    plush([0, 1.804, 0.45], [0.295, 0.048, 0.07], "#d84d69", J.body);
    plush([0, 1.805, 0.514], [0.086, 0.076, 0.056], FABRIC.gold, J.body);
  }
  return piecesOf(p);
}

/** The bandit eye mask snaps on when the hero is turned. */
export function drawMask(fine: boolean): BufferGeometry {
  const ring = new TorusGeometry(1, 0.16, 8, fine ? 28 : 16);
  const pad = new SphereGeometry(1, fine ? 20 : 12, 10), color = "#302450", bits: Piece[] = [];
  for (const side of [-1, 1]) {
    bits.push(
      { shape: ring, at: [0.288 * side, 2.63, 0.729], size: [0.247, 0.278, 0.19], turn: [0, side * 0.21, side * -0.11], color, bone: J.head },
      { shape: pad, at: [0.512 * side, 2.625, 0.565], size: [0.15, 0.093, 0.196], turn: [0, side * 0.34, 0], color, bone: J.head },
    );
  }
  bits.push({ shape: pad, at: [0, 2.618, 0.752], size: [0.131, 0.068, 0.056], color, bone: J.head });
  return piecesOf(bits);
}
