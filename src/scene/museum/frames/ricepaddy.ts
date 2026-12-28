/** Carved indigo rails and shallow rice-stalk relief around the Rice Hills print. */
import { BoxGeometry, ExtrudeGeometry, Shape, SphereGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2;
const H = OPEN.h / 2;

export function frame(): BufferGeometry {
  const pieces: Piece[] = [];
  const box = new BoxGeometry(1, 1, 1);
  const grain = new SphereGeometry(1, 8, 5);
  const rail = "#23394d";
  const ink = "#172a3d";
  const blue = "#415b6b";
  const straw = "#d3ab72";
  const ivory = "#e9d7a6";
  const seal = "#9e483c";

  function strip(x: number, y: number, z: number, width: number, height: number, depth: number, color: string, turn = 0) {
    pieces.push({ shape: box, at: [x, y, z], size: [width, height, depth], turn: [0, 0, turn], color });
  }

  for (const side of [-1, 1]) {
    strip(0, side * (H + .18), .17, OPEN.w + .72, .36, .34, rail);
    strip(side * (W + .18), 0, .17, .36, OPEN.h, .34, rail);
    strip(0, side * (H + .33), .34, OPEN.w + .70, .042, .034, ink);
    strip(side * (W + .33), 0, .34, .042, OPEN.h + .62, .034, ink);
    strip(0, side * (H + .028), .347, OPEN.w + .104, .036, .032, straw);
    strip(side * (W + .028), 0, .347, .036, OPEN.h + .04, .032, straw);

    // Offset burin cuts let the grain of the block show through the ink.
    for (let i = 0; i < 25; i++) {
      const x = -1.49 + i * .124;
      const length = .062 + ((i * 11) % 13) * .008;
      strip(x, side * (H + .177 + Math.sin(i * 1.7) * .044), .341,
        length, .011, .012, i % 3 ? blue : ink, side * (i % 2 ? -.13 : .21));
    }
    for (let i = 0; i < 16; i++) {
      const y = -.78 + i * .101;
      strip(side * (W + .173 + Math.sin(i * 1.3) * .040), y, .341,
        .061 + ((i * 5) % 11) * .008, .010, .012, i % 3 ? blue : ink, 1.49 + side * i % 3 * .11);
    }

    for (const row of [-1, 1]) {
      const at = [side * (W + .192), row * (H + .192)] as const;
      strip(at[0], at[1], .365, .211, .211, .045, ink, Math.PI / 4);
      strip(at[0], at[1], .39, .153, .153, .024, row > 0 ? seal : blue, Math.PI / 4);
      strip(at[0], at[1] - .003, .407, .027, .160, .017, straw, -side * .27);
      for (let i = 0; i < 3; i++) {
        const shift = .013 + i * .028;
        for (const branch of [-1, 1]) {
          pieces.push({
            shape: grain, at: [at[0] + branch * (.021 + i * .006), at[1] + shift - .043, .421],
            size: [.012, .033, .012], turn: [0, 0, -branch * .65 - side * .24], color: ivory,
          });
        }
      }
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const left = .32 + i * .236;
      const y = -H - .255 + i * .027;
      strip(side * (left + .103), y, .359, .224, .012, .023, straw);
      strip(side * (left + .216), y + .013, .359, .012, .031, .023, straw);
    }
  }

  const rice = new Shape();
  rice.moveTo(-.138, -.078);
  rice.quadraticCurveTo(-.164, -.067, -.137, -.019);
  rice.quadraticCurveTo(-.080, .067, -.017, .119);
  rice.quadraticCurveTo(.006, .137, .035, .092);
  rice.quadraticCurveTo(.106, .016, .145, -.039);
  rice.quadraticCurveTo(.165, -.079, .121, -.085);
  rice.lineTo(-.138, -.078);
  const badge = new ExtrudeGeometry(rice, { depth: .024, bevelEnabled: false, curveSegments: 4 });
  strip(0, -H - .163, .373, .362, .284, .055, ink);
  pieces.push({ shape: badge, at: [0, -H - .167, .415], color: ivory });
  strip(.003, -H - .221, .439, .108, .054, .013, ink, .04);
  return frameOf(pieces);
}
