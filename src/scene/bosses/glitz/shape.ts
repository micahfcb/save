/**
 * Madame Glitz: a great pink mirror ball with a face, a tutu of three layers, long gloves, ballet shoes, and a wig of spun sugar that is nearly as high as she is. The front looks to +z, everything is in meters at size 1.
 * Below the tutu she wears dotted bloomers, and below the wig she is bald. Each piece belongs to one bone.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Kiln, put, type Glaze } from "../../worlds/songland/kiln.ts";
import { STUFF } from "../../worlds/glitterhall/glam.ts";
import { BLUSH, CHAMPAGNE, GOLD } from "../../worlds/glitterhall/light.ts";
import { starLine } from "../../worlds/glitterhall/spot.ts";

type Bone = { up: number; at: V3 };
const names = ["all", "body", "skirt", "jaw", "lashL", "lashR", "browL", "browR", "armL", "foreL", "armR", "foreR", "legL", "footL", "legR", "footR", "bow", "wig", "top", "curlL", "curlR", "hair"] as const;
export type BoneName = (typeof names)[number];
export const MID: V3 = [0, 1.62, 0], R = 0.98;
export const EYES: V3[] = [[0.36, 1.86, 0.72], [-0.36, 1.86, 0.72]];
const EYE = 0.30, HIP = 0.86;
const AT: Record<BoneName, [BoneName | "", V3]> = {
  all: ["", [0, 0, 0]], body: ["all", [0, 0.9, 0]], skirt: ["body", [0, 1.02, 0]], jaw: ["body", [0, 1.40, 0.9]], lashL: ["body", EYES[0]], lashR: ["body", EYES[1]], browL: ["body", [0.38, 2.24, 0.72]], browR: ["body", [-0.38, 2.24, 0.72]],
  armL: ["body", [0.92, 1.74, 0]], foreL: ["armL", [1.06, 1.24, 0]], armR: ["body", [-0.92, 1.74, 0]], foreR: ["armR", [-1.06, 1.24, 0]], legL: ["all", [0.27, HIP, 0]], footL: ["legL", [0.27, 0.16, 0]], legR: ["all", [-0.27, HIP, 0]], footR: ["legR", [-0.27, 0.16, 0]],
  bow: ["body", [0.62, 1.10, 0.86]], wig: ["body", [0, 2.24, 0]], top: ["wig", [0, 3.05, -0.05]], curlL: ["wig", [0.84, 2.2, 0.28]], curlR: ["wig", [-0.84, 2.2, 0.28]], hair: ["body", [0, 2.6, 0]],
};
export const BONE = Object.fromEntries(names.map((n, i) => [n, i])) as Record<BoneName, number>;
export const BONES: Bone[] = names.map((n) => ({ up: AT[n][0] ? BONE[AT[n][0] as BoneName] : -1, at: AT[n][1] }));
/** `free` of the three layers of the tutu: 1 the lowest one. Of the bloomers: 9. */
export const DOTS = 9;

export function glitz(low: boolean): BufferGeometry {
  const on = new Kiln(), n = (k: number) => Math.max(4, Math.round(k * (low ? 0.6 : 1))), g = (color: string, bone: number, kind: number = STUFF.plain, free = 0, over?: string): Glaze => ({ color, bone, kind, free, ...(over && { over }) }), B = BONE;
  const gold = (bone: number) => g(GOLD, bone, STUFF.gold), sugar = (bone: number, deep = false) => g(deep ? "#c98af0" : "#ffcbe6", bone, STUFF.floss, 0, deep ? "#f0c8ff" : "#f79ad2");
  on.ball(MID, [R, R, R], g("#ff5aa2", B.body, STUFF.tiles, 15, "#ffd3e6"), n(36), n(24));
  // Bloomers with dots and a frill at each leg.
  on.ball(MID, [R + 0.03, R + 0.03, R + 0.03], g("#fff7f2", B.body, STUFF.own, DOTS, "#ff5f9f"), n(30), n(14), 2, (v) => { v.y = Math.min(v.y, -0.42); }); for (const s of [1, -1]) { on.roll([[s * 0.27, 0.92, 0], [s * 0.27, 0.74, 0], [s * 0.27, 0.58, 0]], () => 0.25, g("#fff7f2", B.body, STUFF.own, DOTS, "#ff5f9f"), 4, n(12)); on.wheel([s * 0.27, 0.52, 0], [[0.24, 0.10], [0.34, 0.0], [0.30, -0.02], [0.2, 0.04]].reverse() as [number, number][], g("#ff9cc8", B.body, STUFF.tulle, 0, "#ffe2ef"), n(16)); }
  // The tutu: three layers, and a waistband of gold.
  [[1.72, 0.92, "#ff6fb0", 9, 1], [1.56, 1.02, "#ffa3cd", 8, 2], [1.36, 1.12, "#ffd3e6", 7, 3]].forEach(([r, y, color, waves, no]) => { const w = waves as number, rr = r as number; on.ball([0, y as number, 0], [rr, 0.10, rr], g(color as string, B.skirt, STUFF.tulle, no as number, "#fff3f8"), n(w * 7), n(8), 2, (v) => { const a = Math.atan2(v.x, v.z), q = Math.hypot(v.x, v.z) / rr, out = Math.max(0, q - 0.45) / 0.55; v.y += (0.09 * Math.sin(a * w + (no as number)) * out + 0.05 * out * out) * 1.0 - 0.10 * q; const k = 1 + 0.03 * Math.cos(a * w * 2) * out; v.x *= k; v.z *= k; }); });
  on.roll(Array.from({ length: 16 }, (_, i): V3 => { const a = i / 16 * Math.PI * 2; return [Math.sin(a) * 0.86, 1.19, Math.cos(a) * 0.86]; }), () => 0.055, gold(B.body), n(40), n(6), true);
  // Her face.
  EYES.forEach((e, i) => { const s = i ? -1 : 1, lash = i ? B.lashR : B.lashL; on.ball(e, [EYE, EYE * 1.18, EYE * 0.72], g("#ffffff", B.body, STUFF.eye, i, "#a45fd0"), n(22), n(16)); for (const [a, l] of [[0.35, 0.26], [0.75, 0.30], [1.15, 0.28]]) { const x = Math.sin(a) * s, y = Math.cos(a); on.roll([[e[0] + x * 0.26, e[1] + y * 0.31, e[2] + 0.13], [e[0] + x * (0.30 + l * 0.5), e[1] + y * (0.34 + l * 0.45), e[2] + 0.22], [e[0] + x * (0.30 + l * 0.75), e[1] + y * (0.36 + l) + 0.05, e[2] + 0.19]], (k) => 0.036 * (1 - 0.7 * k), g("#3a1236", lash), n(5), 5); } on.roll([[s * 0.16, 2.22, 0.80], [s * 0.38, 2.34, 0.70], [s * 0.60, 2.20, 0.60]], (k) => 0.045 * Math.sin(Math.PI * (0.15 + 0.8 * k)), g("#8a2a66", i ? B.browR : B.browL), n(8), 6); });
  on.ball([0, 1.63, 1.0], [0.10, 0.085, 0.10], g("#ff8fbe", B.body, STUFF.skin), n(12), n(8)); on.ball([0, 1.36, 0.875], [0.24, 0.13, 0.09], g("#5a0f3a", B.jaw, STUFF.mouth), n(16), n(8)); on.ball([0, 1.29, 0.90], [0.13, 0.055, 0.08], g("#ff8a9c", B.jaw, STUFF.satin), n(10), n(6));
  const lip = g("#d8146a", B.body, STUFF.satin, 0, "#ffd0e4"); on.roll([[-0.31, 1.47, 0.86], [-0.13, 1.475, 0.955], [0, 1.445, 0.985], [0.13, 1.475, 0.955], [0.31, 1.47, 0.86]], (k) => 0.028 + 0.042 * Math.sin(Math.PI * k), lip, n(14), n(7)); on.roll([[-0.29, 1.45, 0.87], [-0.15, 1.31, 0.93], [0, 1.265, 0.95], [0.15, 1.31, 0.93], [0.29, 1.45, 0.87]], (k) => 0.022 + 0.05 * Math.sin(Math.PI * k), { ...lip, bone: B.jaw }, n(14), n(7)); on.ball([0.45, 1.44, 0.845], [0.038, 0.038, 0.025], g("#3a1236", B.body), 8, 5);
  for (const s of [1, -1]) on.ball([s * 0.97, 1.80, 0.16], [0.09, 0.13, 0.09], { color: "#fff3ea", kind: STUFF.pearl, bone: B.body }, n(10), n(7));
  // Long gloves with a bracelet, stockings and ballet shoes with ribbons.
  for (const s of [1, -1]) {
    const arm = s > 0 ? B.armL : B.armR, fore = s > 0 ? B.foreL : B.foreR, leg = s > 0 ? B.legL : B.legR, foot = s > 0 ? B.footL : B.footR, glove = (bone: number) => g("#f4e6ff", bone, STUFF.satin, 0, "#ffffff"), x = s * 0.92, x2 = s * 1.06;
    on.ball([x, 1.74, 0], [0.17, 0.16, 0.17], g("#ff9cc8", arm, STUFF.tulle, 0, "#ffe6f1"), n(14), n(8)); on.roll([[x, 1.74, 0], [s * 1.01, 1.5, 0], [x2, 1.24, 0]], () => 0.092, g("#ffb3d0", arm, STUFF.skin), n(6), n(9)); on.roll([[s * 1.02, 1.47, 0], [s * 1.04, 1.36, 0], [x2, 1.24, 0]], () => 0.108, glove(arm), n(4), n(10)); on.ball([x2, 1.24, 0], [0.108, 0.108, 0.108], glove(fore), n(10), n(7));
    on.roll([[x2, 1.24, 0], [s * 1.07, 1.0, 0.01], [s * 1.08, 0.82, 0.02]], (k) => 0.105 - 0.015 * k, glove(fore), n(6), n(10)); on.wheel([s * 1.078, 0.84, 0.02], [[0.10, 0.05], [0.125, 0.03], [0.125, -0.03], [0.10, -0.05]], gold(fore), n(14)); on.ball([s * 1.08, 0.70, 0.03], [0.13, 0.15, 0.10], glove(fore), n(12), n(8), 2.3); for (const [dx, dy, dz] of [[0.06, -0.17, 0.02], [0, -0.19, 0.03], [-0.06, -0.17, 0.04]]) on.roll([[s * (1.08 + dx * 0.6), 0.64, 0.03], [s * (1.08 + dx), 0.64 + dy * 0.6, dz + 0.02], [s * (1.08 + dx * 1.2), 0.64 + dy, dz + 0.05]], () => 0.043, glove(fore), n(4), n(6)); on.roll([[s * 0.98, 0.74, 0.06], [s * 0.92, 0.68, 0.10], [s * 0.93, 0.61, 0.12]], () => 0.042, glove(fore), n(4), n(6));
    const lx = s * 0.27; on.roll([[lx, HIP, 0], [lx, 0.5, 0.01], [lx, 0.16, 0]], (k) => 0.115 - 0.035 * k, g("#ffe1ec", leg, STUFF.satin, 0, "#ffffff"), n(7), n(9)); on.ball([lx, 0.10, 0.10], [0.115, 0.095, 0.235], g("#ff4f98", foot, STUFF.satin, 0, "#ffd0e4"), n(14), n(8), 2.3); on.ball([lx, 0.09, 0.30], [0.085, 0.075, 0.07], g("#ffc4dc", foot, STUFF.satin, 0, "#ffffff"), n(10), n(6)); for (const y of [0.24, 0.33]) on.wheel([lx, y, 0.005], [[0.082, 0.04], [0.104, 0.02], [0.104, -0.02], [0.082, -0.04]], g("#ff4f98", leg, STUFF.satin, 0, "#ffd0e4"), n(12));
  }
  // The bow at her waist, on her left.
  { const k = 0.52, sat = g("#8a4fd6", B.bow, STUFF.own, DOTS + 1, "#fff2fb"), yaw = 0.62; on.place(put(0.62, 1.10, 0.86, yaw, 1, -0.05)); for (const s of [1, -1]) { on.roll([[0, 0, 0], [s * 0.55 * k, 0.40 * k, 0.12 * k], [s * 1.05 * k, 0.12 * k, 0.02], [s * 0.55 * k, -0.26 * k, 0.12 * k], [0, 0, 0]], (q) => k * (0.11 + 0.17 * Math.sin(Math.PI * q)), sat, n(16), n(8)); on.roll([[0, 0, 0], [s * 0.34 * k, -0.5 * k, 0.12 * k], [s * 0.5 * k, -1.15 * k, 0.16 * k]], (q) => k * (0.07 + 0.15 * q), sat, n(7), n(7)); } on.ball([0, 0, 0.07], [0.12, 0.13, 0.11], gold(B.bow), n(10), n(7), 2.6); on.place(); }
  // The wig: a cap, a tower that winds upward, two curls, and a tiara.
  on.ball([0, 2.22, -0.10], [0.98, 0.56, 0.90], sugar(B.wig), n(26), n(12), 2, (v) => { const a = Math.atan2(v.x, v.z), k = 1 + 0.03 * Math.cos(a * 11); v.x *= k; v.z *= k; if (v.y < 0) v.y *= 0.45; if (v.z > 0.35 && v.y < 0.2) v.z *= 0.86; });
  const wind = (bone: number, from: number, to: number, turns: number, r0: number, r1: number, t0: number, t1: number, deep: boolean, a0: number) => on.roll(Array.from({ length: Math.ceil(turns * 8) + 1 }, (_, i): V3 => { const k = i / Math.ceil(turns * 8), a = a0 + k * turns * Math.PI * 2, r = r0 + (r1 - r0) * k; return [Math.sin(a) * r, from + (to - from) * k, -0.06 + Math.cos(a) * r]; }), (k) => t0 + (t1 - t0) * k, sugar(bone, deep), n(Math.ceil(turns * 22)), n(9));
  on.ball([0, 2.75, -0.06], [0.52, 0.55, 0.52], sugar(B.wig), n(14), n(8)); wind(B.wig, 2.50, 3.10, 1.6, 0.58, 0.40, 0.27, 0.23, false, 0); wind(B.wig, 2.50, 3.10, 1.6, 0.60, 0.42, 0.12, 0.10, true, 1.2); on.ball([0, 3.2, -0.06], [0.36, 0.45, 0.36], sugar(B.top), n(12), n(8)); wind(B.top, 3.08, 3.66, 1.9, 0.38, 0.08, 0.215, 0.10, false, 3.4); wind(B.top, 3.10, 3.60, 1.7, 0.40, 0.14, 0.09, 0.06, true, 4.6); on.ball([0, 3.74, -0.06], [0.12, 0.12, 0.12], g("#ff4f98", B.top, STUFF.pearl), n(10), n(7));
  for (const s of [1, -1]) on.roll(Array.from({ length: 14 }, (_, i): V3 => { const k = i / 13, a = k * Math.PI * 5; return [s * (0.90 + 0.09 * Math.cos(a)), 2.2 - 0.78 * k, 0.30 + 0.09 * Math.sin(a)]; }), (k) => 0.10 * (1 - 0.45 * k), sugar(s > 0 ? B.curlL : B.curlR, true), n(30), n(7));
  const T = (a: number, r: number, y: number): V3 => [Math.sin(a) * r, y, -0.08 + Math.cos(a) * r]; on.roll(Array.from({ length: 9 }, (_, i) => T((i / 8 - 0.5) * 2.0, 0.93, 2.52 + 0.05 * Math.cos((i / 8 - 0.5) * 3))), () => 0.05, gold(B.wig), n(20), n(6)); for (let i = -2; i <= 2; i++) { const a = i * 0.34, h = 0.36 - 0.09 * Math.abs(i), [x, y, z] = T(a, 0.93, 2.56); on.roll([[x, y, z], [x * 0.98, y + h * 0.6, z], [x * 0.96, y + h, z]], (k) => 0.05 * (1 - 0.6 * k), gold(B.wig), n(4), n(6)); on.ball([x * 0.96, y + h + 0.05, z], [0.06, 0.06, 0.06], { color: i ? "#fff3ea" : BLUSH, kind: STUFF.pearl, bone: B.wig }, n(8), n(6)); } { const [x, y, z] = T(0, 0.98, 2.68); on.place(put(x, y, z + 0.02, 0, 1, -0.15)); on.cut(starLine(0.17), 0.09, gold(B.wig), 0.03); on.place(); }
  // Her own hair: a single one.
  on.roll([[0, 2.58, 0], [0.03, 2.78, 0.02], [0.14, 2.92, 0.03], [0.21, 2.83, 0.05], [0.13, 2.78, 0.05]], (k) => 0.032 * (1 - 0.4 * k), g("#3a1236", B.hair), n(14), 6); for (const s of [1, -1]) on.ball([0.02 + s * 0.09, 2.68, 0.03], [0.085, 0.055, 0.04], g("#8a4fd6", B.hair, STUFF.satin, 0, CHAMPAGNE), n(8), n(6));
  return on.done();
}
/** The mirror ball that falls on her red ring, with its rope. */
export function bomb(low: boolean): BufferGeometry {
  const on = new Kiln(), n = (k: number) => Math.round(k * (low ? 0.6 : 1)); on.ball([0, 0, 0], [0.95, 0.95, 0.95], { color: "#e8e2f4", over: "#ffb8d6", kind: STUFF.tiles, free: 12 }, n(28), n(20)); on.wheel([0, 0.9, 0], [[0.26, -0.04], [0.26, 0.10], [0.12, 0.16], [0.12, 0.26], [0.001, 0.28]], { color: GOLD, kind: STUFF.gold }, n(16)); on.roll([[0, 1.1, 0], [0, 7, 0], [0, 14, 0]], () => 0.05, { color: GOLD, kind: STUFF.gold }, 3, 6); return on.done();
}
