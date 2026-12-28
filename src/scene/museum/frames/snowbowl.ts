/** A stadium scarf stretched around the photograph, with a felt football badge. */
import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2;
const CREAM = "#f3e2bf", PLUM = "#5c3371", NAVY = "#243653", GOLD = "#e9a849";

export function frame(): BufferGeometry {
  const pieces: Piece[] = [];
  const box = new BoxGeometry(1, 1, 1), ball = new SphereGeometry(1, 10, 6);
  const plush = new SphereGeometry(1, 7, 4);
  const cord = new CylinderGeometry(.115, .115, 1, 8);
  const shapes: BufferGeometry[] = [box, ball, plush, cord];

  function binding(length: number, x: number, y: number, across: boolean) {
    const turn: [number, number, number] = [0, 0, across ? Math.PI / 2 : 0];
    pieces.push({ shape: cord, at: [x, y, .20], size: [1, length, 1], turn, color: NAVY });
    const loops = Math.ceil(length * 2.7), steps = loops * 5;
    for (const f of [-1, 1]) {
      const line = new CatmullRomCurve3(Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps, a = t * loops * Math.PI * 2;
        return new Vector3(f * Math.sin(a) * .056, (t - .5) * length, f * Math.cos(a) * .038);
      }));
      const braid = new TubeGeometry(line, steps, .044, 5);
      shapes.push(braid);
      pieces.push({ shape: braid, at: [x, y, .308], turn, color: f > 0 ? CREAM : GOLD });
    }
  }

  for (const f of [-1, 1]) {
    binding(OPEN.h + .72, f * (W + .15), .10, false);
    binding(OPEN.w + .47, 0, f * (H + .14), true);
    for (const g of [-1, 1]) {
      const x = f * (W + .15), y = g * (H + .14);
      pieces.push(
        { shape: ball, at: [x, y, .30], size: [.157, .155, .13], color: PLUM },
        { shape: ball, at: [x, y, .429], size: [.064, .065, .016], color: CREAM },
      );
      for (const i of [-1, 0, 1]) {
        pieces.push({ shape: box, at: [x + i * .062, y + .092, .405], turn: [0, 0, .38], size: [.035, .018, .025], color: GOLD });
      }
    }
    // The goal's uprights end in wool pompoms.
    const x = f * (W + .15), y = H + .45;
    pieces.push({ shape: ball, at: [x, y, .24], size: [.145, .147, .135], color: CREAM });
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      pieces.push({ shape: plush, at: [x + .106 * Math.sin(a), y + .105 * Math.cos(a), .263], size: .067, color: i % 2 ? CREAM : "#e2c997" });
    }
  }

  // Layered appliqué and embroidery keep the laces visible on the small frame.
  pieces.push(
    { shape: ball, at: [0, H + .33, .30], turn: [0, 0, .17], size: [.49, .225, .13], color: PLUM },
    { shape: ball, at: [0, H + .35, .38], turn: [0, 0, .17], size: [.36, .168, .105], color: "#b86a3c" },
    { shape: box, at: [0, H + .36, .492], turn: [0, 0, .17], size: [.25, .024, .022], color: CREAM },
  );
  for (const i of [-2, -1, 0, 1, 2]) {
    pieces.push({ shape: box, at: [i * .052, H + .36 + i * .009, .49], turn: [0, 0, .17], size: [.019, .079, .02], color: CREAM });
  }

  const geometry = frameOf(pieces);
  for (const shape of shapes) shape.dispose();
  return geometry;
}
