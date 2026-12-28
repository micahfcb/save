/** Stained glass and opal segments set in a broken brass starburst. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Shape, TorusGeometry, type BufferGeometry } from "three";
import { frameOf, OPEN, type Piece } from "./kit.ts";

const W = OPEN.w / 2, H = OPEN.h / 2, NAVY = "#231b42", BRASS = "#b8864f", GOLD = "#f1c981";
const GLASS = ["#7657a6", "#bd4864", "#e7a647", "#377f9c", "#68b7aa", "#e5b9b5", "#55458b", "#95b0cf"];
const SHELL = ["#d7c7ed", "#b3d7d8", "#f5dfca", "#deb7bb", "#d3dedc", "#9dbec9"];

export function frame(): BufferGeometry {
  const pieces: Piece[] = [];
  const box = new BoxGeometry(1, 1, 1);
  const stone = new IcosahedronGeometry(1, 0);
  const setting = new CylinderGeometry(1, 1, 1, 12);
  const rail = new CylinderGeometry(.018, .018, 1, 6);
  const profile = (points: readonly [number, number][], depth: number, bevel = .018) => {
    const s = new Shape();
    for (const [i, [x, y]] of points.entries()) {
      if (i) s.lineTo(x, y); else s.moveTo(x, y);
    }
    s.closePath();
    return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSegments: 1, bevelThickness: bevel, bevelSize: bevel });
  };
  const narrow = profile([[-.14, -.07], [.14, -.07], [.19, .19], [.105, .33], [-.11, .13]], .061);
  const broad = profile([[-.17, -.07], [.14, -.07], [.17, .11], [.045, .42], [-.14, .28]], .058);
  const tile = profile([[-.125, -.094], [.073, -.104], [.133, -.016], [.103, .085], [-.092, .094], [-.138, .026]], .061);
  const orbit = new TorusGeometry(.25, .025, 6, 21);
  const gems = [narrow, broad, tile, orbit, box, stone, setting, rail];

  for (const f of [-1, 1]) {
    pieces.push(
      { shape: box, at: [0, f * (H + .15), .145], size: [OPEN.w + .60, .31, .29], color: NAVY },
      { shape: box, at: [f * (W + .15), 0, .145], size: [.31, OPEN.h, .29], color: NAVY },
      { shape: rail, at: [0, f * (H + .025), .316], turn: [0, 0, Math.PI / 2], size: [1, OPEN.w + .05, 1], color: GOLD },
      { shape: rail, at: [f * (W + .025), 0, .316], size: [1, OPEN.h + .05, 1], color: GOLD },
    );
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * .282;
      pieces.push({ shape: tile, at: [x, f * (H + .164), .291], turn: [0, 0, .12 * Math.sin(i * 2.3)], color: SHELL[(i + (f > 0 ? 2 : 0)) % SHELL.length] });
    }
    for (let i = 0; i < 7; i++) {
      pieces.push({ shape: tile, at: [f * (W + .164), (i - 3) * .283, .291], turn: [0, 0, Math.PI / 2 + .12 * Math.sin(i)], color: SHELL[(i + 1) % SHELL.length] });
    }
  }

  // Broken clusters leave the pearl edge visible between the shards.
  const shards = [
    [-1.55, H + .29, .35, .86], [-1.23, H + .29, .11, .77],
    [-.89, H + .28, .28, 1.16], [-.43, H + .30, .11, .65],
    [-.13, H + .31, -.11, .63], [.22, H + .30, -.35, .66],
    [.83, H + .30, -.40, 1.09], [1.29, H + .29, -.24, .89],
    [W + .30, .65, -1.14, .84], [W + .30, .31, -1.46, .63],
    [W + .29, -.38, -1.80, 1.01], [W + .28, -.72, -1.96, .66],
    [1.10, -H - .29, -2.82, .77], [.62, -H - .29, -2.93, .55],
    [-.21, -H - .27, 2.77, .84], [-.87, -H - .29, 2.68, .96],
    [-W - .29, -.64, 1.95, .81], [-W - .28, -.31, 1.72, .63],
    [-W - .29, .38, 1.15, .91], [-W - .29, .79, 1.15, .69],
  ] as const;
  shards.forEach(([x, y, roll, length], i) => {
    const shape = i % 3 === 0 ? broad : narrow;
    const turn: [number, number, number] = [0, 0, roll];
    pieces.push(
      { shape, at: [x, y, .235], size: [.91, length, .93], turn, color: BRASS },
      { shape, at: [x, y, .331], size: [.73, length * .86, .77], turn, color: GLASS[i % GLASS.length], glow: .08 },
    );
  });

  const p: [number, number, number] = [-W - .14, H + .142, .329];
  pieces.push(
    { shape: stone, at: p, size: [.171, .176, .153], color: "#8bc8b2" },
    { shape: orbit, at: p, turn: [.73, .23, .24], color: GOLD },
  );
  for (const [x, y, i] of [[W + .149, H + .15, 1], [W + .147, -H - .15, 5], [-W - .15, -H - .149, 4]]) {
    pieces.push(
      { shape: setting, at: [x, y, .323], turn: [Math.PI / 2, 0, 0], size: [.126, .07, .126], color: BRASS },
      { shape: stone, at: [x, y, .405], size: [.099, .111, .066], color: SHELL[i] },
    );
  }

  const frame = frameOf(pieces);
  for (const g of gems) g.dispose();
  return frame;
}
