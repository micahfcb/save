/** Fire House sits in a red alarm box with chrome corners and a brass bell. */
import { BoxGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const RED = "#ab211d", RUBY = "#e5402c", CHROME = "#c1d6dc", BRASS = "#d99939", DARK = "#46261d";
const box = new BoxGeometry(1, 1, 1);
const bolt = new CylinderGeometry(0.035, 0.035, 0.021, 8);

export function frame(): BufferGeometry {
  const pieces: Piece[] = [];
  for (const side of [-1, 1]) {
    const x = side * (W + 0.17), y = side * (H + 0.17);
    pieces.push(
      { shape: box, at: [0, y, 0.21], size: [OPEN.w + 0.68, 0.34, 0.33], color: RED },
      { shape: box, at: [x, 0, 0.21], size: [0.34, OPEN.h, 0.33], color: RED },
      { shape: box, at: [0, side * (H + 0.09), 0.39], size: [OPEN.w + 0.52, 0.055, 0.055], color: RUBY },
      { shape: box, at: [side * (W + 0.09), 0, 0.39], size: [0.055, OPEN.h, 0.055], color: RUBY },
      { shape: box, at: [0, side * (H + 0.23), 0.385], size: [OPEN.w + 0.48, 0.038, 0.05], color: CHROME },
      { shape: box, at: [side * (W + 0.23), 0, 0.385], size: [0.038, OPEN.h, 0.05], color: CHROME },
    );
    for (const end of [-1, 1]) {
      const corner = end * (H + 0.17);
      pieces.push({ shape: box, at: [x, corner, 0.39], size: [0.25, 0.25, 0.085], color: CHROME });
      pieces.push({ shape: bolt, at: [x, corner, 0.437], turn: [Math.PI / 2, 0, 0], color: DARK });
    }
  }
  // The bell is half recessed into the top bar, with a red striker underneath.
  const crown = H + 0.34, bell = -1.1;
  pieces.push(
    { shape: new SphereGeometry(0.23, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), at: [bell, crown, 0.27], size: [1, 0.76, 0.83], color: BRASS },
    { shape: new TorusGeometry(0.23, 0.027, 8, 20), at: [bell, crown, 0.27], turn: [Math.PI / 2, 0, 0], size: [1, 0.83, 1], color: BRASS },
    { shape: bolt, at: [bell, crown - 0.06, 0.452], turn: [Math.PI / 2, 0, 0], size: 1.55, color: RUBY },
  );
  return frameOf(pieces);
}
