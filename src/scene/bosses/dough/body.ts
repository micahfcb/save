/**
 * The body of Dough Don: a big fried donut on two thin chocolate legs, with white gloves and boat shoes. His eyes sit above the hole and his mouth below it. Over his eyes the sunglasses, on his head the paper cap of the shop.
 * Meters. He stands on y 0 and looks toward +z, his left is +x. MID is the middle of the hole: round it he rolls. Glaze and sprinkles swell out of the dough (see worlds/donutdrive/forge.ts), and the ribbon ties his arms.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Forge, spot, type Ring, type Style } from "../../worlds/donutdrive/forge.ts";
import { BLUE, CHOCO, CREAM, GOLD, PINK } from "../../worlds/donutdrive/light.ts";
import { CHROME, CLOTH, ENAMEL, EYE, GLASS, PLAIN } from "../../worlds/donutdrive/stuff.ts";

export const BODY = 0, MOUTH = 1, TEETH = 2, TONGUE = 3, PUPIL = 4, SHUT = 6, BROW = 8, SHADES = 10, CAP = 11, ARM = 12, FORE = 14, HAND = 16, LEG = 18, RIBBON = 20, BOW = 21, PARTS = 22;
export const CAPE = RIBBON, CRACK = BOW, MASK = PARTS, HERO_PARTS = PARTS + 1;
export const DON: Ring = { A: 0.86, B: 0.47, seed: 2 };
export const MID = 1.72, WHEEL = DON.A + DON.B;
/** All of these are measured from the middle of the hole. */
export const EYES: V3[] = [[0.34, 0.80, 0.42], [-0.34, 0.80, 0.42]], LIPS: V3 = [0, -0.84, 0.475], SHOULDER: V3[] = [[1.24, -0.22, 0.02], [-1.24, -0.22, 0.02]], HIP: V3[] = [[0.42, -1.16, 0], [-0.42, -1.16, 0]], TOP: V3 = [0, 1.28, 0.02];
export const UPPER_ARM = 0.50, FORE_ARM = 0.46, LEG_LONG = 0.50;

const TAU = Math.PI * 2, dark: Style = { c: "#2a1420", k: PLAIN }, limb: Style = { c: CHOCO, k: ENAMEL };
export function buildDon(low: boolean, hero = false): BufferGeometry {
  const simple = low || hero;
  const f = new Forge(0, simple), n = simple ? 8 : 14, on = (st: Style, b: number): Style => ({ ...st, b });
  if (hero) {
    f.place().ring(DON, low ? 20 : 32, low ? 7 : 11, BODY);
    f.glaze(DON, low ? 20 : 32, low ? 4 : 6, PINK, BODY, false, 0.085);
    f.sprinkles(DON, low ? 9 : 23, BODY, false, 1.35, low ? 4 : 5);
  } else {
    f.place().ring(DON, low ? 30 : 52, low ? 12 : 20, BODY).glaze(DON, low ? 40 : 72, low ? 6 : 10, PINK, BODY, true, 0.085).sprinkles(DON, low ? 46 : 92, BODY, true, 1.25, low ? 5 : 7);
  }
  // The eyes are large and round. Lids of dough close over them.
  EYES.forEach((e, i) => {
    f.place(spot(...e)).egg([0, 0, 0], [0.27, 0.31, 0.17], { c: "#fffdf4", k: EYE, b: BODY }, simple ? 12 : 20, simple ? 8 : 12);
    f.place().egg([0, 0, 0.155], [0.115, 0.145, 0.045], { c: "#241016", k: EYE, b: PUPIL + i }, simple ? 9 : 14, simple ? 6 : 8).egg([0.035, 0.05, 0.195], [0.035, 0.042, 0.015], { c: "#ffffff", k: EYE, b: PUPIL + i }, 7, 4);
    const lid: V3[][] = Array.from({ length: simple ? 5 : 8 }, (_, j) => Array.from({ length: simple ? 9 : 14 }, (_, k): V3 => { const a = (k / (simple ? 8 : 13) - 0.5) * Math.PI, q = (j / (simple ? 4 : 7)) * 1.6; return [Math.sin(a) * 0.295, Math.cos(a) * Math.sin(q) * 0.335, Math.cos(a) * Math.cos(q) * 0.20]; })); f.net(lid, { c: "#c07a34", k: PLAIN, b: SHUT + i });
    f.tube([[-0.19, 0, 0], [-0.07, 0.045, 0.02], [0.07, 0.045, 0.02], [0.19, 0, 0]], (k) => 0.052 - 0.02 * Math.abs(2 * k - 1), simple ? 5 : 8, { c: CHOCO, k: ENAMEL, b: BROW + i });
  });
  // The mouth: a dark hole with a lip, a row of teeth and a tongue. It is made 1 wide and as high as it can open, and gets its size later.
  const lip = Array.from({ length: simple ? 14 : 24 }, (_, k): V3 => { const a = (k / (simple ? 14 : 24)) * TAU; return [Math.cos(a) * 0.36, Math.sin(a) * 0.26, 0.055]; }); f.place().egg([0, 0, 0], [0.35, 0.25, 0.075], on({ c: "#4a0f22", k: PLAIN }, MOUTH), simple ? 12 : 20, 6).tube(lip, 0.055, simple ? 5 : 7, { c: "#b86a2a", k: PLAIN, b: MOUTH }, true);
  f.brick([0, 0, 0.055], [0.44, 0.13, 0.07], 0.03, { c: "#fffdf4", k: EYE, b: TEETH }).egg([0, 0, 0.05], [0.19, 0.10, 0.07], { c: "#ff7da0", k: ENAMEL, b: TONGUE }, 9, 6);
  // Sunglasses: two big drops of dark glass in a gold frame.
  for (const s of [1, -1]) {
    const rim = Array.from({ length: simple ? 12 : 22 }, (_, k): V3 => { const a = (k / (simple ? 12 : 22)) * TAU, c = Math.cos(a), q = Math.sin(a); return [s * 0.365 + 0.325 * Math.sign(c) * Math.abs(c) ** 0.75 * (q < 0 ? 1 - 0.18 * -q : 1), 0.27 * Math.sign(q) * Math.abs(q) ** 0.8 + 0.05 * s * c, 0]; });
    f.egg([s * 0.365, 0, -0.01], [0.32, 0.262, 0.055], { c: "#231a33", k: GLASS, b: SHADES }, simple ? 12 : 22, simple ? 5 : 8, 0.8).tube(rim, 0.042, simple ? 5 : 7, { c: GOLD, k: CHROME, b: SHADES }, true).tube([[s * 0.69, 0.10, 0], [s * 0.76, 0.12, -0.1], [s * 0.72, 0.14, -0.44]], 0.036, 5, { c: GOLD, k: CHROME, b: SHADES });
  }
  f.tube([[-0.06, 0.05, 0], [0, 0.09, 0.01], [0.06, 0.05, 0]], 0.04, 5, { c: GOLD, k: CHROME, b: SHADES });
  // The paper cap of the shop, a little to the side.
  f.place(spot(0, 0, 0, 0, 1, 0, 0)).press([[-0.52, 0], [-0.56, 0.30], [-0.24, 0.42], [0, 0.34], [0.24, 0.42], [0.56, 0.30], [0.52, 0]], 0.34, { c: CREAM, k: CLOTH, b: CAP }, { c: "#f1e3c8", k: CLOTH, b: CAP }, true).brick([0, 0.10, 0.17], [1.09, 0.15, 0.40], 0.03, { c: PINK, k: CLOTH, b: CAP }).egg([0, 0.12, 0.40], [0.085, 0.085, 0.03], { c: GOLD, k: CHROME, b: CAP }, 9, 5);
  // Thin arms and legs of chocolate, big gloves, boat shoes.
  for (const i of [0, 1]) {
    const s = i ? -1 : 1; f.place().tube([[0, 0.04, 0], [0, -UPPER_ARM, 0]], 0.078, simple ? 6 : 9, on(limb, ARM + i)).egg([0, -UPPER_ARM, 0], [0.082, 0.082, 0.082], on(limb, ARM + i), 7, 5).tube([[0, 0, 0], [0, -FORE_ARM, 0]], 0.074, simple ? 6 : 9, on(limb, FORE + i));
    const glove: Style = { c: "#fffaf0", k: CLOTH, b: HAND + i }; f.tube([[-0.11, 0.04, 0], [0, 0.04, 0.11], [0.11, 0.04, 0], [0, 0.04, -0.11]], 0.05, 5, glove, true).egg([0, -0.13, 0], [0.18, 0.19, 0.13], glove, n, simple ? 6 : 9); for (const q of [-1, 0, 1]) f.egg([q * 0.105, -0.30, 0.02], [0.062, 0.13, 0.068], glove, 7, 5); f.egg([-s * 0.19, -0.11, 0.07], [0.065, 0.12, 0.065], glove, 7, 5);
    f.tube([[0, 0.12, 0], [0, -LEG_LONG + 0.08, 0]], 0.088, simple ? 6 : 9, on(limb, LEG + i)); const shoe: Style = { c: "#ff9ec4", k: ENAMEL, b: LEG + i }; f.egg([0, -LEG_LONG + 0.10, 0.10], [0.20, 0.15, 0.32], shoe, n, simple ? 6 : 8, 0.85).brick([0, -LEG_LONG + 0.005, 0.10], [0.42, 0.085, 0.68], 0.04, { c: CREAM, k: PLAIN, b: LEG + i }).tube([[-0.12, -LEG_LONG + 0.20, 0.20], [0, -LEG_LONG + 0.25, 0.24], [0.12, -LEG_LONG + 0.20, 0.20]], 0.028, 4, { c: CREAM, k: CLOTH, b: LEG + i });
  }
  if (hero) {
    dress(f);
    return f.done();
  }
  // The ribbon goes once around him and over his arms. The bow is as large as his face.
  const silk: Style = { c: BLUE, k: ENAMEL, b: RIBBON }, across = low ? 22 : 40; f.place().net([-0.16, -0.10, 0.10, 0.16].map((y, j) => Array.from({ length: across }, (_, k): V3 => { const a = (k / across) * TAU, q = j % 3 ? 1.02 : 1, c = Math.sin(a), z = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.8 * 1.42 * q, y + 0.02 * Math.sin(a * 3), Math.sign(z) * Math.abs(z) ** 0.6 * 0.60 * q]; })), silk, true);
  const bow: Style = { c: "#5b98ee", k: ENAMEL, b: BOW }; for (const s of [1, -1]) {
    f.place(spot(0, 0, 0, s > 0 ? 0 : Math.PI)); const loop: V3[][] = Array.from({ length: low ? 9 : 15 }, (_, j) => { const a = (j / (low ? 8 : 14)) * TAU, x = 0.36 * (1 - Math.cos(a)), y = 0.30 * Math.sin(a) * (0.35 + 0.65 * (x / 0.72)); return [-1, -0.4, 0.4, 1].map((w): V3 => [x, y + 0.02 * w, s * w * (0.07 + 0.12 * (x / 0.72))]); }); f.net(loop, bow).net(loop, { ...bow, c: "#2f63b4" }, false, true);
    f.place(spot(0, 0, 0)).press([[s * 0.04, 0.02], [s * 0.20, -0.02], [s * 0.60, -0.62], [s * 0.42, -0.60], [s * 0.34, -0.76]], 0.05, bow, bow, true);
  }
  f.place().egg([0, 0, 0.05], [0.16, 0.15, 0.13], { c: "#3f7fd8", k: ENAMEL, b: BOW }, n, 7, 0.8);
  void dark; return f.done();
}

/** The cape is anchored just behind the upper ring. Its star and crack move with the cloth. */
function dress(f: Forge): void {
  const cape: Style = { c: "#6535a3", k: CLOTH, b: CAPE };
  const gold: Style = { c: GOLD, k: ENAMEL, b: CAPE };
  const rows: V3[][] = [
    [[-0.55, 0, 0], [0, 0.03, 0.06], [0.55, 0, 0]],
    [[-0.74, -0.55, -0.10], [0, -0.58, -0.17], [0.74, -0.55, -0.10]],
    [[-0.84, -1.42, -0.29], [0, -1.53, -0.33], [0.84, -1.42, -0.29]],
  ];
  f.place().net(rows, cape).net(rows, { ...cape, c: "#4c277c" }, false, true);
  const star = (r: number): [number, number][] => Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5, d = i % 2 ? r * 0.47 : r;
    return [Math.sin(a) * d, Math.cos(a) * d];
  });
  f.place(spot(0, -0.57, -0.21, Math.PI, 1, -0.23)).press(star(0.29), 0.025, gold);
  f.place(spot(-0.66, -0.62, 0.47, 0.14, 1, -0.12)).press(star(0.22), 0.032, { ...gold, b: BODY });

  const crack: V3[] = [[0.31, -0.78, -0.24], [0.18, -0.94, -0.27], [0.31, -1.04, -0.29], [0.12, -1.23, -0.33], [0.20, -1.40, -0.36]];
  f.place().tube(crack, 0.043, 5, { c: "#32184e", k: PLAIN, b: CRACK });
  f.place(spot(0, 0, -0.035)).tube(crack, 0.026, 5, { c: "#fff0bb", k: PLAIN, b: CRACK });

  // A dark band wraps round the upper ring so the turned hero reads from either side.
  f.place(spot(0, 0.88, 0)).egg([0, 0, 0], [1.07, 0.26, 0.58], { c: "#241737", k: CLOTH, b: MASK }, 18, 5);
}
