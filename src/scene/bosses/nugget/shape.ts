/**
 * Sir Nugget: a crispy nugget with a helmet, a moustache and a fork, on a horse that is a carrot on wheels of cucumber. The front looks to +z, everything is in meters at size 1.
 * His crust is a shell of its own (STUFF.shell). Below it he is pale and wears spotted underpants. Each piece belongs to one bone.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Kiln, put, round, type Glaze } from "../../worlds/songland/kiln.ts";
import { STUFF } from "../../worlds/lunchbox/food.ts";

type Bone = { up: number; at: V3 };
const names = ["all", "cart", "wheelFL", "wheelFR", "wheelBL", "wheelBR", "neck", "body", "jaw", "armL", "foreL", "armR", "foreR", "fork", "tines", "legL", "legR", "browL", "browR", "beard", "helmet", "plume"] as const;
export type BoneName = (typeof names)[number];
const HUB = 0.44, WHEEL: V3[] = [[0.56, HUB, 0.82], [-0.56, HUB, 0.82], [0.56, HUB, -0.86], [-0.56, HUB, -0.86]];
/** Middle of the nugget, when he rides, and how large he is without his crust. */
export const MID: V3 = [0, 2.05, -0.2], R: V3 = [0.94, 1.02, 0.72], CRUST = 0.1;
export const FEET = 0.96;
const HAND: V3 = [-1.06, 1.18, -0.1];
const AT: Record<BoneName, [BoneName | "", V3]> = {
  all: ["", [0, 0, 0]], cart: ["all", [0, 0.44, -0.86]], wheelFL: ["cart", WHEEL[0]], wheelFR: ["cart", WHEEL[1]], wheelBL: ["cart", WHEEL[2]], wheelBR: ["cart", WHEEL[3]], neck: ["cart", [0, 0.94, 0.72]],
  body: ["all", [0, 1.15, -0.2]], jaw: ["body", [0, 1.86, 0.5]], armL: ["body", [0.9, 2.12, -0.1]], foreL: ["armL", [1.06, 1.62, -0.1]], armR: ["body", [-0.9, 2.12, -0.1]], foreR: ["armR", [-1.06, 1.62, -0.1]],
  fork: ["foreR", HAND], tines: ["fork", [HAND[0], HAND[1] + 1.75, HAND[2]]], legL: ["body", [0.42, 1.22, -0.1]], legR: ["body", [-0.42, 1.22, -0.1]], browL: ["body", [0.33, 2.66, 0.6]], browR: ["body", [-0.33, 2.66, 0.6]], beard: ["body", [0, 2.0, 0.72]], helmet: ["body", [0, 2.86, -0.2]], plume: ["helmet", [0, 3.42, -0.2]],
};
export const BONE = Object.fromEntries(names.map((n, i) => [n, i])) as Record<BoneName, number>;
export const BONES: Bone[] = names.map((n) => ({ up: AT[n][0] ? BONE[AT[n][0] as BoneName] : -1, at: AT[n][1] }));
export const EYES: V3[] = [[0.31, 2.36, 0.54], [-0.31, 2.36, 0.54]];
const EYE = 0.29;
/** `free` of the pea on his fork. */
export const PEA = 77;

/** A nugget is never round. */
const lumps = (v: { x: number; y: number; z: number }) => { const k = 1 + 0.05 * Math.sin(v.x * 3.4 + v.y * 2.2 + 1) + 0.045 * Math.sin(v.y * 4.1 - v.x * 2.3); v.x *= k * (1 + 0.10 * Math.sin(v.y * 1.4 + 0.5)); v.z *= k; };
export function nugget(low: boolean): BufferGeometry {
  const on = new Kiln(), n = (k: number) => Math.max(low ? 5 : 6, Math.round(k * (low ? 0.56 : 1))), g = (color: string, bone: number, kind: number = STUFF.plain, free = 0, over?: string): Glaze => ({ color, bone, kind, free, ...(over && { over }) });
  const body = BONE.body, steel = "#93a6c2", hair = "#6b3512", skin = "#f7cba6";
  // He himself: pale, with underpants and a waistband.
  on.ball(MID, R, g(skin, body, STUFF.skin), n(30), n(20), 2.5, lumps);
  on.ball(MID, [R[0] + 0.035, R[1] + 0.03, R[2] + 0.035], g("#fffdf6", body, STUFF.dots, 0, "#2f9be8"), n(30), n(20), 2.5, (v) => { lumps(v); v.y = Math.min(v.y, -0.34 + 0.05 * Math.abs(v.x)); });
  on.roll(Array.from({ length: 14 }, (_, i): V3 => { const a = i / 14 * Math.PI * 2, v = { x: Math.sin(a) * R[0] * 0.97, y: -0.33, z: Math.cos(a) * R[2] * 0.98 }; const e = 0.86; v.x = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * R[0] * 0.985; v.z = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * R[2] * 0.985; lumps(v); return [v.x, MID[1] + v.y + 0.05 * Math.abs(v.x), MID[2] + v.z]; }), () => 0.055, g("#2f9be8", body, STUFF.cloth), n(36), n(7), true);
  // His belly button, for the days without crust.
  on.ball([0.0, 1.79, 0.55], [0.05, 0.06, 0.03], g("#d99a78", body, STUFF.skin), n(8), n(5));
  // The crust.
  on.ball(MID, [R[0] + CRUST, R[1] + CRUST, R[2] + CRUST], g("#e8962e", body, STUFF.shell, 0, "#ffd98c"), n(40), n(28), 2.5, lumps);
  // Face.
  EYES.forEach((e, i) => { on.ball(e, [EYE, EYE * 1.12, EYE], g("#ffffff", body, STUFF.eye, i, "#f0b887"), n(20), n(14)); const s = i ? -1 : 1; on.roll([[s * 0.10, 2.66, 0.86], [s * 0.32, 2.75, 0.86], [s * 0.56, 2.66, 0.74]], (k) => 0.085 * Math.sin(Math.PI * (0.14 + 0.74 * k)) + 0.015, g(hair, i ? BONE.browR : BONE.browL), n(9), n(7)); });
  on.ball([0, 2.14, 0.72], [0.17, 0.14, 0.17], g("#f3a657", body, STUFF.skin), n(14), n(9));
  for (const s of [1, -1]) on.roll([[s * 0.02, 1.99, 0.80], [s * 0.26, 1.90, 0.86], [s * 0.52, 1.95, 0.76], [s * 0.70, 2.13, 0.66], [s * 0.62, 2.26, 0.66], [s * 0.53, 2.18, 0.70]], (k) => 0.115 * (1 - k) ** 0.7 + 0.025, g(hair, BONE.beard), n(18), n(8));
  on.ball([0, 1.80, 0.62], [0.25, 0.12, 0.13], g("#571a28", body, STUFF.mouth), n(16), n(8)); on.ball([0, 1.70, 0.63], [0.23, 0.07, 0.12], g("#f0a860", BONE.jaw, STUFF.skin), n(14), n(7));
  // A helmet that was a little pan, with parsley on top.
  const h = BONE.helmet; on.wheel([0, 2.84, -0.2], [[0.80, 0.02], [0.92, 0], [0.94, 0.05], [0.80, 0.10], [0.78, 0.16], [0.72, 0.36], [0.54, 0.50], [0.26, 0.57], [0.001, 0.58]], g(steel, h, STUFF.steel), n(28)); on.roll(round(0.93, 24).map(([x, z]): V3 => [x, 2.87, z - 0.2]), () => 0.045, g("#f3b72f", h, STUFF.wet), n(36), n(6), true); on.ball([0, 3.42, -0.2], [0.13, 0.09, 0.13], g("#f3b72f", h, STUFF.wet), n(12), n(7));
  for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; on.ball([Math.sin(a) * 0.9 * 0.42, 0.95 * 0.58 * Math.cos(a) + 3.42, -0.2 + 0.02 * i], [0.05, 0.05, 0.05], g("#4e9c33", BONE.plume), 5, 4); }
  on.roll([[0, 3.42, -0.2], [0, 3.72, -0.25], [0, 3.95, -0.42]], () => 0.045, g("#79b14a", BONE.plume), n(5), n(6)); for (const [x, y, z, r] of [[0, 4.0, -0.44, 0.24], [0.2, 3.84, -0.36, 0.18], [-0.2, 3.84, -0.36, 0.18], [0, 3.8, -0.62, 0.2], [0, 4.0, -0.7, 0.16]]) on.ball([x, y, z], [r, r * 0.8, r], g("#3f9a38", BONE.plume, STUFF.knobs, 0, "#a4dc5c"), n(10), n(7));
  // Arms like noodles, with gloves of steel.
  for (const s of [1, -1]) {
    const arm = s > 0 ? BONE.armL : BONE.armR, fore = s > 0 ? BONE.foreL : BONE.foreR; on.roll([[s * 0.80, 2.14, -0.1], [s * 0.98, 1.9, -0.1], [s * 1.06, 1.62, -0.1]], () => 0.095, g(skin, arm, STUFF.skin), n(7), n(8)); on.ball([s * 1.06, 1.62, -0.1], [0.1, 0.1, 0.1], g(skin, fore, STUFF.skin), n(8), n(6)); on.roll([[s * 1.06, 1.62, -0.1], [s * 1.06, 1.32, -0.1]], () => 0.092, g(skin, fore, STUFF.skin), 3, n(8));
    on.wheel([s * 1.06, 1.26, -0.1], [[0.11, 0], [0.18, 0.18], [0.16, 0.19]], g(steel, fore, STUFF.steel), n(12)); on.ball([s * 1.06, 1.15, -0.1], [0.17, 0.17, 0.17], g(steel, fore, STUFF.steel), n(14), n(9), 2.4); on.ball([s * 0.92, 1.18, -0.0], [0.07, 0.09, 0.07], g(steel, fore, STUFF.steel), n(7), n(5));
    const leg = s > 0 ? BONE.legL : BONE.legR; on.roll([[s * 0.36, 1.26, -0.1], [s * 0.60, 1.06, -0.02], [s * 0.64, 0.64, -0.02]], () => 0.105, g(skin, leg, STUFF.skin), n(7), n(8)); on.ball([s * 0.64, 0.50, 0.08], [0.19, 0.15, 0.30], g(steel, leg, STUFF.steel), n(14), n(8), 2.6); on.wheel([s * 0.64, 0.58, -0.04], [[0.13, 0], [0.17, 0.16], [0.15, 0.17]], g(steel, leg, STUFF.steel), n(12));
  }
  // The fork: his lance. It stands up from his hand.
  const [fx, fy, fz] = HAND; on.ball([fx, fy - 0.62, fz], [0.13, 0.17, 0.06], g(steel, BONE.fork, STUFF.steel), n(10), n(7)); on.roll([[fx, fy - 0.6, fz], [fx, fy + 0.4, fz], [fx, fy + 1.75, fz]], (k) => 0.085 - 0.03 * Math.sin(k * Math.PI), g(steel, BONE.fork, STUFF.steel), n(8), n(8)); on.ball([fx, fy + 0.0, fz], [0.15, 0.05, 0.15], g("#f3b72f", BONE.fork, STUFF.wet), n(10), 4);
  on.ball([fx, fy + 1.98, fz], [0.34, 0.26, 0.065], g(steel, BONE.tines, STUFF.steel), n(16), n(8), 2.8); for (const x of [-0.27, -0.09, 0.09, 0.27]) on.roll([[fx + x, fy + 2.1, fz], [fx + x, fy + 2.5, fz + 0.03], [fx + x, fy + 2.78, fz + 0.10]], (k) => 0.058 * (1 - 0.55 * k), g(steel, BONE.tines, STUFF.steel), n(5), n(6)); on.ball([fx, fy + 2.4, fz + 0.5], [0.55, 0.55, 0.55], g("#7ed03a", BONE.tines, STUFF.wet, PEA, "#d8ff90"), n(16), n(10));
  // The horse: a carrot that lies on its side. Its point is his nose, its leaves are his tail, and peas are his eyes.
  const c = BONE.cart, k = BONE.neck, carrot = (bone: number) => g("#f57f1c", bone, STUFF.wet, 0, "#ffb055"); on.roll([[0, 0.90, -1.62], [0, 0.90, -1.45], [0, 0.90, -0.9], [0, 0.92, 0.1], [0, 0.95, 0.85]], (u) => 0.47 * Math.min(1, 0.42 + u * 5) - 0.09 * u, carrot(c), n(16), n(16)); on.roll([[0, 0.94, 0.70], [0, 1.00, 1.2], [0, 1.13, 1.7], [0, 1.36, 2.12], [0, 1.52, 2.26]], (u) => 0.385 * (1 - u) ** 0.62 + 0.035, carrot(k), n(16), n(16));
  for (const [z, r] of [[-1.15, 0.475], [-0.3, 0.455], [0.42, 0.42]]) on.roll(round(1, 14).slice(0, 9).map(([x, y]): V3 => [x * r, 0.91 + y * r, z + 0.04 * x]), () => 0.022, g("#cf5a08", c), n(12), 4); for (const [z, y, r] of [[1.42, 1.05, 0.30], [1.78, 1.17, 0.215]]) on.roll(round(1, 14).slice(1, 7).map(([x, q]): V3 => [x * r, y + q * r, z]), () => 0.018, g("#cf5a08", k), n(8), 4);
  for (const s of [1, -1]) { on.ball([s * 0.25, 1.32, 1.16], [0.18, 0.21, 0.17], g("#fffdf4", k, STUFF.wet), n(14), n(10)); on.ball([s * 0.28, 1.34, 1.29], [0.09, 0.11, 0.06], g("#17101c", k, STUFF.wet), n(9), n(7)); on.roll([[s * 0.20, 1.24, 0.88], [s * 0.32, 1.50, 0.80], [s * 0.36, 1.68, 0.84]], (u) => 0.10 * (1 - 0.8 * u), carrot(k), n(6), n(7)); on.roll([[s * 0.27, 0.98, 1.55], [s * 0.42, 1.12, 1.0], [s * 0.48, 1.30, 0.35]], () => 0.035, g("#6b3512", k), n(7), 5); }
  on.roll([[0.20, 0.96, 1.62], [0, 0.90, 1.70], [-0.20, 0.96, 1.62]], () => 0.03, g("#7a2c06", k), n(7), 5);
  for (const [x, y, z, h] of [[0, 1.55, -2.05, 0.62], [0.26, 1.35, -2.15, 0.5], [-0.26, 1.35, -2.15, 0.5], [0, 1.15, -2.4, 0.5]]) { on.roll([[x * 0.2, 0.95, -1.6], [x * 0.7, (y + 0.95) / 2, -1.85], [x, y, z]], () => 0.06, g("#79b14a", c), n(5), 6); on.ball([x, y + 0.05, z], [0.2, h * 0.5, 0.2], g("#4aa53c", c, STUFF.knobs, 0, "#b0e465"), n(10), n(8)); }
  WHEEL.forEach(([x, y, z], i) => { const s = Math.sign(x), w = BONE.wheelFL + i; on.place(put(x, y, z, s * Math.PI / 2)); on.cut(round(HUB, n(26)), 0.2, g("#3d8f3e", w, STUFF.wet), 0.05); on.cut(round(HUB * 0.86, n(24)), 0.22, g("#d9efad", w, STUFF.wet), 0.02, false); on.cut(round(HUB * 0.45, n(14)), 0.24, g("#eef7cf", w, STUFF.wet), 0.02, false); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; on.ball([Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.115], [0.035, 0.06, 0.015], g("#a9c96a", w, STUFF.wet), 5, 3); } on.ball([0, 0, 0.13], [0.09, 0.09, 0.06], g("#f3b72f", w, STUFF.wet), n(9), n(6)); on.place(); });
  for (const z of [0.82, -0.86]) on.roll([[-0.5, HUB, z], [0.5, HUB, z]], () => 0.06, g("#d9b07a", c), 2, 6);
  return on.done();
}
