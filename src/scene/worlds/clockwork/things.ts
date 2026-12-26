/** Everything that stands and hangs in the tower: cogs in cradles, weights on chains, an oil can, coiled springs, the frame of the great dial, timber, lamps, and trains of cogs along the wall that really mesh. */
import { BufferAttribute, Matrix4, type BufferGeometry } from "three";
import type { Solid, V3, WorldSpec } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";
import { DIAL, WALL } from "./light.ts";
import { BRASS, GLASS, GLOW, IRON, LEATHER, WOOD } from "./stuff.ts";

const GOLD = dye("#f6bd55"), OLD = dye("#c07a34"), COPPER = dye("#d9764a"), STEEL = dye("#8fa6a2"), IRONS = dye("#1d5a58"), DEEP = dye("#123f42"), TIMBER = dye("#6b4128"), BEAM = dye("#4a3226"), LAMP = dye("#ffc266"), TEAL = dye("#1fb5a6"), CREAM = dye("#f2e2bd");
const of = (is: number, color: readonly number[], extra = 0): Style => ({ is, dye: color, extra });
const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z), of2 = (at: Matrix4, more: Matrix4) => at.clone().multiply(more);
const ball = (on: Sewing, r: number, sides: number, rows: number, style: Style, y = 0): Sewing => on.surface(sides, rows, (u, v) => { const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, c = Math.cos(b); return { p: [Math.sin(a) * c * r, y + Math.sin(b) * r, Math.cos(a) * c * r], m: [u * r * 6, v * r * 3] }; }, style, [0, y, 0]);
const hoop = (on: Sewing, r: number, thick: number, sides: number, style: Style, wide = 1, rows = 6): Sewing => on.surface(sides, rows, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = r + Math.cos(b) * thick; return { p: [Math.sin(a) * q, Math.sin(b) * thick * wide, Math.cos(a) * q], m: [a * r, b * thick] }; }, style, [0, 0, 0], true);
export const springsOf = (spec: WorldSpec): Solid[] => spec.solids.filter((s) => s.bouncy);
const pointsOf = (on: Sewing): number => (on as unknown as { p: number[] }).p.length / 3;

/** How large a cog is for each of its teeth. All cogs along the wall share it, or they would not mesh. */
const MODULE = 0.135;
/** A cog in the plane of `at`, its face toward +z. `fine`: 1 with all its parts. */
export function cog(on: Sewing, at: Matrix4, r: number, teeth: number, thick: number, style: { rim: readonly number[]; arm: readonly number[]; hub: readonly number[] }, arms: number, from = 0, fine = 1): void {
  const deep = Math.PI * r / teeth * 0.62, low = r - deep, tip = r + deep * 0.72, ring = r * 0.72 - 0.08, z = thick / 2;
  // Four corners for each tooth: up, along, down, along. The line between two of them is straight. Coarse ones have three: the gap between two teeth is a notch.
  const many = fine > 0.8 ? 4 : 3, spot = fine > 0.8 ? [0.29, 0.40, 0.60, 0.71] : [0, 0.36, 0.64], corner = (k: number): P2 => { const t = Math.floor(k / many), q = ((k % many) + many) % many, a = from + (t + spot[q] - 0.5) / teeth * Math.PI * 2, d = q === 1 || q === 2 ? tip : low; return [Math.cos(a) * d, Math.sin(a) * d]; };
  const line = (u: number): P2 => { const k = u * teeth * many, i = Math.floor(k + 1e-7), f = k - i, a = corner(i), b = corner(i + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  on.place(at, false).surface(teeth * many, 1, (u, v) => { const [x, y] = line(u), l = Math.hypot(x, y), k = ring / l; return { p: [x * (k + (1 - k) * v), y * (k + (1 - k) * v), z], m: [(1 - v) * (l - ring), u * r * 6.28] }; }, of(BRASS, style.rim, 1), [0, 0, -9]);
  on.surface(teeth * many, 1, (u, v) => { const [x, y] = line(u); return { p: [x, y, z - v * thick], m: [u * r * 6.28, v * thick] }; }, of(BRASS, style.rim), [0, 0, 0]);
  if (fine > 0.8) on.surface(teeth * 2, 1, (u, v) => { const a = u * Math.PI * 2; return { p: [Math.cos(a) * ring, Math.sin(a) * ring, z - v * thick], m: [a * ring, v * thick] }; }, of(BRASS, style.arm), [Math.cos(0) * r * 4, 0, 0], true);
  for (let i = 0; i < arms; i++) { const a = from + i / arms * Math.PI * 2, w = r * 0.13 + 0.05; if (fine < 0.8) { on.place(of2(at, put(0, 0, thick * 0.25, 0, 0, a)), false).surface(1, 1, (u, v) => ({ p: [u * ring * 1.03, (v - 0.5) * w, 0], m: [u * ring, v * w] }), of(BRASS, style.arm), [0, 0, -9]); continue; } on.place(of2(at, put(Math.cos(a) * ring * 0.55, Math.sin(a) * ring * 0.55, -thick * 0.06, 0, 0, a)), false).block(ring * 0.95, w, thick * 0.62, w * 0.22, of(BRASS, style.arm)); }
  on.place(of2(at, new Matrix4().makeRotationX(Math.PI / 2)), false).lathe([[r * 0.24, -z * 0.8], [r * 0.24, z * 1.1], [r * 0.19, z * 1.5], [r * 0.10, z * 1.6], [r * 0.09, z * 2.6], [0.01, z * 2.8]], fine > 0.8 ? 14 : 8, of(BRASS, style.hub));
}
const YELLOW = { rim: GOLD, arm: OLD, hub: COPPER }, RED = { rim: COPPER, arm: OLD, hub: GOLD }, GRAY = { rim: STEEL, arm: DEEP, hub: GOLD };

/** `round`: how many sides round things get, 1 is all of them. */
export function buildThings(spec: WorldSpec, round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), springs = springsOf(spec);
  for (const s of spec.solids) {
    const [x, , z] = s.pos, at = put(x, 0, z, -s.turn);
    if (s.look === "wheel") {
      // The cradle: a beam of timber and two iron stands with a cap over the axle. The cog itself turns, see buildCogs.
      on.place(at).block(4.7, 0.5, 1.7, 0.1, of(WOOD, TIMBER)).block(0.01, 0.01, 0.01, 0.001, of(WOOD, TIMBER)); for (const q of [-1, 1]) { on.place(of2(at, put(0, 0, q * 0.62))); for (const p of [-1, 1]) on.tube([[p * 1.5, 0.45, 0], [p * 0.62, 1.4, 0], [0, 2.32, 0]], 0.15, n(7), of(IRON, IRONS)); on.tube([[-1, 0.95, 0], [1, 0.95, 0]], 0.08, 5, of(IRON, IRONS)); on.place(of2(at, put(0, 2.32, q * 0.66, 0, Math.PI / 2))); on.lathe([[0.02, -0.2], [0.34, -0.18], [0.38, 0], [0.34, 0.18], [0.02, 0.2]], n(14), of(BRASS, GOLD)); }
      on.place(of2(at, put(0, 0.4, 0))); for (const p of [-1, 1]) for (const q of [-1, 1]) { on.place(of2(at, put(p * 2.05, 0.5, q * 0.55))); ball(on, 0.13, 6, 4, of(BRASS, OLD)); }
    } else if (s.look === "weight") {
      // A weight of iron with bands of brass. It hangs a hand above the floor, its chain goes up into the dark.
      on.place(at).lathe([[0.02, 0.16], [0.5, 0.2], [0.95, 0.42], [1.02, 0.5], [1.02, 0.78], [0.98, 0.82], [0.98, 2.3], [1.02, 2.34], [1.02, 2.6], [0.92, 2.7], [0.4, 2.98], [0.2, 3.02], [0.02, 3.04]], n(24), (i) => (i === 3 || i === 4 || i === 7 || i === 8 ? of(BRASS, GOLD) : of(IRON, i === 6 ? IRONS : DEEP)));
      on.place(of2(at, put(0, 3.3, 0, 0, Math.PI / 2))); hoop(on, 0.27, 0.075, n(14), of(BRASS, GOLD)); for (let i = 0; i < 30; i++) { if (round < 0.8 && i > 8) break; on.place(of2(at, put(0, 3.76 + i * 0.5, 0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2)).multiply(new Matrix4().makeScale(0.62, 1, 1)), false); hoop(on, 0.29, 0.062, n(12), of(BRASS, OLD), 1, round < 0.8 ? 3 : 5); }
    } else if (s.look === "can") {
      // The oil can: a fat cone, a handle, and a long thin beak with one drop.
      on.place(at).lathe([[1.28, 0], [1.34, 0.08], [1.34, 0.3], [1.26, 0.38], [1.02, 1.0], [0.52, 1.72], [0.42, 1.8], [0.46, 1.92], [0.30, 2.02], [0.24, 2.3], [0.02, 2.34]], n(28), (i) => (i < 3 || i > 5 ? of(BRASS, GOLD) : of(BRASS, COPPER))).tube([[0.1, 2.0, 0], [0.5, 2.4, 0], [1.1, 2.75, 0], [1.75, 3.0, 0], [2.0, 2.96, 0]], (k) => 0.17 - 0.11 * k, n(9), of(BRASS, GOLD)).tube([[-0.42, 1.86, 0], [-1.0, 1.98, 0], [-1.42, 1.62, 0], [-1.4, 1.05, 0], [-1.05, 0.8, 0]], 0.1, n(8), of(BRASS, OLD)); on.place(of2(at, put(2.03, 2.72, 0))); ball(on, 0.1, 8, 6, of(GLOW, dye("#c98a1c").map((c) => c * 0.3)));
    } else {
      // Teal means bouncy, as in every world: a cushion of leather on a coil of brass.
      const r = s.shape.kind === "round" ? s.shape.r : 1.5, i = 10 + springs.indexOf(s), h = s.h; on.place(at).lathe([[r * 0.98, 0], [r, 0.05], [r, 0.18], [r * 0.9, 0.24], [0.02, 0.25]], n(26), of(IRON, DEEP)); const turns = 3.5, steps = Math.round(turns * (round < 0.8 ? 9 : 15));
      on.tube(Array.from({ length: steps + 1 }, (_, k): V3 => { const a = k / steps * turns * Math.PI * 2; return [Math.sin(a) * r * 0.74, 0.32 + k / steps * (h - 0.82), Math.cos(a) * r * 0.74]; }), 0.13, round < 0.8 ? 5 : 8, of(BRASS, GOLD, i));
      on.lathe([[r * 0.80, h - 0.5], [r * 1.0, h - 0.44], [r * 1.06, h - 0.26], [r * 0.98, h - 0.08], [r * 0.6, h + 0.02], [0, h + 0.04]], n(28), of(LEATHER, TEAL, i)); const nails = round < 0.8 ? 7 : 12; for (let k = 0; k < nails; k++) { const a = k / nails * Math.PI * 2; on.place(of2(at, put(Math.sin(a) * r * 1.03, h - 0.27, Math.cos(a) * r * 1.03))); ball(on, 0.07, 5, round < 0.8 ? 3 : 4, of(BRASS, GOLD, i)); }
      on.place(at).surface(24, 1, (u, v) => { const a = u * Math.PI * 2, k = (0.5 + 0.17 * Math.cos(a * 6)) * v; return { p: [Math.sin(a) * k, h + 0.075 - v * 0.03, Math.cos(a) * k], m: [a, v] }; }, of(LEATHER, CREAM, i), [0, -1, 0]);
    }
  }
  return on.done();
}

/** The still parts of the tower around the floor. */
export function buildRoom(round: number): BufferGeometry {
  const n = (k: number) => Math.max(5, Math.round(k * round)), on = new Sewing(), low = round < 0.8;
  // The great window: the glass, a frame of iron as deep as an arm, brass inside it, and bolts.
  const face = put(0, DIAL.y, DIAL.z, 0, 0, 0);
  on.place(face, false).surface(n(56), 1, (u, v) => { const a = u * Math.PI * 2; return { p: [Math.cos(a) * v * DIAL.r, Math.sin(a) * v * DIAL.r, 0], m: [-Math.cos(a) * v, -Math.sin(a) * v] }; }, of(GLASS, CREAM), [0, 0, -9]);
  on.place(of2(face, new Matrix4().makeRotationX(Math.PI / 2)), false); on.lathe([[DIAL.r - 0.25, 0.1], [DIAL.r - 0.25, 0.7], [DIAL.r, 0.85], [DIAL.r + 0.25, 0.7], [DIAL.r + 0.35, 0.95], [DIAL.r + 1.1, 1.0], [DIAL.r + 1.25, 0.7], [DIAL.r + 1.25, -0.6]], n(64), (i) => of(i < 4 ? BRASS : IRON, i < 2 ? OLD : i < 4 ? GOLD : IRONS)); for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * Math.PI * 2; on.place(of2(face, put(Math.cos(a) * (DIAL.r + 0.72), Math.sin(a) * (DIAL.r + 0.72), 1.0)), false); ball(on, 0.2, low ? 5 : 7, low ? 3 : 4, of(BRASS, GOLD)); }
  // The axle comes out of the middle of the dial, with a cog on it that moves with the hands (buildCogs).
  on.place(of2(face, new Matrix4().makeRotationX(Math.PI / 2)), false).lathe([[0.55, 0], [0.55, 0.5], [0.34, 0.6], [0.34, 1.9], [0.02, 2]], n(16), of(BRASS, OLD));
  // Posts of timber around the wall, with iron shoes and braces, and two rings of beams.
  for (let i = 0; i < 18; i++) { const a = (i + 0.5) / 18 * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.33) continue; const at = put(Math.sin(a) * (WALL.r - 1.1), 0, Math.cos(a) * (WALL.r - 1.1), a + Math.PI); on.place(of2(at, put(0, 11, 0)), false).block(1.15, 22, 1.0, 0.12, of(WOOD, BEAM)); on.place(of2(at, put(0, 0.6, 0)), false).block(1.45, 1.2, 1.3, 0.1, of(IRON, IRONS)); if (i % 2) { on.place(at, false).tube([[0, 2.6, 0.5], [0, 3.1, 1.0], [0, 3.5, 1.15]], 0.07, 5, of(IRON, DEEP)); on.place(of2(at, put(0, 3.05, 1.2)), false).lathe([[0.05, 0.42], [0.42, 0.26], [0.46, 0.2]], n(12), of(BRASS, COPPER)); ball(on, 0.26, n(10), n(7), of(GLOW, LAMP, i * 0.13), 0.02); } }
  for (const [y, thick] of [[9.4, 0.55], [20.4, 0.7]] as const) on.place(put(0, y, 0), false).surface(72, 3, (u, v) => { const a = u * Math.PI * 2, q = v * 3, r = WALL.r - (q < 1 ? 0 : q < 2 ? 1.5 * (q - 1) : 1.5) - (q < 1 ? 0 : 0), h = q < 1 ? -thick : -thick + (q < 2 ? 0 : (q - 2) * thick * 2); return { p: [Math.sin(a) * r, h, Math.cos(a) * r], m: [q, a * r] }; }, of(WOOD, BEAM), [0, 0, 0], true);
  // A walk of timber behind the rail: posts with brass balls, two bars, and a step.
  on.place(put(0, 0, 0), false).surface(96, 2, (u, v) => { const a = u * Math.PI * 2, q = v < 0.5 ? 24.2 : 24.2 + (v - 0.5) * 14; return { p: [Math.sin(a) * q, Math.min(0.5, v * 1), Math.cos(a) * q], m: [q, a * q] }; }, of(WOOD, TIMBER), [0, -9, 0]);
  for (const y of [0.85, 1.35]) { on.place(put(0, y, 0), false); hoop(on, 23.6, y > 1 ? 0.085 : 0.05, low ? 48 : 110, y > 1 ? of(BRASS, GOLD) : of(IRON, IRONS), 1, low ? 3 : 6); }
  for (let i = 0; i < 48; i++) { const a = (i + 0.5) / 48 * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.2) continue; on.place(put(Math.sin(a) * 23.6, 0, Math.cos(a) * 23.6)).lathe([[0.2, 0], [0.2, 0.08], [0.08, 0.16], [0.07, 1.25], [0.13, 1.3]], 6, of(IRON, IRONS)); on.place(put(Math.sin(a) * 23.6, 1.48, Math.cos(a) * 23.6)); ball(on, 0.17, n(8), low ? 3 : 6, of(BRASS, i % 4 ? GOLD : COPPER)); }
  // Chests of tools, cans and rolls of rope on the walk.
  for (let i = 0; i < 16; i++) { const a = (i + 0.2) / 16 * Math.PI * 2, r = 26.6; if (Math.abs(a - Math.PI) < 0.36) continue; const at = put(Math.sin(a) * r, 0.5, Math.cos(a) * r, a + Math.PI + 0.2 * (i % 3 - 1)); if (i % 3 === 0) { on.place(of2(at, put(0, 0.5, 0)), false).block(1.8, 1, 1.1, 0.08, of(WOOD, TIMBER)); for (const q of [-0.6, 0.6]) on.place(of2(at, put(q, 0.5, 0)), false).block(0.14, 1.04, 1.14, 0.03, of(BRASS, OLD)); on.place(of2(at, put(0.2, 1.3, 0)), false).lathe([[0.4, -0.3], [0.42, 0.1], [0.12, 0.5], [0.05, 0.9]], n(12), of(BRASS, COPPER)); } else if (i % 3 === 1) { on.place(at, false).lathe([[0.7, 0], [0.78, 0.4], [0.78, 0.9], [0.7, 1.3], [0.6, 1.3], [0.02, 1.2]], n(14), (k) => (k === 1 ? of(WOOD, TIMBER) : of(IRON, IRONS))); } else for (let k = 0; k < 3; k++) { on.place(of2(at, put(0, 0.16 + k * 0.28, 0)), false); hoop(on, 0.62 - k * 0.05, 0.15, n(16), of(WOOD, dye("#b98a55")), 1, 5); } }
  return on.done();
}

/** All that turns by itself, or swings, in groups around the hall (for `drawArc`): `aHub` is its axle, `aGo` how fast, which way the axle points, and how far it swings. */
export function buildCogs(spec: WorldSpec, round: number): { geometry: BufferGeometry; at: Matrix4 }[] {
  let on = new Sewing(), hubs: number[] = [], goes: number[] = [], count = 0; const list: { geometry: BufferGeometry; at: Matrix4 }[] = [];
  /** Closes a group. It is measured from a place in its direction, so that the groups can be put in order. */
  const group = (a: number) => { const g = on.done(), x = Math.sin(a) * 25, z = Math.cos(a) * 25; g.setAttribute("aHub", new BufferAttribute(new Float32Array(hubs), 3)); g.setAttribute("aGo", new BufferAttribute(new Float32Array(goes), 3)); g.translate(-x, 0, -z); list.push({ geometry: g, at: new Matrix4().setPosition(x, 0, z) }); on = new Sewing(); hubs = []; goes = []; count = 0; }; const end = (hub: V3, speed: number, yaw: number, swing = 0) => { const now = pointsOf(on); for (let i = count; i < now; i++) { hubs.push(...hub); goes.push(speed, yaw, swing); } count = now; };
  for (const s of spec.solids) if (s.look === "wheel") { const at = put(s.pos[0], 2.32, s.pos[2], -s.turn); cog(on, at, 1.95, 16, 0.72, YELLOW, 6, 0, 1); end([s.pos[0], 2.32, s.pos[2]], 0.35, -s.turn); group(Math.atan2(s.pos[0], s.pos[2])); }
  /** A train: the first cog, then each one that an earlier one drives: which, in what direction (0 is right, a quarter is up), and its teeth. */
  type Row = { by: number; way: number; n: number }; const looks = [YELLOW, RED, GRAY];
  const train = (a: number, r: number, y: number, n0: number, speed: number, rows: Row[], depth = 0.5, closes = true) => {
    const yaw = a + Math.PI, wall = put(Math.sin(a) * r, y, Math.cos(a) * r, yaw), list = [{ x: 0, y: 0, n: n0, r: n0 * MODULE, from: 0, speed }];
    for (const { by, way, n } of rows) { const d = list[by], q = n * MODULE; list.push({ x: d.x + Math.cos(way) * (d.r + q), y: d.y + Math.sin(way) * (d.r + q), n, r: q, from: way + Math.PI + (d.n * (way - d.from) - Math.PI) / n, speed: -d.speed * d.n / n }); }
    list.forEach((g, i) => { const at = of2(wall, put(g.x, g.y, (i % 2) * 0.02)); cog(on, at, g.r, g.n, depth, looks[(i + n0) % 3], g.r > 2.6 ? 6 : g.r > 1.4 ? 5 : 3, g.from, round); const e = at.elements; end([e[12], e[13], e[14]], g.speed, yaw); });
    if (closes) group(a);
  };
  const P = Math.PI;
  // Left and right of the dial, with all that moves before it. Then all around, some of them high up.
  train(P + 0.47, 27.6, 6.2, 26, 0.16, [{ by: 0, way: 2.3, n: 15 }, { by: 0, way: 0.95, n: 20 }, { by: 2, way: 1.9, n: 12 }, { by: 0, way: 3.5, n: 11 }], 0.5, false);
  train(P - 0.47, 27.6, 7.4, 22, -0.18, [{ by: 0, way: 0.9, n: 14 }, { by: 0, way: 2.35, n: 24 }, { by: 0, way: 4.3, n: 13 }, { by: 2, way: 1.0, n: 11 }], 0.5, false);
  // The cog on the axle of the dial, and the pendulum in front of it.
  cog(on, put(0, DIAL.y, DIAL.z + 1.5), 1.75, 20, 0.35, RED, 5, 0, round); end([0, DIAL.y, DIAL.z + 1.5], -0.12, 0);
  const top: V3 = [0, 23, DIAL.z + 2.6], disc = put(0, 10.4, DIAL.z + 2.6, 0, Math.PI / 2); on.place(put(0, 0, DIAL.z + 2.6), false).tube([[0, 23, 0], [0, 12, 0]], 0.13, 6, of(BRASS, OLD)); on.place(disc, false).lathe([[0.02, 0.42], [0.9, 0.36], [1.3, 0.2], [1.55, 0.16], [1.6, 0], [1.55, -0.16], [0.02, -0.4]], round < 0.8 ? 20 : 34, (i) => of(BRASS, i === 1 || i === 2 ? COPPER : GOLD)); end(top, 1.57, 0, 0.30); group(P);
  train(P + 0.95, 28.2, 11.6, 32, 0.10, [{ by: 0, way: -0.7, n: 14 }, { by: 0, way: 3.7, n: 18 }, { by: 2, way: 4.5, n: 12 }]); train(P - 0.95, 28.2, 6.4, 20, 0.2, [{ by: 0, way: 1.2, n: 28 }, { by: 0, way: 3.3, n: 13 }]);
  train(P + 1.5, 28.2, 6.0, 24, -0.15, [{ by: 0, way: 1.0, n: 16 }, { by: 1, way: 2.2, n: 12 }]); train(P - 1.5, 28.2, 7.4, 30, 0.12, [{ by: 0, way: 2.4, n: 14 }, { by: 0, way: 0.2, n: 12 }]);
  train(P + 2.15, 28.2, 7.2, 28, 0.12, [{ by: 0, way: 1.4, n: 14 }]); train(P - 2.15, 28.2, 6.2, 24, -0.14, [{ by: 0, way: 0.9, n: 18 }]); train(0, 28.2, 8.6, 34, 0.09, [{ by: 0, way: 3.9, n: 14 }, { by: 0, way: 5.6, n: 18 }]);
  return list;
}
