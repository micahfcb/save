/** Around the quilt: the wooden hoop that holds it, knitted hills, felt trees, and a sewn sun with rays of thread, or the moon. The dyes come from looks.ts. */
import { Matrix4, Vector3, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { put } from "../../home/models.ts";
import { dice } from "../painting/plan.ts";
import { CLOTH } from "./ground.ts";
import { bumps, dye, FELT, FLOSS, HEM, KNIT, SHELL, Sewing, WOOD, YARN, type P2, type Style } from "./shape.ts";
import type { Look } from "./looks.ts";
import { BIRCH } from "./things.ts";

const TAU = Math.PI * 2, BUTTON = dye("#ffbd5c");
/** Angle around the middle (0 is behind the jail, clockwise), distance, half width, height, dye, and the pattern: 0 flowers, 1 stripes, 2 cables. */
const HILLS: [number, number, number, number, keyof Look["hills"], number][] = [
  [-0.10, 42, 12, 8.8, "lawn", 0], [0.40, 34, 7, 4.6, "blue", 0], [0.62, 41, 9.5, 8.0, "rose", 1], [0.98, 35, 9, 5.4, "lawn", 0], [-0.40, 35, 7.5, 5.6, "cream", 2], [-0.62, 42, 10, 9.2, "blue", 1], [-0.98, 35, 9.5, 5.8, "sage", 0],
  [1.40, 35, 9, 6.2, "peach", 1], [1.92, 39, 11, 7.4, "lawn", 0], [2.42, 36, 9.5, 6.4, "rose", 0], [2.95, 40, 11, 7.6, "blue", 1], [-1.36, 36, 9, 6.4, "rose", 0], [-1.86, 39, 11, 7.6, "blue", 0], [-2.36, 36, 9.5, 6.6, "lawn", 1], [-2.85, 40, 10.5, 7.2, "peach", 0],
];
const around = (a: number, r: number): [number, number] => [Math.sin(a) * r, -Math.cos(a) * r];

function tree(s: Sewing, h: number, color: readonly number[], fine: boolean): void {
  const sides = fine ? 24 : 12, rows = fine ? 3 : 2;
  s.lathe([[0.22, -0.3], [0.18, h * 0.3]], 6, { is: YARN, dye: BIRCH }, (t, run) => [run, t * 6]);
  for (let i = 0; i < 3; i++) { const y = h * (0.18 + i * 0.25), r = h * (0.30 - i * 0.075), top = y + h * 0.36; s.surface(sides, rows, (u, v) => { const a = u * TAU, k = 1 - v, e = r * k * (1 + 0.10 * Math.cos(a * 8) * k); return { p: [Math.cos(a) * e, y + (top - y) * v ** 0.85, Math.sin(a) * e], m: [u * 24, v * 5] }; }, { is: HEM, dye: color, open: 0.8 + i * 0.1 }, [0, y, 0]); }
}
/** A ball of cut yarn: round, with short thick ends that stand out all over. */
function pompom(s: Sewing, r: number, color: readonly number[], fine: boolean, roll: () => number): void {
  s.lathe([[0.16, -0.3], [0.14, r * 1.3]], 6, { is: YARN, dye: BIRCH }, (t, run) => [run, t * 6]); const from = s.mark();
  s.surface(fine ? 20 : 11, fine ? 11 : 7, (u, v) => { const a = u * TAU, e = v * Math.PI; return { p: [Math.sin(e) * Math.cos(a) * r, r * 1.9 - Math.cos(e) * r, Math.sin(e) * Math.sin(a) * r], m: [a * r, e * r] }; }, { is: FELT, dye: color }, [0, r * 1.9, 0]); s.fluff(from, fine ? 260 : 80, 0.24, roll, fine ? 0.028 : 0.04);
}
/** A flower of felt with a button in its middle, sewn on. */
function flower(s: Sewing, at: Matrix4, size: number, color: readonly number[], fine: boolean): void {
  s.place(at, false).pad(bumps(size * 0.62, size * 0.62, 5, 0.62, fine ? 6 : 3), 0.24, { is: FELT, dye: color }, 0.26); s.place(at.clone().multiply(new Matrix4().makeRotationX(Math.PI / 2)), false).lathe([[size * 0.30, 0.10], [size * 0.27, 0.22], [size * 0.18, 0.18], [0, 0.18]], fine ? 12 : 8, { is: SHELL, dye: BUTTON });
}
export function buildHills(fine: boolean, { hills, trees, pompoms, petals, cloud, sun, beads }: Look): BufferGeometry {
  const s = new Sewing(), r = dice(9), sides = fine ? 24 : 15; s.place(new Matrix4(), false);
  // The hoop: two rings of birch with the cloth between them, and the brass screw that closes them.
  const wood: Style = { is: WOOD, dye: BIRCH }, long = fine ? 96 : 60, hoop = (a: number, h: number, w: number): P2[] => [[a, 0], [a, h - 0.12], [a + 0.12, h], [a + w - 0.12, h], [a + w, h - 0.12], [a + w, 0]];
  s.lathe(hoop(CLOTH - 0.5, 0.95, 0.55), long, wood, (t, run, q) => [t * q * TAU, run]); s.lathe([[CLOTH, 0.8], [CLOTH + 0.09, 1.2], [CLOTH + 0.18, 0.8]], long, { is: FELT, dye: dye("#a9cdbd") }); s.lathe(hoop(CLOTH + 0.14, 1.45, 0.7), long, wood, (t, run, q) => [t * q * TAU, run]);
  // The loose cloth outside the hoop.
  s.lathe([[CLOTH + 0.8, 0.9], [CLOTH + 2.2, 0.1], [30, -0.2], [48, 0.5]], long / 2, { is: FELT, dye: hills.lawn, open: 0.9 });
  for (const [i, [a, far, w, h, name, pattern]] of HILLS.entries()) {
    const color = hills[name], [x, z] = around(a, far), stitch = 0.62, n = Math.round(TAU * w / stitch), place = put(x, -0.4, z); s.place(place, false);
    // Between the cables the wool is darker, so that they stand out.
    const ground = pattern === 2 ? color.map((c) => c * 0.52) : color;
    /** A point of the hill: `q` around it, `e` from its foot (0) to its top. */
    const on = (q: number, e: number): V3 => { const k = 1 + 0.05 * Math.sin(q * 3 + a * 5), c = Math.cos(e) ** 0.8 * w * k; return [Math.cos(q) * c, Math.sin(e) * h, Math.sin(q) * c * 0.62]; };
    /** The side that looks to the middle of the quilt. Nobody ever sees the other side, so the hill is open there. */
    const front = Math.atan2(-z / 0.62, -x), OPEN = 0.68;
    s.surface(sides, fine ? 9 : 6, (u, v) => ({ p: on(front + (u - 0.5) * TAU * OPEN, Math.min(v, 0.9999) * Math.PI / 2), m: [u * n * OPEN, v * (w + h) * 0.72 / stitch], style: { is: KNIT, dye: ground, extra: pattern === 1 ? 1 : 0, open: 0.62 + 0.38 * Math.min(1, v * 2.4) } }), { is: KNIT, dye: color }, [0, 0, 0]);
    if (pattern === 2) for (let c = -3; c <= 3; c++) for (const side of [0, Math.PI]) {
      // A cable: two thick cords that cross over each other again and again on their way up.
      const steps = fine ? 32 : 14, cord: V3[] = Array.from({ length: steps + 1 }, (_, k) => { const e = 0.08 + k / steps * 0.98, turn = k / steps * TAU * 3.5 + side, p = on(front + c * 0.46 + Math.sin(turn) * 0.40 / (w * Math.cos(e) ** 0.8), e), out = 0.16 + 0.24 * Math.cos(turn), l = Math.hypot(p[0] / w, p[1] / h, p[2] / w / 0.62); return [p[0] * (1 + out / l / w), p[1] + out * 0.6, p[2] * (1 + out / l / w / 0.62)]; });
      s.tube(cord, 0.34, fine ? 6 : 4, { is: KNIT, dye: color });
    }
    else if (!pattern) for (let c = 0; c < (fine ? 4 : 2); c++) {
      const q = front + (c - (fine ? 1.4 : 0.5)) * (fine ? 0.52 : 0.8) + (r() - 0.5) * 0.3, e = 0.42 + r() * 0.5, p = on(q, e), o = new Vector3(...on(q + 0.01, e)).sub(new Vector3(...p)), up = new Vector3(...on(q, e + 0.01)).sub(new Vector3(...p)).normalize(), out = o.clone().cross(up).normalize(); if (out.dot(new Vector3(...p)) < 0) out.negate(); const right = up.clone().cross(out);
      flower(s, place.clone().multiply(new Matrix4().makeBasis(right, up, out).setPosition(...p)), 1.0 + r() * 0.5, petals[(i + c) % 3], fine);
    }
  }
  // Trees stand just outside the hoop and on the shoulders of the hills. Behind the start they are low, so that the camera sees over them.
  for (let i = 0; i < 26; i++) {
    const a = (i + 0.5 + (r() - 0.5) * 0.7) / 26 * TAU - Math.PI, back = Math.abs(a) > 2.3, q = 26 + r() * 2.6, [x, z] = around(a, q); if (Math.abs(a) < 0.16) continue; s.place(put(x, 0.05, z, r() * 6));
    if (i % 3 === 0) pompom(s, back ? 0.8 : 1.1 + r() * 0.5, pompoms[i % 9 / 3], fine, r); else tree(s, back ? 2.4 : 3.6 + r() * 1.8, trees[i % 3 - 1], fine);
  }
  // The sun is sewn on the sky behind the hills. Its rays are threads that run down to the hoop. The moon is a crescent without rays.
  const own = (dye: readonly number[], k: number): Style => ({ is: FLOSS, dye: dye.map((c) => c * k), extra: 2 }), R = sun.size; s.place(put(...sun.at), false);
  if (sun.moon) s.pad([...Array.from({ length: 24 }, (_, i): P2 => { const a = -2.2 + i / 23 * 4.4; return [Math.cos(a) * R, Math.sin(a) * R]; }), ...Array.from({ length: 14 }, (_, i): P2 => { const a = 1.72 - (i + 1) / 15 * 3.44; return [-0.46 * R + Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82]; })], 0.8, { ...own(sun.dye, 1.7), is: FELT }, 0.5);
  else {
    s.pad(Array.from({ length: 40 }, (_, i): P2 => [Math.cos(i / 40 * TAU) * R, Math.sin(i / 40 * TAU) * R]), 0.8, { ...own(sun.dye, 1.95), is: FELT }, 0.9);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, to = R * (i % 2 ? 1.69 : 2); s.tube([[Math.cos(a) * R * 1.28, Math.sin(a) * R * 1.28, 0], [Math.cos(a) * to, Math.sin(a) * to, 0]], 0.3, 5, own(sun.dye, 1.7)); }
    s.place(new Matrix4(), false); for (let i = 0; i < 11; i++) { const [x, z] = around((-0.62 + i * 0.19) * Math.sign(sun.at[0]), CLOTH + 0.45); s.tube([[sun.at[0] - 0.4 + i * 0.1, sun.at[1] + 1, sun.at[2] + 0.5], [x, 1.45, z]], 0.05, 4, own(sun.dye, 1.7)); }
  }
  // A string of beads hangs in bows along the hoop.
  if (beads) for (let i = 0; i < 24; i++) {
    const from = (i / 24 - 0.5) * TAU, line = Array.from({ length: 5 }, (_, k): V3 => { const [x, z] = around(from + k / 4 * TAU / 24, CLOTH + 0.12); return [x, 1.75 - 0.5 * Math.sin(k / 4 * Math.PI), z]; }); s.place(new Matrix4(), false).tube(line, 0.03, 3, { is: FLOSS, dye: BIRCH });
    for (const k of [0, 1, 2, 3]) { const [x, y, z] = line[k], q = k ? 0.17 : 0.24; s.place(put(x, y - 0.1, z), false).lathe([[0, -q], [q * 0.87, -q * 0.5], [q * 0.87, q * 0.5], [0, q]], fine ? 8 : 5, own(beads, 3.2)); }
  }
  // Clouds of loose wool hang on two threads each.
  for (const [a, far, y, w] of [[-0.30, 50, 11, 5], [-0.72, 48, 12, 4], [0.72, 50, 12.5, 4.6], [1.3, 48, 11.5, 5], [-1.35, 48, 12, 4.4], [2.2, 48, 12, 5], [-2.3, 48, 12, 5], [3.1, 48, 12, 4]] as const) {
    const [x, z] = around(a, far); s.place(put(x, y, z, a + Math.PI), false).pad(bumps(w, w * 0.42, 9, 0.22, fine ? undefined : 4), 1.1, { is: FELT, dye: cloud.map((c) => c * 1.7), extra: 2 }, 0.6); for (const o of [-0.5, 0.5]) s.tube([[o * w, w * 0.4, 0], [o * w, 30, 0]], 0.04, 3, { is: FLOSS, dye: cloud });
  }
  // The clamp that closes the outer ring: two blocks with a gap between them, and a brass screw with a big fluted knob.
  const [bx, bz] = around(-0.44, CLOTH + 0.5), clamp = put(bx, 0, bz, Math.PI - 0.44), brass: Style = { is: SHELL, dye: [0.80, 0.47, 0.12] }, dark: Style = { is: SHELL, dye: [0.10, 0.06, 0.05] }, set = (x: number, y: number, z: number) => s.place(clamp.clone().multiply(new Matrix4().makeTranslation(x, y, z)), false);
  set(0, 0.9, 0).block(0.5, 1.8, 1.0, 0.04, dark); for (const o of [-1, 1]) set(o * 0.85, 1.25, 0).block(1.0, 2.6, 1.5, 0.14, { is: WOOD, dye: BIRCH.map((c) => c * 1.15) });
  const lying = clamp.clone().multiply(new Matrix4().makeTranslation(0, 1.75, 0.1)).multiply(new Matrix4().makeRotationZ(-Math.PI / 2)); s.place(lying, false).lathe([[0.2, -1.9], [0.2, 2.2]], 10, brass);
  for (let i = 0; i < 7; i++) s.lathe([[0.2, -0.30 + i * 0.1], [0.27, -0.25 + i * 0.1], [0.2, -0.20 + i * 0.1]], 10, brass);
  s.lathe([[0, -1.75], [0.42, -1.75], [0.46, -1.65], [0.42, -1.42], [0.2, -1.40]], 12, brass);
  s.surface(32, 3, (u, v) => { const a = u * TAU, q = 0.78 * (1 + 0.07 * Math.cos(a * 8)) * (1 - 0.4 * Math.abs(v - 0.5) ** 3); return { p: [Math.cos(a) * q, 1.62 + v * 0.72, Math.sin(a) * q], m: [u, v] }; }, brass, [0, 1.95, 0]); s.lathe([[0.70, 2.34], [0.30, 2.40], [0, 2.40]], 24, brass).lathe([[0.70, 1.62], [0.2, 1.62]], 24, brass);
  return s.done();
}
