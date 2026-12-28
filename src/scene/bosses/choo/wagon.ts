/** Open wooden pickup car. The cargo floor lies below the crook's ride height. */
import { BoxGeometry, CylinderGeometry, type BufferGeometry } from "three";
import { piecesOf, type Piece } from "../../bricks/pieces.ts";
import { BLUE, BRASS, CREAM, RED, TEAL } from "./model.ts";

export const WAGON_H = 0.28;
export const WAGON_WHEEL = 0.142;
export const CAR_OFFSETS = [0.79, 1.55, 2.31];
export const WHEEL_OFFSETS = [[-0.48, -0.203], [0.48, -0.203], [-0.48, 0.203], [0.48, 0.203]] as const;

export function drawWagon(): BufferGeometry {
  const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z);
  const p: Piece[] = [
    { shape: box(0.94, 0.106, 0.635), at: [0, 0.124, 0], color: BLUE },
    { shape: box(0.91, 0.099, 0.643), at: [0, 0.224, 0], color: CREAM },
    { shape: box(0.104, 0.085, 0.15), at: [0, 0.016, -0.345], color: BRASS },
    { shape: box(0.104, 0.085, 0.15), at: [0, 0.016, 0.345], color: BRASS },
  ];
  for (const s of [-1, 1]) {
    p.push(
      { shape: box(0.084, 0.274, 0.67), at: [0.437 * s, 0.275, 0], color: RED },
      { shape: box(0.095, 0.05, 0.683), at: [0.437 * s, 0.415, 0], color: BRASS },
      { shape: box(0.95, 0.198, 0.079), at: [0, 0.239, 0.31 * s], color: TEAL },
      { shape: box(0.951, 0.045, 0.084), at: [0, 0.341, 0.31 * s], color: BRASS },
    );
    for (const z of [-0.219, 0, 0.219]) {
      p.push({ shape: box(0.023, 0.25, 0.036), at: [0.487 * s, 0.277, z], color: BRASS });
    }
  }
  return piecesOf(p);
}

export function drawWagonWheel(fine: boolean): BufferGeometry {
  const n = fine ? 16 : 9, c = (radius: number, depth: number) => new CylinderGeometry(radius, radius, depth, n).rotateZ(Math.PI / 2);
  const p: Piece[] = [{ shape: c(WAGON_WHEEL, 0.094), color: BLUE }, { shape: c(0.099, 0.103), color: RED }];
  for (const s of [-1, 1]) p.push({ shape: c(0.044, 0.03), at: [s * 0.059, 0, 0], color: BRASS });
  for (const a of [0, Math.PI / 3, Math.PI * 2 / 3]) {
    p.push({ shape: new BoxGeometry(0.11, 0.163, 0.026), turn: [a, 0, 0], color: BRASS });
  }
  return piecesOf(p);
}
