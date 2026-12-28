/** One centered meter of the hero's conveyor, pointing along local +Z. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";

export const BELT_WIDTH = 1.94, BELT_LENGTH = 1;

export function belt(fine: boolean): BufferGeometry {
  const p: Piece[] = [], cube = new BoxGeometry(), roller = new CylinderGeometry(1, 1, 1, fine ? 12 : 8);
  p.push({ shape: cube, at: [0, .088, 0], size: [1.83, .148, BELT_LENGTH], color: "#34465a" });
  p.push({ shape: cube, at: [0, .160, 0], size: [1.615, .061, BELT_LENGTH], color: "#527487" });
  for (const s of [-1, 1]) {
    p.push({ shape: cube, at: [s * .911, .113, 0], size: [.118, .163, BELT_LENGTH], color: "#d39852" });
    p.push({ shape: cube, at: [s * .913, .199, 0], size: [.092, .027, BELT_LENGTH], color: "#f7c87a" });
    p.push({ shape: cube, at: [s * .847, .198, 0], size: [.049, .014, BELT_LENGTH], color: "#d6505e" });
    p.push({ shape: cube, at: [s * .206, .195, .006], size: [.464, .031, .061], turn: [0, s * .49, 0], color: "#ffda87", glow: .17 });
    for (const z of [-.358, .358]) {
      p.push({ shape: roller, at: [s * .916, .216, z], size: [.034, .022, .034], color: "#6b493c" });
    }
  }
  for (const z of [-.415, -.265, -.115, .085, .265, .415]) {
    p.push({ shape: cube, at: [0, .187, z], size: [1.62, .013, .012], color: "#253a4c" });
  }
  for (const z of [-.427, .427]) {
    p.push({ shape: roller, at: [0, .098, z], size: [.070, 1.69, .070], turn: [0, 0, Math.PI / 2], color: "#90a7ac" });
  }
  return piecesOf(p);
}
