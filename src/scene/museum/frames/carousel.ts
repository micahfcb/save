/** Gold wardrobe molding with a little winding key. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type V = [number, number, number];
const W = OPEN.w / 2, H = OPEN.h / 2;
const INK = "#453345", RED = "#87485e", TEAL = "#456477", BRASS = "#bd8b53", GOLD = "#e4b66f", LAMP = "#f6d899";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), bulb = new SphereGeometry(1, 11, 7);
  const disk = new CylinderGeometry(1, 1, 1, 11);
  const rail = (at: V, size: V, color: string, turn: V = [0, 0, 0]) => p.push({ shape: box, at, size, color, turn });
  for (const s of [-1, 1]) {
    rail([0, s * (H + .170), .158], [OPEN.w + .697, .339, .316], INK);
    rail([s * (W + .169), 0, .158], [.349, OPEN.h, .316], INK);
    rail([0, s * (H + .179), .327], [OPEN.w + .622, .261, .055], RED);
    rail([s * (W + .184), 0, .326], [.242, OPEN.h + .607, .054], TEAL);
    rail([0, s * (H + .043), .358], [OPEN.w + .110, .045, .046], GOLD);
    rail([s * (W + .043), 0, .359], [.044, OPEN.h + .117, .044], GOLD);
    rail([0, s * (H + .301), .353], [OPEN.w + .601, .025, .022], BRASS);
    rail([s * (W + .297), 0, .353], [.024, OPEN.h + .620, .026], BRASS);
    for (const t of [-1, 1]) {
      const x = s * (W + .179), y = t * (H + .179);
      p.push({ shape: disk, at: [x, y, .374], size: [.133, .054, .133], turn: [Math.PI / 2, 0, 0], color: BRASS });
      p.push({ shape: bulb, at: [x, y, .410], size: [.081, .080, .043], color: LAMP });
    }
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * .208;
      const d = Math.abs(x);
      p.push({ shape: bulb, at: [x, s * (H + .192 + d * .017), .365], size: [.040, .029, .022], color: i % 2 ? GOLD : LAMP, glow: .082 });
    }
    for (let i = 0; i < 9; i++) {
      const y = (i - 4) * .182;
      rail([s * (W + .188), y, .367], [.136, .021, .021], i % 2 ? BRASS : GOLD, [0, 0, s * (.68 + .13 * Math.cos(i * 1.1))]);
    }
  }
  const scroll = new Shape();
  scroll.moveTo(-.402, .021);
  scroll.quadraticCurveTo(-.250, .041, -.102, .130);
  scroll.quadraticCurveTo(-.006, .188, 0, .229);
  scroll.quadraticCurveTo(.091, .118, .403, .021);
  scroll.quadraticCurveTo(.173, -.040, 0, .082);
  scroll.quadraticCurveTo(-.166, -.041, -.402, .021);
  p.push({ shape: new ExtrudeGeometry(scroll, { depth: .021, curveSegments: 13, bevelEnabled: true, bevelThickness: .010, bevelSize: .008, bevelSegments: 1 }),
    at: [0, H + .230, .383], color: GOLD });
  const key = new TorusGeometry(.081, .019, 6, 17);
  p.push({ shape: key, at: [-.081, -H - .153, .429], turn: [0, 0, .40], size: [1.01, .65, 1], color: GOLD });
  p.push({ shape: key, at: [.082, -H - .151, .429], turn: [0, 0, -.42], size: [1.01, .65, 1], color: GOLD });
  rail([0, -H - .206, .436], [.049, .176, .056], BRASS);
  rail([.026, -H - .264, .438], [.103, .042, .056], GOLD);
  return frameOf(p);
}
