/**
 * The shape of Professor Print: a printer on two feet. His head is the upper part, his belly is open, and in it he prints. His one eye is the printing head: it comes down on a rail when he works.
 * One draw call. The boss and the hero share it. The hero has a cape, and the wall of his power. What it is made of: paint.ts here, how it moves: rig.ts here.
 * aKind.x: to which bone a point belongs. aKind.y: what it is made of.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";
import { drawSpool } from "../worlds/printlab/spool.ts";

export const BONE = {
  body: 0, footL: 1, footR: 2, eye: 3, brow: 4, rail: 5, armL: 6, foreL: 7, armR: 8, foreR: 9, spool: 10, dome: 11, bed: 12, print: 13,
  /** Boss only: the small wobbly copy of himself in his belly, the noodles around him, and the band that he shoots. */ copy: 14, noodle: 15, band: 16,
  /** Hero only: they use the places of the boss's own pieces. */ cape: 14, wall: 15, nozzle: 16, /** A rubber duck, which he prints when there are enough helpers. */ toy: 17, count: 18,
};
/** SHELL: his white plastic. FACE: the front of the head, with the mouth. TONE: the color that is on his pin. NEW: a print that grows, in that color. */
export const STUFF = { shell: 0, face: 1, eye: 2, tone: 3, print: 4, noodle: 5, cheek: 6, metal: 7, glass: 8, dark: 9, cape: 10, wall: 11, band: 12, glow: 13 };
/** Heights of his body, from the ground. The belly is open between floor and roof. */
export const BODY = { floor: 0.74, roof: 2.16, top: 3.34, wide: 1.08, deep: 0.74 };
/** Where the eye sits in his head, how large it is, and where it works. The tip of its nozzle is so far below its middle. */
export const EYE = { at: [0, 2.93, 0.80] as V3, r: 0.34, work: [0, 1.98, 0.30] as V3, tip: 0.40 };
export const ARM = { at: [1.12, 2.02, 0.05] as V3, upper: 0.62, fore: 0.60 };
/** A helper is so tall while he lies on the bed. */
export const PRINT = 0.98;
const SHELL = dye("#ece8f5"), LILAC = dye("#8d7be0"), VIOLET = dye("#5b48b8"), NAVY = dye("#2b2a55"), STEEL = dye("#c3cde2"), GLASS = dye("#9fe6f2"), ONE = [1, 1, 1], SHOE = dye("#3fc9b4");

export function drawPrinter(fine: boolean, hero: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (fine ? many : Math.max(6, Math.round(many * (hero ? 0.46 : 0.6)))), at = (x = 0, y = 0, z = 0) => on.place(new Matrix4().makeTranslation(x, y, z), false), st = (is: number, color: readonly number[], extra: number) => ({ is, dye: color, extra });
  /** A box that is nearly a ball. e: 1 a ball, small a box. */
  const pillow = (r: V3, e: number, nu: number, nv: number, bone: number, stuff: number, color: readonly number[], c: V3 = [0, 0, 0]) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** e; on.surface(n(nu), n(nv), (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, s = p(Math.sin(b)); return { p: [c[0] + p(Math.sin(a)) * s * r[0], c[1] + p(Math.cos(b)) * r[1], c[2] + p(Math.cos(a)) * s * r[2]], m: [Math.sin(a) * r[0] + Math.cos(a) * r[2], Math.cos(b) * r[1]] }; }, st(bone, color, stuff), c); };
  const { floor, roof, top, wide, deep } = BODY, B = BONE.body;
  at();
  // Rubber feet like sneakers.
  for (const b of [BONE.footL, BONE.footR]) { pillow([0.30, 0.17, 0.42], 0.6, 16, 8, b, STUFF.shell, SHOE, [0, 0.17, 0.10]); pillow([0.33, 0.06, 0.46], 0.5, 14, 4, b, STUFF.shell, SHELL, [0, 0.06, 0.10]); on.lathe([[0.13, 0.22], [0.13, 0.46]], n(10), st(b, NAVY, STUFF.dark)); }
  // The base with a panel of lights, two posts, a back wall of dark glass, the head.
  pillow([wide, 0.20, deep], 0.28, 26, 10, B, STUFF.shell, SHELL, [0, floor - 0.19, 0]); pillow([wide * 0.72, 0.085, 0.03], 0.3, 12, 5, B, STUFF.tone, ONE, [0, floor - 0.19, deep + 0.01]);
  for (const s of [1, -1]) { pillow([0.13, (roof - floor) / 2 + 0.12, 0.17], 0.3, 12, 8, B, STUFF.shell, LILAC, [s * (wide - 0.14), (roof + floor) / 2, deep - 0.20]); pillow([0.12, (roof - floor) / 2 + 0.12, 0.15], 0.3, 8, 6, B, STUFF.shell, LILAC, [s * (wide - 0.14), (roof + floor) / 2, -deep + 0.18]); pillow([0.035, (roof - floor) / 2 - 0.10, 0.04], 0.4, 6, 4, B, STUFF.tone, ONE, [s * (wide - 0.14), (roof + floor) / 2, deep - 0.02]); }
  on.surface(6, 4, (u, v) => ({ p: [(u - 0.5) * wide * 1.8, floor + (roof - floor) * v, -deep + 0.14], m: [u, v] }), st(B, NAVY, STUFF.dark), [0, 1.4, -3]);
  pillow([wide + 0.10, (top - roof) / 2, deep + 0.08], 0.30, 34, 18, B, STUFF.face, SHELL, [0, (top + roof) / 2, 0]);
  // Ears: knobs that one could turn. And hair of loose loops, like a professor who forgot his comb.
  for (const s of [1, -1]) { on.place(new Matrix4().makeRotationZ(-s * Math.PI / 2).setPosition(s * (wide + 0.08), 2.78, -0.05), false).lathe([[0.24, 0], [0.24, 0.10], [0.17, 0.14], [0.001, 0.15]], n(16), (i) => st(B, i < 2 ? VIOLET : LILAC, STUFF.shell)); at(); for (let k = 0; k < 4; k++) { const cx = s * (wide - 0.06 + (k % 2) * 0.12), cy = top - 0.12 + (k % 3) * 0.10, cz = 0.42 - k * 0.30, r = 0.17 + (k % 2) * 0.05; on.tube(Array.from({ length: n(16) }, (_, i): V3 => { const a = i / (n(16) - 1) * 8.4 + k, g = 1 - i / n(16) * 0.45; return [cx + Math.sin(a) * r * g * 0.55 + s * 0.05 * i / n(16) * 4 * 0.4, cy + Math.cos(a) * r * g + 0.02 * i / n(16), cz + Math.sin(a * 0.5 + k) * 0.10]; }), 0.045, n(6), st(B, SHELL, STUFF.shell)); } }
  // A bow tie below the chin of the head.
  for (const s of [1, -1]) on.surface(n(8), 4, (u, v) => { const k = 0.04 + 0.11 * u, y = (v - 0.5) * 2 * k; return { p: [s * (0.04 + u * 0.24), roof + 0.07 + y, deep + 0.12 + 0.05 * Math.sin(v * Math.PI) * u], m: [u, v] }; }, st(B, VIOLET, STUFF.shell), [0, roof, 0]); pillow([0.06, 0.07, 0.05], 0.7, 8, 6, B, STUFF.shell, LILAC, [0, roof + 0.07, deep + 0.15]);
  // The pin on his head, and the spool on it.
  at(); on.lathe([[0.30, top - 0.04], [0.26, top + 0.06], [0.10, top + 0.08], [0.10, top + 0.68], [0.001, top + 0.72]], n(14), st(B, STEEL, STUFF.metal)); at(); drawSpool(on, n(26), (is) => (is === "cheek" ? st(BONE.spool, SHELL, STUFF.cheek) : st(BONE.spool, ONE, STUFF.noodle)));
  // The lid: a dome of thick glass with a rim and a knob, on a hinge behind it.
  if (!hero) { on.surface(n(28), n(10), (u, v) => { const a = u * 6.2832, b = v * Math.PI / 2; return { p: [Math.sin(a) * Math.cos(b) * 0.90, 0.10 + Math.sin(b) * 0.88, Math.cos(a) * Math.cos(b) * 0.90 + 0.90], m: [a, b] }; }, st(BONE.dome, GLASS, STUFF.glass), [0, 0, 0.9]); on.tube(Array.from({ length: n(28) }, (_, i): V3 => { const a = i / n(28) * 6.2832; return [Math.sin(a) * 0.91, 0.08, Math.cos(a) * 0.91 + 0.90]; }), 0.065, n(7), st(BONE.dome, VIOLET, STUFF.shell), true); pillow([0.12, 0.10, 0.12], 0.8, 10, 6, BONE.dome, STUFF.shell, VIOLET, [0, 1.04, 0.90]); }
  // The eye: a ball in a brass ring, on a block with the nozzle under it.
  pillow([EYE.r, EYE.r, EYE.r * 0.82], 1, 26, 16, BONE.eye, STUFF.eye, ONE); on.place(new Matrix4().makeRotationX(Math.PI / 2).setPosition(0, 0, 0), false).lathe(([[0.365, -0.10], [0.42, -0.04], [0.42, 0.06], [0.365, 0.10]] as P2[]), n(26), st(BONE.eye, dye("#d9b25a"), STUFF.metal)); at();
  pillow([0.20, 0.16, 0.18], 0.4, 10, 6, BONE.eye, STUFF.shell, VIOLET, [0, -0.02, -0.26]); on.lathe([[0.001, -EYE.tip - 0.10], [0.03, -EYE.tip - 0.10], [0.10, -EYE.tip + 0.05], [0.10, -0.30], [0.001, -0.28]], n(12), st(BONE.eye, dye("#d9b25a"), STUFF.metal)); on.lathe([[0.001, -EYE.tip - 0.13], [0.045, -EYE.tip - 0.09], [0.001, -EYE.tip - 0.05]], n(8), st(BONE.eye, ONE, STUFF.glow));
  pillow([0.40, 0.075, 0.09], 0.55, 14, 6, BONE.brow, STUFF.shell, VIOLET); on.place(new Matrix4().makeRotationZ(Math.PI / 2), false).lathe([[0.045, -wide + 0.12], [0.045, wide - 0.12]], n(8), st(BONE.rail, STEEL, STUFF.metal)); at();
  // Arms of soft tube with rings, and mittens.
  for (const s of [1, -1]) {
    const up = s > 0 ? BONE.armL : BONE.armR, fore = s > 0 ? BONE.foreL : BONE.foreR, hose = (bone: number, long: number) => on.surface(n(9), n(16), (u, v) => { const a = u * 6.2832, r = 0.088 + 0.016 * Math.cos(v * long * 62); return { p: [Math.sin(a) * r, -v * long, Math.cos(a) * r], m: [a, v] }; }, st(bone, LILAC, STUFF.shell), [0, -long / 2, 0]);
    pillow([0.15, 0.15, 0.15], 0.9, 10, 8, up, STUFF.shell, VIOLET); hose(up, ARM.upper); hose(fore, ARM.fore); pillow([0.10, 0.10, 0.10], 1, 8, 6, fore, STUFF.shell, LILAC); on.lathe([[0.13, -ARM.fore - 0.02], [0.16, -ARM.fore + 0.03], [0.13, -ARM.fore + 0.08]], n(12), st(fore, VIOLET, STUFF.shell)); pillow([0.17, 0.20, 0.14], 0.8, 14, 9, fore, STUFF.shell, SHELL, [0, -ARM.fore - 0.18, 0.02]); pillow([0.07, 0.13, 0.07], 0.9, 8, 6, fore, STUFF.shell, SHELL, [-s * 0.17, -ARM.fore - 0.12, 0.05]);
  }
  // The glass plate on which he prints.
  at(); pillow([wide - 0.30, 0.035, deep - 0.18], 0.2, 14, 4, BONE.bed, STUFF.glass, GLASS, [0, -0.035, 0]);
  // A helper: a bad guy with a mask, as one cuts him out of dough. He is printed standing.
  const P = BONE.print; pillow([0.16, 0.10, 0.14], 0.6, 10, 5, P, STUFF.print, ONE, [0.17, 0.08, 0.03]); pillow([0.16, 0.10, 0.14], 0.6, 10, 5, P, STUFF.print, ONE, [-0.17, 0.08, 0.03]); pillow([0.33, 0.27, 0.24], 0.75, 20, 10, P, STUFF.print, ONE, [0, 0.37, 0]); pillow([0.34, 0.27, 0.28], 0.85, 20, 12, P, STUFF.print, ONE, [0, 0.70, 0.02]); for (const s of [1, -1]) { pillow([0.10, 0.17, 0.10], 0.8, 10, 6, P, STUFF.print, ONE, [s * 0.38, 0.40, 0.04]); pillow([0.11, 0.08, 0.04], 0.9, 10, 6, P, STUFF.print, ONE, [s * 0.14, 0.74, 0.29]); }
  const D = BONE.toy; pillow([0.33, 0.24, 0.38], 1, 18, 10, D, STUFF.print, ONE, [0, 0.24, 0]); pillow([0.23, 0.23, 0.23], 1, 14, 10, D, STUFF.print, ONE, [0, 0.62, 0.14]); pillow([0.13, 0.05, 0.12], 0.9, 10, 5, D, STUFF.print, ONE, [0, 0.58, 0.40]); pillow([0.08, 0.14, 0.16], 1, 8, 6, D, STUFF.print, ONE, [0, 0.42, -0.36]); for (const s of [1, -1]) pillow([0.07, 0.12, 0.21], 1, 8, 6, D, STUFF.print, ONE, [s * 0.33, 0.30, -0.03]);
  if (hero) drawHeroOnly(on, n); else drawNoodles(on, n);
  return on.done();
}
/** What comes out when the color is wrong. `m.x` runs along the noodle, so that it can wriggle. */
function drawNoodles(on: Sewing, n: (many: number) => number): void {
  const noodle = (bone: number) => ({ is: bone, dye: [1, 1, 1], extra: STUFF.noodle });
  // The copy of himself: one long string, laid round and round. Its outline has feet, a belly, a head and a drooping eye.
  const outline: P2[] = [[0.36, 0], [0.40, 0.10], [0.30, 0.20], [0.33, 0.34], [0.36, 0.48], [0.30, 0.58], [0.40, 0.70], [0.42, 0.84], [0.30, 0.95], [0.08, 1.0]], wideAt = (y: number) => { let i = 0; while (i < outline.length - 2 && outline[i + 1][1] < y) i++; const [a, b] = [outline[i], outline[i + 1]], k = Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); return a[0] + (b[0] - a[0]) * k; };
  const steps = n(190); on.tube(Array.from({ length: steps }, (_, i): V3 => { const k = i / (steps - 1), y = k * 1.0, a = k * 6.2832 * 11, r = wideAt(y) * (1 + 0.10 * Math.sin(a * 2.3 + k * 9)); return [Math.sin(a) * r + 0.06 * Math.sin(k * 7), y + 0.02 * Math.sin(a * 1.7), Math.cos(a) * r * 0.85]; }), 0.055, n(6), noodle(BONE.copy)); on.tube(Array.from({ length: n(26) }, (_, i): V3 => { const a = i / (n(26) - 1) * 12.6, r = 0.17 * (1 - i / n(26) * 0.7); return [0.04 + Math.sin(a) * r, 0.74 + Math.cos(a) * r, 0.42 + i / n(26) * 0.06]; }), 0.045, n(6), noodle(BONE.copy));
  // Noodles around him: two long loops that tie him up, and curls that hang from his head.
  for (const [seed, turns, low, high, out] of [[0, 4.2, 0.75, 2.35, 1.30], [2.1, 3.3, 1.0, 3.35, 1.38]] as const) { const many = n(120); on.tube(Array.from({ length: many }, (_, i): V3 => { const k = i / (many - 1), a = seed + k * turns * 6.2832, r = out + 0.10 * Math.sin(a * 2.7) + 0.05 * Math.sin(a * 6.1), y = low + (high - low) * (0.5 - 0.5 * Math.cos(k * 3.14159 * 1.6)) + 0.13 * Math.sin(a * 1.5 + seed); return [Math.sin(a) * r, y, Math.cos(a) * r * 0.78]; }), 0.085, n(7), noodle(BONE.noodle)); }
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.2832 + 0.3, x = Math.sin(a) * 1.02, z = Math.cos(a) * 0.80, long = 0.75 + (k * 37 % 5) * 0.16, many = n(18); on.tube(Array.from({ length: many }, (_, i): V3 => { const q = i / (many - 1), over = Math.min(1, q * 3.4); return [x * (0.35 + 0.72 * over) + 0.09 * Math.sin(q * 11 + k) * q, 3.46 + 0.14 * Math.sin(Math.min(1, q * 3.4) * 3.14) - Math.max(0, q - 0.25) * long * 1.35, z * (0.35 + 0.76 * over) + 0.09 * Math.cos(q * 10 + k) * q]; }), 0.085, n(7), noodle(BONE.noodle)); }
  // The band that he shoots: a flat ribbon, one meter long. The bone makes it as long as it is now.
  on.place(new Matrix4(), false).surface(6, 40, (u, v) => ({ p: [(u - 0.5) * 2.1, 0.10 + 0.07 * Math.sin(v * 88), v], m: [u, v] }), { is: BONE.band, dye: [1, 1, 1], extra: STUFF.band }, [0, -9, 0.5]);
}
function drawHeroOnly(on: Sewing, n: (many: number) => number): void {
  on.place(new Matrix4(), false).surface(n(14), n(12), (u, v) => { const x = u - 0.5, wide = 1.5 + 0.8 * v; return { p: [x * wide, -v * 1.9, 0.16 * Math.cos(x * 3.1) - 0.16], m: [x * wide * 0.6, v * 1.12] }; }, { is: BONE.cape, dye: dye("#3f7fd0"), extra: STUFF.cape }, [0, -0.5, 2]);
  // The wall of his power, in meters: it bends toward those who run into it. And the nozzle that prints it.
  const half = 2.9, thick = 0.24, bend = (x: number) => 0.55 * (x / half) ** 2; for (const s of [1, -1]) on.surface(n(20), 6, (u, v) => { const x = (u * 2 - 1) * half; return { p: [x, v * (1.45 + 0.16 * Math.cos(x * 4.3)), bend(x) + s * thick], m: [x, v] }; }, { is: BONE.wall, dye: [1, 1, 1], extra: STUFF.wall }, [0, 0.7, 0.2]);
  for (const s of [1, -1]) on.surface(4, 4, (u, v) => { const a = (u - 0.5) * 3.1416; return { p: [s * (half + Math.cos(a) * thick), v * (1.45 + 0.16 * Math.cos(half * 4.3)), bend(half) + Math.sin(a) * thick], m: [half, v] }; }, { is: BONE.wall, dye: [1, 1, 1], extra: STUFF.wall }, [0, 0.7, 0.5]); on.surface(n(20), 1, (u, v) => { const x = (u * 2 - 1) * half; return { p: [x, 1.45 + 0.16 * Math.cos(x * 4.3), bend(x) + (v * 2 - 1) * thick], m: [x, 1] }; }, { is: BONE.wall, dye: [1, 1, 1], extra: STUFF.wall }, [0, 0, 0]);
  on.lathe([[0.001, 0], [0.05, 0], [0.20, 0.26], [0.20, 0.62], [0.30, 0.66], [0.30, 0.90], [0.001, 0.94]], n(12), (i) => ({ is: BONE.nozzle, dye: i < 3 ? dye("#d9b25a") : VIOLET, extra: i < 3 ? STUFF.metal : STUFF.shell })); on.lathe([[0.001, -0.07], [0.09, 0.02], [0.001, 0.09]], n(8), { is: BONE.nozzle, dye: [1, 1, 1], extra: STUFF.glow });
}
