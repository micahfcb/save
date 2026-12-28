/** The picture hangs in a miniature lacquered paper theatre. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const INK = "#29263f", PLUM = "#503144", RED = "#b34439", FIRE = "#df7954";
const PAPER = "#ebba80", GOLD = "#d59a62", PALE = "#f9d89d";

function cut(points: readonly (readonly [number, number])[], depth = .018): BufferGeometry {
  const profile = new Shape();
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) profile.moveTo(x, y);
    else profile.lineTo(x, y);
  }
  profile.closePath();
  return new ExtrudeGeometry(profile, { depth, bevelEnabled: false });
}

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), coin = new CylinderGeometry(1, 1, 1, 12);
  const tip = cut([[0,0], [.075,.038], [.143,.137], [.133,.201], [.080,.168], [-.035,.045]]);
  const leaf = cut([[0,-.013], [.043,-.035], [.103,-.019], [.144,.009], [.091,.025], [.041,.017]]);
  const wide = cut([[-W-.20,0], [-W-.137,.087], [-W+.16,.112], [W-.16,.112],
    [W+.137,.087], [W+.20,0], [W+.104,-.027], [-W-.104,-.027]], .094);

  for (const sign of [-1, 1]) {
    const x = sign * (W + .145), y = sign * (H + .139);
    p.push(
      { shape: box, at: [x, 0, .137], size: [.296, OPEN.h + .04, .274], color: INK },
      { shape: box, at: [0, y, .139], size: [OPEN.w + .57, .282, .278], color: INK },
      { shape: box, at: [x, 0, .296], size: [.190, OPEN.h + .04, .066], color: RED },
      { shape: box, at: [0, y, .296], size: [OPEN.w + .56, .204, .066], color: RED },
      { shape: box, at: [sign * (W + .031), 0, .347], size: [.054, OPEN.h + .04, .043], color: GOLD },
      { shape: box, at: [0, sign * (H + .033), .348], size: [OPEN.w + .070, .045, .045], color: GOLD },
      { shape: box, at: [x + sign * .034, -.015, .341], size: [.086, OPEN.h - .15, .037], color: PAPER },
      { shape: box, at: [0, y - sign * .006, .337], size: [OPEN.w - .49, .101, .026], color: PLUM },
    );
    p.push({ shape: box, at: [x + sign * .024, -.034, .368], size: [.013, OPEN.h - .19, .016], color: INK });
    for (let i = 0; i < 8; i++) {
      const lean = (i % 2 ? 1 : -1);
      const y0 = (i - 3.7) * .219;
      p.push({ shape: leaf, at: [x + sign * .023, y0, .382], size: [.61, .75, .65],
        turn: [0, 0, lean * (i % 3 ? 1.44 : 1.07)], color: INK });
    }
    for (let i = -4; i <= 4; i++) {
      p.push({ shape: coin, at: [i * .341, y, .360], size: [.019, .021, .019],
        turn: [Math.PI / 2, 0, 0], color: PAPER });
    }
  }
  p.push(
    { shape: wide, at: [0, H + .174, .271], color: INK },
    { shape: wide, at: [0, H + .165, .367], size: [.974,.94,.25], color: PLUM },
    { shape: coin, at: [0, H + .211, .405], size: [.15,.071,.15], turn: [Math.PI / 2, 0, 0], color: FIRE },
    { shape: coin, at: [0, H + .211, .456], size: [.112,.051,.112], turn: [Math.PI / 2, 0, 0], color: PALE },
  );
  for (const x of [-W - .149, W + .149]) for (const y of [-H - .141, H + .143]) {
    p.push({ shape: coin, at: [x, y, .375], size: [.088,.073,.088], turn: [Math.PI / 2, 0, 0], color: INK });
    for (let i = 0; i < 4; i++) p.push({ shape: tip, at: [x, y, .418], size: .54,
      turn: [0, 0, i * Math.PI * .5 + .12], color: i % 2 ? PAPER : FIRE });
  }
  const geometry = frameOf(p);
  for (const g of [box, coin, tip, leaf, wide]) g.dispose();
  return geometry;
}
