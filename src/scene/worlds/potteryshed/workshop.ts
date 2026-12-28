/** Drying racks, workbenches and throwing wheels. Their positions and bounds come from the level spec. */
import { BoxGeometry, CylinderGeometry, LatheGeometry, Shape, ShapeGeometry, TorusGeometry, Vector2 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import type { Piece } from "../../bricks/pieces.ts";
import { fixtures } from "../arena.ts";

const WOOD = "#664138", POST = "#85583f", EDGE = "#a5744e", SAND = "#cead80";
const INK = "#442f39", TERRA = "#b66542", SLIP = "#d59a69", TEAL = "#398f97", BLUE = "#47758b", LEAF = "#8e9b73", RED = "#a7514f";
const PAINT = [TERRA, TEAL, SLIP, BLUE, LEAF, RED];
const TAU = Math.PI * 2;
const kilnMouth = (r: number, h: number) => {
  const s = new Shape();
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h);
  s.absarc(0, h, r, 0, Math.PI, false); s.lineTo(-r, 0);
  return new ShapeGeometry(s, 10);
};

export function workshop(spec: WorldSpec, low: boolean) {
  const pieces: Piece[] = [], box = new BoxGeometry(1, 1, 1), round = low ? 10 : 22;
  const disc = new CylinderGeometry(1, 1, 1, round), rim = new TorusGeometry(1, .046, 5, round);
  const profile = (high: boolean) => new LatheGeometry((low ? [[.46,0],[.74,.35],[high?.51:.66,.8],[.61,1],[.44,.94],[0,.61]] : high ? [[0, 0], [.55, 0], [.64, .13], [.73, .36], [.68, .63], [.54, .79], [.49, .89], [.55, .98], [.43, 1.0], [.38, .90], [.37, .79], [.30, .18], [0, .15]] : [[0, 0], [.46, 0], [.70, .18], [.78, .40], [.65, .68], [.61, .83], [.69, .93], [.58, .94], [.49, .75], [.38, .24], [0, .15]]).map(([x, y]) => new Vector2(x, y)), low ? 6 : 15);
  const bowl = profile(false), jar = profile(true);
  const under = new LatheGeometry([[.36, .25], [.59, .28], [.71, .55], [.64, .78], [.49, .90]].map(([x, y]) => new Vector2(x, y)), low ? 6 : 15);
  for (const [bone, s] of spec.solids.entries()) {
    const put = (shape: Piece["shape"], color: string, at: Piece["at"], size: Piece["size"], turn?: Piece["turn"], glow?: number) => pieces.push({ bone, shape, color, at, size, turn, glow });
    const plank = (color: string, x: number, y: number, z: number, wide: number, tall: number, deep: number) => put(box, color, [x, y, z], [wide, tall, deep]);
    if (s.shape.kind === "round") {
      const r = s.shape.r, h = s.h;
      put(disc, INK, [0, .15, 0], [r * .98, .29, r * .98]);
      put(disc, POST, [0, .64, 0], [r * .79, .76, r * .79]);
      put(disc, TERRA, [0, 1.04, 0], [r * .96, .20, r * .96]);
      put(disc, TEAL, [0, 1.27, 0], [r, .33, r]);
      put(disc, BLUE, [0, h - .085, 0], [r * .91, .15, r * .91]);
      for (const v of low ? [.70,.89] : [.46, .70, .89]) put(rim, v === .89 ? SLIP : "#97b8a9", [0, h - .008, 0], r * v, [-Math.PI / 2, 0, 0]);
      put(disc, SLIP, [0, h, 0], [r * .135, .026, r * .135]);
      continue;
    }
    const { w, d } = s.shape;
    if (s.look === "wall") {
      plank(INK, 0, 2.18, -d * .39, w * .96, 4.33, d * .19);
      for (const x of [-1, 1]) plank(WOOD, x * (w / 2 - .076), 2.20, 0, .157, 4.39, d);
      plank(EDGE, 0, 4.30, -.01, w, .183, d);
      for (let row = 0; row < 3; row++) {
        const y = .26 + 1.29 * row, count = low ? 2 : 4;
        plank(WOOD, 0, y, 0, w * .94, .144, d * .97);
        plank(EDGE, 0, y + .023, d * .49, w * .94, .071, .034);
        for (let i = 0; i < count; i++) {
          const wave = ((i + row * 3 + bone * 5) % 7) / 7;
          const h = .57 + wave * .39, r = .37 + .07 * ((i + 2 * row) % 3), x = (-.5 + (i + .5) / count) * w * .9;
          const type = i % 2 ? jar : bowl, color = PAINT[(bone + i + 2 * row) % PAINT.length];
          put(type, color, [x, y + .074, .067], [r, h, r]);
          if (!low && type === jar) put(under, color === TERRA ? SLIP : TERRA, [x, y + .074, .067], [r * 1.015, h * .72, r * 1.015]);
        }
      }
    } else if (s.id === "block-2") {
      // A brick kiln with a dark, recessed fire mouth.
      plank("#99563f", 0, 1.48, -.08, w, 2.93, d * .86);
      plank(TERRA, 0, .20, 0, w, .39, d);
      plank(POST, 0, 2.94, 0, w, .13, d);
      put(kilnMouth(.94, 1.22), DARK_BRICK, [0, .37, d * .455], 1);
      put(kilnMouth(.75, 1.04), INK, [0, .4, d * .469], 1);
      put(kilnMouth(.67, .43), "#b64227", [0, .433, d * .475], 1, undefined, .28);
      put(kilnMouth(.49, .16), "#ed944e", [0, .44, d * .479], 1, undefined, .46);
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI / 8;
        put(box, i % 2 ? SLIP : TERRA, [Math.cos(a) * .88, 1.44 + Math.sin(a) * .88, d * .464], [.29, .26, .139], [0, 0, a]);
      }
    } else {
      // A narrow workbench with wood ribs and clay wrapped for tomorrow.
      plank(INK, 0, 1.04, -.16, w * .88, 2.03, d * .69);
      for (const x of [-1.25, 1.25]) for (const z of [-.78, .78]) plank(WOOD, x, 1.23, z, .23, 2.46, .23);
      plank(POST, 0, 2.42, 0, w, .245, d);
      plank(SAND, 0, 2.552, 0, w * .97, .063, d * .93);
      put(bowl, SLIP, [-.64, 2.585, .25], [.47, .38, .47]);
      put(jar, LEAF, [.37, 2.585, -.27], [.39, .42, .39]);
      put(disc, TERRA, [.66, 2.64, .41], [.35, .087, .35]);
      for (const [x, y] of [[-.80, 1.73], [0, 1.74], [.80, 1.73]]) plank(EDGE, x, y, .572, .32, .077, .20);
    }
  }
  return fixtures(spec, pieces, .46, .35);
}
const DARK_BRICK = "#713d38";
