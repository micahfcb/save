/** Porcelain valves, Bakelite meters, and spring coils attached to the existing solids. */
import { BoxGeometry, CircleGeometry, PlaneGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const BAKELITE = "#273741", IRON = "#455a62", BRASS = "#c59156", COPPER = "#b96946";
const PORCELAIN = "#efe1c1", GLAZE = "#5ca8a9", NEEDLE = "#ae4a38";

export function bench(spec: WorldSpec, low: boolean) {
  const box = new BoxGeometry(), n = low ? 8 : 20;
  const cylinder = new CylinderGeometry(1, 1, 1, n);
  const ring = new TorusGeometry(1, .095, low ? 3 : 6, low ? 9 : 24);
  const bulb = new SphereGeometry(1, low ? 6 : 14, low ? 4 : 8);
  // On small screens the front markings and rivets need no hidden backs.
  const stamp=low?new CircleGeometry(1,8).rotateX(-Math.PI/2):cylinder;
  const tick=low?new PlaneGeometry():box;
  const pieces: Piece[] = [];

  spec.solids.forEach((solid, bone) => {
    const h = solid.h;
    const put = (p: Omit<Piece, "bone">) => pieces.push({ ...p, bone });
    if (solid.shape.kind === "round") {
      const r = solid.shape.r;
      put({ shape: cylinder, at: [0, .13, 0], size: [r, .26, r], color: BAKELITE });
      put({ shape: cylinder, at: [0, h * .46, 0], size: [r * .81, h * .76, r * .81], color: GLAZE });
      put({ shape: cylinder, at: [0, h - .15, 0], size: [r, .30, r], color: IRON });
      put({ shape: cylinder, at: [0, h + .01, 0], size: [r * .77, .05, r * .77], color: "#96cff0", glow: .16 });
      put({ shape: ring, at: [0, h + .048, 0], turn: [Math.PI / 2, 0, 0], size: [r * .66, r * .66, r * .38], color: BRASS });
      for (let turn = 0; turn < (low ? 4 : 7); turn++) {
        put({ shape: ring, at: [0, .27 + turn * (low ? .239 : .143), 0], turn: [Math.PI / 2, 0, .065], size: [r * .87, r * .87, .55], color: turn % 3 === 1 ? BRASS : COPPER });
      }
      return;
    }

    const { w, d } = solid.shape;
    put({ shape: box, at: [0, .18, 0], size: [w, .36, d], color: "#704a33" });
    put({ shape: box, at: [0, h * .48, 0], size: [w * .93, h * .83, d * .88], color: BAKELITE });
    put({ shape: box, at: [0, h * .91, 0], size: [w * .98, .31, d * .99], color: IRON });
    put({ shape: box, at: [0, h * .46, d * .45], size: [w * .87, h * .69, .087], color: BRASS });
    put({ shape: box, at: [0, h * .46, d * .50], size: [w * .80, h * .63, .068], color: "#506267" });
    for (const side of [-1, 1]) {
      for (const y of [h * .18, h * .76]) {
        put({ shape: stamp, at: [side * w * .405, y, d * .556], turn: [Math.PI / 2, 0, 0], size: [.085, .056, .085], color: PORCELAIN });
      }
    }

    const meterY = h * (solid.look === "wall" ? .61 : .57);
    const face = solid.look === "wall" ? .76 : .62;
    const z = d * .5 + .105;
    put({ shape: cylinder, at: [0, meterY, z], turn: [Math.PI / 2, 0, 0], size: [face, .14, face], color: BRASS });
    put({ shape: stamp, at: [0, meterY, z + .094], turn: [Math.PI / 2, 0, 0], size: [face * .84, .062, face * .84], color: PORCELAIN });
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .34;
      put({ shape: tick, at: [face * .66 * Math.sin(a), meterY + face * .66 * Math.cos(a), z + .115], turn: [0, 0, -a], size: [.038, .097, .023], color: IRON });
    }
    const sign = solid.pos[0] > 0 ? 1 : -1;
    put({ shape: box, at: [face * .143 * sign, meterY + face * .24, z + .142], turn: [0, 0, -.48 * sign], size: [.048, face * .56, .055], color: NEEDLE });
    put({ shape: bulb, at: [0, meterY, z + .151], size: [.09, .09, .045], color: BRASS });
    for (const side of [-1, 1]) {
      const x = w * .275 * side;
      put({ shape: cylinder, at: [x, h * .25, d * .548], turn: [Math.PI / 2, 0, 0], size: [.26, .11, .26], color: BAKELITE });
      put({ shape: bulb, at: [x, h * .25, d * .612], size: [.147, .147, .103], color: side === sign ? "#76c7e2" : "#e79d55", glow: .19 });
      if (solid.look === "wall") {
        put({ shape: cylinder, at: [x, h * .913, 0], size: [.128, h * .163, .128], color: PORCELAIN });
        for (let row = 0; row < 3; row++) {
          put({ shape: ring, at: [x, h * .852 + .155 * row, 0], turn: [Math.PI / 2, 0, 0], size: [.19, .19, .45], color: row === 1 ? PORCELAIN : COPPER });
        }
        put({ shape: bulb, at: [x, h * .997, 0], size: [.133, .092, .133], color: BRASS });
      }
    }
    if (solid.look === "wall" && bone % 2 === 0) {
      const wire = [[-.18, .93], [-.08, .976], [.065, .94], [.143, .987], [.24, .951]];
      for (let j = 1; j < wire.length; j++) {
        const [x0, y0] = wire[j - 1], [x1, y1] = wire[j], dx = x1 - x0, dy = (y1 - y0) * h;
        put({ shape: box, at: [(x0 + x1) * .5 * w, (y0 + y1) * h * .5, d * .41],
          size: [Math.hypot(dx * w, dy), .038, .027], turn: [0, 0, Math.atan2(dy, dx * w)], color: "#8edaff", glow: .40 });
      }
    }
    if (solid.look !== "wall") {
      for (const side of [-1, 1]) {
        for (let turn = 0; turn < (low?3:5); turn++) {
          put({ shape: ring, at: [side * .51, h * .95 + turn * (low?.071:.038), 0], turn: [Math.PI / 2, 0, .13], size: [.29, .39, .26], color: turn % 2 ? BRASS : COPPER });
        }
      }
    }
  });
  return fixtures(spec, pieces, .64, .44);
}
