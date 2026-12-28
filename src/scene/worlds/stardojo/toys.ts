/** Lacquered paper scenery fits the original solids along the stage edge. */
import { BoxGeometry, CircleGeometry, CylinderGeometry, PlaneGeometry, Shape, ShapeGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const CHARCOAL = "#28233b", LACQUER = "#642734", RED = "#a5443b", INK = "#403248";
const AMBER = "#cc9861", PAPER = "#e9ba7e", CORE = "#fbd095", TINT = "#be805c";

function cut(points: readonly (readonly [number, number])[]): ShapeGeometry {
  const s = new Shape();
  for (const [i, [x, y]] of points.entries()) {
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return new ShapeGeometry(s);
}

export function toys(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], box = new BoxGeometry(), plane = new PlaneGeometry();
  const round = low ? 9 : 18, drum = new CylinderGeometry(1, 1, 1, round, 1, true);
  const skin = new CircleGeometry(1, round).rotateX(-Math.PI / 2);
  const shell = new CylinderGeometry(1, .92, 1, round, 1, true);
  const fan = cut([[-1, 0], [-.86, .41], [-.60, .75], [-.24,.98], [.24,.98],
    [.60,.75], [.86,.41], [1,0], [.21,-.12], [-.21,-.12]]);
  const leaf = cut([[0,-.04], [.27,-.15], [.72,-.105], [1, .05], [.68,.135], [.24,.10]]);
  const knot = cut([[0,-.125],[.089,0],[0,.124],[-.089,0]]);
  spec.solids.forEach((s, bone) => {
    if (s.shape.kind === "round") {
      const r = s.shape.r;
      p.push(
        { shape: drum, at: [0, s.h * .109, 0], size: [r, s.h * .208, r], color: CHARCOAL, bone },
        { shape: shell, at: [0, s.h * .51, 0], size: [r * .94, s.h * .73, r * .94], color: LACQUER, bone },
        { shape: drum, at: [0, s.h * .86, 0], size: [r, s.h * .13, r], color: RED, bone },
        { shape: drum, at: [0, s.h * .939, 0], size: [r * .93, s.h * .11, r * .93], color: AMBER, bone },
        { shape: skin, at: [0, s.h * .991, 0], size: [r * .97, 1, r * .97], color: PAPER, bone },
      );
      for (let i = 0; i < (low ? 6 : 10); i++) {
        const a = i * Math.PI * 2 / (low ? 6 : 10);
        p.push({ shape: plane, at: [r * .953 * Math.sin(a), s.h * .515, r * .953 * Math.cos(a)],
          size: [.086, s.h * .615, 1], turn: [0, a, -.08], color: TINT, bone });
      }
      return;
    }

    const w = s.shape.w, d = s.shape.d, h = s.h;
    if (s.look === "block") {
      p.push(
        { shape: box, at: [0, h / 2, 0], size: [w * .98, h, d * .99], color: CHARCOAL, bone },
        { shape: box, at: [0, h * .588, 0], size: [w, h * .102, d], color: RED, bone },
        { shape: box, at: [0, h * .968, 0], size: [w * .98, .15, d], color: LACQUER, bone },
      );
      for (const f of [-1, 1]) {
        const turn = [0, f > 0 ? 0 : Math.PI, 0] as const;
        p.push(
          { shape: box, at: [0, h * .54, f * d * .50], size: [w * .79, h * .65, .08], color: LACQUER, bone },
          { shape: fan, at: [0, h * .44, f * (d * .5 + .048)], size: [w * .29, h * .26, 1], turn, color: AMBER, bone },
          { shape: knot, at: [0, h * .43, f * (d * .5 + .059)], size: [1.18, 1.1, 1], turn, color: LACQUER, bone },
        );
      }
      return;
    }

    p.push(
      { shape: box, at: [0, .21, 0], size: [w, .42, d * 1.01], color: CHARCOAL, bone },
      { shape: box, at: [0, h * .946, 0], size: [w, .23, d], color: RED, bone },
      { shape: box, at: [0, h * .994, 0], size: [w * 1.04, .079, d * .94], color: AMBER, bone },
      { shape: box, at: [0, h * .513, 0], size: [w * .91, h * .845, d * .38], color: PAPER, bone },
    );
    for (const f of [-1, 1]) {
      const y = d * .50 * f;
      p.push(
        { shape: box, at: [f * w * .458, h * .51, 0], size: [.145, h * .877, d * .97], color: LACQUER, bone },
        { shape: plane, at: [f * w * .448, h * .49, y], size: [.035, h * .84, 1],
          turn: [0, f > 0 ? 0 : Math.PI, 0], color: AMBER, bone },
      );
    }
    for (const f of [-1, 1]) {
      const z = f * d * .195, angle = f > 0 ? 0 : Math.PI, turn = [0, angle, 0] as const;
      p.push(
        { shape: plane, at: [0, h * .23, z], size: [w * .88, h * .265, 1], turn, color: TINT, bone },
        { shape: plane, at: [0, h * .733, z], size: [w * .88, h * .346, 1], turn, color: CORE, glow: .020, bone },
        { shape: plane, at: [0, h * .195, z * 1.7], size: [w * .95, .094, 1], turn, color: RED, bone },
        { shape: plane, at: [0, h * .478, z * 1.65], size: [w * .88, .054, 1], turn, color: LACQUER, bone },
        { shape: plane, at: [0, h * .703, z * 1.65], size: [w * .88, .049, 1], turn, color: LACQUER, bone },
      );
      for (const q of [-1, 1]) {
        const x = q * w * .236;
        p.push({ shape: plane, at: [x, h * .548, z * 1.60], size: [.039, h * .775, 1], turn, color: LACQUER, bone });
      }
      const direction = bone % 2 ? -1 : 1;
      const stalkX = direction * w * .053;
      const front = z * 1.29;
      p.push({ shape: plane, at: [stalkX, h * .49, front],
        size: [.072, h * .66, 1], turn: [0, angle, -.31 * direction * f], color: INK, bone });
      for (let k = 0; k < (low ? 4 : 6); k++) {
        const sign = k % 2 ? -1 : 1;
        const leafY = h * (.36 + k * .079);
        const base = stalkX + (leafY - h * .49) * .322 * direction;
        p.push(
          { shape: leaf, at: [base, leafY, front * 1.07], size: [w * (.20 + .016 * k), .58, 1],
            turn: [0, angle, f * (.28 + k * .05 + (sign < 0 ? Math.PI : 0))], color: INK, bone },
          { shape: leaf, at: [base, leafY + .015, front * 1.08], size: [w * .207, .44, 1],
            turn: [0, angle, f * (.54 + k * .049 + (sign < 0 ? Math.PI : 0))], color: CHARCOAL, bone },
        );
      }
    }
  });
  return fixtures(spec, p, .43, .23);
}
