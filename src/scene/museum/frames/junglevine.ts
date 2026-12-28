/** Indigo batik stretched on a hoop and bound with dyed leaves and orchids. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const INK = "#253345", INDIGO = "#465279", AMBER = "#d9ae77", MINT = "#76b99c";
const PALM = "#46897b", ORCHID = "#b36088", PALE = "#f4d4a2", PINK = "#ed9b9e";

function cloth(line: readonly (readonly [number, number])[], depth = .035): BufferGeometry {
  const s = new Shape();
  line.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); });
  s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: .008, bevelSize: .009, bevelSegments: 1 });
}

export function frame(): BufferGeometry {
  const p: Piece[] = [];
  const box = new BoxGeometry(), clasp = new CylinderGeometry(1, 1, 1, 11);
  const bud = new SphereGeometry(1, 8, 5), ribbon = new TorusGeometry(1, .094, 6, 20, Math.PI * 1.24);
  const leaf = cloth([[-.177, -.051], [-.14, .027], [-.043, .069], [.075, .056], [.183, -.009], [.092, -.066], [-.030, -.085]]);
  const petal = cloth([[-.055, 0], [-.091, .095], [-.067, .145], [0, .196], [.074, .153], [.092, .073], [.038, .010]], .022);
  const stitch = cloth([[0, -.053], [.035, 0], [0, .053], [-.035, 0]], .018);

  for (const f of [-1, 1]) {
    const x = f * (W + .16), y = f * (H + .17);
    p.push(
      { shape: box, at: [x, 0, .146], size: [.34, OPEN.h, .29], color: INK },
      { shape: box, at: [0, y, .148], size: [OPEN.w + .66, .34, .292], color: INK },
      { shape: box, at: [x, 0, .311], size: [.233, OPEN.h + .13, .061], color: INDIGO },
      { shape: box, at: [0, y, .314], size: [OPEN.w + .44, .237, .065], color: INDIGO },
      { shape: box, at: [f * (W + .023), 0, .364], size: [.041, OPEN.h + .04, .046], color: AMBER },
      { shape: box, at: [0, f * (H + .024), .364], size: [OPEN.w + .036, .038, .045], color: AMBER },
    );
    for (let i = 0; i < 11; i++) {
      const sx = (i - 5) * .316;
      const turn = f * (i % 2 ? .28 : -.27);
      const color = [MINT, PALM, "#d59d7f", PALE][(i * 3 + (f > 0 ? 1 : 0)) % 4];
      p.push(
        { shape: leaf, at: [sx, y, .351], turn: [0, 0, turn], size: [.80, .93, .77], color },
        { shape: box, at: [sx, y, .386], turn: [0, 0, turn], size: [.154, .014, .020], color: INK },
      );
      if (i % 2) p.push({ shape: bud, at: [sx, y + f * .071, .407], size: [.015, .015, .012], color: PALE });
    }
    for (let i = -3; i <= 3; i++) {
      const y0 = i * .264;
      p.push(
        { shape: leaf, at: [x, y0, .353], turn: [0, 0, Math.PI / 2 - f * .36], size: [.75, .86, .80], color: i % 2 ? MINT : PALE },
        { shape: box, at: [x, y0, .386], turn: [0, 0, Math.PI / 2 - f * .36], size: [.122, .016, .019], color: INK },
      );
    }
  }

  for (const [x, y, shade] of [[-W - .142, H + .172, 1], [W + .145, -H - .159, -1], [W + .151, H + .137, -1], [-W - .151, -H - .145, 1]] as const) {
    p.push({ shape: clasp, at: [x, y, .356], size: [.133, .08, .133], turn: [Math.PI / 2, 0, 0], color: AMBER });
    if ((x < 0) === (y > 0)) {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * .4 + .22;
        p.push({ shape: petal, at: [x + .042 * Math.sin(a), y + .047 * Math.cos(a), .400],
          turn: [0, 0, -a], size: .96, color: k % 2 ? PINK : ORCHID });
      }
      p.push({ shape: bud, at: [x, y, .439], size: [.051, .056, .028], color: PALE });
    } else {
      p.push({ shape: stitch, at: [x, y, .405], size: 1.6, turn: [0, 0, .22 * shade], color: PALE });
    }
  }

  p.push(
    { shape: ribbon, at: [0, H + .293, .294], size: [.259, .145, .211], turn: [0, 0, -.22], color: INDIGO },
    { shape: ribbon, at: [0, H + .293, .332], size: [.266, .153, .17], turn: [0, 0, -.22], color: PALE },
    { shape: leaf, at: [-.24, H + .243, .373], turn: [0, 0, .16], size: [.67, .80, .98], color: ORCHID },
  );
  const geometry = frameOf(p);
  for (const g of [box, clasp, bud, ribbon, leaf, petal, stitch]) g.dispose();
  return geometry;
}
