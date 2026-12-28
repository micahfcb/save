/** A sunrise painted on barn boards, with a cut wooden crest and tiny folk flowers. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const RED = "#a04442", WOOD = "#a56d49", LIGHT = "#f6c785", JADE = "#4e8972", YELLOW = "#ffc25b";

function cut(points: readonly (readonly [number, number])[], depth: number): BufferGeometry {
  const s = new Shape();
  points.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); });
  s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: .011, bevelSize: .011, bevelSegments: 1 });
}
export function frame(): BufferGeometry {
  const p: Piece[] = [];
  const box = new BoxGeometry(), peg = new CylinderGeometry(1, 1, 1, 10);
  const bead = new SphereGeometry(1, 8, 5);
  const petals = cut([[-.12, -.03], [-.07, .03], [0, .10], [.07, .09], [.112, .032], [.066, -.023], [0, -.041]], .024);
  const leaf = cut([[0, -.081], [.051, -.015], [.035, .040], [0, .107], [-.037, .04], [-.051, -.016]], .023);
  const comb = cut([[-.29, 0], [-.29, .095], [-.19, .15], [-.12, .093], [-.061, .232], [0, .266], [.072, .221], [.112, .101], [.20, .17], [.271, .126], [.268, .010]], .05);

  for (const f of [-1, 1]) {
    p.push(
      { shape: box, at: [0, f * (H + .155), .15], size: [OPEN.w + .62, .318, .29], color: RED },
      { shape: box, at: [f * (W + .16), 0, .15], size: [.32, OPEN.h, .29], color: RED },
      { shape: box, at: [0, f * (H + .020), .307], size: [OPEN.w + .025, .043, .064], color: LIGHT },
      { shape: box, at: [f * (W + .020), 0, .307], size: [.046, OPEN.h + .042, .060], color: LIGHT },
    );
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * .322;
      const y = f * (H + .155);
      p.push(
        { shape: box, at: [x, y, .298], size: [.303, .291, .038], color: i % 3 === 1 ? "#bf604e" : i % 3 === 2 ? "#ac5048" : "#b9594a" },
        { shape: box, at: [x, y + .093, .322], size: [.223, .014, .031], turn: [0, 0, .11 * Math.sin(i * 5)], color: i % 4 === 1 ? "#e18c59" : "#9a4e41" },
      );
      if (i % 2 === 1) {
        p.push(
          { shape: petals, at: [x - .035, y, .335], turn: [0, 0, f > 0 ? .08 : Math.PI], size: .57, color: LIGHT },
          { shape: leaf, at: [x + .075, y - .017, .337], turn: [0, 0, -.99 * f], size: .54, color: JADE },
        );
      }
    }
    for (let i = -2; i <= 2; i++) {
      p.push({ shape: leaf, at: [f * (W + .155), i * .317, .321], turn: [0, 0, f * .12 + i * .25], color: i % 2 ? JADE : YELLOW });
    }
    for (const g of [-1, 1]) {
      const at = [f * (W + .162), g * (H + .156), .324] as [number, number, number];
      p.push(
        { shape: peg, at, turn: [Math.PI / 2, 0, 0], size: [.123, .112, .123], color: WOOD },
        { shape: peg, at: [at[0], at[1], .39], turn: [Math.PI / 2, 0, 0], size: [.082, .057, .082], color: LIGHT },
        { shape: bead, at: [at[0], at[1], .428], size: [.034, .033, .018], color: RED },
      );
    }
  }

  p.push(
    { shape: peg, at: [0, H + .26, .299], turn: [Math.PI / 2, 0, 0], size: [.192, .086, .192], color: YELLOW },
    { shape: comb, at: [0, H + .288, .342], color: WOOD },
    { shape: comb, at: [0, H + .295, .405], size: [.89, .86, .88], color: "#d95848" },
  );
  for (const f of [-1, 1]) {
    for (let i = 1; i <= 3; i++) {
      p.push({ shape: leaf, at: [f * (.275 + .074 * i), H + .165 + i * .044, .369], turn: [0, 0, f * (.73 + .23 * i)], size: .54 + .09 * i, color: i === 2 ? JADE : YELLOW });
    }
  }

  const frame = frameOf(p);
  for (const g of [box, peg, bead, petals, leaf, comb]) g.dispose();
  return frame;
}
