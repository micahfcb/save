/**
 * King Stripes as one mesh. Boss and hero share it. `aKind.x` is what a surface is made of, `aKind.y` which bone it hangs on. `aMeter` is the place on the cloth.
 * He is a stuffed shield, striped like the banners, on two orange feet, with the head of a parrot and three curled feathers.
 */
import { Matrix4, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../../worlds/felt/shape.ts";

export const STRIPES = 0, CLOTH = 1, THREAD = 2, BEAK = 3, EYE = 4, PLUME = 5, FOOT = 6, CAPE = 7;
export const BONE = { body: 0, head: 1, jaw: 2, eyeL: 3, eyeR: 4, wingL: 5, wingR: 6, plume: 7, tail: 10, legL: 11, legR: 12, footL: 13, footR: 14, cape: 15, browL: 16, browR: 17, handL: 18, handR: 19, mask: 20 } as const, BONES = 21;
/** His hips, his neck, and where eyes, wings and feathers sit: the eyes and feathers on the head, the wings on the body. */
export const HIP = 0.78, HIGH = 1.62, NECK: V3 = [0, 2.42, 0.02], EYES = { x: 0.31, y: 0.36, z: 0.42, r: 0.26 }, WING: V3 = [1.06, 1.92, 0.06], HAND = 0.62, FEET = 0.44, JAW: V3 = [0, 0.02, 0.44];
export const PLUMES: { at: V3; roll: number; color: string }[] = [{ at: [0, 0.80, 0.04], roll: 0, color: "#f6edd6" }, { at: [0.20, 0.74, -0.04], roll: -0.42, color: "#2a55cc" }, { at: [-0.20, 0.74, -0.04], roll: 0.42, color: "#e8a92e" }];
const BLUE = dye("#2a55cc"), DEEP = dye("#1a3594"), IVORY = dye("#f6edd6"), GOLD = dye("#e8a92e"), BEAKS = dye("#f4b233"), DARK = dye("#d98a16"), FEETS = dye("#f28a1e"), PINK = dye("#f0a0a0"), INK = dye("#22254a"), TAU = Math.PI * 2;
const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => new Matrix4().makeRotationY(ry).multiply(new Matrix4().makeRotationX(rx)).multiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);

/** The outline of the shield: broad shoulders, straight sides, a round point below. t goes around once, from the left. */
export function outline(t: number): P2 {
  const a = t * TAU, c = Math.cos(a), s = Math.sin(a), w = 1.13; if (s >= 0) return [w * Math.sign(c) * Math.abs(c) ** 0.42 * (1 + 0.035 * s), 1.62 + 0.80 * s ** 0.42 - 0.07 * (1 - Math.abs(c)) ** 2];
  const d = -s; return [w * Math.sign(c) * Math.abs(c) ** 0.72 * (1 - 0.05 * d), 1.62 - 1.06 * d ** 0.92];
}
const MID: P2 = [0, 1.56], THICK = 0.46;

/** A curled feather that stands along y: long, w wide, its tip rolls forward (+z). */
function plume(on: Sewing, m: Matrix4, long: number, w: number, curl: number, style: Style, n: number): void {
  const line = (k: number): [number, number, number] => { const a = curl * k * k, r = long / Math.max(0.3, curl); return [Math.sin(a * 0.62) * r * 0.62 * (1 + 0.1 * k), long * k * (1 - 0.18 * curl * k * k * 0.5) - Math.max(0, k - 0.72) ** 2 * long * 1.9 * curl * 0.5, a]; };
  on.place(m, false).surface(n, 6, (u, v) => { const [z, y] = line(u), side = (v - 0.5) * 2, wide = w * (Math.sin(Math.min(1, u * 1.18 + 0.05) * Math.PI) ** 0.55 * 0.8 + 0.2 * (1 - u)) * (1 - 0.10 * Math.abs(Math.sin(u * 26 + 0)) * Math.abs(side)); return { p: [side * wide, y, z - side * side * wide * 0.55], m: [side, u] }; }, style, [0, long * 0.4, -9], true);
  on.tube(Array.from({ length: Math.max(4, n >> 1) }, (_, i) => { const [z, y] = line(i / (Math.max(4, n >> 1) - 1) * 0.94); return [0, y, z + 0.012] as V3; }), (k) => 0.030 * (1 - 0.7 * k), 4, { ...style, is: BEAK, dye: IVORY });
}

export function buildCrest(fine: boolean, hero = false): BufferGeometry {
  const on = new Sewing(), n = (a: number) => Math.max(5, Math.round(a * (fine ? 1 : 0.6))), of = (is: number, color: readonly number[], bone: number): Style => ({ is, dye: color, extra: bone }), B = BONE;
  const egg = (c: V3, r: V3, style: Style | ((u: number, v: number) => Style), nu: number, nv: number) => { const st = (u: number, v: number) => (typeof style === "function" ? style(u, v) : style); on.surface(n(nu), n(nv), (u, v) => { const a = u * TAU, h = (v - 0.5) * Math.PI, k = Math.cos(h); return { p: [c[0] + Math.sin(a) * k * r[0], c[1] + Math.sin(h) * r[1], c[2] + Math.cos(a) * k * r[2]], m: [u * (r[0] + r[2]) * 3.1, v * r[1] * 3.1], style: st(u, v) }; }, st(0, 0), c); };
  // The shield: a cushion with the stripes of the banners, a gold cord along its edge, and a tassel at its point.
  on.place(at(), false).surface(n(52), n(20), (u, v) => { const [x, y] = outline(u), a = v * Math.PI, k = Math.sin(a) ** 0.62, z = Math.cos(a); return { p: [MID[0] + (x - MID[0]) * k, MID[1] + (y - MID[1]) * k, Math.sign(z) * Math.abs(z) ** 0.9 * THICK], m: [MID[0] + (x - MID[0]) * k, MID[1] + (y - MID[1]) * k] }; }, of(STRIPES, IVORY, B.body), [0, 1.56, 0]);
  on.tube(Array.from({ length: n(54) }, (_, i): V3 => { const [x, y] = outline(i / n(54)); return [x * 1.01, MID[1] + (y - MID[1]) * 1.01, 0]; }), 0.085, n(7), of(THREAD, GOLD, B.body), true);
  on.place(at(0, 0.60, 0), false).lathe([[0, 0.05], [0.12, 0], [0.13, -0.10], [0.09, -0.16], [0.16, -0.24], [0.17, -0.42], [0, -0.40]], n(12), (i) => of(THREAD, i === 3 ? DEEP : GOLD, B.body), (t, run) => [run * 2, t * 12]);
  // Gold buttons on his shoulders, where the wings begin.
  on.place(at(), false); for (const s of [-1, 1]) egg([s * 0.90, 2.12, 0.30], [0.13, 0.13, 0.09], of(THREAD, GOLD, B.body), 10, 6);
  // The head: blue, with a pale face, pink cheeks and a ruff.
  on.place(at(), false).surface(n(30), 5, (u, v) => { const a = u * TAU, r = 0.40 + 0.34 * v + 0.035 * Math.abs(Math.sin(a * 7)) * v; return { p: [Math.sin(a) * r * 1.08, 0.06 - 0.26 * v * v + 0.05 * v, Math.cos(a) * r * 0.86], m: [u * 9, v] }; }, of(CLOTH, IVORY, B.head), [0, -3, 0]);
  egg([0, 0.36, 0], [0.62, 0.56, 0.55], of(CLOTH, BLUE, B.head), 28, 18); for (const s of [-1, 1]) { egg([s * 0.30, 0.33, 0.24], [0.33, 0.37, 0.34], of(CLOTH, IVORY, B.head), 18, 11); egg([s * 0.47, 0.12, 0.36], [0.13, 0.09, 0.10], of(CLOTH, PINK, B.head), 10, 6); }
  // Upper beak: a round hook. Two dark nostrils.
  on.surface(n(18), n(14), (u, v) => { const a = u * TAU, k = v, x = 0.44 + 0.52 * Math.sin(k * 1.75), y = 0.30 + 0.10 * Math.sin(k * 2.2) - 0.62 * k ** 2.1, r = 0.265 * (1 - k) ** 0.62 * (1 + 0.10 * Math.sin(k * 3)) + 0.004, t = k * 1.9; return { p: [Math.cos(a) * r * 0.86, y + Math.sin(a) * r * Math.cos(t * 0.62), x + Math.sin(a) * r * Math.sin(t * 0.62) * 0.9], m: [u, v], style: of(BEAK, v > 0.72 ? DARK : BEAKS, B.head) }; }, of(BEAK, BEAKS, B.head), [0, 0.2, 0.55]); for (const s of [-1, 1]) egg([s * 0.10, 0.50, 0.66], [0.032, 0.026, 0.030], of(BEAK, INK, B.head), 7, 5);
  egg([0, -0.09, 0.14], [0.17, 0.085, 0.24], of(BEAK, DARK, B.jaw), 14, 8); egg([0, -0.045, 0.13], [0.12, 0.05, 0.19], of(BEAK, dye("#c4485a"), B.jaw), 10, 6);
  for (const bone of [B.eyeL, B.eyeR]) egg([0, 0, 0], [1, 1, 1], of(EYE, IVORY, bone), 22, 16);
  // Brows: small gold feathers.
  for (const [bone, s] of [[B.browL, 1], [B.browR, -1]] as const) { on.place(at(), false).surface(n(10), 5, (u, v) => { const x = (u - 0.4) * 0.52, a = v * TAU, r = 0.062 * Math.sin(Math.min(1, u * 1.1 + 0.06) * Math.PI) ** 0.7 + 0.006; return { p: [s * x, 0.05 * Math.sin(u * 3) + Math.sin(a) * r, Math.cos(a) * r * 0.8 + 0.05 * u], m: [Math.sin(a), u] }; }, of(THREAD, GOLD, bone), [0, 0.03, 0]); }
  PLUMES.forEach((p, i) => plume(on, at(), i ? 0.98 : 1.18, i ? 0.21 : 0.25, 1.7, of(PLUME, dye(p.color), B.plume + i), n(20)));
  // Wings: a round shoulder, and a hand of four feathers. They point down in rest; s: to which side.
  for (const [w, h, s] of [[B.wingL, B.handL, 1], [B.wingR, B.handR, -1]] as const) {
    on.place(at(), false).surface(n(16), n(9), (u, v) => { const a = u * TAU, k = Math.sin(v * Math.PI) ** 0.7; return { p: [s * (0.04 + Math.sin(a) * k * 0.15), 0.10 - v * 0.84, Math.cos(a) * k * 0.30], m: [u * 2, v * 1.2] }; }, of(CLOTH, BLUE, w), [0, -0.3, 0]); for (let r = 0; r < 3; r++) on.place(at(s * 0.17, -0.12 - r * 0.19, 0, 0, 0, s * 0.08), false).surface(n(10), 2, (u, v) => { const q = (u - 0.5) * 2; return { p: [0, -v * 0.17 * Math.sqrt(Math.max(0, 1 - q * q * 0.9)), q * (0.26 - r * 0.02)], m: [u * 0.9, v * 0.2] }; }, of(CLOTH, r % 2 ? BLUE : IVORY, w), [-s * 9, 0, 0], true);
    for (let f = 0; f < 4; f++) { const a = (f - 1.5) * 0.30; on.place(at(s * (0.02 + f * 0.012), 0.02, 0, a, 0, 0), false).surface(n(9), 5, (u, v) => { const k = u, q = v * TAU, r = 0.125 * Math.sin(Math.min(1, k * 0.95 + 0.10) * Math.PI) ** 0.6 + 0.004; return { p: [Math.cos(q) * r * 0.42, -k * (0.60 - Math.abs(f - 1.5) * 0.06), Math.sin(q) * r], m: [Math.sin(q), k], style: of(PLUME, k > 0.68 ? GOLD : f % 2 ? IVORY : BLUE, h) }; }, of(PLUME, BLUE, h), [0, -0.3, 0]); }
  }
  // Tail, legs with striped stockings, and large feet: the only thing that he cannot hide.
  for (let i = -1; i <= 1; i++) plume(on, at(i * 0.10, 0, -0.02, -2.0, 0, i * 0.40), i ? 0.75 : 0.9, 0.17, 1.0, of(PLUME, i ? BLUE : GOLD, B.tail), n(12));
  for (const [leg, foot] of [[B.legL, B.footL], [B.legR, B.footR]]) {
    on.place(at(), false).lathe([[0.10, 0], [0.115, 0.2], [0.105, 0.6], [0.16, 0.92], [0.20, 1.06]], n(10), of(FOOT, FEETS, leg));
    egg([0, 0.13, 0.02], [0.16, 0.14, 0.17], of(FOOT, FEETS, foot), 12, 8); for (const a of [-0.52, 0, 0.52, Math.PI]) { const long = a > 3 ? 0.28 : a ? 0.50 : 0.56; on.place(at(0, 0, 0, 0, a, 0), false).surface(n(10), 7, (u, v) => { const q = v * TAU, k = u, r = 0.095 * (0.72 + 0.6 * k * k) * Math.sqrt(Math.max(0, 1 - Math.max(0, (k - 0.72) / 0.28) ** 2)) + 0.004; return { p: [Math.cos(q) * r * 1.15, Math.max(0.01, 0.10 - 0.02 * k + Math.sin(q) * r), 0.06 + k * long], m: [u, v] }; }, of(FOOT, FEETS, foot), [0, 0.09, 0.3]); on.place(at(0, 0, 0, 0, a, 0), false); egg([0, 0.13, 0.05 + long], [0.045, 0.045, 0.07], of(BEAK, IVORY, foot), 7, 5); on.place(at(), false); }
  }
  if (hero) {
    const teal = dye("#12a59b"), gold = dye("#ffc531"); on.surface(n(16), n(12), (u, v) => { const x = (u - 0.5) * 2, w = 0.66 + 0.62 * v; return { p: [x * w, -v * 1.75, -0.10 * (1 - x * x) - 0.16 * v - 0.10 * Math.cos(x * 5) * v], m: [u, v] }; }, of(CAPE, teal, B.cape), [0, -0.8, 9]);
    on.surface(n(20), 1, (u, v) => { const a = u * TAU, r = v * 0.42 * (0.74 + 0.26 * Math.cos(a * 5)); return { p: [Math.sin(a) * r, -0.85 + Math.cos(a) * r, -0.36], m: [0.5, 0.6] }; }, of(CAPE, gold, B.cape), [0, -0.85, 9]);
    // The mask of a turned hero: a band over the eyes.
    on.surface(n(26), 3, (u, v) => { const a = (u - 0.5) * 5.6, y = 0.36 + (v - 0.5) * (0.30 + 0.22 * Math.max(0, Math.cos(a))); return { p: [Math.sin(a) * 0.67, y, Math.cos(a) * 0.60], m: [u, v] }; }, of(CLOTH, dye("#4b2a78"), B.mask), [0, 0.36, 0]);
  }
  return on.done();
}
