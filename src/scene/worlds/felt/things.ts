/** What stands on the quilt: holes with a knitted rim, yarn balls, spools, a big button, stuffed cushions, and the pepper plants. */
import { Matrix4, Vector3, type BufferGeometry } from "three";
import type { V3, WorldSpec } from "../../../contract.ts";
import { HOLE, HOLES, RIM } from "../../../worlds/felt.ts";
import { put } from "../../home/models.ts";
import { dice } from "../painting/plan.ts";
import { dye, FELT, FLOSS, HEM, KNIT, SHELL, Sewing, WOOD, YARN, type P2, type Style } from "./shape.ts";

export const PEACH = dye("#f7a883"), ROSE = dye("#d9727f"), TEAL = dye("#2f8f93"), CREAM = dye("#efe3cc"), SAGE = dye("#4d8f78"), LEAF = dye("#2f7866"), BIRCH = dye("#cf9c62"), SKY = dye("#8db9d9"), PEPPER = dye("#e3241c");
const TAU = Math.PI * 2;

/** A ball with bands of strands wound around it in many directions. */
function yarn(s: Sewing, r: number, color: readonly number[], seed: number, fine: boolean): void {
  const roll = dice(seed), axis = new Vector3(), a = new Vector3(), b = new Vector3(), p = new Vector3(), y = r * 0.93, sides = fine ? 30 : 20;
  for (let i = 0; i < 9; i++) {
    const up = 1 - (i + 0.5) / 9 * 2, turn = i * 2.4 + roll() * 0.7, wide = i < 2 ? 0.95 : 0.36 + roll() * 0.2, R = r * (0.95 + i * 0.0075), flat = Math.sqrt(1 - up * up); axis.set(Math.cos(turn) * flat, up, Math.sin(turn) * flat); a.set(0.3, 1, 0.2).cross(axis).normalize(); b.crossVectors(axis, a);
    const shade = 0.90 + roll() * 0.16, st: Style = { is: YARN, dye: color.map((c) => c * shade) };
    s.surface(sides, (i < 2 ? 6 : 3) - (fine ? 0 : 1), (u, v) => { const t = (v - 0.5) * 2 * wide, c = Math.sqrt(Math.max(0, 1 - t * t)), k = u * TAU, lift = R * (1 - 0.018 * (Math.abs(v - 0.5) * 2) ** 4); p.copy(axis).multiplyScalar(t).addScaledVector(a, Math.cos(k) * c).addScaledVector(b, Math.sin(k) * c); return { p: [p.x * lift, y + p.y * lift, p.z * lift], m: [k * r, Math.asin(Math.max(-1, Math.min(1, t))) * r / 0.105] }; }, st, [0, y, 0]);
  }
  // The loose end lies on the quilt.
  const end: V3[] = Array.from({ length: fine ? 26 : 14 }, (_, i) => { const k = i / (fine ? 25 : 13); return [r * 0.5 + k * 2.4 + Math.sin(k * 9) * 0.22, 0.07 + 0.5 * (1 - k) ** 6, r * 0.5 + Math.sin(k * 6.5) * 0.7]; }); s.tube(end, 0.065, 5, { is: YARN, dye: color });
}
function spool(s: Sewing, r: number, h: number, color: readonly number[], sides: number): void {
  const flange = 0.42, wood: Style = { is: WOOD, dye: BIRCH };
  s.lathe([[r, 0], [r, flange * 0.8], [r * 0.93, flange], [r * 0.6, flange]], sides, wood, (t, run) => [run, t * 7]);
  s.lathe([[r * 0.74, flange], [r * 0.86, flange + 0.25], [r * 0.90, h / 2], [r * 0.86, h - flange - 0.25], [r * 0.74, h - flange]], sides, { is: FLOSS, dye: color }, (t, run) => [t * r * 5.6, run / 0.105 + t]);
  s.lathe([[r * 0.6, h - flange], [r, h - flange], [r, h - flange * 0.2], [r * 0.93, h], [r * 0.26, h], [r * 0.24, h - 0.3], [0, h - 0.3]], sides, (i) => (i > 3 ? { ...wood, open: 0.35 } : wood), (t, run) => [run, t * 7]);
  s.tube(Array.from({ length: 12 }, (_, i): V3 => { const k = i / 11; return [Math.cos(0.4 + k * 0.5) * (r * 0.9 + k * 1.5), Math.max(0.05, h * 0.5 * (1 - k * 1.5)), Math.sin(0.4 + k * 1.1) * (r * 0.9 + k * 1.2)]; }), 0.04, 4, { is: FLOSS, dye: color });
}
function button(s: Sewing, at: Matrix4, w: number, d: number, color: readonly number[], sides: number): void {
  // Turned like a plate, then set up on its edge. A part of it is stuck in the quilt.
  const r = w / 2 + 0.05, up = at.clone().multiply(new Matrix4().makeTranslation(0, r - 0.18, 0)).multiply(new Matrix4().makeRotationX(Math.PI / 2)), shell: Style = { is: SHELL, dye: color }, t = d / 2;
  s.place(up, true).lathe([[0, -t * 0.7], [r * 0.7, -t * 0.7], [r * 0.8, -t], [r * 0.94, -t], [r, -t * 0.6], [r, t * 0.6], [r * 0.94, t], [r * 0.8, t], [r * 0.7, t * 0.55], [0, t * 0.55]], sides, shell);
  for (const face of [1, -1]) for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) s.place(up.clone().multiply(new Matrix4().makeTranslation(x * r * 0.24, face * (face > 0 ? t * 0.56 : t * 0.71), y * r * 0.24))).lathe([[r * 0.13, 0], [r * 0.10, 0.015], [0, 0.012]], 12, { is: SHELL, dye: color.map((c) => c * 0.16) });
  s.place(up); for (const [x, y] of [[1, 1], [-1, 1]]) { const q = r * 0.24; s.tube([[x * q, t * 0.5, y * q], [x * q * 0.7, t * 0.82, y * q * 0.7], [-x * q * 0.7, t * 0.82, -y * q * 0.7], [-x * q, t * 0.5, -y * q]], 0.10, 6, { is: YARN, dye: TEAL }); }
}
/** A stuffed ball in eight slices, tied down in the middle, with pins in it. */
function cushion(s: Sewing, r: number, h: number, fine: boolean): void {
  const n = fine ? 48 : 32, cloth: Style = { is: HEM, dye: TEAL };
  s.surface(n, fine ? 12 : 8, (u, v) => { const a = u * TAU, e = v * 3.0, slice = Math.abs(Math.sin(a * 4)), k = 0.80 + 0.20 * slice ** 0.45, q = Math.sin(e) ** (e < 1.57 ? 0.45 : 0.8) * r * 1.04 * k, y = h * 0.5 * (1 - Math.cos(e + 0.14 * Math.sin(e))) * (0.94 + 0.06 * slice) - 0.16 * Math.max(0, e - 2.4) - 0.14 * Math.max(0, 1 - e), side = Math.abs((u * 8 + 0.5) % 1 - 0.5) * 2; return { p: [Math.cos(a) * q, y, Math.sin(a) * q], m: [v * 9, 0.05 + side * 3.2 * Math.max(0.2, Math.sin(e))] }; }, cloth, [0, h * 0.45, 0]); // Full at the foot, so that it sits and does not float.
  s.lathe([[0.34, h - 0.10], [0.30, h + 0.03], [0, h + 0.06]], 14, { is: SHELL, dye: CREAM });
  for (const [a, tilt, long, color] of [[0.6, 0.5, 0.75, PEACH], [2.5, 0.62, 0.6, CREAM], [4.4, 0.45, 0.85, ROSE]] as const) { const x = Math.cos(a), z = Math.sin(a), from: V3 = [x * r * 0.42, h * 0.86, z * r * 0.42], to: V3 = [from[0] + x * tilt * long, from[1] + long, from[2] + z * tilt * long]; s.tube([from, to], 0.028, 4, { is: SHELL, dye: [0.6, 0.6, 0.62] }); s.surface(10, 6, (u, v) => { const e = v * Math.PI, w = u * TAU; return { p: [to[0] + Math.sin(e) * Math.cos(w) * 0.17, to[1] + Math.cos(e) * 0.17, to[2] + Math.sin(e) * Math.sin(w) * 0.17], m: [u, v] }; }, { is: SHELL, dye: color }, to); }
}
/** A long stuffed roll with sewn ends and a wide knitted belt. */
function roll(s: Sewing, w: number, d: number, h: number, fine: boolean): void {
  const sides = fine ? 22 : 14, body = (x: number, k: number, r: number): V3 => [x, h / 2 + Math.sin(k) * r * h / d, Math.cos(k) * r], R = d / 2;
  s.surface(sides, 10, (u, v) => { const x = (v - 0.5) * w, e = Math.min(1, (w / 2 - Math.abs(x)) / 0.32), r = R * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2))); return { p: body(x, u * TAU, r), m: [u * 14, (w / 2 - Math.abs(x)) * 3.2] }; }, { is: HEM, dye: TEAL }, [0, h / 2, 0]);
  for (const x of [-1, 1]) s.surface(sides, 1, (u, v) => ({ p: body(x * (w / 2 - 0.02 + v * 0.05), u * TAU, R * 0.45 * (1 - v)), m: [u * 6, v * 2] }), { is: FELT, dye: TEAL.map((c) => c * 0.7) }, [0, h / 2, 0]);
  for (const x of [-1.25, 0, 1.25]) s.surface(sides, 2, (u, v) => ({ p: body(x + (v - 0.5) * 0.5, u * TAU, R * (1.0 + 0.05 * Math.sin(v * Math.PI))), m: [Math.round(TAU * R / 0.2) * u, (v - 0.5) * 3] }), { is: KNIT, dye: CREAM }, [0, h / 2, 0]);
}
/** The rim is a thick knitted roll. Below it the tube goes down into the dark. */
function hole(s: Sewing, sides: number): void {
  const stitches = 40, r = RIM - HOLE, line: P2[] = [[RIM + 0.10, 0.0], [RIM, 0.17], [HOLE + r * 0.55, 0.30], [HOLE + 0.12, 0.24], [HOLE, 0.06], [HOLE, -0.5], [HOLE * 0.96, -1.4]];
  s.lathe(line, sides, (i) => ({ is: KNIT, dye: i < 1 ? CREAM : ROSE, open: [1, 1, 0.95, 0.8, 0.42, 0.10][i] }), (t, run) => [t * stitches, run / 0.2]);
  s.lathe([[HOLE, -1.4], [0, -1.4]], sides, { is: FELT, dye: ROSE, open: 0.05 });
}
/** Where the foot of the stem is, seen from the pepper, and where the pepper hangs, seen from that foot. */
export const FOOT = -0.8, HANG: V3 = [0, 1.86, 0.8];
/** The leaves of a pepper plant. Stem and pepper move (peppers.ts). */
function plant(s: Sewing, at: Matrix4, seed: number, fine: boolean): void {
  s.place(at); const r = dice(seed), steps = fine ? 6 : 3;
  // The tip keeps a little width (0.99): a point has no slope, so its light would be black.
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU + r() * 0.4, long = 1.05 + r() * 0.35, wide = 0.30 + r() * 0.08, rise = 0.32 + r() * 0.25, c = Math.cos(a), n = Math.sin(a), bx = 0, bz = -0.75;
    s.surface(4, steps, (u, v) => { const k = v, w = wide * Math.sin(Math.PI * Math.min(0.99, 0.10 + k * 0.92)) ** 0.8, o = (u - 0.5) * 2, d = 0.12 + k * long, y = 0.05 + rise * Math.sin(k * 2.6) + Math.abs(o) * 0.10 * Math.sin(k * 3.1); return { p: [bx + c * d - n * o * w, y, bz + n * d + c * o * w], m: [k * long / 0.16, (1 - Math.abs(o)) * w / 0.16 + 0.05] }; }, { is: HEM, dye: i % 2 ? SAGE : LEAF }, [bx, -3, bz]);
  }
}
/** The stem that carries the pepper. Its foot is the origin, and it bends toward +z. */
export function stem(fine: boolean): BufferGeometry {
  return new Sewing().tube([[0, 0, 0], [0.05, 0.8, -0.15], [0.05, 1.55, -0.05], [0.02, 2.12, 0.35], [0, 2.14, 0.72], [0, 1.88, 0.8]], (k) => 0.12 - k * 0.05, fine ? 8 : 6, { is: YARN, dye: LEAF }).done();
}
/** A fat bent pepper of red felt, sewn along one side, with a green cap. Its stalk is at the origin and it hangs down 1.5 m. */
export function pepper(fine: boolean): BufferGeometry {
  const s = new Sewing(); s.place(new Matrix4(), false);
  const way = (k: number): V3 => [0.13 * Math.sin(k * 3) + 0.03, -0.10 - 1.42 * k, -0.62 * k * k * k], thick = (k: number) => 0.35 * Math.min(1, k * 7) ** 0.4 * Math.max(0, 1 - k ** 1.7) ** 0.75 * (1 + 0.09 * Math.cos(k * 8));
  s.surface(fine ? 24 : 13, fine ? 16 : 9, (u, v) => { const c = way(v), r = thick(v), a = u * TAU, k = 1 + 0.05 * Math.cos(a * 3); return { p: [c[0] + Math.cos(a) * r * k, c[1], c[2] + Math.sin(a) * r * k], m: [v * 8, 0.04 + Math.min(u, 1 - u) * TAU * 0.4 / 0.16] }; }, { is: HEM, dye: PEPPER, extra: 3 }, [0.02, -0.55, 0.03]);
  s.surface(fine ? 20 : 15, 3, (u, v) => { const a = u * TAU, r = v * (0.30 + 0.12 * Math.cos(a * 5)), c = 0.08 - v * v * 0.24; return { p: [Math.cos(a) * r, c, Math.sin(a) * r], m: [Math.cos(a) * r, Math.sin(a) * r] }; }, { is: FELT, dye: LEAF }, [0, -1, 0]);
  s.tube([[0, 0.04, 0], [0, 0.16, 0.0], [0.03, 0.28, 0.02]], 0.085, 6, { is: FELT, dye: LEAF }).fluff(0, fine ? 520 : 70, 0.08, dice(3), 0.0045); return s.done();
}
export function buildThings(spec: WorldSpec, fine: boolean): BufferGeometry {
  const s = new Sewing(), sides = fine ? 40 : 22, dyes = [PEACH, CREAM, PEACH], r = dice(77), many = fine ? 1 : 0.4; let ball = 0, reel = 0;
  for (const [x, z] of HOLES) { const from = s.mark(); hole(s.place(put(x, 0, z), false), fine ? 48 : 26); s.fluff(from, 260 * many, 0.09, r, 0.006); }
  for (const o of spec.solids) {
    const at = put(...o.pos, o.turn), from = s.mark(); s.place(at);
    if (o.look === "yarn" && o.shape.kind === "round") yarn(s, o.shape.r * 1.04, dyes[ball], 5 + ball++, fine);
    else if (o.look === "spool" && o.shape.kind === "round") spool(s, o.shape.r, o.h, [SKY, ROSE][reel++ % 2], sides);
    else if (o.look === "button" && o.shape.kind === "box") button(s, at, o.shape.w, o.shape.d, PEACH, sides);
    else if (o.look === "cushion" && o.shape.kind === "round") cushion(s, o.shape.r, o.h, fine);
    else if (o.look === "roll" && o.shape.kind === "box") roll(s, o.shape.w, o.shape.d, o.h, fine);
    if (o.look !== "button" && o.look !== "spool") s.fluff(from, 420 * many, 0.11, r, 0.007);
  }
  spec.props.forEach((p, i) => { if (p.kind === "pepper") plant(s, put(...p.pos), 40 + i, fine); }); return s.done();
}
