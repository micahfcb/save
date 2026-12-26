/**
 * The shape of Digger Dan: a chubby toy digger with two eyes as large as headlights, a grin over his bumper, rubber tracks, one long arm with a shovel, and a steel hard hat.
 * One draw call. The boss and the hero share it; the hero has a cape too. What it is made of: paint.ts here, how it moves: rig.ts here.
 * aKind.x says to which bone a point belongs. aKind.y: what it is made of. Everything of the body is seen from its middle.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";

export const BONE = { trackL: 0, trackR: 1, body: 2, browL: 3, browR: 4, boom: 5, stick: 6, bucket: 7, hatA: 8, hatB: 9, hatOff: 10, cape: 11, /** Hero only, for his power: a hump of sand that runs, and the big shovel. They use the places of the hats, which he does not wear. */ hump: 8, scoop: 9, count: 12 };
/** PAINT: thick paint with worn edges. On the front of the BODY lies the mouth. */
export const STUFF = { body: 0, paint: 1, tread: 2, metal: 3, eyeL: 4, eyeR: 5, wood: 6, cape: 7, sand: 8, stripe: 9 };
/** The middle of the body stands so high. Half its size. */
export const MIDDLE = 1.17, HALF: V3 = [0.72, 0.56, 0.68];
/** Seen from the middle of the body. */
export const EYE: { at: V3; r: V3 } = { at: [0.29, 0.20, 0.60], r: [0.235, 0.275, 0.16] };
/** Where the arm begins, and how long its three pieces are. */
export const ARM = { at: [0.80, 0.02, 0.05] as V3, boom: 0.98, stick: 0.80 };
/** The hard hat ends so high over the ground. The wooden hats stand on it. */
export const HAT = 0.50;
const YELLOW = dye("#dcab35"), CREAM = dye("#f7ecd2"), RUBBER = dye("#3b3648"), STEEL = dye("#c4cde0"), TEAL = dye("#2fae9f"), PLUM = dye("#5a4390"), WOOD = dye("#d3a066"), ROPE = dye("#7a5a9c"), SAND = dye("#e0b878"), NONE = [1, 1, 1], WHITE = dye("#fbf8f0");

export function drawDigger(fine: boolean, hero: boolean): BufferGeometry {
  const on = new Sewing(), n = (many: number) => (fine ? many : Math.max(6, Math.round(many * 0.6))), at = (x = 0, y = 0, z = 0) => on.place(new Matrix4().makeTranslation(x, y, z), false), st = (is: number, color: readonly number[], extra: number) => ({ is, dye: color, extra });
  /** A box that is nearly a ball. e: 1 a ball, small a box. */
  const pillow = (r: V3, e: number, nu: number, nv: number, bone: number, stuff: number, color: readonly number[], c: V3 = [0, 0, 0]) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** e; on.surface(n(nu), n(nv), (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI, s = p(Math.sin(b)); return { p: [c[0] + p(Math.sin(a)) * s * r[0], c[1] + p(Math.cos(b)) * r[1], c[2] + p(Math.cos(a)) * s * r[2]], m: [Math.sin(a) * r[0] + Math.cos(a) * r[2], Math.cos(b) * r[1]] }; }, st(bone, color, stuff), c); };
  // The tracks: a long loop of rubber with cleats, and painted wheels in it.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.trackL : BONE.trackR, half = 0.58, r = 0.30, wide = 0.21, round = Math.PI * r, all = half * 4 + round * 2; at();
    const loop = (u: number): P2 => { let d = u * all; if (d < half * 2) return [-half + d, r * 2]; d -= half * 2; if (d < round) { const a = d / r; return [half + Math.sin(a) * r, r + Math.cos(a) * r]; } d -= round; if (d < half * 2) return [half - d, 0]; d -= half * 2; const a = d / r; return [-half - Math.sin(a) * r, r - Math.cos(a) * r]; };
    on.surface(n(40), 3, (u, v) => { const [z, y] = loop((u + 1) % 1), k = Math.abs(v * 2 - 1), in_ = 1 - 0.14 * k ** 4; return { p: [(v * 2 - 1) * wide, r + (y - r) * in_, z * (1 - 0.03 * k ** 4)], m: [u * all, v] }; }, st(bone, RUBBER, STUFF.tread), [0, r, 0]);
    for (const side of [1, -1]) on.surface(n(28), 1, (u, v) => { const [z, y] = loop((u + 1) % 1), k = 0.02 + 0.84 * v; return { p: [side * (wide - 0.01), r + (y - r) * k, z * (0.55 + 0.41 * v)], m: [z, y] }; }, st(bone, RUBBER, STUFF.paint), [0, r, 0]);
    for (const [z, q] of [[-0.55, 0.2], [0, 0.15], [0.55, 0.2]]) { on.place(new Matrix4().makeRotationZ(-s * Math.PI / 2).setPosition(s * (wide - 0.02), r, z), false).lathe([[q, 0], [q, 0.07], [q * 0.7, 0.10], [q * 0.35, 0.08], [0.001, 0.12]], n(14), (i) => st(bone, i < 2 ? CREAM : TEAL, STUFF.paint)); }
  }
  at(); on.lathe([[0.001, -0.66], [0.45, -0.66], [0.45, -0.5], [0.001, -0.48]], n(18), st(BONE.body, PLUM, STUFF.metal));
  pillow(HALF, 0.52, 34, 22, BONE.body, STUFF.body, YELLOW);
  // A bumper under his chin, a motor on his back with a grille and a pipe, a window on each side.
  pillow([0.60, 0.115, 0.16], 0.45, 20, 8, BONE.body, STUFF.stripe, CREAM, [0, -0.45, 0.62]); pillow([0.56, 0.36, 0.30], 0.45, 20, 12, BONE.body, STUFF.paint, TEAL, [0, -0.12, -0.72]); for (let i = 0; i < 4; i++) pillow([0.36, 0.025, 0.03], 0.5, 8, 4, BONE.body, STUFF.paint, CREAM, [0, -0.32 + i * 0.12, -1.02]);
  at(-0.40, 0.2, -0.78); on.lathe([[0.075, 0], [0.075, 0.42], [0.11, 0.46], [0.11, 0.55], [0.06, 0.55], [0.06, 0.4]], n(10), st(BONE.body, STEEL, STUFF.metal)); at();
  for (const s of [1, -1]) pillow(EYE.r, 1, 18, 12, BONE.body, s > 0 ? STUFF.eyeL : STUFF.eyeR, WHITE, [EYE.at[0] * s, EYE.at[1], EYE.at[2]]);
  for (const b of [BONE.browL, BONE.browR]) pillow([0.23, 0.055, 0.06], 0.5, 10, 6, b, STUFF.paint, PLUM);
  // The hard hat: a dome, a brim that is longer in front, and a rib.
  at(0, HALF[1] - 0.10, -0.02); on.surface(n(26), n(9), (u, v) => { const a = u * 6.2832, b = v * Math.PI / 2; return { p: [Math.sin(a) * Math.cos(b) * 0.47, Math.sin(b) * 0.46, Math.cos(a) * Math.cos(b) * 0.50], m: [a, b] }; }, st(BONE.body, hero ? WHITE : STEEL, hero ? STUFF.paint : STUFF.metal)); on.surface(n(26), 2, (u, v) => { const a = u * 6.2832, k = 0.44 + 0.19 * v, front = 1 + 0.16 * Math.max(0, Math.cos(a)); return { p: [Math.sin(a) * k, 0.03 - v * v * 0.03, Math.cos(a) * k * front * 1.06], m: [a, v] }; }, st(BONE.body, hero ? WHITE : STEEL, hero ? STUFF.paint : STUFF.metal), [0, -9, 0]); on.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = 0.12 + i / 10 * 2.9; return [0, Math.sin(a) * 0.475, Math.cos(a) * 0.515]; }), 0.05, 6, st(BONE.body, TEAL, STUFF.paint)); at();
  // The arm. Each piece begins at its own hinge and points up.
  at(ARM.at[0] - 0.08, ARM.at[1], ARM.at[2]); on.place(new Matrix4().makeRotationZ(-Math.PI / 2).setPosition(ARM.at[0] - 0.16, ARM.at[1], ARM.at[2]), false).lathe([[0.001, 0], [0.24, 0], [0.24, 0.12], [0.16, 0.18], [0.001, 0.18]], n(14), st(BONE.body, PLUM, STUFF.metal)); at();
  const beam = (bone: number, long: number, wide: number, w2: number, stuff: number) => { on.surface(n(12), 5, (u, v) => { const a = u * 6.2832, e = (q: number) => Math.sign(q) * Math.abs(q) ** 0.5, w = wide + (w2 - wide) * v, bend = Math.sin(v * Math.PI) * 0.07; return { p: [e(Math.sin(a)) * w * 0.8, -0.06 + v * (long + 0.12), e(Math.cos(a)) * w - bend], m: [u, v * long] }; }, st(bone, YELLOW, stuff), [0, long / 2, 0]); for (const y of [0, long]) on.place(new Matrix4().makeRotationZ(Math.PI / 2).setPosition(0.16, y, 0), false).lathe([[0.001, 0], [0.13, 0], [0.13, 0.32], [0.001, 0.32]], n(10), st(bone, PLUM, STUFF.metal)); at(); };
  beam(BONE.boom, ARM.boom, 0.17, 0.13, STUFF.stripe); beam(BONE.stick, ARM.stick, 0.13, 0.11, STUFF.paint); on.tube([[0, 0.25, -0.17], [0, 0.72, -0.17]], 0.05, 6, st(BONE.boom, STEEL, STUFF.metal));
  // The shovel: a deep scoop, open to his front, with four round teeth, and sand in it.
  on.surface(n(12), n(10), (u, v) => { const a = -0.55 + v * 3.35, x = (u - 0.5) * 0.74, r = 0.31 + 0.02 * Math.cos((u - 0.5) * 6); return { p: [x, 0.30 - Math.cos(a) * r * 0.95, 0.10 - Math.sin(a) * r], m: [x, v] }; }, st(BONE.bucket, STEEL, STUFF.metal), [0, 0.3, 0.1]);
  for (const x of [-0.37, 0.37]) on.surface(n(12), 1, (u, v) => { const a = -0.55 + u * 3.35, r = 0.31 * v; return { p: [x, 0.30 - Math.cos(a) * r * 0.95, 0.10 - Math.sin(a) * r], m: [u, v] }; }, st(BONE.bucket, STEEL, STUFF.metal), [0, 0.3, 0.1]); for (const x of [-0.28, -0.093, 0.093, 0.28]) pillow([0.055, 0.12, 0.05], 0.7, 8, 6, BONE.bucket, STUFF.paint, CREAM, [x, 0.62, 0.05]);
  on.surface(n(12), 4, (u, v) => { const a = u * 6.2832, q = 1 - v; return { p: [Math.sin(a) * 0.34 * q, 0.32 + Math.cos(a) * 0.24 * q, 0.10 + 0.16 * (1 - q * q)], m: [u, v] }; }, st(BONE.bucket, SAND, STUFF.sand), [0, 0.3, -0.5]);
  if (!hero) for (const [bone, s] of [[BONE.hatA, 1], [BONE.hatB, 0.86], [BONE.hatOff, 1]] as const) {
    // A wooden hat: turned on a lathe, with a wide brim and a band of rope.
    on.lathe(([[0.80, 0], [0.82, 0.05], [0.56, 0.09], [0.53, 0.14], [0.52, 0.24], [0.44, 0.44], [0.20, 0.55], [0.001, 0.56]] as P2[]).map(([x, y]): P2 => [x * s, y * s]), n(24), st(bone, WOOD, STUFF.wood)); on.lathe(([[0.535, 0.13], [0.565, 0.18], [0.53, 0.235]] as P2[]).map(([x, y]): P2 => [x * s, y * s]), n(24), st(bone, ROPE, STUFF.paint)); on.lathe(([[0.001, 0.02], [0.80, 0]] as P2[]).map(([x, y]): P2 => [x * s, y * s]), n(20), st(bone, WOOD, STUFF.wood));
  }
  if (hero) {
    // The hump, with a crest that breaks forward. The big shovel: a round dish with teeth all around its front, on a striped arm out of the ground.
    on.surface(n(18), n(8), (u, v) => { const a = u * 6.2832, k = Math.sin(v * Math.PI / 2), r = Math.cos(v * Math.PI / 2); return { p: [Math.sin(a) * r * 0.95, k * 0.62, Math.cos(a) * r * 1.1 + 0.30 * k * k], m: [a, v] }; }, st(BONE.hump, SAND, STUFF.sand));
    on.lathe([[0.001, 0.34], [0.75, 0.40], [1.12, 0.62], [1.28, 0.98], [1.36, 0.98], [1.22, 0.52], [0.80, 0.24], [0.001, 0.18]], n(26), st(BONE.scoop, STEEL, STUFF.metal)); on.lathe([[0.001, 0.60], [0.85, 0.56], [1.18, 0.66]], n(18), st(BONE.scoop, SAND, STUFF.sand));
    for (let i = -3; i <= 3; i++) { const a = i * 0.36; pillow([0.15, 0.17, 0.15], 0.7, 8, 6, BONE.scoop, STUFF.paint, CREAM, [Math.sin(a) * 1.40, 1.02, Math.cos(a) * 1.40]); } on.tube([[0, 0.3, 0], [0, -0.5, -0.12], [0, -1.6, -0.5]], 0.26, n(12), st(BONE.scoop, PLUM, STUFF.metal));
  }
  if (hero) { on.surface(n(14), n(12), (u, v) => { const x = u - 0.5, wide = 0.95 + 0.55 * v; return { p: [x * wide, -v * 1.12, 0.12 * Math.cos(x * 3.1) - 0.12], m: [x * wide, v * 1.12] }; }, { is: BONE.cape, dye: dye("#3f7fd0"), extra: STUFF.cape }, [0, -0.5, 2]); for (const s of [1, -1]) pillow([0.09, 0.09, 0.08], 1, 8, 6, BONE.body, STUFF.paint, NONE, [0.46 * s, 0.36, -0.52]); }
  return on.done();
}
