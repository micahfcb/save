/** Giant washing, woven baskets and spools sit on the existing perimeter solids. */
import { BoxGeometry, CircleGeometry, CylinderGeometry, ExtrudeGeometry, PlaneGeometry, Shape, ShapeGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

type P2 = readonly [number, number];
const WOOD = "#96634f", AMBER = "#c8945e", INK = "#66566a", WICKER = "#bf8d58";
const CREAM = "#fff0cc", TAN = "#edcf99", DENIM = "#6f99b0", TEAL = "#63a899", AGED = "#d4976c";
const RED = "#cb756d", COCOA = "#aa6d65", BLUE = "#97b7cc", SAND = "#e5b78e";

function profile(points: readonly P2[]): Shape {
  const path = new Shape();
  points.forEach(([x, y], i) => { if (i === 0) path.moveTo(x, y); else path.lineTo(x, y); });
  path.closePath();
  return path;
}

export function toys(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], box = new BoxGeometry(), plane = new PlaneGeometry();
  const n = low ? 10 : 18, ring = new CylinderGeometry(1, 1, 1, n, 1, true);
  const lid = new CircleGeometry(1, n).rotateX(-Math.PI / 2);
  const depths = { depth: .048, bevelEnabled: false };
  const shirt = new ExtrudeGeometry(profile([[-.27,.88], [-.56,.81], [-.95,.48], [-.71,.115],
    [-.53,.24], [-.44,-.84], [-.18,-.94], [.44,-.88], [.52,.18], [.74,.125], [.94,.49],
    [.56,.808], [.27,.88],[.09,.69],[-.08,.69]]), depths);
  const slacks = new ExtrudeGeometry(profile([[-.62,.88],[-.67,.35],[-.63,-.86],[-.21,-.93],
    [-.14,.16],[.03,.15],[.18,-.85],[.67,-.84],[.65,.37],[.58,.88]]), depths);
  const quilt = new ExtrudeGeometry(profile([[-.85,.90],[-.86,-.84],[-.55,-.96],[-.28,-.917],
    [.05,-.964],[.49,-.896],[.84,-.87],[.86,.88],[.38,.94],[-.21,.89]]), depths);
  const fold = new ShapeGeometry(profile([[0, .94], [-.26,-.82],[.22,-.89],[.15,.77]]));
  const pocket = new ShapeGeometry(profile([[-.22,.21],[-.208,-.08],[-.14,-.17],[.13,-.178],[.22,-.084],[.219,.21]]));
  const patch = new ShapeGeometry(profile([[0,-.17],[.16,-.012],[.02,.158],[-.162,.0]]));
  const cloth = [shirt, slacks, quilt];

  spec.solids.forEach((s, bone) => {
    if (s.shape.kind === "round") {
      const r = s.shape.r;
      p.push(
        { shape: ring, at: [0, .16, 0], size: [r, .31, r], color: WOOD, bone },
        { shape: ring, at: [0, .74, 0], size: [r * .78, 1.05, r * .78], color: TAN, bone },
        { shape: ring, at: [0, 1.385, 0], size: [r, .23, r], color: AMBER, bone },
        { shape: lid, at: [0, 1.49, 0], size: [r, 1, r], color: SAND, bone },
        { shape: lid, at: [0, 1.499, 0], size: [.36, 1, .36], color: WOOD, bone },
        { shape: lid, at: [0, 1.509, 0], size: [.218, 1, .218], color: INK, bone },
      );
      for (let i = 0; i < (low ? 3 : 6); i++) {
        p.push({ shape: ring, at: [0, .36 + i * (low ? .32 : .15), 0],
          size: [r * .785, .025, r * .785], color: i % 3 === 0 ? CREAM : AGED, bone });
      }
      return;
    }

    const w = s.shape.w, d = s.shape.d, h = s.h;
    if (s.look === "block") {
      p.push(
        { shape: box, at: [0, h * .43, 0], size: [w * .98, h * .86, d * .99], color: WICKER, bone },
        { shape: box, at: [0, h * .854, 0], size: [w, .21, d], color: WOOD, bone },
        { shape: box, at: [0, h * .923, 0], size: [w * .91, .35, d * .91], color: bone % 2 ? BLUE : SAND, bone },
      );
      for (const f of [-1, 1]) {
        const turn = [0, f > 0 ? 0 : Math.PI, 0] as const;
        for (let i = 0; i < 5; i++) {
          p.push({ shape: plane, at: [0, .30 + .416 * i, f * d * .501], size: [w * .98, .092, 1], turn,
            color: i % 2 ? TAN : AMBER, bone });
        }
        for (let i = 0; i < 6; i++) {
          p.push({ shape: plane, at: [(i - 2.5) * w * .151, h * .44, f * d * .506],
            size: [.095, h * .776, 1], turn, color: WOOD, bone });
        }
        p.push(
          { shape: quilt, at: [f * .46, h * .782, f * (d * .457 + .051)], size: [.64, .60, .48],
            turn: [0, turn[1], f * .12], color: bone % 2 ? BLUE : SAND, bone },
          { shape: patch, at: [f * .46, h * .762, f * (d * .457 + .083)], size: .82, turn, color: CREAM, bone },
        );
      }
      return;
    }

    const count = bone % cloth.length, scheme = [RED, DENIM, TEAL, AGED, COCOA, BLUE][bone % 6];
    p.push(
      { shape: box, at: [0, .20, 0], size: [w, .40, d], color: WOOD, bone },
      { shape: box, at: [0, .415, 0], size: [w * .96, .06, d * .94], color: AMBER, bone },
      { shape: box, at: [0, h * .958, 0], size: [w * 1.04, .107, d * .49], color: AMBER, bone },
      { shape: box, at: [0, h * .565, 0], size: [w * .95, .073, .19], color: WOOD, bone },
    );
    for (const f of [-1, 1]) {
      p.push({ shape: box, at: [f * w * .467, h * .50, 0],
        size: [.112, h, d * .57], turn: [0, 0, -.02 * f], color: WOOD, bone });
    }
    for (const f of [-1, 1]) {
      const turn = [0, f > 0 ? 0 : Math.PI, 0] as const;
      const z = d * .446 * f;
      p.push(
        { shape: cloth[count], at: [0, h * .585, z], size: [w * .452, h * .426, .78], turn, color: scheme, bone },
        { shape: fold, at: [f * w * .097, h * .582, z + .046 * f],
          size: [.35, h * .397, 1], turn, color: count === 1 ? BLUE : SAND, bone },
        { shape: box, at: [w * .18, h * .952, z], size: [.125, .302, .147], turn: [.13,0,.11], color: CREAM, bone },
        { shape: box, at: [-w * .18, h * .951, z], size: [.131, .289, .141], turn: [-.12,0,-.07], color: CREAM, bone },
      );
      if (count === 0) {
        p.push(
          { shape: plane, at: [0, h * .565, z + .043 * f], size: [.047, h * .631, 1], turn, color: TAN, bone },
          { shape: pocket, at: [f * w * .127, h * .667, z + .053 * f], size: [1.31, 1.52, 1], turn, color: COCOA, bone },
        );
        for (let i = 0; i < 5; i++) {
          p.push({ shape: patch, at: [-.13, h * (.407 + i * .073), z + .057 * f], size: .185, turn, color: CREAM, bone });
        }
      } else if (count === 1) {
        p.push(
          { shape: plane, at: [0, h * .862, z + .046 * f], size: [w * .54, .20, 1], turn, color: WOOD, bone },
          { shape: pocket, at: [f * w * .159, h * .690, z + .053 * f], size: [1.57, 1.81, 1], turn, color: CREAM, bone },
          { shape: patch, at: [f * w * .161, h * .681, z + .065 * f], size: .58, turn, color: BLUE, bone },
        );
      } else {
        for (const k of [-1, 1]) {
          const x = k * w * .302;
          p.push(
            { shape: plane, at: [x, h * .584, z + .045 * f], size: [.120, h * .723, 1], turn, color: CREAM, bone },
            { shape: plane, at: [x + .129 * k, h * .584, z + .045 * f], size: [.034, h * .723, 1], turn, color: CREAM, bone },
          );
        }
        for (let k = 0; k < 4; k++) {
          p.push({ shape: patch, at: [-.06 + .18 * (k % 2), h * (.354 + .154 * k), z + .053 * f],
            size: [1.34, 1.66, 1], turn, color: CREAM, bone });
        }
      }
    }
  });
  return fixtures(spec, p, .48, .19);
}
