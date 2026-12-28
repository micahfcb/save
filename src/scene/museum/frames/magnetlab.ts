/** A lacquered instrument panel with wire wound around brass spools and enamel poles. */
import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const IRON = "#263540", BRASS = "#d2a569", COPPER = "#bc7752", CREAM = "#eddfb5";
const RED = "#c85240", BLUE = "#477fa4";

export function frame(): BufferGeometry {
  const p: Piece[] = [];
  const box = new BoxGeometry();
  const peg = new CylinderGeometry(1, 1, 1, 10);
  const spool = new TorusGeometry(1, .13, 5, 13);
  const arc = new TorusGeometry(1, .17, 6, 18, Math.PI);
  const dial = new TorusGeometry(1, .105, 5, 14);

  for (const s of [-1, 1]) {
    const x = s * (W + .16), y = s * (H + .16);
    const enamel = s > 0 ? RED : BLUE;
    p.push(
      { shape: box, at: [x, 0, .145], size: [.34, OPEN.h, .29], color: IRON },
      { shape: box, at: [0, y, .145], size: [OPEN.w + .68, .34, .29], color: IRON },
      { shape: box, at: [s * (W + .017), 0, .305], size: [.038, OPEN.h + .025, .065], color: BRASS },
      { shape: box, at: [0, s * (H + .024), .305], size: [OPEN.w + .034, .039, .065], color: BRASS },
      { shape: box, at: [x, 0, .325], size: [.228, 1.13, .114], color: enamel },
      { shape: box, at: [x, 0, .394], size: [.155, .068, .027], color: CREAM },
    );
    if (s > 0) {
      p.push({ shape: box, at: [x, 0, .394], size: [.067, .168, .028], color: CREAM });
    }

    for (const g of [-1, 1]) {
      const atY = g * (H + .16);
      p.push(
        { shape: peg, at: [x, atY, .33], turn: [Math.PI / 2, 0, 0], size: [.127, .085, .127], color: "#805d42" },
        { shape: peg, at: [x, atY, .376], turn: [Math.PI / 2, 0, 0], size: [.09, .065, .09], color: BRASS },
        { shape: box, at: [x, atY, .415], size: [.113, .023, .021], turn: [0, 0, .27 + .21 * s * g], color: "#5d4533" },
      );
    }
    for (const atY of [H + .17, -H - .17]) {
      const xs = s * .87;
      p.push({ shape: peg, at: [xs, atY, .267], size: [.116, .64, .114], turn: [0, 0, Math.PI / 2], color: CREAM });
      for (let i = 0; i < 7; i++) {
        p.push({ shape: spool, at: [xs + (i - 3) * .071, atY, .277], size: [.123, .128, .10], turn: [0, Math.PI / 2, -.081], color: i % 3 === 1 ? "#e7a578" : COPPER });
      }
    }
  }

  const y = H + .28;
  p.push(
    { shape: arc, at: [0, y, .278], turn: [0, 0, .016], size: [.24, .25, .22], color: IRON },
    { shape: box, at: [-.23, y - .048, .289], size: [.087, .122, .086], color: BLUE },
    { shape: box, at: [.23, y - .048, .289], size: [.087, .122, .086], color: RED },
    { shape: peg, at: [0, -H - .175, .35], turn: [Math.PI / 2, 0, 0], size: [.139, .096, .139], color: CREAM },
    { shape: dial, at: [0, -H - .175, .407], size: [.134, .136, .125], color: BRASS },
    { shape: box, at: [.023, -H - .150, .418], size: [.019, .105, .022], turn: [0, 0, -.47], color: RED },
  );
  for (const [x, z, tilt] of [[-.127, .081, .29], [-.027, .109, -.27], [.076, .131, .28], [.148, .111, -.34]]) {
    p.push({ shape: box, at: [x, y - .122 + z, .334], size: [.102, .023, .021], turn: [0, 0, tilt], color: "#9ce4f8", glow: .38 });
  }

  const geometry = frameOf(p);
  for (const shape of [box, peg, spool, arc, dial]) shape.dispose();
  return geometry;
}
