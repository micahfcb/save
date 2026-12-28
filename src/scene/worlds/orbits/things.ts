/** Everything that stands in the planet park: planets and rockets clipped from hedges, a fountain with a floating ball, moons of rubber, lamps like small planets with flags between them, benches, beds of flowers, balloons, and the mirror that sends the sun into the lane. */
import { Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { BEDS } from "./plaza.ts";
import { FLAG, FLOAT, GOLD, LAMP, LEAF, MIRROR, PAINT, PETAL, RUBBER, SPIN, STONE, WATER } from "./stuff.ts";

const GREEN = dye("#4f9d3a"), LIME = dye("#a3cf4c"), DEEP = dye("#2c7a3f"), CREAM = dye("#fbf0dc"), SAND = dye("#dcc7a4"), BARK = dye("#8a6248"), BRASS = dye("#e7b669"), OLD = dye("#a56c39"), SKY = dye("#4aa8e8"), NAVY = dye("#2a4a9a"), PINK = dye("#f2679d"), ROSE = dye("#ffb3cf"), VIOLET = dye("#8a5fe0"), MINT = dye("#8fe3c0"), WHITE = dye("#ffffff"), TEAL = dye("#14b8a6"), TEALS = dye("#0b8d83"), AQUA = dye("#7fdcf2"), LEMON = dye("#ffe28a"), GLOW = dye("#fff0c4");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), on2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const PI = Math.PI;
/** A round body. Its place on the cloth is in meters. */
const ball = (on: Sewing, r: number, sides: number, rows: number, style: Style | ((v: number) => Style), y = 0, tall = 1): Sewing => on.surface(sides, rows, (u, v) => { const a = u * PI * 2, b = (v - 0.5) * PI, c = Math.cos(b); return { p: [Math.sin(a) * c * r, y + Math.sin(b) * r * tall, Math.cos(a) * c * r], m: [u * r * 6.283, v * r * PI], style: typeof style === "function" ? style(v) : undefined }; }, typeof style === "function" ? style(0) : style, [0, y, 0]);
/** A ring that lies flat. `wide` makes it broad and thin like the ring of a planet. */
const hoop = (on: Sewing, r: number, wide: number, tall: number, sides: number, rows: number, style: Style): Sewing => on.surface(sides, rows, (u, v) => { const a = u * PI * 2, b = v * PI * 2, q = r + Math.cos(b) * wide; return { p: [Math.sin(a) * q, Math.sin(b) * tall, Math.cos(a) * q], m: [a * r, b * wide] }; }, style, [0, 0, 0], true);

export const moonsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);

/** A planter of white stone with a rim of brass, and a trunk. */
function pot(on: Sewing, at: Matrix4, r: number, high: number, n: (k: number) => number): void {
  on.place(at).lathe([[r * 0.82, 0], [r * 0.90, 0.08], [r * 0.78, 0.16], [r * 0.98, 0.78], [r * 1.06, 0.84], [r * 1.06, 1.0], [r * 0.92, 1.02], [r * 0.90, 0.88]], n(18), (i) => (i === 4 ? of(GOLD, BRASS) : i === 3 ? of(PAINT, NAVY) : of(STONE, CREAM))).lathe([[r * 0.92, 0.90], [0.02, 0.96]], n(12), of(LEAF, DEEP)).tube([[0, 0.8, 0], [0.04, high * 0.5 + 0.4, 0.02], [0, high, 0]], 0.17, n(7), of(STONE, BARK));
  // Flowers around the trunk.
  const many = n(9); for (let i = 0; i < many; i++) { const a = i / many * PI * 2; on.place(on2(at, put(Math.sin(a) * r * 0.66, 1.06, Math.cos(a) * r * 0.66))); ball(on, 0.17, 6, 4, of(PETAL, i % 3 === 0 ? PINK : i % 3 === 1 ? WHITE : LEMON)); }
}
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), moons = moonsOf(spec);
  for (const s of spec.solids) {
    const [x, , z] = s.pos, at = put(x, 0, z, -s.turn);
    if (s.look === "globe") {
      // A planet in bands of light and dark leaves, with a belt of white flowers.
      pot(on, at, 1.15, 2, n); on.place(on2(at, put(0, 3.05, 0, 0, 0, 0.3)), false); ball(on, 1.5, n(26), n(16), (v) => of(LEAF, Math.sin(v * 21) > 0.2 ? LIME : GREEN));
      const many = n(26); for (let i = 0; i < many; i++) { const a = i / many * PI * 2, q = put(0, 3.05, 0, 0, 0, 0.3); on.place(on2(on2(at, q), put(Math.sin(a) * 1.5, 0, Math.cos(a) * 1.5)), false); ball(on, 0.13, 5, 3, of(PETAL, i % 2 ? WHITE : ROSE)); }
    } else if (s.look === "saturn") {
      pot(on, at, 1.25, 2, n); const tilt = put(0, 3.15, 0, 0, 0.30, 0.34); on.place(on2(at, tilt), false); ball(on, 1.32, n(24), n(15), (v) => of(LEAF, v > 0.42 && v < 0.6 ? LIME : GREEN)); hoop(on, 2.25, 0.44, 0.13, n(38), n(6), of(LEAF, LIME)); hoop(on, 2.74, 0.09, 0.10, n(38), 5, of(GOLD, BRASS));
    } else if (s.look === "rocket") {
      // A rocket of leaves on three fins, with a round window of petals and a tip of pink flowers. It stands on a cloud of white ones.
      on.place(at).lathe([[1.3, 0], [1.36, 0.1], [1.3, 0.34], [1.1, 0.4], [0.02, 0.42]], n(20), of(STONE, CREAM)); const body: P2[] = [[0.62, 0.62], [0.86, 0.9], [1.02, 1.7], [1.02, 2.5], [0.88, 3.4], [0.66, 4.1]]; on.lathe(body, n(22), (i) => of(LEAF, i === 1 || i === 3 ? LIME : GREEN)).lathe([[0.68, 4.08], [0.70, 4.2], [0.46, 4.75], [0.22, 5.15], [0.02, 5.4]], n(16), of(LEAF, dye("#e0578f")));
      for (let i = 0; i < 3; i++) { on.place(on2(at, put(0, 0, 0, i / 3 * PI * 2 + 0.4)), false).surface(5, 4, (u, v) => ({ p: [0.10 * (v < 0.5 ? 1 : -1) * Math.min(1, (1 - u) * 3 + 0.2), 0.45 + (1 - u) * 1.75 * Math.abs(v * 2 - 1) + 0.15 * (1 - u), 0.8 + u * 0.95 * (0.3 + 0.7 * Math.abs(1 - Math.abs(v * 2 - 1) * 0.4))], m: [u, v * 2] }), of(LEAF, DEEP), [0, 1, 0]); }
      on.place(on2(at, put(0, 2.75, 0.92, 0, PI / 2 - 0.12)), false); hoop(on, 0.40, 0.11, 0.11, n(16), 5, of(GOLD, BRASS)); on.lathe([[0.36, 0.02], [0.02, 0.08]], n(14), of(SPIN, AQUA)); const many = n(11); for (let i = 0; i < many; i++) { const a = i / many * PI * 2; on.place(on2(at, put(Math.sin(a) * 0.86, 0.5, Math.cos(a) * 0.86))); ball(on, 0.32, n(7), n(5), of(PETAL, i % 3 ? WHITE : ROSE)); }
    } else if (s.look === "fountain") {
      // Two basins, and a ball of marble that swims on the water.
      on.place(at).lathe([[1.82, 0], [1.9, 0.08], [1.76, 0.18], [1.78, 0.56], [1.92, 0.64], [1.92, 0.78], [1.66, 0.80], [1.62, 0.5]], n(30), (i) => (i === 4 ? of(GOLD, BRASS) : of(STONE, CREAM))).lathe([[1.66, 0.62], [0.4, 0.66]], n(26), of(WATER, AQUA), (t, run) => [t * 9, run * 1.4]).lathe([[0.5, 0.4], [0.34, 0.9], [0.42, 1.18], [0.86, 1.36], [0.9, 1.48], [0.74, 1.46]], n(20), of(STONE, CREAM)).lathe([[0.88, 1.50], [0.90, 1.44], [1.02, 1.1], [1.06, 0.66]], n(20), of(WATER, AQUA), (t, run) => [t * 6, run]);
      on.place(on2(at, put(0, 1.86, 0, 0, 0.3, 0.2)), false).surface(n(22), n(14), (u, v) => { const a = u * PI * 2, b = (v - 0.5) * PI, c = Math.cos(b); return { p: [Math.sin(a) * c * 0.66, Math.sin(b) * 0.66, Math.cos(a) * c * 0.66], m: [u, v * 2 - 1] }; }, of(SPIN, NAVY));
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; on.place(on2(at, put(0, 0, 0, a)), false).tube(Array.from({ length: 7 }, (_, k): V3 => { const t = k / 6; return [0, 0.7 + 3.3 * t * (1 - t), 1.72 - 1.25 * t]; }), 0.045, 5, of(WATER, WHITE)); }
    } else {
      // Teal means bouncy, as in every world: half a moon of rubber with craters.
      const r = s.shape.kind === "round" ? s.shape.r : 1.7, i = 10 + moons.indexOf(s), h = s.h, holes: [number, number, number][] = [[0.3, 0.75, 0.30], [2.3, 0.62, 0.24], [4.2, 0.80, 0.34], [5.4, 0.35, 0.22], [1.3, 0.28, 0.24], [3.3, 0.30, 0.20], [0, 1.5, 0.30]];
      const dir = (a: number, b: number): V3 => [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], spots = holes.map(([a, b, w]) => ({ d: dir(a, b), w }));
      on.place(at).surface(n(34), n(15), (u, v) => { const d = dir(u * PI * 2, v * PI / 2); let k = 1, deep = false; for (const q of spots) { const l = Math.hypot(d[0] - q.d[0], d[1] - q.d[1], d[2] - q.d[2]) / q.w; if (l < 1.35) { k += l < 0.85 ? -0.085 : 0.045 * (1 - Math.abs(l - 1.08) / 0.27); deep = l < 0.85; } } return { p: [d[0] * r * k, d[1] * h * k, d[2] * r * k], m: [u * r * 6, v * r * 1.6], style: of(RUBBER, deep ? TEALS : TEAL, i) }; }, of(RUBBER, TEAL, i));
      on.place(at).lathe([[r * 1.02, 0], [r * 1.10, 0.05], [r * 1.10, 0.16], [r * 0.99, 0.2]], n(28), of(STONE, SAND));
    }
  }
  return on.done();
}

/** The ring around the lawn: a clipped hedge like a garland of hills, lamps with flags between them, benches, flowers in their beds, round trees, and balloons over the hills. */
export function buildRing(round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), low = round < 0.8;
  // The hedge, with a light top. It goes up and down like a wave.
  const top = (a: number) => 1.75 + 0.42 * Math.sin(a * 12), many = low ? 96 : 144;
  on.place(put(0, 0, 0), false).surface(many, 6, (u, v) => { const a = u * PI * 2, h = top(a), k = v * 6, line: P2[] = [[25.0, 0], [24.96, h * 0.55], [25.05, h * 0.9], [25.45, h + 0.08], [26.15, h + 0.08], [26.55, h * 0.9], [26.6, 0]], i = Math.min(5, Math.floor(k)), f = k - i, r = line[i][0] + (line[i + 1][0] - line[i][0]) * f; return { p: [Math.sin(a) * r, line[i][1] + (line[i + 1][1] - line[i][1]) * f, Math.cos(a) * r], m: [a * 25, k * 0.7], style: of(LEAF, k > 2.5 ? LIME : GREEN) }; }, of(LEAF, GREEN), [0, 0, 0], true);
  // Trees behind it: balls, cones and small Saturns in turn.
  for (let i = 0; i < 30; i++) { const a = (i + 0.5) / 30 * PI * 2; if (Math.abs(a - PI) < 0.2) continue; const r = 28.2 + (i % 3) * 1.1, at = put(Math.sin(a) * r, 0, Math.cos(a) * r, a); on.place(at, false).tube([[0, 0, 0], [0, 2.6, 0]], 0.18, 5, of(STONE, BARK)); on.place(on2(at, put(0, 3.5, 0, 0, 0.24, 0.2)), false); if (i % 3 === 0) { ball(on, 1.5, n(15), n(9), (v) => of(LEAF, v > 0.40 && v < 0.62 ? LIME : GREEN)); hoop(on, 2.2, 0.32, 0.12, n(20), 4, of(LEAF, LIME)); } else if (i % 3 === 1) on.place(at, false).lathe([[0.3, 1.2], [1.35, 1.5], [1.05, 2.6], [0.62, 4.0], [0.24, 5.2], [0.02, 5.6]], n(13), (k) => of(LEAF, k % 2 ? GREEN : DEEP)); else ball(on, 1.62, n(15), n(9), of(LEAF, i % 2 ? DEEP : GREEN)); }
  // Lamps: each one is a small planet on a brass stalk.
  const posts = 14, spot = (i: number, r: number, y: number): V3 => { const a = (i + 0.5) / posts * PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, glass = [LEMON, ROSE, AQUA, MINT];
  for (let i = 0; i < posts; i++) {
    const [x, , z] = spot(i, 23.3, 0), a = (i + 0.5) / posts * PI * 2; if (Math.abs(a - PI) < 0.25) continue; const at = put(x, 0, z, a);
    on.place(at).lathe([[0.34, 0], [0.34, 0.14], [0.16, 0.26], [0.09, 0.5], [0.075, 3.5], [0.18, 3.62], [0.05, 3.7]], n(9), (k) => k === 3 ? of(PAINT, NAVY) : of(GOLD, OLD)); on.place(on2(at, put(0, 4.06, 0, 0, 0.3, 0.35)), false); ball(on, 0.42, n(12), n(8), of(LAMP, i % 2 ? GLOW : glass[i % 4])); hoop(on, 0.66, 0.10, 0.035, n(18), 4, of(GOLD, BRASS));
  }
  // Flags on a sagging cord, in the colors of the orbits.
  const colors = [ROSE, NAVY, LEMON, MINT, SKY, CREAM]; for (let i = 0; i < posts; i++) {
    const a = spot(i, 23.3, 3.55), b = spot(i + 1, 23.3, 3.55), mid = (i + 1) / posts * PI * 2; if (Math.abs(mid - PI) < 0.34) continue; const line = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, 3.55 - 2.6 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; on.place(put(0, 0, 0), false).tube(Array.from({ length: low ? 6 : 11 }, (_, k) => line(k / (low ? 5 : 10))), 0.022, 3, of(PAINT, WHITE));
    const along = Math.atan2(b[0] - a[0], b[2] - a[2]), flags = 11; for (let k = 0; k < flags; k++) { const p = line((k + 0.5) / flags); on.place(put(p[0], p[1], p[2], along + PI / 2), false).surface(1, low ? 1 : 3, (u, v) => ({ p: [(u - 0.5) * 0.52 * (1 - v), -v * 0.66, 0], m: [u, v], style: { ...of(FLAG, colors[(k + i * 2) % 6], ((k * 7 + i * 3) % 20) / 20), open: Math.max(0.02, v) } }), of(FLAG, WHITE), [0, 0, -9]); }
  }
  // Benches with round ends.
  for (const w of [0.31, -0.31, 1.24, -1.24, 2.33, -2.33]) { const at = put(Math.sin(w) * 21.2, 0, Math.cos(w) * 21.2, w + PI); for (const [y, z, lean] of [[0.62, 0.05, 0], [0.62, 0.36, 0], [1.0, -0.24, 0.2], [1.3, -0.31, 0.2]]) on.place(on2(at, put(0, y, z, 0, lean + (y > 0.8 ? PI / 2 : 0))), false).block(2.3, 0.09, 0.26, 0.04, of(PAINT, y > 0.8 ? NAVY : CREAM)); for (const s of [-1, 1]) on.place(on2(at, put(s * 1.0, 0, 0))).tube([[0, 0, 0.4], [0, 0.55, 0.42], [0, 0.55, -0.2], [0, 1.42, -0.36]], 0.055, 5, of(GOLD, OLD)).tube([[0, 0, -0.3], [0, 0.55, -0.2]], 0.055, 5, of(GOLD, OLD)); }
  // Flowers that stand up in the beds, and a low edge of brass hoops.
  let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, petals = [PINK, WHITE, VIOLET, LEMON, ROSE, SKY];
  for (const [way, far, wide, deep] of BEDS) for (let i = 0, all = Math.round(wide * (low ? 6 : 15)); i < all; i++) { const row = i % 5 - 2, a = way + (roll() - 0.5) * (wide + 1.2) / far, r = far + row * deep * 0.36, high = 0.34 + roll() * 0.30, at = put(Math.sin(a) * r, 0, Math.cos(a) * r, roll() * 6, 0.35 * roll()); on.place(at, false).surface(low ? 5 : 8, 1, (u, v) => { const q = u * PI * 2, k = v * (0.17 + 0.05 * Math.cos(q * 5)); return { p: [Math.sin(q) * k, high + 0.07 * v, Math.cos(q) * k], m: [u, 0.05 + v * 0.22] }; }, of(PETAL, petals[(row + 2 + Math.round(way * 3) + 60) % 6]), [0, -9, 0]); if (!low) on.tube([[0, 0, 0], [0, high, 0]], 0.02, 3, of(LEAF, GREEN)); }
  // Balloons over the hills, each one a planet.
  for (const [a, r, y, size, one, two, seed2] of [[PI + 0.52, 44, 9.5, 3.4, PINK, CREAM, 0.1], [PI - 0.60, 50, 12, 3.8, SKY, WHITE, 0.4], [PI - 1.25, 46, 10, 3.2, LEMON, VIOLET, 0.7], [0.5, 46, 11, 3.6, MINT, WHITE, 0.25], [PI + 1.3, 52, 13, 3.6, VIOLET, ROSE, 0.55]] as [number, number, number, number, readonly number[], readonly number[], number][]) {
    const at = put(Math.sin(a) * r, y, Math.cos(a) * r, a); on.place(at, false).surface(low ? 16 : 24, low ? 9 : 14, (u, v) => { const q = u * PI * 2, b = (v - 0.5) * PI, c = Math.cos(b), s = Math.sin(b); return { p: [Math.sin(q) * c * size * (s < 0 ? 1 + s * 0.35 : 1), s * size * (s < 0 ? 1.18 : 1), Math.cos(q) * c * size * (s < 0 ? 1 + s * 0.35 : 1)], m: [u * 9, v * 5], style: of(FLOAT, Math.floor(u * 8 + 1e-4) % 2 ? one : two, seed2) }; }, of(FLOAT, one, seed2)); on.place(on2(at, put(0, -size * 1.75, 0)), false).lathe([[0.02, -0.4], [0.55, -0.4], [0.68, 0.4], [0.6, 0.42]], 9, of(FLOAT, BARK, seed2)); on.place(at, false); for (const s of [-1, 1]) on.tube([[s * 0.55, -size * 1.75 + 0.4, 0], [s * size * 0.45, -size * 1.0, 0]], 0.05, 3, of(FLOAT, BARK, seed2));
  }
  return on.done();
}

/** The mirror of the sun: a round dish of gold on a bent arm. It stands outside the lane at z = -16 of its own, and looks at the middle. The world turns it to where the lane is. */
export const MIRROR_AT = 15.4;
export function buildMirror(round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), z = -MIRROR_AT;
  on.place(put(0, 0, z)).lathe([[1.0, 0], [1.05, 0.10], [0.9, 0.3], [0.42, 0.46], [0.2, 0.6]], n(18), (i) => (i === 1 ? of(GOLD, BRASS) : of(STONE, CREAM))).tube([[0, 0.4, 0], [0, 1.6, -0.5], [0, 3.0, -0.75], [0, 4.0, -0.5], [0, 4.4, -0.2]], (k) => 0.17 - 0.06 * k, n(8), of(GOLD, OLD));
  const dish = put(0, 4.55, z + 0.1, 0, -0.35); on.place(dish, false).surface(n(30), 4, (u, v) => { const a = u * PI * 2, r = v * 1.5; return { p: [Math.sin(a) * r, Math.cos(a) * r, 0.34 * v * v], m: [Math.sin(a) * v, Math.cos(a) * v] }; }, of(MIRROR, LEMON), [0, 0, -9]).surface(n(24), 3, (u, v) => { const a = u * PI * 2, r = v * 1.55; return { p: [Math.sin(a) * r, Math.cos(a) * r, 0.34 * v * v - 0.12], m: [a, r] }; }, of(PAINT, NAVY), [0, 0, 9]);
  // The near rim reads like the graduated edge of a brass instrument.
  on.place(on2(dish, put(0, 0, 0.293, 0, PI / 2)), false);
  hoop(on, 1.38, 0.018, 0.024, n(30), 4, of(GOLD, OLD));
  // Rays all around, like a sun flower.
  on.place(on2(dish, put(0, 0, 0.32, 0, PI / 2)), false); hoop(on, 1.54, 0.10, 0.10, n(32), 6, of(GOLD, BRASS)); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; on.place(on2(dish, put(Math.sin(a) * 1.62, Math.cos(a) * 1.62, 0.30, 0, 0, -a)), false).surface(5, 1, (u, v) => { const q = u * PI * 2, w = 0.21 * (1 - v); return { p: [Math.cos(q) * w, v * (i % 2 ? 0.45 : 0.68), Math.sin(q) * w * 0.4], m: [u, v] }; }, of(GOLD, i % 2 ? OLD : BRASS), [0, 0.2, 0]); }
  return on.done();
}
