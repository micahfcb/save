/** Everything that stands in the globe: painted houses, pines, drums, a snowman and a sled in the arena, and around it the village on the hills, the giant tree, and the golden foot of the glass. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { FOOT, TREE, hill } from "./light.ts";
import { BALL, DRUM, GOLD, LIGHT, NEEDLES, PAPER, RESIN, SNOW } from "./stuff.ts";

const CREAM = dye("#efe2c6"), ROSE = dye("#c9606a"), HONEY = dye("#e0a24a"), SKY = dye("#6f9fc8"), MINT = dye("#9cc79a"), BARK = dye("#5d3a26"), TIMBER = dye("#7c4a2c"), PINE = dye("#1f6b3c"), DEEP = dye("#175034"), GILT = [1, 0.66, 0.2], RUBY = dye("#c01f35"), PLUM = dye("#7a2d78"), IVORY = dye("#f4ead2"), COAL = dye("#23222b"), CARROT = dye("#e8862a"), TEAL = dye("#1fa79f"), WARM = [1, 0.62, 0.2], WHITE = [1, 1, 1], BLUE = dye("#2b56b8");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), at2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const BULBS = [[1, 0.70, 0.26], [1, 0.70, 0.26], [1, 0.26, 0.20], [0.35, 1, 0.38], [0.36, 0.62, 1]];

function ball(on: Sewing, at: Matrix4, r: number, style: Style, sides = 14): void {
  const n = Math.max(4, Math.round(sides * 0.55)), line: P2[] = Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [Math.max(0, Math.cos(a)) * r, Math.sin(a) * r]; }); on.place(at, false).lathe(line, sides, style);
}
/** A glass ball with a golden cap, `y` is where it hangs from. */
function bauble(on: Sewing, x: number, y: number, z: number, r: number, color: readonly number[], sides: number): void { ball(on, put(x, y - r * 1.2, z), r, of(BALL, color), sides); on.place(put(x, y - r * 0.32, z), false).lathe([[r * 0.24, 0], [r * 0.24, r * 0.26], [0, r * 0.3]], 7, of(GOLD, GILT)); }
/** On weak devices a lamp is a small diamond. There are hundreds of them. */
let coarse = false;
const bulb = (on: Sewing, p: V3, r: number, i: number, color: readonly number[] = BULBS[i % BULBS.length]) => (coarse ? on.place(put(p[0], p[1], p[2]), false).lathe([[0, -r * 1.2], [r * 1.1, 0], [0, r * 1.2]], 4, of(LIGHT, color, i + 1)) : ball(on, put(p[0], p[1], p[2]), r, of(LIGHT, color, i + 1), 5));
/** One branch: a bent leaf of needles with a pointed tip, from the trunk outward (+z of its place). */
function branch(on: Sewing, at: Matrix4, long: number, wide: number, drop: number, steps: [number, number], color: readonly number[], bare = 0): void {
  on.place(at, false).surface(steps[0], steps[1], (u, v) => { const x = u * 2 - 1, w = wide / 2 * Math.sin(Math.PI * (0.16 + 0.84 * Math.min(1, v * 1.02)) ** 0.9) * (v > 0.98 ? 0.2 : 1) * (1 + 0.10 * Math.sin(v * 21) * Math.abs(x)); return { p: [x * w, -drop * v * v - Math.abs(x) ** 1.6 * wide * 0.20 * (0.4 + v), v * long], m: [x, v * long] }; }, of(NEEDLES, color, bare), [0, -long, long * 0.5]);
}
/** A tree out of skirts of branches. `high` includes the tip. */
function pine(on: Sewing, x: number, y: number, z: number, high: number, r: number, spin: number, detail: number): void {
  on.place(put(x, y, z)).lathe([[r * 0.26, 0], [r * 0.20, high * 0.2]], 8, of(RESIN, BARK, 1));
  const tiers = 4; for (let t = 0; t < tiers; t++) { const k = t / tiers, n = Math.round((9 - t * 1.3) * detail), long = r * (1.12 - 0.88 * k), up = y + high * (0.36 + 0.60 * k * 0.92); for (let i = 0; i < n; i++) branch(on, put(x, up, z, spin + t * 0.5 + i / n * Math.PI * 2, 0.32), long, long * 1.05, long * 0.42, [2, 3], t % 2 ? PINE : DEEP); }
  on.place(put(x, y + high * 0.80, z)).lathe([[r * 0.30, 0], [0, high * 0.2]], 7, of(NEEDLES, PINE));
}
function star(on: Sewing, at: Matrix4, r: number, style: Style): void {
  for (const f of [1, -1]) on.place(at2(at, put(0, 0, 0, f > 0 ? 0 : Math.PI)), false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, q = Math.round(u * 10) % 2 ? 0.45 : 1; return { p: [Math.cos(a) * r * q * v, Math.sin(a) * r * q * v, (1 - v) * r * 0.3], m: [u, v] }; }, style, [0, 0, -r]);
}
function house(on: Sewing, s: { pos: readonly number[]; turn: number }, w: number, d: number, h: number, paint: readonly number[], roof: readonly number[], detail: boolean): void {
  const at = put(s.pos[0], s.pos[1], s.pos[2], -s.turn), wall = h * 0.52, eave = wall - 0.08, top = h * 0.95, lay = (m: Matrix4) => on.place(at2(at, m));
  lay(put(0, wall / 2, 0)).block(w * 0.90, wall, d * 0.88, 0.1, of(RESIN, paint, 1)); lay(put(0, 0.14, 0)).block(w * 0.96, 0.28, d * 0.95, 0.08, of(RESIN, dye("#8f8a96")));
  // Gables, and the timber on them.
  for (const f of [1, -1]) lay(put(0, wall - 0.05, f * d * 0.435, f > 0 ? 0 : Math.PI)).surface(2, 1, (u, v) => ({ p: [(u - 0.5) * w * 0.9, v * (top - wall) * (1 - Math.abs(u - 0.5) * 2) * 0.98, 0], m: [u, v] }), of(RESIN, paint, 1), [0, 0, -1]);
  // The roof: two planes with a thick quilt of snow that hangs over the edge.
  const run = w * 0.56, rise = top - eave, slope = Math.atan2(rise, run), long = Math.hypot(run, rise) + 0.14;
  for (const f of [1, -1]) {
    const m = put(f * run * 0.5, eave + rise * 0.5, 0, 0, 0, -f * slope); lay(m).block(long, 0.16, d * 1.1, 0.05, of(RESIN, roof, 1));
    lay(at2(m, put(0, 0.10, 0))).surface(detail ? 10 : 6, detail ? 6 : 4, (u, v) => { const x = (u - 0.5) * 2, z = (v - 0.5) * 2, e = Math.max(Math.abs(x), Math.abs(z)) ** 6, wavy = 0.06 * Math.sin(z * 8 + f) * (x * f > 0.8 ? 1 : 0); return { p: [x * (long / 2 + 0.05) + f * wavy, 0.26 * (1 - e) - 0.06 * e + 0.03 * Math.sin(x * 5 + z * 7), z * (d * 0.56)], m: [u, v] }; }, of(SNOW, WHITE), [0, -3, 0]);
  }
  const front = d * 0.44; lay(put(-w * 0.16, 0.66, front + 0.03)).block(0.86, 1.32, 0.12, 0.05, of(RESIN, roof, 1)); lay(put(-w * 0.16, 1.40, front + 0.02)).block(1.08, 0.16, 0.24, 0.05, of(RESIN, TIMBER)); ball(on, at2(at, put(-w * 0.16 + 0.28, 0.66, front + 0.12)), 0.06, of(GOLD, GILT), 6);
  // A wreath on the door.
  if (detail) { lay(put(-w * 0.16, 0.98, front + 0.13)); const r = 0.21; on.surface(10, 5, (u, v) => { const a = u * 6.283, b = v * 6.283, q = r + Math.cos(b) * 0.075; return { p: [Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * 0.07], m: [Math.cos(b), a] }; }, of(NEEDLES, PINE, 1), [0, 0, 0], true); }
  const pane = (x: number, y: number, z: number, turn: number, pw: number, ph: number) => { const m = put(x, y, z, turn); lay(m).block(pw + 0.18, ph + 0.18, 0.1, 0.04, of(RESIN, IVORY, 1)); lay(at2(m, put(0, 0, 0.045))).block(pw, ph, 0.05, 0.02, of(LIGHT, WARM, -1)); lay(at2(m, put(0, 0, 0.09))).block(0.06, ph, 0.03, 0.01, of(RESIN, IVORY, 1)).block(pw, 0.06, 0.03, 0.01, of(RESIN, IVORY, 1)); lay(at2(m, put(0, -ph / 2 - 0.08, 0.1))).block(pw + 0.24, 0.12, 0.2, 0.05, of(SNOW, WHITE)); };
  pane(w * 0.20, 1.12, front, 0, 0.78, 0.72); pane(0, wall + (top - wall) * 0.36, front, 0, 0.52, 0.52); for (const f of [1, -1]) pane(f * w * 0.45, 1.12, 0, f * Math.PI / 2, 0.8, 0.72);
  const cx = -w * 0.22, cy = eave + rise * 0.72; lay(put(cx, cy + 0.2, -d * 0.18)).block(0.52, 1.15, 0.52, 0.06, of(RESIN, dye("#a4584a"), 1)); lay(put(cx, cy + 0.84, -d * 0.18)).block(0.66, 0.24, 0.66, 0.1, of(SNOW, WHITE));
  // Lights along the edge of the roof.
  for (const f of [1, -1]) for (let i = 0; i < (detail ? 5 : 3); i++) { const k = (i + 0.5) / (detail ? 5 : 3), p = at2(at, put(f * run * k, top - rise * k - 0.14, front + 0.28)).elements; bulb(on, [p[12], p[13], p[14]], 0.10, i + (f > 0 ? 0 : 7)); }
}
/** A small present, for the piles below the tree. The large ones that dance are in ../../bosses/gift. */
function present(on: Sewing, at: Matrix4, w: number, h: number, paper: readonly number[], pattern: number, band: Style): void {
  on.place(at2(at, put(0, h / 2, 0)), false).block(w, h, w, 0.06 * w, of(PAPER, paper, pattern)).block(w * 0.18, h * 1.01, w * 1.015, 0.01, band).block(w * 1.015, h * 1.01, w * 0.18, 0.01, band);
  for (const f of [1, -1]) on.place(at2(at, put(0, h, 0, f > 0 ? 0 : Math.PI, 0, 0.5)), false).surface(6, 1, (u, v) => { const a = u * 6.283; return { p: [w * 0.19 * (1 - Math.cos(a)), w * 0.13 * Math.sin(a), (v - 0.5) * w * 0.18], m: [u, v] }; }, band, [w * 0.19, 0, 0]);
}

export const drumsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const sides = (n: number) => Math.max(5, Math.round(n * round)), on = new Sewing(), drums = drumsOf(spec); let k = 0; coarse = round < 0.8;
  for (const s of spec.solids) {
    const [x, , z] = s.pos; k++;
    if (s.look === "house" && s.shape.kind === "box") house(on, s, s.shape.w, s.shape.d, s.h, [ROSE, HONEY, SKY][k % 3], [dye("#4c5b8c"), dye("#8c3a3a"), dye("#3f6b52")][k % 3], round > 0.8);
    else if (s.look === "pine" && s.shape.kind === "round") { pine(on, x, 0, z, s.h, s.shape.r * 1.45, k, round); for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, q = i / 7; bulb(on, [x + Math.sin(a) * (1.62 - q) * 0.98, 1.28 + q * 2.1, z + Math.cos(a) * (1.62 - q) * 0.98], 0.1, i + k); } }
    else if (s.look === "drum" && s.shape.kind === "round") {
      // Teal means bouncy, as in every world: a toy drum with a tight skin.
      const r = s.shape.r, n = drums.indexOf(s) + 1, h = s.h, skin = of(DRUM, TEAL, n), hoop = of(DRUM, dye("#f2c14a"), n), white = of(DRUM, IVORY, n), g = sides(30);
      on.place(put(x, 0, z, k)).lathe([[r * 0.97, 0.04], [r * 1.05, 0.04], [r * 1.05, 0.28], [r * 0.97, 0.30]], g, hoop).lathe([[r * 0.95, 0.28], [r * 0.95, h - 0.28]], g, skin).lathe([[r * 0.97, h - 0.32], [r * 1.05, h - 0.30], [r * 1.05, h - 0.04], [r * 0.98, h], [r * 0.93, h - 0.03]], g, hoop).lathe([[r * 0.94, h - 0.05], [r * 0.6, h + 0.02], [0, h + 0.05]], g, white);
      const zig = 16, line = Array.from({ length: zig }, (_, i): V3 => { const a = i / zig * 6.283; return [Math.cos(a) * r * 0.99, i % 2 ? 0.34 : h - 0.36, Math.sin(a) * r * 0.99]; }); on.tube(line, 0.05, 4, white, true);
    } else if (s.look === "snowman") {
      const at = put(x, 0, z, -s.turn), part = (m: Matrix4) => at2(at, m); ball(on, part(put(0, 0.72, 0)), 0.92, of(SNOW, WHITE), sides(20)); ball(on, part(put(0, 1.86, 0.03)), 0.62, of(SNOW, WHITE), sides(18));
      on.place(part(put(0, 2.28, -0.02, 0, -0.08, 0.10)), false).lathe([[0, 0], [0.74, 0], [0.76, 0.07], [0.46, 0.10], [0.43, 0.62], [0.40, 0.68], [0, 0.70]], sides(18), of(RESIN, COAL)).lathe([[0.455, 0.12], [0.45, 0.26]], sides(18), of(RESIN, RUBY, 1));
      on.place(part(put(0, 1.84, 0.58, 0, Math.PI / 2 + 0.05)), false).lathe([[0.10, 0], [0.09, 0.18], [0, 0.62]], 8, of(RESIN, CARROT, 1)); for (const f of [1, -1]) ball(on, part(put(f * 0.21, 2.02, 0.55)), 0.075, of(RESIN, COAL, 1), 7); for (let i = -2; i <= 2; i++) ball(on, part(put(i * 0.12, 1.60 + Math.abs(i) * 0.045, 0.565 - Math.abs(i) * 0.02)), 0.045, of(RESIN, COAL, 1), 5); for (const y of [0.66, 1.0]) ball(on, part(put(0, y, 0.90 - (y - 0.66) * 0.22)), 0.085, of(RESIN, COAL, 1), 6);
      on.place(part(new Matrix4()), false).surface(sides(18), 6, (u, v) => { const a = u * 6.283, b = v * 6.283; return { p: [Math.cos(a) * (0.50 + Math.cos(b) * 0.13), 1.36 + Math.sin(b) * 0.12, Math.sin(a) * (0.50 + Math.cos(b) * 0.13)], m: [u, v] }; }, of(RESIN, RUBY, 1), [0, 1.36, 0], true).tube([[0.30, 1.36, 0.5], [0.38, 1.05, 0.80], [0.42, 0.66, 0.92]], 0.12, 6, of(RESIN, RUBY, 1));
      for (const f of [1, -1]) on.tube([[f * 0.75, 1.0, 0.1], [f * 1.18, 1.38, 0.24], [f * 1.42, 1.72 + f * 0.1, 0.2]], 0.045, 5, of(RESIN, BARK, 1)).tube([[f * 1.18, 1.38, 0.24], [f * 1.42, 1.36, 0.36]], 0.035, 4, of(RESIN, BARK, 1));
    } else if (s.look === "sled" && s.shape.kind === "box") {
      const at = put(x, 0, z, -s.turn), w = s.shape.w, d = s.shape.d; for (const f of [1, -1]) on.place(at, false).tube([[f * w * 0.36, 0.09, -d * 0.48], [f * w * 0.36, 0.07, d * 0.3], [f * w * 0.36, 0.24, d * 0.47], [f * w * 0.36, 0.60, d * 0.52], [f * w * 0.36, 0.72, d * 0.42]], 0.07, 6, of(GOLD, GILT)).tube([[f * w * 0.36, 0.1, -d * 0.3], [f * w * 0.36, 0.46, -d * 0.3]], 0.06, 5, of(RESIN, TIMBER, 1)).tube([[f * w * 0.36, 0.1, d * 0.22], [f * w * 0.36, 0.46, d * 0.22]], 0.06, 5, of(RESIN, TIMBER, 1));
      for (let i = -1; i <= 1; i++) on.place(at2(at, put(i * w * 0.27, 0.5, -0.05))).block(w * 0.25, 0.11, d * 0.86, 0.04, of(RESIN, RUBY)); present(on, at2(at, put(-0.1, 0.56, -0.5, 0.3)), 0.95, 0.72, BLUE, 3, of(GOLD, GILT)); present(on, at2(at, put(0.22, 0.56, 0.62, -0.4)), 0.72, 0.52, IVORY, 2, of(RESIN, RUBY, 1));
    }
  }
  return on.done();
}

/** What stands around the arena: small lamps, more houses and pines on the hills, and the foot of the glass. Cut into sectors when it is drawn. */
export function buildRing(round: number): BufferGeometry {
  const sides = (n: number) => Math.max(5, Math.round(n * round)), on = new Sewing(); let seed = 7; coarse = round < 0.8; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // Posts like sugar canes around the arena, and strings of lights between them. The place before the jail is open.
  const posts = 14, tops: V3[] = []; for (let i = 0; i < posts; i++) { const a = 0.36 + i / (posts - 1) * (Math.PI * 2 - 0.72), r = 23.1, x = Math.sin(a) * r, z = -Math.cos(a) * r, y = hill(x, z), top = 3.9; tops.push([x, y + top, z]);
    on.place(put(x, y, z), false); for (let k = 0; k < 9; k++) on.lathe([[0.15, k * top / 9], [0.15, (k + 1) * top / 9]], sides(9), of(RESIN, k % 2 ? RUBY : IVORY, 1)); ball(on, put(x, y + top + 0.12, z), 0.24, of(GOLD, GILT), sides(10)); on.place(put(x, y, z)).lathe([[0.46, -0.1], [0.36, 0.14], [0, 0.22]], sides(9), of(SNOW, WHITE)); }
  for (let i = 0; i + 1 < tops.length; i++) { const [a, b] = [tops[i], tops[i + 1]], n = 9, line = Array.from({ length: n + 1 }, (_, k): V3 => { const q = k / n; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q - 4 * 1.25 * q * (1 - q), a[2] + (b[2] - a[2]) * q]; }); on.place(new Matrix4(), false).tube(line, 0.045, 3, of(NEEDLES, DEEP, 1)); for (let k = 1; k < n; k++) bulb(on, [line[k][0], line[k][1] - 0.16, line[k][2]], 0.15, k + i * 3); }
  // The village on the hills. Nothing stands where the great tree is.
  const homes = [[-29, 1.9], [-33, 2.75], [27.5, -1.95], [33, -2.6], [30, 2.3], [-31, 1.15], [29.5, 1.35], [-28, -2.55]] as const;
  homes.forEach(([r0, a], i) => { const r = Math.abs(r0), x = Math.sin(a) * r, z = -Math.cos(a) * r; house(on, { pos: [x, hill(x, z) - 0.2, z], turn: Math.atan2(x, -z) }, 4.6, 4, 5 + (i % 3) * 0.7, [HONEY, ROSE, MINT, SKY, CREAM][i % 5], [dye("#8c3a3a"), dye("#4c5b8c"), dye("#3f6b52")][i % 3], false); });
  for (let i = 0; i < 26; i++) { const a = 0.62 + (i + roll() * 0.7) / 26 * (Math.PI * 2 - 1.24), r = 25.6 + (i % 3) * 4.4 + roll() * 2, x = Math.sin(a) * r, z = -Math.cos(a) * r; if (homes.some(([q, b]) => Math.hypot(Math.sin(b) * Math.abs(q) - x, -Math.cos(b) * Math.abs(q) - z) < 4.6)) continue; pine(on, x, hill(x, z) - 0.15, z, 4.6 + roll() * 3.4, 1.7 + roll() * 0.7, roll() * 6, round * 0.8); }
  // The foot of the glass: turned wood with gold leaf, with a ring of beads.
  const y = 1.7; on.place(new Matrix4(), false).lathe([[FOOT - 1.6, y - 2.4], [FOOT - 1.2, y + 0.9], [FOOT - 0.4, y + 1.35], [FOOT + 0.5, y + 1.3], [FOOT + 0.8, y + 0.4]], 72, (i) => of(i % 2 ? GOLD : RESIN, i % 2 ? GILT : TIMBER, 1)); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; ball(on, put(Math.sin(a) * (FOOT - 1.35), y + 0.35, -Math.cos(a) * (FOOT - 1.35)), 0.42, of(GOLD, GILT), 6); }
  return on.done();
}

/** The giant tree. Its lowest branches hang over the jail, with glass balls as large as a hero, and a heap of presents lies at its foot. */
export function buildTree(round: number): BufferGeometry {
  const sides = (n: number) => Math.max(6, Math.round(n * round)), on = new Sewing(), { x, z, reach, low } = TREE, y0 = hill(x, z) - 0.4; let seed = 23, lamp = 0; coarse = round < 0.8; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  on.place(put(x, y0, z), false).surface(sides(18), 5, (u, v) => { const a = u * 6.283, r = (2.5 + 2.2 * (1 - v) ** 4 + 0.22 * Math.sin(a * 7) + 0.12 * Math.sin(a * 13)) * (1 - 0.3 * v); return { p: [Math.cos(a) * r, v * 22, Math.sin(a) * r], m: [u, v] }; }, of(RESIN, BARK, 1), [0, 11, 0]);
  const TIERS = [{ y: low + 7.6, r: reach, n: 16, drop: 6.8 }, { y: low + 14, r: reach * 0.82, n: 13, drop: 6.4 }, { y: low + 20.5, r: reach * 0.64, n: 11, drop: 5.6 }, { y: low + 26.5, r: reach * 0.46, n: 9, drop: 4.6 }, { y: low + 32, r: reach * 0.28, n: 7, drop: 3.6 }], GLASS = [RUBY, GILT, PLUM, IVORY, dye("#2f6fc4")];
  TIERS.forEach((t, k) => {
    // Two rows: the lower one is darker and fills the gaps.
    for (const row of [1, 0]) for (let i = 0; i < t.n; i++) {
      const a = (i + (row ? 0.5 : 0)) / t.n * 6.283 + k * 0.37, long = t.r * (row ? 0.92 : 1) * (0.94 + roll() * 0.12), wide = t.r * 2 * Math.PI / t.n * 1.12, drop = t.drop * (row ? 1.1 : 0.96); if (coarse && Math.cos(a) < (k < 2 ? -0.3 : -0.5)) continue;
      branch(on, put(x, y0 + t.y - (row ? 0.9 : 0), z, a, 0.04), long, wide, drop, round < 0.8 ? [4, 5] : [6, 8], row ? DEEP : PINE); if (row) continue;
      // What hangs at the tip, and a string of lights from tip to tip.
      const sx = Math.sin(a), cz = Math.cos(a), tip = (q: number): V3 => [x + sx * long * q, y0 + t.y - drop * q * q - long * q * 0.04, z + cz * long * q], p = tip(0.95); if (k < 3 && cz > -0.5) { const r = [1.25, 0.95, 0.8][k] * (0.85 + 0.35 * ((i * 7) % 3) / 2); on.place(new Matrix4(), false).tube([[p[0], p[1] + 0.1, p[2]], [p[0], p[1] - 0.7, p[2]]], 0.04, 3, of(GOLD, GILT)); bauble(on, p[0], p[1] - 0.6, p[2], r, GLASS[(i * 2 + k) % 5], sides(20)); }
      for (const q of coarse ? [0.42, 0.74] : [0.34, 0.5, 0.66, 0.8]) { const o = tip(q); bulb(on, [o[0] + cz * (roll() - 0.5) * wide * 0.4, o[1] + 0.12, o[2] - sx * (roll() - 0.5) * wide * 0.4], 0.26, lamp++); }
      const b = (i + 0.5) / t.n * 6.283 + k * 0.37, at = t.r * 0.88; for (const f of coarse ? [-0.2, 0.2] : [-0.28, 0, 0.28]) bulb(on, [x + Math.sin(b + f * 6.283 / t.n) * at, y0 + t.y - t.drop * 0.86 - (0.5 - Math.abs(f)) * 1.5, z + Math.cos(b + f * 6.283 / t.n) * at], 0.24, lamp++);
    }
  });
  star(on, put(x, y0 + low + 37.5, z), 4, of(LIGHT, WARM, -1));
  // The heap of presents.
  const PAPERS = [RUBY, BLUE, dye("#2e8a4e"), IVORY, PLUM, HONEY]; for (let i = 0; i < 19; i++) { const a = (i / 19 - 0.5) * 3.5, side = Math.abs(Math.sin(a)) > 0.62, r = side ? 7.4 + (i % 3) * 1.9 + roll() : 6.4, w = 1.7 + roll() * 1.7, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; present(on, put(px, hill(px, pz) - 0.2, pz, roll() * 3), w, w * (0.6 + roll() * 0.5), PAPERS[(i * 5) % 6], (i * 3) % 5, i % 2 ? of(GOLD, GILT) : of(RESIN, i % 4 ? RUBY : IVORY, 1)); }
  return on.done();
}
