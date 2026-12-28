/** Cutaway paddy banks, a drying rack, a storehouse and four springy straw bundles. */
import { BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, TorusGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const DARK = "#294752", INK = "#35535b", MUD = "#77735c", BANK = "#a49a68", SAGE = "#76967d";
const WATER = "#689697", EDGE = "#91a999", REED = "#c7b275", STALK = "#7f925a", STRAW = "#c1a878", ROPE = "#e5ce9a";
const TEAL = "#538f9a", IVORY = "#e6d6ab", WOOD = "#695c4e", RUSSET = "#945f4f";
const TAU = Math.PI * 2;

export function terraces(spec: WorldSpec, low: boolean) {
  const p: Piece[] = [], panel = new BoxGeometry(1, 1, 1), round = low ? 12 : 20;
  const drum = new CylinderGeometry(1, 1, 1, round), straw = new CylinderGeometry(.78, 1, 1, low ? 9 : 14);
  const loop = new TorusGeometry(1, .045, 4, round), pillow = new SphereGeometry(1, low ? 7 : 10, low ? 5 : 6);
  const blade = new ConeGeometry(1, 1, low ? 3 : 5);
  for (const [bone, s] of spec.solids.entries()) {
    const put = (shape: Piece["shape"], color: string, at: Piece["at"], size: Piece["size"], turn?: Piece["turn"]) => p.push({ bone, shape, at, size, color, turn });
    const block = (color: string, x: number, y: number, z: number, wide: number, high: number, deep: number) => put(panel, color, [x, y, z], [wide, high, deep]);
    if (s.shape.kind === "round") {
      const r = s.shape.r, h = s.h;
      put(drum, INK, [0, .12, 0], [r, .24, r]);
      put(straw, STRAW, [0, .65, 0], [r * .89, .97, r * .89]);
      put(drum, ROPE, [0, .35, 0], [r * .91, .075, r * .91]);
      put(drum, BANK, [0, 1.01, 0], [r * .94, .26, r * .94]);
      put(straw, TEAL, [0, h - .24, 0], [r, .43, r]);
      put(drum, WATER, [0, h - .073, 0], [r * .77, .135, r * .77]);
      for (const v of [.51, .74]) put(loop, v > .6 ? IVORY : INK, [0, h - .004, 0], r * v, [-Math.PI / 2, 0, 0]);
      const n = low ? 9 : 15;
      for (let i = 0; i < n; i++) {
        const a = TAU * i / n, x = Math.sin(a) * r * .86, z = Math.cos(a) * r * .86;
        put(straw, i % 2 ? ROPE : BANK, [x, .56, z], [.035, .674, .038], [.14 * Math.cos(a), a, -.14 * Math.sin(a)]);
      }
      continue;
    }
    const { w, d } = s.shape;
    if (s.look === "wall") {
      // The narrow silhouette is a cross-section through flooded, stepped terraces.
      block(DARK, 0, .18, 0, w, .33, d);
      for (let row = 0; row < 5; row++) {
        const y = .335 + row * .709, z = -.071 * row, width = w - .23 * row;
        block(row % 2 ? MUD : BANK, -.04 * row, y + .305, z, width, .61, d * (.96 - .10 * row));
        block(INK, -.04 * row, y + .583, z + .265 - row * .031, width, .078, .18);
        block(row % 2 ? SAGE : WATER, -.04 * row, y + .634, z + .18, width - .09, .067, .207);
        const count = low ? 4 : 7;
        for (let k = 0; k < count; k++) {
          const x = -.04 * row + (-.5 + (k + .5) / count) * (width - .22);
          const f = .25 + .03 * ((row + k * 5 + bone) % 4);
          put(blade, k % 3 ? STALK : REED, [x, y + .67 + f / 2, z + .213], [.094, f, .041], [0, 0, ((k + row) % 3 - 1) * .16]);
          if (!low) put(blade, REED, [x + .084, y + .67 + f * .37, z + .192], [.062, f * .81, .038], [0, 0, -.24]);
        }
      }
      block(SAGE, -.16, 4.07, -.31, 2.61, .16, .34);
    } else if (s.id === "block-1") {
      // A little storehouse at the end of the irrigation walk.
      block(WOOD, 0, .205, 0, w, .37, d);
      block(IVORY, 0, 1.2, -.05, w * .88, 1.80, d * .82);
      block(INK, 0, 1.03, d * .39, w * .36, 1.37, .095);
      for (const x of [-.42, -.14, .14, .42]) block(WOOD, x, 1.04, d * .43, .048, 1.35, .066);
      for (const x of [-.26, .26]) put(panel, RUSSET, [x * w, 2.296, 0], [w * .57, .117, d], [0, 0, -Math.sign(x) * .45]);
      block(DARK, 0, 2.58, 0, .16, .124, d);
      for (const y of [.59, 1.82]) block(EDGE, 0, y, d * .42, w * .90, .112, .076);
    } else {
      block(WOOD, 0, .39, 0, w, .72, d);
      block(BANK, 0, .774, 0, w, .083, d);
      for (let row = 0; row < 3; row++) {
        const h = .98 + row * .39;
        for (const x of [-.89, 0, .89]) {
          put(pillow, row % 2 ? REED : STRAW, [x, h, -.035 + row * .064], [.44, .241, .66], [0, -.13 + row * .23, .2 * Math.sin(x * 2 + row)]);
          put(loop, ROPE, [x, h + .033, .08], [.431, .234, .59], [0, row * .23, .19 * Math.sin(x * 2 + row)]);
        }
      }
      for (const x of [-1.3, 1.3]) block(INK, x, 1.402, -.57, .091, 2.79, .11);
      block(SAGE, 0, 2.69, -.32, w, .12, .98);
    }
  }
  return fixtures(spec, p, .32, .16);
}
