/** Everything that stands at the fair: bent mirrors, two carts, two horses of a carousel and the drums in the arena. Around it the hall of mirrors with its roof of light strings, tents, and the great wheel. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type Style } from "../felt/shape.ts";
import { facet, fan } from "./cut.ts";
import { HALL, ROOF, WHEEL } from "./light.ts";
import { CLOTH, DRUM, ENAMEL, FLUFF, GOLD, HANGS, LAMP, MIRROR, TURNS } from "./stuff.ts";

const GILT = [1, 0.62, 0.20], PLUM = dye("#161531"), DEEP = dye("#0a0b1d"), IVORY = dye("#f3e2c0"), ROSE = dye("#bf2155"), TEAL = dye("#1fa79f"), NIGHT = dye("#071424"), COPPER = dye("#a4502c"), WARM = [1, 0.58, 0.20], PINK = [1, 0.34, 0.52], SUGAR = dye("#f39cc0"), CORN = dye("#ffe49a"), GLASS = [1, 1, 1];
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), at2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
/** On weak devices a lamp is a small diamond, and round things have fewer sides. */
let coarse = false, round = 1; const sides = (n: number) => Math.max(5, Math.round(n * round));
function ball(on: Sewing, at: Matrix4, r: number, style: Style, n = 14, sx = 1, sy = 1, sz = 1): void {
  const m = Math.max(4, Math.round(n * 0.55)); on.place(at, false).surface(n, m, (u, v) => { const a = u * 6.2832, b = (v - 0.5) * Math.PI; return { p: [Math.cos(a) * Math.cos(b) * r * sx, Math.sin(b) * r * sy, Math.sin(a) * Math.cos(b) * r * sz], m: [u, v] }; }, style);
}
const lamp = (on: Sewing, at: Matrix4, r: number, i: number, color: readonly number[] = WARM, is = LAMP) => (coarse ? on.place(at, false).lathe([[0, -r * 1.2], [r * 1.1, 0], [0, r * 1.2]], 4, of(is, color, i)) : on.place(at, false).lathe([[0, -r], [r * 0.86, -r * 0.5], [r * 0.86, r * 0.5], [0, r]], 6, of(is, color, i)));
function star(on: Sewing, at: Matrix4, r: number, style: Style, both = false): void {
  for (const f of both ? [1, -1] : [1]) on.place(at2(at, put(0, 0, 0, f > 0 ? 0 : Math.PI)), false).surface(10, 1, (u, v) => { const a = u * Math.PI * 2 + Math.PI / 2, q = Math.round(u * 10) % 2 ? 0.45 : 1; return { p: [Math.cos(a) * r * q * v, Math.sin(a) * r * q * v, (1 - v) * r * 0.3], m: [u, v] }; }, style, [0, 0, -r]);
}
/** An octagonal glass, with a gold shoulder around each of the eight cuts.
 * Three mirror strips bend the hall into a different shape in each panel. */
function mirror(on: Sewing, at: Matrix4, w: number, h: number, i: number, close: boolean): void {
  const low = .46, top = h + w, height = top - low, centre = low + height / 2;
  const lay = (x: number, y: number, z: number) => on.place(at2(at, put(x, y, z)), false);
  const ebony = of(ENAMEL, DEEP), gold = of(GOLD, GILT), silver = of(MIRROR, GLASS, -1);
  const tint = of(ENAMEL, [PLUM, NIGHT, DEEP][i % 3]);
  const cut = (d: number, z: number): V3[] => {
    const x = w + d, base = low - d, y = top + d, corner = .32 * w + d * .6;
    return [[-x, base + corner, z], [-x, y - corner, z], [-x + corner, y, z], [x - corner, y, z],
      [x, y - corner, z], [x, base + corner, z], [x - corner, base, z], [-x + corner, base, z]];
  };
  const bands: [V3[], Style][] = [
    [cut(.29, -.20), ebony], [cut(.29, .08), gold], [cut(.235, .13), tint],
    [cut(.06, .17), gold], [cut(.00, .165), silver], [cut(-.14, .09), silver],
  ];
  lay(0, 0, 0);
  for (let side = 0; side < 8; side++) {
    const other = (side + 1) % 8, border = bands[0][0], a: V3 = [0, centre, -.20];
    facet(on, border[side], border[other], a, a, tint);
    for (let k = 0; k < bands.length - 1; k++) {
      const [outer, style] = bands[k], inner = bands[k + 1][0];
      facet(on, outer[side], outer[other], inner[other], inner[side], style);
    }
  }
  // Center and wings use separate strips so an entire reflection kinks at each cut.
  const x = w - .14, slope = .32 * w - .084, y0 = low + .14, y1 = top - .14;
  const knots = [-x, -x + slope, -x * .49, x * .49, x - slope, x];
  for (let panel = 0; panel < knots.length - 1; panel++) {
    const heightAt = (a: number) => Math.max(0, Math.abs(a) - x + slope);
    const depth = (a: number) => .09 + Math.max(0, 1 - Math.abs(a) / x) * .23;
    const a = knots[panel], b = knots[panel + 1];
    const half = (a: number) => (y1 - y0) * .5 - heightAt(a);
    on.surface(1, 1, (u, v) => {
      const px = a + (b - a) * u, py = centre + (v * 2 - 1) * (half(a) + (half(b) - half(a)) * u);
      return { p: [px, py, depth(a) + (depth(b) - depth(a)) * u], m: [px / x, (py - centre) / height] };
    }, of(MIRROR, GLASS, 1 + i % 3), [0, centre, -1]);
    // Close the top and bottom of the bevel where a strip bends out of the frame.
    for (const f of [-1, 1]) {
      const ya = centre + half(a) * f, yb = centre + half(b) * f;
      facet(on, [a, ya, .09], [b, yb, .09], [b, yb, depth(b)], [a, ya, depth(a)], silver);
    }
  }
  lay(0, .22, 0).block(w * 2 + .68, .44, .88, .07, tint);
  lay(0, .435, 0).block(w * 2 + .74, .10, .90, .025, gold);
  // Gold fan crest over the mirror. Two tassels of light run up the sides.
  lay(0, top - .35, .24); fan(on, close ? .98 : 1.48, gold, ebony, of(ENAMEL, ROSE), 7);
  star(on, at2(at, put(0, top - .35, .30)), .22, of(LAMP, WARM, -1));
  for (const f of [-1, 1]) {
    const count = coarse ? 3 : 7;
    for (let k = 0; k < count; k++) {
      const y = centre + (k / (count - 1) - .5) * (height - 1.12);
      lamp(on, at2(at, put(f * (w + .147), y, .185)), .092, k + 2 * i, k % 2 ? WARM: [.74, .88, 1.0]);
    }
  }
}
/** A wheel with spokes, its axle along x. */
function wheel(on: Sewing, at: Matrix4, r: number, style: Style): void { const n = sides(16); on.place(at, false).tube(Array.from({ length: n }, (_, i): V3 => [0, Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r]), 0.06, 5, style, true); for (let i = 0; i < (coarse ? 4 : 6); i++) { const a = i / (coarse ? 4 : 6) * Math.PI; on.tube([[0, Math.cos(a) * r, Math.sin(a) * r], [0, -Math.cos(a) * r, -Math.sin(a) * r]], 0.035, 4, style); } on.tube([[-0.12, 0, 0], [0.12, 0, 0]], 0.13, 7, of(GOLD, GILT)); }
/** A roof of striped cloth with a scalloped edge. */
function awning(on: Sewing, at: Matrix4, w: number, d: number, rise: number, color: readonly number[]): void {
  for (const f of [1, -1]) { on.place(at2(at, put(0, 0, 0, f > 0 ? 0 : Math.PI)), false).surface(coarse ? 4 : 8, 3, (u, v) => ({ p: [(u - 0.5) * w, rise * (1 - v) ** 1.5, v * d / 2], m: [u, v] }), of(CLOTH, color, 5), [0, -3, 0]); on.surface(coarse ? 20 : 40, 1, (u, v) => ({ p: [(u - 0.5) * w, -v * (0.16 + 0.16 * Math.abs(Math.sin(u * 5 * Math.PI))), d / 2 + 0.02 * v], m: [u, v] }), of(CLOTH, color, 5), [0, 0, 0]); }
}
function cart(on: Sewing, s: Solid, floss: boolean): void {
  const at = put(s.pos[0], 0, s.pos[2], -s.turn), lay = (m: Matrix4, g = false) => on.place(at2(at, m), g), body = floss ? NIGHT : PLUM;
  lay(put(0, .51, .80)); fan(on, .94, of(GOLD, GILT), of(ENAMEL, DEEP), of(ENAMEL, ROSE));
  lay(put(0, 0.95, 0), true).block(2.7, 1.05, 1.5, 0.08, of(ENAMEL, body)); lay(put(0, 1.5, 0)).block(2.9, 0.10, 1.7, 0.04, of(GOLD, GILT)); for (const f of [1, -1]) wheel(on, at2(at, put(f * 1.42, 0.55, 0.1)), 0.55, of(ENAMEL, floss ? ROSE : COPPER)); for (const f of [1, -1]) lay(put(f * 0.95, 0.98, 0.77)).lathe([[0.2, 0], [0.16, 0.03], [0, 0.04]], 8, of(GOLD, GILT));
  for (const x of [-1.25, 1.25]) for (const z of [-0.65, 0.65]) lay(put(x, 1.5, z)).lathe([[0.045, 0], [0.045, 1.35]], 6, of(GOLD, GILT)); awning(on, at2(at, put(0, 2.85, 0)), 3.0, 1.95, 0.52, floss ? NIGHT : DEEP); for (let i = 0; i < 7; i++) lamp(on, at2(at, put((i - 3) * 0.45, 2.52, 1.0)), 0.075, i);
  let seed = 11; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (floss) for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.52, z = i % 2 ? 0.25 : -0.12, y = 1.55; lay(put(x, y, z)).lathe([[0.03, 0], [0.06, 0.55]], 5, of(ENAMEL, IVORY)); const c = [SUGAR, dye("#b9a4f0"), SUGAR][i % 3]; for (const [q, r] of [[0.52, 0.22], [0.74, 0.29], [0.95, 0.20]]) ball(on, at2(at, put(x + (roll() - 0.5) * 0.06, y + q, z)), r, of(FLUFF, c), sides(9), 1, 0.85, 1); }
  else { lay(put(0, 1.82, 0)).lathe([[1.02, -0.25], [0.98, 0.05], [0.62, 0.38], [0.2, 0.55], [0, 0.58]], sides(14), of(FLUFF, CORN)); for (let i = 0; i < (coarse ? 9 : 34); i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 34) * 0.95; ball(on, at2(at, put(Math.cos(a) * q, 1.90 + 0.52 * (1 - q * q), Math.sin(a) * q * 0.72)), 0.10 + roll() * 0.04, of(FLUFF, roll() > 0.4 ? CORN : IVORY), 5); } }
}
/** A horse of the carousel on its golden pole. It looks along +z. */
function horse(on: Sewing, s: Solid, n: number): void {
  const at = put(s.pos[0], 0, s.pos[2], -s.turn), y = 0.42, lay = (m: Matrix4 = new Matrix4()) => on.place(at2(at, put(0, y, 0, 0, -0.10)).multiply(m), false), coat = of(ENAMEL, n ? dye("#efe0cf") : dye("#d9c3df")), mane = of(ENAMEL, n ? dye("#7a3f94") : dye("#bf2155")), q = sides(12);
  on.place(at).lathe([[1.15, 0], [1.15, 0.16], [0.98, 0.26], [0, 0.28]], sides(22), of(ENAMEL, PLUM)).lathe([[1.17, 0.05], [1.19, 0.11], [1.15, 0.15]], sides(22), of(GOLD, GILT)); const pole = Array.from({ length: coarse ? 8 : 28 }, (_, i): V3 => { const k = i / (coarse ? 7 : 27), a = k * 30; return [Math.cos(a) * 0.025, 0.2 + k * 2.9, Math.sin(a) * 0.025]; }); on.place(at, false).tube(pole, 0.075, 6, of(GOLD, GILT)); ball(on, at2(at, put(0, 3.12, 0)), 0.15, of(GOLD, GILT), 8);
  lay(); ball(on, at2(at, put(0, y + 1.0, 0, 0, -0.10)), 0.43, coat, q, 0.92, 1, 1.75);
  lay().tube([[0, 1.05, 0.45], [0, 1.42, 0.74], [0, 1.80, 0.88], [0, 2.02, 0.92]], (k) => 0.34 - 0.15 * k, q, coat).tube([[0, 2.06, 0.84], [0, 1.98, 1.08], [0, 1.76, 1.36], [0, 1.70, 1.44]], (k) => [0.20, 0.20, 0.14, 0.10][Math.round(k * 3)], q, coat); for (const f of [1, -1]) { lay(put(f * 0.10, 2.18, 0.84, 0, 0, -f * 0.2)).lathe([[0.07, 0], [0.05, 0.12], [0, 0.24]], 5, coat); ball(on, at2(at, put(0, y, 0, 0, -0.10)).multiply(put(f * 0.17, 1.98, 1.06)), 0.055, of(ENAMEL, DEEP), 6);
    // Two legs up, two back: he leaps.
    lay().tube([[f * 0.24, 0.82, 0.52], [f * 0.26, 0.62, 0.92], [f * 0.26, 0.24, 0.84 + f * 0.1]], (k) => 0.15 - 0.07 * k, 7, coat).tube([[f * 0.24, 0.82, -0.52], [f * 0.26, 0.42, -0.66], [f * 0.26, 0.10, -1.02 + f * 0.1]], (k) => 0.17 - 0.09 * k, 7, coat); for (const [hy, hz] of [[0.18, 0.84 + f * 0.1], [0.05, -1.07 + f * 0.1]]) ball(on, at2(at, put(0, y, 0, 0, -0.10)).multiply(put(f * 0.26, hy, hz)), 0.11, of(GOLD, GILT), 7); }
  for (let i = 0; i < 7; i++) { const k = i / 6; ball(on, at2(at, put(0, y, 0, 0, -0.10)).multiply(put(0, 2.24 - 0.95 * k, 0.76 - 0.46 * k, 0, -0.6)), 0.15, mane, sides(7), 0.6, 1.1, 1.2); } lay().tube([[0, 1.18, -0.72], [0, 1.22, -1.02], [0, 0.92, -1.24], [0, 0.50, -1.22]], (k) => [0.10, 0.17, 0.16, 0.04][Math.round(k * 3)], 7, mane);
  lay(put(0, 1.33, -0.02)).block(0.62, 0.16, 0.66, 0.06, of(ENAMEL, n ? ROSE : NIGHT)); lay(put(0, 1.28, -0.02)).block(0.80, 0.10, 0.82, 0.04, of(GOLD, GILT)); lay().tube(Array.from({ length: 10 }, (_, i): V3 => [Math.cos(i * 0.628) * 0.43, 1.06 + Math.sin(i * 0.628) * 0.44, 0.42]), 0.05, 5, of(GOLD, GILT), true);
}
export const drumsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
/** `detail`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), drums = drumsOf(spec); let k = 0;
  for (const s of spec.solids) {
    const [x, , z] = s.pos; if (s.look.startsWith("mirror")) mirror(on, put(x, 0, z, -s.turn), 1.42, 3.35, k++, true); else if (s.look === "popcorn" || s.look === "floss") cart(on, s, s.look === "floss"); else if (s.look === "horse") horse(on, s, k++ % 2);
    else if (s.look === "drum" && s.shape.kind === "round") {
      // Teal means bouncy, as in every world: a drum of the circus with a tight skin.
      const r = s.shape.r, n = drums.indexOf(s) + 1, h = s.h, skin = of(DRUM, TEAL, n), hoop = of(DRUM, dye("#f2c14a"), n), white = of(DRUM, IVORY, n), g = sides(28);
      on.place(put(x, 0, z, n)).lathe([[r * 1.04, 0.02], [r * 1.10, 0.04], [r * 1.10, 0.24], [r * 1.0, 0.28]], g, hoop).lathe([[r * 1.02, 0.26], [r * 0.90, h - 0.26]], g, skin).lathe([[r * 0.90, h - 0.30], [r * 1.0, h - 0.27], [r * 1.0, h - 0.04], [r * 0.95, h], [r * 0.90, h - 0.03]], g, hoop).lathe([[r * 0.92, h - 0.05], [r * 0.6, h + 0.02], [0, h + 0.05]], g, white);
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; star(on, at2(put(x, 0, z, a), put(0, h * 0.5, r * 0.98, 0, -0.11)), 0.30, white); }
    }
  }
  return on.done();
}
/** The hall around the arena: tall mirrors, lamps in between, and the tents. Cut into sectors when it is drawn. */
export function buildRing(detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), { r, many } = HALL, piece = Math.PI * 2 / many; let seed = 7; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const at = (a: number, q: number, y: number): V3 => [Math.sin(a) * q, y, -Math.cos(a) * q];
  for (let i = 0; i < many; i++) {
    // The middle of a mirror lies half a piece beside the jail.
    const a = i * piece, [x, , z] = at(a, r, 0); if (i !== 0) mirror(on, put(x, 0, z, -a), HALL.wide, HALL.high, i, false);
    const b = a + piece / 2, pillar = at(b, r + 0.6, 0), n = sides(9); on.place(put(pillar[0], 0, pillar[2])).lathe([[0.55, 0], [0.55, 0.5], [0.34, 0.62], [0.27, 1.2]], n, of(ENAMEL, PLUM)); on.place(put(pillar[0], 0, pillar[2]), false).lathe([[0.27, 1.2], [0.24, ROOF.edge - 0.8]], n, of(CLOTH, DEEP, 6), (t, run) => [t,run]).lathe([[0.24, ROOF.edge - 0.8], [0.5, ROOF.edge - 0.35], [0.5, ROOF.edge - 0.15], [0, ROOF.edge]], n, of(GOLD, GILT)); lamp(on, put(pillar[0], ROOF.edge + 0.35, pillar[2]), 0.42, -1);
    const foot = put(pillar[0], 0, pillar[2], -b);
    // Ribbed pilasters rise behind the black-and-gold fan, level with the swags.
    for (const f of [1, -1]) {
      // Only the front and its gilt strip are visible from the arena.
      on.place(foot, false);
      const face = (x: number, w: number, z: number, style: Style) =>
        facet(on, [x - w, 0, z], [x + w, 0, z], [x + w, 4.96, z], [x - w, 4.96, z], style);
      face(f * .62, .28, .01, of(ENAMEL, NIGHT));
      face(f * .59, .046, .04, of(GOLD, GILT));
    }
    on.place(at2(foot, put(0, 4.29, .32)), false);
    fan(on, 2.35, of(GOLD, GILT), of(ENAMEL, DEEP), of(ENAMEL, dye("#295784")), 9);
    // A curtain of lamps from pillar to pillar, before the mirror's feet are free.
    const from = b - piece, first = at(from, r + 0.5, ROOF.edge - 0.9), last = at(b, r + 0.5, ROOF.edge - 0.9), m = coarse ? 5 : 10, line = Array.from({ length: m + 1 }, (_, k): V3 => { const q = k / m; return [first[0] + (last[0] - first[0]) * q, first[1] - 4 * 0.9 * q * (1 - q), first[2] + (last[2] - first[2]) * q]; }); on.place(new Matrix4(), false).tube(line, 0.035, 3, of(ENAMEL, DEEP)); for (let k = 1; k < m; k++) lamp(on, put(line[k][0], line[k][1] - 0.14, line[k][2]), 0.14, k + i * 3, k % 3 ? WARM : PINK);
  }
  // Tents behind the hall.
  const CLOTHS = [ROSE, NIGHT, DEEP, PLUM];
  for (let i = 0; i < 11; i++) { const a = 0.62 + i / 10 * (Math.PI * 2 - 1.24), q = 33 + (i % 3) * 5 + roll() * 2, [x, , z] = at(a, q, 0), w = 4.6 + roll() * 1.6, h = 4.2 + roll(), top = h + 5 + roll() * 2.5, n = coarse ? 10 : 20, cloth = of(CLOTH, CLOTHS[i % 4], 10), hem = 0.55; on.place(put(x, 0, z, roll())).lathe([[w, 0], [w * 0.98, h]], n, cloth, (t, run) => [t, run]); on.place(put(x, 0, z, roll()), false).lathe([[w * 1.12, h - hem], [w * 1.12, h], [w * 0.62, h + (top - h) * 0.30], [w * 0.24, h + (top - h) * 0.66], [0, top]], n, cloth, (t, run) => [t, run]).lathe([[0.07, top - 0.1], [0.05, top + 1.6]], 4, of(GOLD, GILT)); lamp(on, put(x, top + 1.8, z), 0.24, -1); on.place(put(x, top + 1.2, z, a), false).surface(3, 1, (u, v) => ({ p: [u * 1.5, (v - 0.5) * 0.7 * (1 - u), 0.12 * Math.sin(u * 5)], m: [u, v] }), of(ENAMEL, ROSE), [0, 0, -1]); for (let k = 0; k < (coarse ? 8 : 14); k++) { const b = k / (coarse ? 8 : 14) * 6.2832; lamp(on, put(x + Math.sin(b) * w * 1.14, h - hem, z + Math.cos(b) * w * 1.14), 0.15, k); } }
  return on.done();
}
/** The roof of strings. They all meet in the middle, so they are always in view: a piece of its own, or the whole hall would be drawn with them. */
export function buildRoof(detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), { r, many } = HALL;
  for (let i = 0; i < many; i++) { const b = (i + 0.5) / many * Math.PI * 2;
    const steps = coarse ? 6 : 11, far = [Math.sin(b) * (r + 0.6), ROOF.edge, -Math.cos(b) * (r + 0.6)], roof = Array.from({ length: steps + 1 }, (_, k): V3 => { const q = k / steps; return [far[0] * (1 - q), ROOF.edge + (ROOF.top - ROOF.edge) * q ** 1.25 - 4 * 0.5 * q * (1 - q), far[2] * (1 - q)]; }); on.place(new Matrix4(), false).tube(roof, 0.03, 3, of(ENAMEL, DEEP)); for (let k = 1; k < steps; k++) lamp(on, put(roof[k][0], roof[k][1] - 0.12, roof[k][2]), 0.13, k + i); }
  return on.done();
}
/** The great wheel behind the jail. It turns in the vertex shader. */
export function buildWheel(detail: number): BufferGeometry {
  round = detail; coarse = detail < 0.8; const on = new Sewing(), { x, y, z, r } = WHEEL, at = (dx: number, dy: number, dz: number) => put(x + dx, y + dy, z + dz), n = 12, rim = coarse ? 2 : 3;
  for (const f of [1, -1]) { on.place(at(0, 0, f * 1.3), false); for (const [q, w] of [[r, 0.22], [r * 0.62, 0.12]]) on.tube(Array.from({ length: n * rim }, (_, i): V3 => [Math.sin(i / n / rim * 6.2832) * q, Math.cos(i / n / rim * 6.2832) * q, 0]), w, 4, of(GOLD + TURNS, GILT), true); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; on.tube([[0, 0, 0], [Math.sin(a) * r, Math.cos(a) * r, 0]], 0.09, 3, of(ENAMEL + TURNS, ROSE)); } }
  // A slowly turning rose window with a diamond in every second spoke.
  on.place(at(0, 0, .44), false);
  const petal = (a: number, d: number): V3 => [Math.sin(a) * r * d, Math.cos(a) * r * d, .12 * d];
  for (let i = 0; i < n; i++) {
    const a = i * 6.283185 / n;
    facet(on, petal(a, .09), petal(a + .22, .54), petal(a, .98), petal(a - .22, .54), of(ENAMEL + TURNS, DEEP));
    for (const f of [-1, 1]) {
      facet(on, petal(a, .13), petal(a + .16 * f, .54), petal(a, .91), [Math.sin(a) * r * .51, Math.cos(a) * r * .51, .62],
        of((f > 0 ? GOLD: ENAMEL) + TURNS, f > 0 ? GILT: ROSE));
    }
  }
  // Lamps on the rim and on every spoke.
  const all = coarse ? 24 : 48; for (let i = 0; i < all; i++) { const a = i / all * 6.2832; lamp(on, at(Math.sin(a) * r, Math.cos(a) * r, 1.6), 0.27, i % 6, WARM, LAMP + TURNS); } for (let i = 0; i < n; i++) for (let k = 1; k < (coarse ? 4 : 6); k++) { const a = i / n * 6.2832, q = k / (coarse ? 4 : 6) * r; lamp(on, at(Math.sin(a) * q, Math.cos(a) * q, 1.5), 0.20, k, i % 2 ? PINK : [0.45, 0.55, 1], LAMP + TURNS); }
  on.place(at2(at(0, 0, 0), put(0, 0, -1.8, 0, Math.PI / 2)), false).lathe([[0, 0], [1.3, 0.1], [1.3, 3.5], [0, 3.6]], sides(16), of(GOLD, GILT)); star(on, at(0, 0, 1.95), 1.5, of(LAMP, WARM, -1));
  // Cars like small balloons hang upright from the rim.
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + 0.26, c = [dye("#8e2350"), dye("#3a2f86"), dye("#2d8f86"), dye("#b98527")][i % 4], g = sides(10); on.place(at(0, 0, 0), false).lathe([[0, -3.0], [0.75, -2.9], [0.95, -2.4], [0.9, -1.9]], g, of(ENAMEL + HANGS, c, a)).lathe([[1.15, -0.9], [0.7, -0.45], [0, -0.2]], g, of(ENAMEL + HANGS, IVORY, a)); for (const q of [1, -1]) on.tube([[q * 0.8, -1.95, 0], [q * 0.8, -0.85, 0]], 0.06, 3, of(GOLD + HANGS, GILT, a)); lamp(on, at(0, -1.45, 0), 0.3, a, WARM, LAMP + HANGS); }
  // It stands on four long legs.
  for (const f of [1, -1]) for (const q of [1, -1]) on.place(new Matrix4(), false).tube([[x + q * 7.5, 0, z + f * 3.0], [x, y, z + f * 1.8]], 0.32, 5, of(ENAMEL, PLUM));
  return on.done();
}
