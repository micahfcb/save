/** Jumbo is a soft-edged toy jet, with a crescent tail badge and working undercarriage. The nose is +z. */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry,
  Path, Shape, SphereGeometry, TorusGeometry, Vector2,
} from "three";
import { createFace, FACE } from "../../bricks/face.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const J = {
  body: 0, head: 1, wingL: 2, wingR: 3, flapL: 4, flapR: 5, cape: 6, mask: 7,
  gearL: 8, gearR: 9, noseGear: 10, wheelL: 11, wheelR: 12, noseWheel: 13, fanL: 14, fanR: 15,
} as const;
export const JOINT = [
  [0, 1.23, 0], [0, 1.54, 1.55], [0.72, 1.14, 0.22], [-0.72, 1.14, 0.22],
  [1.45, 1.071, -0.52], [-1.45, 1.071, -0.52], [0, 1.18, -1.61], [0, 1.72, 1.88],
  [0.63, 0.77, -0.38], [-0.63, 0.77, -0.38], [0, 0.76, 1.27],
  [0.63, 0.217, -0.38], [-0.63, 0.217, -0.38], [0, 0.178, 1.27],
  [1.31, 0.797, 0.78], [-1.31, 0.797, 0.78],
] as const;
export const TALL = 3.01, JOINTS = JOINT.length + FACE;
export const EYES = [0, 1.71, 1.903] as const;
export const MOUTH = [0, 1.103, 2.31] as const;
export const SKY = "#78c7db", CREAM = "#fff0d5", CORAL = "#e67660", NAVY = "#394665", GOLD = "#f6c96d";
const INDIGO = "#586ba0", PANEL = "#aec5d3", SILVER = "#c8cbd4", RUBBER = "#434556", TAU = Math.PI * 2;

export const face = (fine = true) => createFace({
  first: JOINT.length, at: EYES, eye: 0.244, apart: 0.335, long: 1.08, skin: "#9ccad3",
  white: "#fff8e2", dark: "#33536d", brow: NAVY, mouth: { down: EYES[1] - MOUTH[1], wide: 0.285, out: MOUTH[2] - EYES[2], color: "#824f60" }, fine,
});

const SECTIONS = [
  [-2.48, 0.044, 0.073, 1.43], [-2.21, 0.28, 0.27, 1.37], [-1.66, 0.50, 0.48, 1.30],
  [-0.88, 0.76, 0.68, 1.26], [-0.08, 0.94, 0.84, 1.26], [0.72, 0.98, 0.84, 1.25],
  [1.31, 0.91, 0.74, 1.25], [1.72, 0.73, 0.58, 1.21], [2.06, 0.51, 0.40, 1.20],
  [2.23, 0.265, 0.25, 1.22], [2.29, 0.022, 0.022, 1.23],
] as const;

function section(u: number, angle: number): [number, number, number] {
  const n = SECTIONS.length, i = Math.min(n - 2, Math.floor(u)), k = u - i;
  const a = SECTIONS[Math.max(0, i - 1)], b = SECTIONS[i], c = SECTIONS[i + 1], d = SECTIONS[Math.min(n - 1, i + 2)];
  const sample = (j: 1 | 2 | 3) => (
    2 * b[j] + (-a[j] + c[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k ** 2 +
    (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * k ** 3
  ) * 0.5;
  return [Math.sin(angle) * sample(1), sample(3) + Math.cos(angle) * sample(2), b[0] + (c[0] - b[0]) * k];
}

function fuselage(from: number, to: number, around: number, along: number): BufferGeometry {
  const pos: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const u = i / along * (SECTIONS.length - 1);
    for (let j = 0; j <= around; j++) pos.push(...section(u, from + (to - from) * j / around));
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {
    const a = i * (around + 1) + j, b = a + around + 1;
    index.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const out = new BufferGeometry();
  out.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  out.setIndex(index);
  out.computeVertexNormals();
  return out;
}

function padded(s: Shape, thickness: number, fine: boolean, bevel = thickness * 0.48): ExtrudeGeometry {
  return new ExtrudeGeometry(s, {
    depth: thickness, bevelEnabled: true, bevelSize: bevel, bevelThickness: thickness * 0.42,
    bevelSegments: fine ? 2 : 1, curveSegments: fine ? 9 : 5, steps: 1,
  });
}

function wingShape(side: number): Shape {
  const s = new Shape();
  s.moveTo(0, 0.72);
  s.bezierCurveTo(0.51 * side, 0.63, 1.51 * side, 0.13, 1.97 * side, -0.57);
  s.quadraticCurveTo(2.07 * side, -0.77, 1.89 * side, -0.85);
  s.bezierCurveTo(1.16 * side, -0.80, 0.38 * side, -0.77, 0, -0.77);
  s.closePath();
  return s;
}

function flap(side: number, fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, 0.12);
  s.quadraticCurveTo(0.63 * side, 0.10, 1.26 * side, 0.03);
  s.lineTo(1.13 * side, -0.16);
  s.quadraticCurveTo(0.48 * side, -0.20, 0, -0.15);
  s.closePath();
  return padded(s, 0.051, fine);
}

function fin(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.81, 0);
  s.quadraticCurveTo(-0.68, 0.39, -0.63, 1.22);
  s.quadraticCurveTo(-0.61, 1.52, -0.40, 1.47);
  s.quadraticCurveTo(0.16, 0.98, 0.78, 0);
  s.closePath();
  return padded(s, 0.133, fine);
}

function crescent(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0.15, 0.25);
  s.bezierCurveTo(-0.15, 0.36, -0.33, 0.13, -0.22, -0.07);
  s.bezierCurveTo(-0.14, -0.26, 0.12, -0.25, 0.24, -0.067);
  s.bezierCurveTo(-0.025, -0.162, -0.11, 0.127, 0.15, 0.25);
  s.closePath();
  return padded(s, 0.016, fine, 0.009);
}

function sparkle(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU, r = i % 2 ? 0.083 : 0.181;
    const x = Math.sin(a) * r, y = Math.cos(a) * r;
    if (i) s.lineTo(x, y);
    else s.moveTo(x, y);
  }
  s.closePath();
  return padded(s, 0.028, fine, 0.011);
}

function cowl(profile: readonly (readonly [number, number])[], n: number): LatheGeometry {
  return new LatheGeometry(profile.map(([r, z]) => new Vector2(r, z)), n);
}

function mask(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.76, 0.17);
  s.quadraticCurveTo(-0.43, 0.35, 0, 0.17);
  s.quadraticCurveTo(0.43, 0.35, 0.76, 0.17);
  s.quadraticCurveTo(0.71, -0.28, 0.34, -0.25);
  s.quadraticCurveTo(0.13, -0.24, 0, -0.12);
  s.quadraticCurveTo(-0.13, -0.24, -0.34, -0.25);
  s.quadraticCurveTo(-0.71, -0.28, -0.76, 0.17);
  for (const x of [-0.335, 0.335]) {
    const hole = new Path();
    hole.absellipse(x, 0, 0.203, 0.218, 0, TAU, true);
    s.holes.push(hole);
  }
  return padded(s, 0.043, fine, 0.016);
}

function pennant(fine: boolean): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(-0.29, 0);
  s.quadraticCurveTo(-0.45, -0.42, -0.59, -1.24);
  s.quadraticCurveTo(-0.16, -1.16, 0, -0.98);
  s.quadraticCurveTo(0.16, -1.16, 0.59, -1.24);
  s.quadraticCurveTo(0.45, -0.42, 0.29, 0);
  s.closePath();
  return padded(s, 0.025, fine);
}

function wheelPieces(p: Piece[], x: number, y: number, z: number, r: number, bone: number, fine: boolean, thick = 0.148): void {
  const n = fine ? 20 : 11;
  p.push(
    { shape: new CylinderGeometry(r, r, thick, n), at: [x, y, z], turn: [0, 0, -Math.PI / 2], color: RUBBER, bone },
    { shape: new TorusGeometry(r * 0.90, r * 0.105, 6, n), at: [x, y, z], turn: [0, Math.PI / 2, 0], color: "#535361", bone },
    { shape: new CylinderGeometry(r * 0.64, r * 0.64, thick + 0.019, n), at: [x, y, z], turn: [0, 0, -Math.PI / 2], color: SILVER, bone },
    { shape: new CylinderGeometry(r * 0.33, r * 0.33, thick + 0.034, n), at: [x, y, z], turn: [0, 0, -Math.PI / 2], color: INDIGO, bone },
  );
  for (const side of [-1, 1]) p.push({
    shape: new BoxGeometry(0.02, r * 0.15, r * 0.40), at: [x + side * (thick / 2 + 0.014), y + r * 0.28, z],
    color: "#f2d780", bone,
  });
}

export function draw(fine: boolean, hero = false): BufferGeometry {
  const n = fine ? 27 : 15, ball = new SphereGeometry(1, fine ? 22 : 12, fine ? 15 : 8);
  const detail = new SphereGeometry(1, fine ? 12 : 9, fine ? 8 : 6);
  const p: Piece[] = [
    { shape: fuselage(-1.32, 1.32, n, n + 7), color: CREAM, bone: J.body },
    { shape: fuselage(1.32, 1.56, 4, n + 7), color: CORAL, bone: J.body },
    { shape: fuselage(TAU - 1.56, TAU - 1.32, 4, n + 7), color: CORAL, bone: J.body },
    { shape: fuselage(1.56, TAU - 1.56, n, n + 7), color: SKY, bone: J.body },
    { shape: fin(fine), at: [0.065, 1.46, -1.48], turn: [0, -Math.PI / 2, 0], color: CORAL, bone: J.body },
    { shape: ball, at: [0, 1.25, 2.135], size: [0.342, 0.269, 0.182], color: "#efd9bd", bone: J.head },
  ];
  for (const side of [-1, 1]) {
    const wing = side > 0 ? J.wingL : J.wingR, flaps = side > 0 ? J.flapL : J.flapR;
    const engine = side > 0 ? J.fanL : J.fanR, gear = side > 0 ? J.gearL : J.gearR, wheel = side > 0 ? J.wheelL : J.wheelR;
    p.push(
      { shape: padded(wingShape(side), 0.120, fine, 0.048), at: [0.708 * side, 1.141, 0.21], turn: [Math.PI / 2, 0, 0], color: CREAM, bone: wing },
      { shape: flap(side, fine), at: [0.79 * side, 1.082, -0.51], turn: [Math.PI / 2, 0, 0], color: PANEL, bone: flaps },
      { shape: padded(wingShape(side), 0.105, fine, 0.019), at: [0.260 * side, 1.458, -1.70], size: [0.46, 0.41, 1], turn: [Math.PI / 2, 0, 0], color: SKY, bone: J.body },
      { shape: ball, at: [2.673 * side, 1.20, -0.477], size: [0.104, 0.184, 0.252], turn: [0.24, side * 0.20, -side * 0.39], color: CORAL, bone: wing },
      { shape: detail, at: [2.778 * side, 1.196, -0.459], size: [0.047, 0.045, 0.066], color: side < 0 ? "#ff6d63" : "#76e5b6", glow: 0.43, bone: wing },
      { shape: crescent(fine), at: [0.136 * side, 2.24, -1.744], size: 0.89, turn: [0, side * Math.PI / 2, 0], color: CREAM, bone: J.body },
      { shape: detail, at: [0.158 * side, 2.303, -1.575], size: 0.039, color: GOLD, glow: 0.11, bone: J.body },
      { shape: ball, at: [side * 0.353, 1.71, 1.806], turn: [0, side * 0.31, 0], size: [0.355, 0.353, 0.159], color: NAVY, bone: J.head },
      { shape: ball, at: [side * 0.342, 1.705, 1.913], turn: [0, side * 0.28, 0], size: [0.287, 0.29, 0.091], color: "#9ccad3", bone: J.head },
      { shape: detail, at: [side * 0.532, 1.375, 1.964], turn: [0, side * 0.49, 0], size: [0.124, 0.059, 0.030], color: "#eda47d", bone: J.head },
    );

    for (let i = 0; i < 5; i++) {
      const u = 2.67 + i * 0.73;
      const [x, y, z] = section(u, side * 1.17);
      p.push(
        { shape: detail, at: [x + side * 0.027, y + 0.010, z], turn: [0, side * Math.PI / 2, 0], size: [0.088, 0.104, 0.037], color: "#d6d4d0", bone: J.body },
        { shape: detail, at: [x + side * 0.055, y + 0.012, z], turn: [0, side * Math.PI / 2, 0], size: [0.065, 0.078, 0.021], color: INDIGO, bone: J.body },
      );
    }

    const ex = 1.31 * side, ey = 0.797;
    p.push(
      { shape: cowl([[0.105, -0.69], [0.237, -0.58], [0.329, -0.40], [0.374, 0.05], [0.382, 0.29], [0.350, 0.51], [0.29, 0.55]], n),
        at: [ex, ey, 0.26], turn: [Math.PI / 2, 0, 0], color: SKY, bone: wing },
      { shape: new TorusGeometry(0.333, 0.054, 8, n), at: [ex, ey, 0.770], color: CORAL, bone: wing },
      { shape: new TorusGeometry(0.295, 0.024, 7, n), at: [ex, ey, 0.798], color: "#eee7d3", bone: wing },
      { shape: new CylinderGeometry(0.30, 0.30, 0.065, n), at: [ex, ey, 0.735], turn: [Math.PI / 2, 0, 0], color: "#3c4963", bone: wing },
      { shape: detail, at: [ex, ey, 0.817], size: [0.105, 0.105, 0.107], color: "#d2def0", bone: engine },
    );
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU;
      p.push({
        shape: detail, at: [ex + Math.sin(a) * 0.177, ey + Math.cos(a) * 0.177, 0.788], turn: [0, 0, -a + 0.35],
        size: [0.045, 0.105, 0.02], color: "#99a9c1", bone: engine,
      });
    }

    p.push(
      { shape: new CylinderGeometry(0.085, 0.084, 0.49, 12), at: [0.63 * side, 0.50, -0.38], color: SILVER, bone: gear },
      { shape: new CylinderGeometry(0.105, 0.105, 0.105, 12), at: [0.63 * side, 0.56, -0.38], color: CORAL, bone: gear },
      { shape: new BoxGeometry(0.28, 0.071, 0.19), at: [0.63 * side, 0.252, -0.38], color: SILVER, bone: gear },
    );
    for (const dx of [-0.113, 0.113]) wheelPieces(p, 0.63 * side + dx, 0.217, -0.38, 0.215, wheel, fine, 0.139);
  }
  p.push(
    { shape: new CylinderGeometry(0.068, 0.064, 0.52, 12), at: [0, 0.45, 1.27], color: SILVER, bone: J.noseGear },
    { shape: new BoxGeometry(0.18, 0.072, 0.14), at: [0, 0.22, 1.27], color: SILVER, bone: J.noseGear },
  );
  for (const side of [-1, 1]) wheelPieces(p, side * 0.094, 0.178, 1.27, 0.177, J.noseWheel, fine, 0.132);
  p.push(...face(fine).pieces);
  if (hero) p.push(
    { shape: pennant(fine), at: [0, 0.91, -1.60], turn: [0.91, 0, 0], color: "#7868ae", bone: J.cape },
    { shape: sparkle(fine), at: [0, 0.516, -2.22], turn: [1.02, 0, 0], color: GOLD, bone: J.cape },
    { shape: sparkle(fine), at: [0, 1.36, 2.268], size: 0.51, color: GOLD, glow: 0.11, bone: J.head },
    { shape: mask(fine), at: [0, EYES[1], 1.953], color: "#53415f", bone: J.mask },
  );
  return piecesOf(p);
}
