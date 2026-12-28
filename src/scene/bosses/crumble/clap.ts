/** The two cookie halves that close around the crooks. Used by the hero and the button. */
import { CylinderGeometry, TorusGeometry, type BufferGeometry } from "three";
import { piecesOf } from "../../bricks/pieces.ts";
import { CREAM, JAM, waferPieces, WAFER_R } from "./model.ts";

export function clapWafer(fine: boolean, side: -1 | 1): BufferGeometry {
  const turns = fine ? 40 : 18;
  return piecesOf([
    ...waferPieces(fine, side),
    { shape: new CylinderGeometry(WAFER_R * 0.85, WAFER_R * 0.85, 0.20, turns).rotateZ(Math.PI / 2),
      at: [-side * 0.25, 0, 0], color: CREAM },
    { shape: new TorusGeometry(WAFER_R * 0.67, 0.045, 6, turns).rotateY(Math.PI / 2),
      at: [-side * 0.352, 0, 0], color: JAM },
  ]);
}
