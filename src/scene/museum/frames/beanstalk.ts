/** A blue leather storybook with visible paper edges, stitches, and pop-up clouds. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const BIND = "#536883", INK = "#485169", GOLD = "#cc9968", CREAM = "#f4d7a6";
const PALE = "#f9e5c7", BLUE = "#9abcce", PEACH = "#d9977e", LEAF = "#629378", MINT = "#93b79d";

function cut(points: readonly (readonly [number, number])[], depth = .030): BufferGeometry {
  const s = new Shape();
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false });
}

export function frame(): BufferGeometry {
  const p: Piece[] = [];
  const box = new BoxGeometry(), coin = new CylinderGeometry(1, 1, 1, 10);
  const arch = new TorusGeometry(1, .105, 5, 16, Math.PI * 1.21);
  const cloud = cut([[-.289,-.025],[-.312,.042],[-.258,.110],[-.174,.125],[-.121,.196],
    [-.046,.223],[.055,.188],[.098,.115],[.160,.138],[.252,.105],[.293,.040],[.270,-.033],[.131,-.060],[-.154,-.062]]);
  const petal = cut([[0,0],[.071,-.048],[.163,-.039],[.245,.012],[.252,.052],[.159,.082],[.063,.056]]);
  const curl = cut([[-.35,.022],[-.30,.061],[-.144,.061],[0,.093],[.178,.056],[.284,.052],
    [.35,.014],[.201,-.017],[.034,.001],[-.137,-.012],[-.266,-.009]]);

  for (const f of [-1, 1]) {
    const x = f * (W + .142), y = f * (H + .14);
    p.push(
      { shape: box, at: [x, 0, .143], size: [.308, OPEN.h + .08, .286], color: INK },
      { shape: box, at: [0, y, .146], size: [OPEN.w + .621, .298, .292], color: INK },
      { shape: box, at: [x, 0, .298], size: [.240, OPEN.h + .045, .063], color: BIND },
      { shape: box, at: [0, y, .299], size: [OPEN.w + .58, .242, .061], color: BIND },
      { shape: box, at: [f * (W + .018), 0, .346], size: [.038, OPEN.h, .061], color: CREAM },
      { shape: box, at: [0, f * (H + .026), .347], size: [OPEN.w + .025, .053, .059], color: CREAM },
      { shape: box, at: [f * (W + .058), 0, .341], size: [.019, OPEN.h, .038], color: GOLD },
    );
    for (let i = -6; i <= 6; i++) {
      p.push({ shape: box, at: [i * .241, y + f * .028, .344], size: [.092,.014,.033],
        turn: [0,0,.19 * f], color: CREAM });
    }
    for (let i = -4; i <= 4; i++) {
      p.push({ shape: box, at: [x + f * .059, i * .212, .345], size: [.016,.075,.032],
        turn: [0,0,.28 * f], color: CREAM });
    }
  }

  for (const [x, y, f] of [[-W - .147,H + .12,1], [W + .163,-H - .15,-1]] as const) {
    p.push(
      { shape: coin, at: [x, y, .356], size: [.104,.061,.104], turn: [Math.PI / 2,0,0], color: GOLD },
      { shape: cloud, at: [x + f * .012,y-.016,.391], size: [.65,.79,.92], turn: [0,0,.14*f], color: BLUE },
      { shape: cloud, at: [x,y+.026,.416], size: [.59,.78,.93], turn: [0,0,.17*f], color: PALE },
    );
  }
  for (const [x, y, f] of [[-W - .114,-H -.15,-1], [W + .117,H + .145,1]] as const) {
    p.push(
      { shape: arch, at: [x,y,.384], size: [.142,.105,.11], turn: [0,0,.31*f], color: LEAF },
      { shape: petal, at: [x-.06,y+.027,.419], size: .81, turn: [0,0,.467], color: MINT },
      { shape: petal, at: [x+.060,y+.025,.413], size: .72, turn: [0,0,2.60], color: LEAF },
      { shape: coin, at: [x+.08*f,y+.092,.414], size: [.037,.043,.037], turn: [Math.PI/2,0,0], color: GOLD },
    );
  }
  p.push(
    { shape: curl, at: [0, H + .222, .349], size: [1.23, 1, 1.38], color: PEACH },
    { shape: curl, at: [0, H + .236, .385], size: [1.18, .95, 1.12], color: PALE },
    { shape: arch, at: [0, H + .227,.426], size: [.13,.080,.085], turn: [0,0,-.24], color: GOLD },
  );

  const geometry = frameOf(p);
  for (const shape of [box, coin, arch, cloud, petal, curl]) shape.dispose();
  return geometry;
}
