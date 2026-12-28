/**
 * Zorp: a small alien with skin like mint candy, large eyes and two feelers with lights, in a round glass helmet and quilted pajamas. A checked blanket hangs from his collar like the cape of a captain. He wears slippers, and in round 3 heavy boots over them.
 * Everything that moves has its own number. The front is +z, he is 2.2 m high at size 1. The glass is a mesh of its own, because one can see through it.
 */
import { SphereGeometry, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot } from "../../worlds/bunkship/forge.ts";
import { COTTON, EYE, FLEECE, GLOW, KNIT, METAL, PLAID, PLASTIC, SKIN } from "../../worlds/bunkship/stuff.ts";
import { INK, st, starLine } from "../../worlds/bunkship/things.ts";

export const BODY = 0, HEAD = 1, PUPIL = 2, LID = 4, BROW = 6, MOUTH = 8, GRIN = 9, FEELER = 10, ARM = 12, LEG = 14, SHOE = 16, BOOT = 18, CAPE = 20, PARTS = 21, /** Only the hero: the ring on the floor. */ RING = 21, HERO_PARTS = 22;
/** The middle of the helmet and its radius, the shoulders, the hips. */
export const DOME: V3 = [0, 1.52, 0.02], GLASS_R = 0.68, SHOULDER: V3 = [0.34, 0.92, 0.02], HIP: V3 = [0.17, 0.36, 0.02], NECK: V3 = [0, 1.02, -0.30];
/** On the head, from its middle. */
export const EYES: readonly V3[] = [[0.185, 0.05, 0.34], [-0.185, 0.05, 0.34]], EYE_R = 0.155, LIPS: V3 = [0, -0.21, 0.40], ROOT: V3 = [0.13, 0.36, 0.05];
const SKINS = { skin: "#58d8c0", dark: "#2fa79a", belly: "#a5f0d8" };

export function buildZorp(low: boolean, hero = false): BufferGeometry {
  const f = new Forge(0, low), n = low ? 14 : 30, m = low ? 8 : 16, few = low ? 7 : 14, suit = (b: number) => st(hero ? "#f6ecd8" : "#efe4d2", COTTON, 0, b), trim = (b: number) => st("#ff9a4d", KNIT, 0, b);
  // Pajamas: quilted like a space suit, a pocket with a star, and a brass collar that holds the glass.
  f.place().lathe([[0.001, 0.26], [0.26, 0.28], [0.385, 0.40], [0.43, 0.56], [0.405, 0.74], [0.34, 0.90], [0.29, 1.0]], n, suit(BODY)); for (const y of [0.44, 0.60, 0.76]) { const r = 0.445 - Math.abs(y - 0.57) * 0.18; f.tube(Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }), 0.014, 4, st("#cdb996", COTTON, 0, BODY), true); }
  f.lathe([[0.30, 0.93], [0.50, 0.95], [0.54, 1.02], [0.50, 1.09], [0.36, 1.10]], n, st(INK.brass, METAL, 0, BODY)); for (let i = 0; i < (low ? 6 : 10); i++) { const a = (i / (low ? 6 : 10)) * Math.PI * 2 + 0.3; f.egg([Math.sin(a) * 0.545, 1.02, Math.cos(a) * 0.545], [0.035, 0.035, 0.035], st("#fff0c0", METAL, 0, BODY), 6, 4); }
  f.place(spot(0, 0.60, 0.425, 0, 1, -0.05)).press([[-0.17, 0.13], [-0.17, -0.10], [-0.10, -0.17], [0.10, -0.17], [0.17, -0.10], [0.17, 0.13]], 0.035, trim(BODY)); f.place(spot(0, 0.59, 0.462, 0, 1, -0.05)).press(starLine(0.125, 0.06, 5), 0.022, st(hero ? "#ffd23e" : INK.glow, GLOW, 0, BODY)); f.place();
  for (const y of [0.80, 0.90]) f.egg([0.0, y, y < 0.85 ? 0.385 : 0.335], [0.035, 0.035, 0.022], st(INK.coral, PLASTIC, 0, BODY), 8, 5);
  // The head: wider than high, soft cheeks.
  f.egg([0, 0, 0], [0.47, 0.41, 0.41], st(SKINS.skin, SKIN, 0, HEAD), n, m, 0.96).egg([0, -0.16, 0.13], [0.34, 0.22, 0.30], st(SKINS.skin, SKIN, 0, HEAD), n, m).egg([0, 0.02, -0.02], [0.02, 0.02, 0.02], st(SKINS.dark, SKIN, 0, HEAD), 5, 4);
  for (const s of [1, -1]) { f.place(spot(s * 0.34, -0.11, 0.285, s * 0.75, 1, 0.1)).egg([0, 0, 0], [0.085, 0.06, 0.03], st("#ff8fb4", SKIN, 0, HEAD), few, 5); f.place(spot(s * 0.455, 0.02, 0, s * 1.5)).egg([0, 0, 0], [0.10, 0.13, 0.07], st(SKINS.dark, SKIN, 0, HEAD), few, 6); }
  for (const [x, y, z, r] of [[0.10, 0.385, 0.12, 0.045], [-0.07, 0.40, 0.02, 0.06], [-0.24, 0.32, 0.10, 0.04], [0.26, 0.30, -0.08, 0.055]]) f.place().egg([x, y, z], [r, r * 0.4, r], st(SKINS.dark, SKIN, 0, HEAD), 8, 4);
  for (const i of [0, 1]) {
    const [x, y, z] = EYES[i], s = i ? -1 : 1; f.place(spot(x, y, z, s * 0.30)).egg([0, 0, 0], [EYE_R, EYE_R * 1.22, EYE_R * 0.62], st("#ffffff", EYE, 0, HEAD), low ? 12 : 24, low ? 8 : 14); f.place();
    f.egg([0, 0, EYE_R * 0.60], [0.082, 0.108, 0.034], st("#2a1a5e", EYE, 0, PUPIL + i), low ? 9 : 18, low ? 6 : 10).egg([0.028, 0.042, EYE_R * 0.60 + 0.028], [0.027, 0.033, 0.012], st("#ffffff", GLOW, 0, PUPIL + i), 7, 4).egg([-0.026, -0.04, EYE_R * 0.60 + 0.030], [0.014, 0.016, 0.008], st("#bfe8ff", GLOW, 0, PUPIL + i), 6, 4);
    const half = low ? 9 : 16; f.net(Array.from({ length: 5 }, (_, j) => { const p = (j / 4) * Math.PI * 0.52; return Array.from({ length: half }, (_, k): V3 => { const a = (k / half) * Math.PI * 2, r = EYE_R * 1.10; return [Math.sin(a) * Math.cos(p) * r, Math.sin(p) * r * 1.22, Math.cos(a) * Math.cos(p) * r * 0.84]; }); }), st(SKINS.dark, SKIN, 0, LID + i), true);
    f.tube([[-0.13, -0.02, 0], [-0.05, 0.02, 0.02], [0.05, 0.02, 0.02], [0.13, -0.02, 0]], (k) => 0.036 - 0.024 * Math.abs(k - 0.5), low ? 5 : 8, st("#1f7f7c", SKIN, 0, BROW + i));
    // Feelers with a light at the end.
    f.tube([[0, 0, 0], [s * 0.05, 0.09, 0.0], [s * 0.10, 0.15, 0.03]], 0.028, low ? 5 : 8, st(SKINS.dark, SKIN, 0, FEELER + i)).egg([s * 0.12, 0.185, 0.04], [0.068, 0.068, 0.068], st("#ffe27a", GLOW, 0, FEELER + i), few, low ? 5 : 8);
    // Arm: it hangs down from the shoulder. A mitten with a thumb.
    f.tube([[0, 0.02, 0], [s * 0.03, -0.14, 0.01], [s * 0.02, -0.30, 0.04]], (k) => 0.125 - 0.015 * k, low ? 7 : 12, suit(ARM + i)).egg([0, 0.02, 0], [0.13, 0.13, 0.13], suit(ARM + i), few, 7).tube([[s * 0.02, -0.29, 0.038], [s * 0.02, -0.345, 0.048]], 0.128, low ? 7 : 12, trim(ARM + i)).egg([s * 0.02, -0.43, 0.06], [0.115, 0.125, 0.105], st(SKINS.skin, SKIN, 0, ARM + i), few, low ? 6 : 10); for (const q of [-1, 0, 1]) f.egg([s * 0.02 + q * 0.058, -0.535, 0.075], [0.042, 0.06, 0.044], st(SKINS.skin, SKIN, 0, ARM + i), low ? 6 : 10, low ? 4 : 7); f.egg([-s * 0.085, -0.42, 0.115], [0.04, 0.062, 0.04], st(SKINS.skin, SKIN, 0, ARM + i), low ? 6 : 10, low ? 4 : 7);
    // Leg with a striped sock.
    f.tube([[0, 0.02, 0], [0, -0.16, 0]], 0.145, low ? 8 : 14, suit(LEG + i)).tube([[0, -0.15, 0], [0, -0.19, 0]], 0.15, low ? 8 : 14, trim(LEG + i)); [INK.coral, INK.white, INK.coral].forEach((c, k) => f.tube([[0, -0.18 - k * 0.045, 0.01 * k], [0, -0.23 - k * 0.045, 0.01 * k + 0.005]], 0.122, low ? 7 : 12, st(c, KNIT, 0, LEG + i))); f.egg([0, -0.285, 0.09], [0.115, 0.07, 0.19], st(INK.white, KNIT, 0, LEG + i), few, 6).egg([0, -0.285, 0.21], [0.10, 0.068, 0.085], st(INK.coral, KNIT, 0, LEG + i), few, 6);
    // Slipper, with a small planet for a bobble.
    f.egg([0, 0.085, 0.09], [0.185, 0.095, 0.30], st(INK.navy, FLEECE, 0, SHOE + i), few, low ? 5 : 9, 0.85).egg([0, 0.135, 0.20], [0.17, 0.10, 0.18], st(INK.navy, FLEECE, 0, SHOE + i), few, low ? 5 : 8).egg([0, 0.025, 0.09], [0.195, 0.035, 0.315], st(INK.cream, FLEECE, 0, SHOE + i), few, 4).egg([0, 0.255, 0.26], [0.07, 0.07, 0.07], st("#ffd23e", FLEECE, 0, SHOE + i), 9, 6);
    if (hero) continue;
    // Magnet boots: much too large, with thick soles in yellow and black.
    f.lathe([[0.20, 0.16], [0.21, 0.38], [0.26, 0.41], [0.26, 0.48], [0.20, 0.50], [0.14, 0.47]], low ? 10 : 18, (k) => st(k > 1 ? "#ffd23e" : "#7f8cc9", k > 1 ? PLASTIC : METAL, 0, BOOT + i)).egg([0, 0.20, 0.13], [0.255, 0.15, 0.35], st("#7f8cc9", METAL, 0, BOOT + i), few, low ? 6 : 10, 0.8); f.brick([0, 0.065, 0.11], [0.58, 0.13, 0.80], 0.05, st("#ffd23e", PLASTIC, 0, BOOT + i)); for (const q of [-1, 0, 1]) f.brick([0, 0.065, 0.11 + q * 0.26], [0.60, 0.135, 0.11], 0.02, st("#2b2f55", PLASTIC, 0, BOOT + i)); for (const q of [1, -1]) f.egg([q * 0.24, 0.27, 0.05], [0.05, 0.05, 0.05], st("#ffd23e", METAL, 0, BOOT + i), 7, 5);
  }
  // The mouth: open, and as a grin.
  const g = low ? 12 : 24; f.place().egg([0, 0, 0], [0.13, 0.13, 0.03], st("#4a1040", SKIN, 0, MOUTH), g, 6).egg([0, -0.065, 0.018], [0.08, 0.055, 0.02], st("#ff7f9c", SKIN, 0, MOUTH), 10, 5).brick([0, 0.085, 0.022], [0.09, 0.055, 0.02], 0.01, st("#fffaf0", EYE, 0, MOUTH)); f.tube(Array.from({ length: g }, (_, i): V3 => { const a = (i / g) * Math.PI * 2; return [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.012]; }), 0.018, low ? 4 : 6, st(SKINS.dark, SKIN, 0, MOUTH), true);
  f.tube(Array.from({ length: 11 }, (_, i): V3 => { const a = -1.1 + i * 0.22; return [Math.sin(a) * 0.15, 0.09 - Math.cos(a) * 0.10, -Math.abs(a) * 0.022]; }), (k) => 0.020 - 0.012 * Math.abs(k - 0.5), low ? 4 : 7, st("#17605f", SKIN, 0, GRIN));
  // The blanket, from the collar down: folds that get deeper, a fringe at its foot. Its top is the origin, so that the shader can let it fly.
  { const cols = low ? 11 : 25, rows = low ? 6 : 12, at = (u: number, v: number, up: number): V3 => { const w = 0.30 + 0.40 * v, a = u * (1.30 - 0.36 * v), r = 0.10 + 0.24 * v; return [Math.sin(a) * w * 1.05, -0.97 * v, -0.02 - r - Math.cos(a) * w * 0.35 + 0.28 * Math.abs(u) ** 2 * (1 - v * 0.4) - 0.035 * v * Math.cos(u * 12) - up]; }, sheet = (up: number, flip: boolean, c: string) => f.net(Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols }, (_, i) => at((i / (cols - 1)) * 2 - 1, j / rows, up))), st(c, PLAID, 0.34, CAPE), false, flip);
    sheet(0.02, false, hero ? "#4f8fe0" : "#e8574f"); sheet(-0.008, true, hero ? "#4f8fe0" : "#e8574f"); const many = low ? 10 : 22; for (let i = 0; i < many; i++) { const p = at(((i + 0.5) / many) * 2 - 1, 1, 0); f.tube([p, [p[0] * 1.02, p[1] - 0.09, p[2] - 0.015]], 0.02, 4, st("#ffe0a0", KNIT, 0, CAPE)); } for (const s of [1, -1]) f.egg([s * 0.36, 0.0, 0.05], [0.07, 0.07, 0.07], st(INK.brass, METAL, 0, CAPE), 8, 6);
    if (hero) { const mid = 0.46; f.place(); const line = starLine(0.24, 0.115, 5); const lay = (r: number, up: number, c: string) => { const s = r / 0.24, o = (x: number, y: number) => at((-x * s) / 0.62, mid - (y * s) / 0.97, up); line.forEach(([x, y], i) => { const [q, w] = line[(i + 1) % 10]; f.quad(o(0, 0), o(q, w), o(x, y), o(x, y), st(c, GLOW, 0, CAPE)); }); }; lay(0.27, 0.035, "#e09a1c"); lay(0.215, 0.048, "#ffe05a"); } }
  if (hero) f.place().tube(Array.from({ length: low ? 24 : 44 }, (_, i): V3 => { const a = (i / (low ? 24 : 44)) * Math.PI * 2; return [Math.sin(a), 0.06, Math.cos(a)]; }), 0.045, low ? 4 : 6, st("#7ff0e0", GLOW, 0, RING), true).tube(Array.from({ length: low ? 24 : 44 }, (_, i): V3 => { const a = (i / (low ? 24 : 44)) * Math.PI * 2, r = i % 2 ? 0.66 : 0.72; return [Math.sin(a) * r, 0.05, Math.cos(a) * r]; }), 0.035, low ? 4 : 5, st("#c9a8ff", GLOW, 0, RING), true);
  return f.done();
}
export const dome = (low: boolean): BufferGeometry => new SphereGeometry(GLASS_R, low ? 20 : 36, low ? 13 : 24);
