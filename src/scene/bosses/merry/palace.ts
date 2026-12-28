/** A thin rear canopy. The queen and center of the ride stay open above. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

const GOLD = "#d6a35c", PALE = "#f5ca83", RED = "#963b60", TEAL = "#365b68", DARK = "#403749";
export const PALACE_TOP = 3.62;

export function palace(fine: boolean): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), post = new CylinderGeometry(1, 1, 1, fine ? 16 : 9);
  const trim = new CylinderGeometry(1, 1, 1, fine ? 14 : 8), gem = new SphereGeometry(1, fine ? 14 : 8, fine ? 8 : 5);
  const back = -.78;
  for (const s of [-1, 1]) {
    const x = s * 1.34;
    p.push({ shape: box, at: [x, .076, back], size: [.377, .148, .366], color: DARK });
    p.push({ shape: post, at: [x, .224, back], size: [.188, .253, .190], color: GOLD });
    p.push({ shape: post, at: [x, 1.307, back], size: [.111, 2.054, .111], color: TEAL });
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      p.push({ shape: box, at: [x + .106 * Math.sin(a), 1.302, back + .107 * Math.cos(a)], size: [.023, 1.945, .031],
        turn: [0, a, 0], color: i % 3 ? GOLD : PALE });
    }
    for (const y of [.366, .529, 2.190, 2.343, 2.530]) {
      p.push({ shape: trim, at: [x, y, back], size: [.156, .079, .156], color: GOLD });
    }
    p.push({ shape: box, at: [x, 2.664, back], size: [.352, .252, .304], color: RED });
    p.push({ shape: box, at: [x, 2.781, back], size: [.403, .092, .344], color: PALE });
    p.push({ shape: gem, at: [x, 2.656, back + .160], size: [.092, .090, .035], color: PALE });
  }
  const arch = new Shape();
  arch.moveTo(-1.516, 2.747);
  arch.quadraticCurveTo(-1.268, 3.247, -.652, 3.220);
  arch.quadraticCurveTo(-.209, 3.272, 0, 3.580);
  arch.quadraticCurveTo(.209, 3.272, .652, 3.220);
  arch.quadraticCurveTo(1.268, 3.247, 1.516, 2.747);
  arch.lineTo(1.150, 2.746);
  arch.quadraticCurveTo(.900, 3.021, .494, 3.013);
  arch.quadraticCurveTo(.140, 3.016, 0, 3.269);
  arch.quadraticCurveTo(-.140, 3.016, -.494, 3.013);
  arch.quadraticCurveTo(-.900, 3.021, -1.150, 2.746);
  arch.closePath();
  p.push({ shape: new ExtrudeGeometry(arch, { depth: .111, bevelEnabled: true, bevelSegments: 1, bevelSize: .025, bevelThickness: .021, curveSegments: fine ? 10 : 5 }),
    at: [0, 0, back - .046], color: GOLD });
  p.push({ shape: gem, at: [0, 3.415, back + .089], size: [.117, .097, .031], color: RED });
  for (let i = -3; i <= 3; i++) {
    const x = i * .308, y = 3.127 + .205 * Math.exp(-28 * x * x) - .042 * (Math.abs(i) % 2);
    p.push({ shape: gem, at: [x, y, back + .086], size: [.034, .068, .017], color: i % 2 ? PALE : TEAL, glow: .06 });
  }
  return piecesOf(p);
}
