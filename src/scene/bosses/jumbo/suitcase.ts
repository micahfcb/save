/** A ridged hard-shell carry-on, with a telescoping handle, tag and two working wheels. Faces +z. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { CORAL, CREAM, GOLD, NAVY, SKY } from "./model.ts";

export const CASE_WHEELS = [[0.437, 0.155, 0.042], [-0.437, 0.155, 0.042]] as const;
export const CASE_RADIUS = 0.152;

function box(w: number, h: number, depth: number, radius: number, fine: boolean): ExtrudeGeometry {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + radius, -y);
  s.lineTo(x - radius, -y);
  s.quadraticCurveTo(x, -y, x, -y + radius);
  s.lineTo(x, y - radius);
  s.quadraticCurveTo(x, y, x - radius, y);
  s.lineTo(-x + radius, y);
  s.quadraticCurveTo(-x, y, -x, y - radius);
  s.lineTo(-x, -y + radius);
  s.quadraticCurveTo(-x, -y, -x + radius, -y);
  s.closePath();
  return new ExtrudeGeometry(s, {
    depth, bevelSize: 0.027, bevelEnabled: true, bevelThickness: 0.023, bevelSegments: fine ? 2 : 1,
    curveSegments: fine ? 9 : 5, steps: 1,
  });
}

export function drawSuitcase(fine: boolean) {
  const n = fine ? 22 : 12, bead = new SphereGeometry(1, fine ? 14 : 9, fine ? 10 : 6);
  const p: Piece[] = [
    { shape: box(0.95, 0.95, 0.48, 0.17, fine), at: [0, 0.696, -0.246], color: CORAL },
    { shape: box(0.939, 0.923, 0.066, 0.156, fine), at: [0, 0.696, 0.206], color: NAVY },
    { shape: box(0.869, 0.857, 0.053, 0.134, fine), at: [0, 0.696, 0.265], color: "#ec9c79" },
    { shape: box(0.44, 0.116, 0.133, 0.037, fine), at: [0, 1.589, -0.023], color: NAVY },
    { shape: box(0.225, 0.244, 0.032, 0.058, fine), at: [0.233, 0.858, 0.333], turn: [0, 0, -0.24], color: CREAM },
    { shape: bead, at: [0.227, 0.859, 0.386], size: [0.051, 0.047, 0.016], color: SKY, glow: 0.07 },
    { shape: box(0.135, 0.211, 0.016, 0.024, fine), at: [-0.363, 0.992, 0.34], turn: [0, 0, 0.52], color: GOLD },
    { shape: detailTagHole(fine), at: [-0.411, 1.06, 0.370], color: NAVY },
  ];
  for (const side of [-1, 1]) p.push(
    { shape: new CylinderGeometry(0.037, 0.037, 0.50, 10), at: [side * 0.145, 1.36, 0.034], color: "#ced4d9" },
    { shape: box(0.11, 0.111, 0.092, 0.020, fine), at: [side * 0.145, 1.152, -0.003], color: NAVY },
  );
  for (const x of [-0.24, -0.081, 0.078, 0.24]) p.push({
    shape: box(0.042, 0.62, 0.022, 0.014, fine), at: [x, 0.661, 0.32], color: "#f4b693",
  });
  for (const [i, [x, y, z]] of CASE_WHEELS.entries()) {
    const bone = i + 1, side = Math.sign(x);
    p.push(
      { shape: new BoxGeometry(0.225, 0.156, 0.244), at: [x - side * 0.027, 0.249, z], color: NAVY },
      { shape: new CylinderGeometry(CASE_RADIUS, CASE_RADIUS, 0.119, n), at: [x, y, z], turn: [0, 0, -Math.PI / 2], color: "#394457", bone },
      { shape: new TorusGeometry(CASE_RADIUS * 0.87, 0.021, 6, n), at: [x + side * 0.059, y, z], turn: [0, Math.PI / 2, 0], color: "#5d6574", bone },
      { shape: new CylinderGeometry(0.082, 0.082, 0.133, n), at: [x, y, z], turn: [0, 0, -Math.PI / 2], color: "#cdd6e2", bone },
      { shape: new BoxGeometry(0.013, 0.025, 0.066), at: [x + side * 0.071, y + 0.027, z + 0.018], color: GOLD, bone },
    );
  }
  return piecesOf(p);
}

function detailTagHole(fine: boolean): SphereGeometry {
  return new SphereGeometry(0.018, fine ? 12 : 8, 6);
}
