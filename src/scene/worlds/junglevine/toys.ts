/** Dyed cloth stretched over bamboo and wrapped around the existing jungle obstacles. */
import { BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const INK = "#263447", CLOTH = "#354871", AMBER = "#d3a76e", CREAM = "#f2cd9e";
const TEAL = "#3e8f80", MINT = "#74b49b", PALM = "#296953", ORCHID = "#ad4f80", PINK = "#e4839c";
type P2 = readonly [number, number];
function stamp(line: readonly P2[], depth: number, bevelEnabled: boolean) {
  const s = new Shape();
  line.forEach(([x, y], i) => { if (i) s.lineTo(x, y); else s.moveTo(x, y); });
  s.closePath();
  return new ExtrudeGeometry(s, { depth, bevelEnabled, bevelThickness: .014, bevelSize: .017, bevelSegments: 1, curveSegments: 1 });
}
const blade = [[0, -.48], [-.31, -.27], [-.43, .04], [-.29, .31], [0, .59], [.215, .38], [.398, .12], [.35, -.17], [.12, -.38]] as const;
const bloom = [[-.14, -.03], [-.24, .24], [-.22, .45], [0, .63], [.22, .49], [.27, .28], [.15, .033]] as const;

export function toys(spec: WorldSpec, low: boolean) {
  const box = new BoxGeometry(), n = low ? 11 : 19;
  const column = new CylinderGeometry(1, 1, 1, n);
  const hoop = new TorusGeometry(1, .083, low ? 4 : 5, low ? 9 : 18);
  const bud = new SphereGeometry(1, low ? 6 : 10, low ? 4 : 7);
  const leaf = stamp(blade, .032, !low), petal = stamp(bloom, .022, !low);
  const panel = stamp([[-.50, 0], [-.47, .96], [-.24, 1], [.32, .981], [.49, .943], [.5, .061], [.21, .035], [0, .013], [-.29, .043]], .06, !low);
  const pieces: Piece[] = [];

  spec.solids.forEach((solid, bone) => {
    const { h } = solid;
    const put = (p: Omit<Piece, "bone">) => pieces.push({ ...p, bone });
    if (solid.shape.kind === "round") {
      const r = solid.shape.r;
      put({ shape: column, at: [0, h * .455, 0], size: [r * .94, h * .89, r * .94], color: CLOTH });
      put({ shape: column, at: [0, h * .94, 0], size: [r, .184, r], color: TEAL });
      put({ shape: column, at: [0, .09, 0], size: [r, .179, r], color: INK });
      for (const y of [.21, .38, h * .79, h * .88]) {
        put({ shape: hoop, at: [0, y, 0], turn: [Math.PI / 2, 0, .016], size: [r * .945, r * .945, .36], color: y < .25 ? INK : AMBER });
      }
      for (let i = 0; i < (low ? 6 : 9); i++) {
        const a = i / (low ? 6 : 9) * Math.PI * 2;
        put({ shape: leaf, at: [Math.sin(a) * r * .91, h * .57, Math.cos(a) * r * .91],
          turn: [0, a, -.54], size: [.29, .40, .70], color: i % 2 ? MINT : CREAM });
      }
      put({ shape: leaf, at: [0, h + .051, 0], turn: [-Math.PI / 2, 0, .42],
        size: [r * .66, r * .92, .95], color: MINT });
      return;
    }

    const { w, d } = solid.shape;
    const z = d / 2;
    if (solid.look === "wall") {
      put({ shape: panel, at: [0, .035, -z * .84], size: [w * .94, h * .94, d * 12], color: INK });
      put({ shape: panel, at: [0, .075, z * .941], size: [w * .90, h * .899, .70], color: bone % 2 ? CLOTH : "#38595f" });
      for (const side of [-1, 1]) {
        put({ shape: column, at: [side * w * .448, h * .49, 0], size: [.098, h * .99, .098], color: "#a88960" });
        for (let i = 0; i < 4; i++) {
          put({ shape: hoop, at: [side * w * .447, h * (.13 + .21 * i), 0], turn: [Math.PI / 2, 0, 0], size: [.107, .106, .08], color: CREAM });
        }
      }
      for (const j of [0, 1]) {
        put({ shape: column, at: [0, h * (.05 + j * .89), z * .49], turn: [0, 0, Math.PI / 2], size: [.079, w, .079], color: AMBER });
      }
      for (let j = 0; j < 5; j++) {
        const shift = j % 2 ? .72 : -.47;
        const y = h * (.15 + .163 * j);
        const size: [number, number, number] = [.84 + j * .094, .78 + j * .042, .90];
        const angle = -.53 + .19 * j, color = [PALM, MINT, TEAL, CREAM, MINT][j];
        put({ shape: leaf, at: [shift, y, z + .032], turn: [0, 0, angle], size, color });
        put({ shape: box, at: [shift + .019, y, z + .091], turn: [0, 0, angle], size: [.029, size[1] * .78, .015], color: INK });
      }
      for (const side of [-1, 1]) {
        for (const y of [h * .119, h * .843]) {
          put({ shape: bud, at: [side * w * .37, y, z + .060], size: [.041, .045, .028], color: CREAM });
        }
      }
      return;
    }

    put({ shape: box, at: [0, h * .21, 0], size: [w, h * .416, d], color: INK });
    put({ shape: box, at: [0, h * .431, 0], size: [w * .91, .15, d * .92], color: AMBER });
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * w * .22;
      put({ shape: leaf, at: [x, h * .59, -.32 * Math.cos(i * 2)], turn: [.32 + .12 * i, .35 * Math.sin(i * 2.), -.56 + i * .37],
        size: [.90, h * .64, 1.5], color: [PALM, TEAL, MINT, PALM][i] });
    }
    for (const [x, y, z] of [[-.50, h * .75, d * .35], [.51, h * .81, d * .22]]) {
      const petals = low ? 5 : 6;
      for (let i = 0; i < petals; i++) {
        const a = i / petals * Math.PI * 2;
        put({ shape: petal, at: [x + .133 * Math.sin(a), y + .133 * Math.cos(a), z],
          turn: [.09, -.10, -a], size: [.50, .53, .67], color: i % 2 ? PINK : ORCHID });
      }
      put({ shape: bud, at: [x, y, z + .064], size: [.126, .115, .041], color: CREAM });
    }
  });
  return fixtures(spec, pieces, .42, .15);
}
