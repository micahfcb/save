/** A soft foam toy with a rounded blade, bright blue guard and an orange cap. +Y points to the tip. */
import { CapsuleGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const TOY_BLUE = "#438aad", TOY_LIGHT = "#bce8f4", TOY_ORANGE = "#f1a75a";
export const CUTLASS_TIP: V3 = [-0.24, 1.425, 0];

function blade(): Shape {
  const s = new Shape();
  s.moveTo(-0.091, 0.20);
  s.lineTo(0.122, 0.20);
  s.bezierCurveTo(0.19, 0.59, 0.20, 0.96, -0.098, 1.320);
  s.bezierCurveTo(-0.178, 1.43, -0.303, 1.46, -0.334, 1.353);
  s.bezierCurveTo(-0.347, 1.303, -0.321, 1.217, -0.26, 1.132);
  s.bezierCurveTo(-0.092, 0.851, -0.094, 0.561, -0.091, 0.20);
  s.closePath();
  return s;
}

export function cutlassPieces(fine: boolean, bone = 0, at: V3 = [0, 0, 0]): Piece[] {
  const [x, y, z] = at, n = fine ? 20 : 11;
  const outline = new ExtrudeGeometry(blade(), { depth: 0.069, bevelEnabled: true, bevelSize: 0.034,
    bevelThickness: 0.033, bevelSegments: fine ? 3 : 2, curveSegments: fine ? 12 : 7 }).translate(0, 0, -0.0345);
  const seam = new ExtrudeGeometry(blade(), { depth: 0.073, bevelEnabled: true, bevelSize: 0.009,
    bevelThickness: 0.012, bevelSegments: 1, curveSegments: fine ? 12 : 7 }).translate(0, 0, -0.0355);
  const ball = new SphereGeometry(1, n, fine ? 12 : 7);
  const grip = new CapsuleGeometry(0.083, 0.219, 4, n);
  const p: Piece[] = [
    { shape: outline, at, color: TOY_BLUE, bone },
    { shape: seam, at: [x - 0.015, y + 0.046, z], size: [0.81, 0.962, 1.47], color: TOY_LIGHT, bone },
    { shape: grip, at: [x, y + 0.005, z], color: "#4b657e", bone },
    { shape: ball, at: [x, y + 0.171, z], size: [0.252, 0.072, 0.128], color: TOY_ORANGE, bone },
    { shape: ball, at: [x - 0.197, y + 0.143, z], size: [0.075, 0.079, 0.086], color: TOY_ORANGE, bone },
    { shape: ball, at: [x + 0.197, y + 0.204, z], size: [0.072, 0.075, 0.083], color: TOY_ORANGE, bone },
    { shape: ball, at: [x, y - 0.171, z], size: [0.122, 0.090, 0.100], color: TOY_ORANGE, bone },
    { shape: new TorusGeometry(0.143, 0.034, 5, n, Math.PI), at: [x, y, z - 0.041],
      turn: [0, 0, -Math.PI / 2], size: [1, 1.14, 1], color: TOY_ORANGE, bone },
  ];
  for (const i of [-1, 0, 1]) {
    p.push({ shape: new TorusGeometry(0.079, 0.012, 5, n), at: [x, y + i * 0.068, z],
      turn: [Math.PI / 2, 0, 0], color: "#7692a1", bone });
  }
  return p;
}

export const drawFoamCutlass = (fine: boolean): BufferGeometry => piecesOf(cutlassPieces(fine));
