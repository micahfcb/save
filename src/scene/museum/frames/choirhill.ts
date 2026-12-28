/** A velvet proscenium, braided edges and a stitched wildflower clasp. */
import { BoxGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

type V = [number, number, number];
const W = OPEN.w / 2, H = OPEN.h / 2;
const WINE = "#663858", VELVET = "#89435d", DARK = "#4d2d49", ROSE = "#b76c7d", GOLD = "#cfaa6c", PALE = "#efd19a";

export function frame(): BufferGeometry {
  const p: Piece[] = [], box = new BoxGeometry(), puff = new SphereGeometry(1, 13, 9);
  const bar = (at: V, size: V, color: string, turn: V = [0, 0, 0]) => p.push({ shape: box, at, size, color, turn });
  for (const side of [-1, 1]) {
    bar([0, side * (H + .173), .154], [OPEN.w + .70, .346, .308], DARK);
    bar([side * (W + .170), 0, .154], [.350, OPEN.h, .309], DARK);
    bar([0, side * (H + .191), .317], [OPEN.w + .625, .272, .072], VELVET);
    bar([side * (W + .181), 0, .317], [.256, OPEN.h + .655, .072], WINE);
    bar([0, side * (H + .044), .358], [OPEN.w + .128, .038, .046], GOLD);
    bar([side * (W + .043), 0, .358], [.039, OPEN.h + .127, .046], GOLD);
    for (const t of [-1, 1]) {
      const x = side * (W + .182), y = t * (H + .194);
      p.push({ shape: puff, at: [x, y, .361], size: [.148, .142, .075], color: ROSE });
      p.push({ shape: puff, at: [x, y, .436], size: [.049, .048, .020], color: PALE });
    }
    for (let i = 0; i < 24; i++) {
      const x = (i - 11.5) * .133, a = .46 + .18 * Math.cos(i * .67);
      for (const t of [-1, 1]) {
        bar([x, side * (H + .192 + t * .039), .369], [.015, .099, .014], t > 0 ? GOLD : ROSE, [0, 0, t * a]);
      }
    }
    for (let i = 0; i < 16; i++) {
      const y = (i - 7.5) * .111;
      bar([side * (W + .188), y, .367], [.144, .016, .012], i % 2 ? GOLD : ROSE,
        [0, 0, side * (.36 + .10 * Math.cos(i * .83))]);
    }
  }
  const banner = new Shape();
  banner.moveTo(-.451, .095);
  banner.quadraticCurveTo(0, -.153, .451, .095);
  banner.lineTo(.417, .168);
  banner.quadraticCurveTo(0, -.027, -.417, .168);
  banner.closePath();
  p.push({ shape: new ExtrudeGeometry(banner, { depth: .025, curveSegments: 16, bevelEnabled: true, bevelSize: .010, bevelThickness: .008, bevelSegments: 1 }),
    at: [0, H + .167, .386], color: GOLD });
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * i / 3 + .19;
    p.push({ shape: puff, at: [.109 * Math.cos(a), -H - .188 + .099 * Math.sin(a), .410],
      size: [.099, .062, .035], turn: [0, 0, a], color: i % 2 ? ROSE : VELVET });
  }
  p.push({ shape: puff, at: [0, -H - .184, .448], size: [.071, .068, .029], color: PALE });
  return frameOf(p);
}
