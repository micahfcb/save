/** One lumpy glob, with its origin at the center of the shot. */
import { SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const GLOB_RADIUS = .65;

export function glob(fine: boolean): BufferGeometry {
  const shell = new SphereGeometry(1, fine ? 24 : 13, fine ? 15 : 8);
  const pos = shell.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const r = 1 + .095 * Math.sin(4.4 * x + 3.2 * z) * Math.cos(3.6 * y - .59) + .038 * Math.sin(5.1 * z + 4.3 * y);
    pos.setXYZ(i, .602 * r * x + .012 * y, .547 * r * y + .022 * x, .609 * r * z - .016 * x * y);
  }
  shell.computeVertexNormals();
  const bead = new SphereGeometry(1, fine ? 12 : 6, fine ? 8 : 4);
  const iris = new TorusGeometry(1, .112, fine ? 6 : 3, fine ? 16 : 8);
  const p: Piece[] = [{ shape: shell, color: "#58b99b" }];
  for (const [x, y, z, r, color] of [
    [-.378, .167, .407, .099, "#f3bf81"], [.109, .137, .613, .138, "#b8709e"],
    [.456, -.109, .320, .086, "#e699ac"], [-.198, -.138, .587, .081, "#e3bf87"],
    [.106, .115, -.570, .086, "#9cdec1"], [.410, .250, -.333, .069, "#ecbf77"],
  ] as const) {
    p.push({ shape: iris, at: [x, y, z], turn: [-.45 * y, Math.atan2(x, z), -.20],
      size: [r, r * .87, .051], color, glow: .075 });
    p.push({ shape: bead, at: [x * 1.014, y * 1.032, z * 1.033], size: [r * .220, r * .204, r * .202],
      color: "#e9f2d1", glow: .095 });
  }
  p.push({ shape: bead, at: [-.269, .292, .414], size: [.202, .075, .083], turn: [.20, .18, -.37], color: "#a3e2b9", glow: .125 });
  return piecesOf(p);
}
