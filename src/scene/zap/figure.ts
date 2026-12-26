/**
 * The shape of Zap: a ball of lightning with two big eyes, a grin, hair of bolts, thin crackling arms and legs, white gloves and far too big sneakers.
 * One draw call. The boss and the hero share it; the hero has a cape too. How it shines: spark.ts here, how it moves: rig.ts here.
 * aKind.x says to which bone a point belongs, 10 to 13 are the limbs (position: way along, then the ring around). aKind.y: what it is made of.
 */
import { type BufferGeometry, Matrix4 } from "three";
import type { V3 } from "../../contract.ts";
import { Sewing, dye, type P2 } from "../worlds/felt/shape.ts";

/** The middle of the ball stands so high, and so large it is. */
export const MIDDLE = 1.26, BALL = 0.74;
export const BONE = { body: 0, browL: 1, browR: 2, handL: 3, handR: 4, footL: 5, footR: 6, cape: 7, tongue: 8, count: 9 };
export const LIMB = 10;
/** GLOW: he himself. CLAY: gloves and shoes. EYE: 2 left, 3 right. BOLT: hair and limbs. CAPE: with a gold star. BADGE: the star on his chest. */
export const STUFF = { glow: 0, clay: 1, eyeL: 2, eyeR: 3, bolt: 4, cape: 5, badge: 6 };
/** Seen from the middle of the ball. */
export const EYE: { at: V3; r: V3 } = { at: [0.25, 0.17, 0.60], r: [0.215, 0.285, 0.17] };
const WHITE = dye("#f6f8ff"), SHOE = dye("#ff3fa6"), SOLE = dye("#fff6e6"), LACE = dye("#ffe45c"), CUFF = dye("#7a5cff"), BROW = dye("#2a1c7c"), TONGUE = dye("#ff6fae"), NONE = [1, 1, 1];

/** A bolt from above, half its outline mirrored to the other side: [aside, up]. */
const HAIR: P2[] = [[-0.17, 0], [-0.21, 0.30], [-0.07, 0.27], [-0.13, 0.62], [0.17, 0.17], [0.035, 0.20], [0.15, -0.02]];

/** `small`: the hero on a weak tablet, where he is as large as a thumbnail. */
export function drawZap(fine: boolean, cape: boolean, small = false): BufferGeometry {
  const on = new Sewing(), at = (m: Matrix4) => on.place(m, false), move = (x: number, y: number, z: number) => new Matrix4().makeTranslation(x, y, z), n = fine ? 30 : small ? 16 : 18, /** For the small round things. */ few = (a: number) => (small ? Math.max(3, Math.round(a * 0.65)) : a);
  const ball = (r: V3, nu: number, nv: number, bone: number, stuff: number, color: readonly number[], c: V3 = [0, 0, 0]) => on.surface(nu, nv, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI; return { p: [c[0] + Math.sin(a) * Math.sin(b) * r[0], c[1] + Math.cos(b) * r[1], c[2] + Math.cos(a) * Math.sin(b) * r[2]], m: [0, 0] }; }, { is: bone, dye: color, extra: stuff }, c);
  // All of the head is in the space of the ball: its middle is the origin.
  at(new Matrix4()); ball([BALL, BALL * 0.96, BALL * 0.95], n, fine ? 20 : small ? 10 : 12, BONE.body, STUFF.glow, NONE);
  for (const s of [1, -1]) ball(EYE.r, fine ? 16 : 10, fine ? 12 : 8, BONE.body, s > 0 ? STUFF.eyeL : STUFF.eyeR, WHITE, [EYE.at[0] * s, EYE.at[1], EYE.at[2]]);
  // Hair: a crown of bolts, the largest one in the middle, and two at the back of the head.
  for (const [aside, back, size] of [[0, 0.04, 1.12], [0.46, 0.02, 0.92], [-0.46, 0.02, 0.92], [0.92, 0.0, 0.68], [-0.92, 0.0, 0.68], [0.24, -0.62, 0.86], [-0.3, -0.66, 0.8]] as const) {
    const m = new Matrix4().makeRotationZ(-aside).multiply(new Matrix4().makeRotationX(back)).multiply(move(0, BALL * 0.87, 0)).multiply(new Matrix4().makeScale(aside < 0 ? -size : size, size, size)); at(m); wedge(on, HAIR, 0.16, { is: BONE.body, dye: NONE, extra: STUFF.bolt });
  }
  at(new Matrix4()); for (const i of [0, 1]) wedge(on, [[-0.17, -0.035], [-0.16, 0.05], [0.0, 0.045], [0.16, 0.075], [0.17, -0.01], [0.0, -0.045]], 0.10, { is: i ? BONE.browR : BONE.browL, dye: BROW, extra: STUFF.clay });
  ball([0.115, 0.05, 0.17], few(10), few(6), BONE.tongue, STUFF.clay, TONGUE);
  // Gloves with three fingers and a thumb, seen with the arm hanging down.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.handL : BONE.handR; ball([0.155, 0.16, 0.12], few(12), few(8), bone, STUFF.clay, WHITE, [0, -0.05, 0]);
    for (const [x, lean] of [[-0.09, -0.24], [0, 0], [0.09, 0.24]]) on.tube(line([x, -0.13, 0.01], [x + lean * 0.42, -0.31, 0.03]), (k) => (k > 0.9 ? 0.03 : 0.058), fine ? 7 : few(5), { is: bone, dye: WHITE, extra: STUFF.clay }); on.tube(line([-0.10 * s, -0.02, 0.05], [-0.23 * s, -0.10, 0.09]), (k) => (k > 0.9 ? 0.03 : 0.055), fine ? 7 : few(5), { is: bone, dye: WHITE, extra: STUFF.clay });
    on.tube(Array.from({ length: 13 }, (_, i): V3 => [Math.cos(i * 0.5236) * 0.105, 0.105, Math.sin(i * 0.5236) * 0.095]).slice(0, 12), 0.045, few(5), { is: bone, dye: CUFF, extra: STUFF.clay }, true);
  }
  // Sneakers: sole, upper, a white cap over the toes, laces, and a bolt on both sides.
  for (const s of [1, -1]) {
    const bone = s > 0 ? BONE.footL : BONE.footR, shoe = (y0: number, y1: number, grow: number, color: readonly number[], round: number) => on.surface(fine ? 20 : 14, round > 0 ? (fine ? 8 : 5) : 2, (u, v) => { const a = u * Math.PI * 2, r = round > 0 ? Math.sqrt(Math.max(0, 1 - (v * v) * round)) : 1, long = Math.cos(a), z = 0.13 + (long > 0 ? 0.33 : 0.27) * long * grow * r - (round > 0 ? v * 0.10 : 0), x = Math.sin(a) * (0.185 + 0.035 * long) * grow * r; return { p: [x, y0 + (y1 - y0) * v, z], m: [0, 0] }; }, { is: bone, dye: color, extra: STUFF.clay }, [0, (y0 + y1) / 2, 0.13]);
    shoe(0, 0.09, 1.06, SOLE, 0); shoe(0.08, 0.38, 0.98, SHOE, 0.93); ball([0.165, 0.12, 0.16], few(12), few(8), bone, STUFF.clay, SOLE, [0, 0.10, 0.36]);
    for (const [y, z] of [[0.255, 0.30], [0.31, 0.21], [0.35, 0.12]]) on.tube(line([-0.095, y - 0.03, z], [0, y + 0.02, z + 0.012], [0.095, y - 0.03, z]), 0.022, few(5), { is: bone, dye: LACE, extra: STUFF.clay });
    on.tube(Array.from({ length: 12 }, (_, i): V3 => [Math.cos(i * 0.5236) * 0.115, 0.375, -0.015 + Math.sin(i * 0.5236) * 0.115]), 0.05, few(6), { is: bone, dye: SOLE, extra: STUFF.clay }, true);
    for (const side of [1, -1]) { at(new Matrix4().makeTranslation(side * 0.168, 0.20, 0.05).multiply(new Matrix4().makeRotationY(side * Math.PI / 2)).multiply(new Matrix4().makeScale(0.42 * side, 0.36, 0.42))); wedge(on, HAIR.map(([x, y]): P2 => [x * 1.2 + y * 0.45, y - 0.3]), 0.10, { is: bone, dye: LACE, extra: STUFF.clay }); at(new Matrix4()); }
  }
  // Limbs: corners along the way, bent into bolts by the shader.
  const corners = 9, sides = fine ? 6 : 4; for (let l = 0; l < 4; l++) on.surface(sides, corners, (u, v) => ({ p: [v, Math.cos(u * Math.PI * 2), Math.sin(u * Math.PI * 2)], m: [0, 0] }), { is: LIMB + l, dye: NONE, extra: STUFF.bolt }, [0.5, 0, 0]);
  if (cape) {
    at(new Matrix4()); on.surface(fine ? 14 : 8, fine ? 14 : few(8), (u, v) => { const x = u - 0.5, wide = 0.62 + 0.75 * v; return { p: [x * wide, -v * 1.02, 0.10 * Math.cos(x * 3.1) - 0.10], m: [x * wide, v * 1.02] }; }, { is: BONE.cape, dye: dye("#ffd23e"), extra: STUFF.cape }, [0, -0.5, 2]);
    at(new Matrix4()); for (const s of [1, -1]) ball([0.085, 0.085, 0.07], few(8), few(6), BONE.body, STUFF.clay, LACE, [0.40 * s, 0.50 , 0.16]);
  }
  return on.done();
}
const line = (...p: V3[]): V3[] => { const out: V3[] = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 3; k++) out.push([0, 1, 2].map((d) => p[i][d] + ((p[i + 1][d] - p[i][d]) * k) / 3) as V3); out.push(p[p.length - 1]); return out; };
/** A flat outline (against the clock or with it) that is thick in the middle and sharp at its edge, so it catches light like cut glass. */
function wedge(on: Sewing, outline: readonly P2[], thick: number, style: { is: number; dye: readonly number[]; extra: number }): void {
  const n = outline.length; let cx = 0, cy = 0; for (const [x, y] of outline) { cx += x / n; cy += y / n; }
  // Rings: front spine, edge, back spine. The spine follows the outline at a third of its width, so that the bolt keeps its zigzag.
  on.surface(n, 4, (u, v) => { const f = u * n, i = ((Math.floor(f) % n) + n) % n, k = f - Math.floor(f), a = outline[i], b = outline[(i + 1) % n], x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, w = Math.sin(v * Math.PI), z = Math.cos(v * Math.PI) * thick / 2, mx = cx + (y - cy) * 0.22; return { p: [mx + (x - mx) * w, cy + (y - cy) * (0.45 + 0.55 * w), z * (1 - 0.3 * w)], m: [0, Math.max(0, y)] }; }, { ...style }, [cx, cy, 0]);
}
