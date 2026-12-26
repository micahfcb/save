/**
 * Lacabaca in glaze: a cow's head and four legs with wheels on a bus. The front looks to +z, he stands on y 0, and everything is in meters at size 1.
 * Each piece belongs to one bone. `BONES` gives where a bone turns and which bone carries it.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Kiln, KIND, WORDS, put, round, scaled, type Glaze } from "../../worlds/songland/kiln.ts";

type Bone = { up: number; at: V3 };
const names = ["all", "body", "head", "jaw", "earL", "earR", "horn0", "horn1", "horn2", "legFL", "legFR", "legBL", "legBR", "wheelFL", "wheelFR", "wheelBL", "wheelBR", "tail", "bell", "browL", "browR", "tongue"] as const;
export type BoneName = (typeof names)[number];
/** Where the horns sit on the roof. They are his lives: he has as many as x.left. */
export const HORNS: V3[] = [[-0.72, 2.3, -0.25], [0.72, 2.3, -0.25], [0, 2.34, -0.55]];
const LEG: V3[] = [[0.72, 0.98, 0.55], [-0.72, 0.98, 0.55], [0.72, 0.98, -1.35], [-0.72, 0.98, -1.35]], HUB = 0.36;
const AT: Record<BoneName, [BoneName | "", V3]> = {
  all: ["", [0, 0, 0]], body: ["all", [0, 0.95, -0.4]], head: ["body", [0, 1.75, 0.95]], jaw: ["head", [0, 1.48, 1.55]], earL: ["head", [0.72, 2.12, 1.15]], earR: ["head", [-0.72, 2.12, 1.15]],
  horn0: ["body", HORNS[0]], horn1: ["body", HORNS[1]], horn2: ["body", HORNS[2]], legFL: ["all", LEG[0]], legFR: ["all", LEG[1]], legBL: ["all", LEG[2]], legBR: ["all", LEG[3]],
  wheelFL: ["legFL", [LEG[0][0], HUB, LEG[0][2]]], wheelFR: ["legFR", [LEG[1][0], HUB, LEG[1][2]]], wheelBL: ["legBL", [LEG[2][0], HUB, LEG[2][2]]], wheelBR: ["legBR", [LEG[3][0], HUB, LEG[3][2]]],
  tail: ["body", [0, 1.75, -1.95]], bell: ["body", [0, 1.02, 1.12]], browL: ["head", [0.34, 2.62, 1.62]], browR: ["head", [-0.34, 2.62, 1.62]], tongue: ["jaw", [0, 1.36, 1.8]],
};
export const BONE = Object.fromEntries(names.map((n, i) => [n, i])) as Record<BoneName, number>;
export const BONES: Bone[] = names.map((n) => ({ up: AT[n][0] ? BONE[AT[n][0] as BoneName] : -1, at: AT[n][1] }));
/** Middle of both eyes, for the shader too. */
export const EYES: V3[] = [[0.35, 2.28, 1.62], [-0.35, 2.28, 1.62]];
const EYE_R = 0.33;
/** The board over his forehead, which shows the picture of the word that he sings. */
export const BOARD: V3 = [0, 3.0, 1.12];

const MILK = "#f9f0dc", BLUE = "#2348ae", TEAL = "#16a79c", GOLD = "#e8ac2c", PINK = "#f490b0", ROSE = "#e0648e", DARK = "#1d2440", HORN = "#f3dca4";
export function lacabaca(low: boolean): BufferGeometry {
  const on = new Kiln(), n = (k: number) => Math.max(low ? 5 : 6, Math.round(k * (!low ? 1 : k < 18 ? 0.48 : 0.6))), cow = (bone: number): Glaze => ({ color: MILK, over: BLUE, kind: KIND.cow, bone }), g = (color: string, bone: number, kind = 0, free = 0, over?: string): Glaze => ({ color, bone, kind, free, ...(over && { over }) });
  // The bus: a soft loaf, a turquoise belt, a roof with a gold rail, windows, and lamps.
  const b = BONE.body;
  on.ball([0, 1.55, -0.45], [1.08, 0.82, 1.5], cow(b), n(30), n(20), 4.2); on.ball([0, 1.13, -0.45], [1.13, 0.15, 1.56], g(TEAL, b), n(30), n(8), 4.2); on.ball([0, 2.3, -0.5], [0.98, 0.14, 1.36], g(MILK, b), n(28), n(8), 4); on.roll([[0.8, 2.42, 0.6], [0.8, 2.46, -0.5], [0.8, 2.42, -1.6], [0, 2.42, -1.72], [-0.8, 2.42, -1.6], [-0.8, 2.46, -0.5], [-0.8, 2.42, 0.6]], () => 0.045, g(GOLD, b, KIND.gold), n(26), n(6));
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) { on.ball([s * 1.075, 1.78, 0.3 - i * 0.78], [0.045, 0.31, 0.32], g(MILK, b), n(14), n(8), 4); on.ball([s * 1.105, 1.78, 0.3 - i * 0.78], [0.04, 0.25, 0.26], g("#27407e", b, KIND.glass), n(14), n(8), 4); }
    on.ball([s * 0.74, 1.1, 1.08], [0.17, 0.17, 0.1], g(GOLD, b, KIND.gold), n(12), n(8)); on.ball([s * 0.74, 1.1, 1.14], [0.13, 0.13, 0.09], g("#fff2c4", b, KIND.glow, 40), n(12), n(8)); on.ball([s * 0.7, 1.2, -1.97], [0.13, 0.1, 0.06], g("#ff9fbf", b), n(10), n(6), 3);
  }
  on.roll([[0.92, 0.82, 1.0], [0.5, 0.78, 1.2], [-0.5, 0.78, 1.2], [-0.92, 0.82, 1.0]], () => 0.1, g(GOLD, b, KIND.gold), n(12), n(8)); on.roll([[-0.5, 0.9, -1.9], [-0.52, 0.86, -2.15], [-0.55, 0.92, -2.36]], (k) => 0.08 + 0.05 * k, g(GOLD, b, KIND.gold), n(6), n(8)); on.ball([0, 1.6, -1.93], [0.62, 0.34, 0.07], g("#27407e", b, KIND.glass), n(14), n(8), 4);
  // The collar and the bell.
  on.roll([[0.62, 1.55, 1.02], [0.5, 1.13, 1.2], [0, 1.02, 1.26], [-0.5, 1.13, 1.2], [-0.62, 1.55, 1.02]], () => 0.07, g(TEAL, b), n(14), n(7)); on.wheel([0, 0.62, 1.24], [[0.22, 0], [0.24, 0.04], [0.2, 0.1], [0.17, 0.28], [0.1, 0.38], [0.001, 0.4]], g(GOLD, BONE.bell, KIND.gold), n(16)); on.ball([0, 0.6, 1.24], [0.07, 0.08, 0.07], g(DARK, BONE.bell), n(8), n(6));
  // The head. It is as wide as the bus: a big cheeky cow.
  const h = BONE.head;
  on.ball([0, 1.95, 1.12], [0.9, 0.78, 0.62], cow(h), n(28), n(18), 2.4); on.ball([0, 1.6, 1.68], [0.74, 0.36, 0.46], g(PINK, h), n(26), n(14), 2.5); for (const s of [1, -1]) on.ball([s * 0.27, 1.72, 2.08], [0.105, 0.13, 0.08], g("#a33a62", h), n(10), n(7));
  on.ball([0, 1.46, 1.66], [0.6, 0.2, 0.38], g("#7c1f3d", h, KIND.mouth), n(20), n(10), 2.6); on.ball([0, 1.33, 1.6], [0.62, 0.17, 0.42], g(ROSE, BONE.jaw), n(22), n(10), 2.5); on.ball([0, 1.43, 1.6], [0.52, 0.09, 0.34], g("#8e2546", BONE.jaw, KIND.mouth), n(18), n(6), 2.5);
  // Two front teeth below, as cows have them, and a long tongue.
  for (const s of [1, -1]) on.ball([s * 0.13, 1.52, 1.9], [0.12, 0.11, 0.06], g("#fffaf0", BONE.jaw), n(10), n(7), 3.4); on.ball([0, 1.47, 1.86], [0.25, 0.06, 0.36], g("#ff7fa4", BONE.tongue), n(14), n(8), 2.3);
  EYES.forEach((e, i) => { on.ball(e, [EYE_R, EYE_R * 1.12, EYE_R], g("#ffffff", h, KIND.eye, i, PINK), n(20), n(14)); on.ball([e[0], 2.68, 1.7], [0.24, 0.065, 0.08], g(DARK, i ? BONE.browR : BONE.browL), n(12), n(6), 2.6); });
  for (const s of [1, -1]) {
    on.roll([[s * 0.5, 2.5, 1.0], [s * 0.82, 2.72, 1.0], [s * 0.9, 3.05, 1.05]], (k) => 0.15 * (1 - 0.72 * k), g(HORN, h), n(9), n(9)); const ear = s > 0 ? BONE.earL : BONE.earR, droop = (v: { x: number; y: number }) => { v.y -= 0.18 * (v.x * s + 0.46) ** 2; };
    on.ball([s * 1.12, 2.1, 1.1], [0.46, 0.2, 0.12], cow(ear), n(16), n(10), 2, droop); on.ball([s * 1.14, 2.09, 1.19], [0.32, 0.12, 0.07], g(PINK, ear), n(12), n(7), 2, droop);
  }
  // The board: a frame, and the four pictures in the same place. The shader shows one of them.
  on.roll([[0, 2.5, 1.0], [0, 2.75, 1.1]], () => 0.07, g(GOLD, h, KIND.gold), 2, n(7)); on.place(put(...BOARD)); on.cut(round(0.46, low ? 20 : 30), 0.2, g(GOLD, h), 0.05); on.cut(round(0.39, low ? 20 : 30), 0.24, g(MILK, h, KIND.glow, 50), 0.02, false);
  WORDS.forEach((w, i) => on.cut(scaled(w.cut, 0.58), 0.34, g(w.color, h, KIND.picture, i), 0.03, false)); on.place();
  // Three horns to blow: trumpets of gold with a colored mouth.
  HORNS.forEach(([x, y, z], i) => {
    const bone = BONE.horn0 + i, tall = i === 2 ? 1.25 : 0.95; on.place(put(x, y, z, 0, 1, 0.42, -x * 0.35)); on.wheel([0, 0, 0], [[0.15, 0], [0.16, 0.08], [0.07, 0.12], [0.075, tall * 0.55], [0.12, tall * 0.78], [0.24, tall * 0.94], [0.39, tall], [0.41, tall + 0.03], [0.41, tall + 0.03], [0.37, tall + 0.02]], g(GOLD, bone, KIND.gold), n(18));
    on.wheel([0, 0, 0], [[0.38, tall + 0.02], [0.2, tall - 0.1], [0.06, tall - 0.3], [0.001, tall - 0.3]], g([ROSE, TEAL, "#7a56d6"][i], bone), n(18)); on.ball([0, 0.3, 0.13], [0.06, 0.05, 0.12], g(TEAL, bone), n(8), n(5)); on.place();
  });
  // Legs of a cow, wheels of a bus.
  LEG.forEach(([x, y, z], i) => {
    const s = Math.sign(x), leg = BONE.legFL + i, wheel = BONE.wheelFL + i; on.roll([[x * 0.9, y + 0.1, z], [x, 0.7, z], [x, HUB, z]], (k) => 0.27 - 0.08 * k, cow(leg), n(8), n(10));
    on.place(put(x + s * 0.02, HUB, z, 0, 1, 0, -s * Math.PI / 2)); on.wheel([0, 0, 0], [[0.2, -0.17], [0.31, -0.17], [HUB, -0.1], [HUB, 0.1], [0.31, 0.17], [0.23, 0.17]], g(DARK, wheel), n(20)); on.wheel([0, 0, 0], [[0.25, 0.13], [0.23, 0.19], [0.1, 0.17], [0.09, 0.23], [0.001, 0.25]], g(GOLD, wheel, KIND.gold), n(14));
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2; on.ball([Math.sin(a) * 0.16, 0.2, Math.cos(a) * 0.16], [0.035, 0.03, 0.035], g(ROSE, wheel), 6, 4); } on.place();
  });
  on.roll([[0, 1.75, -1.9], [0, 1.95, -2.25], [0.05, 1.6, -2.5], [0, 1.15, -2.5]], () => 0.055, cow(BONE.tail), n(12), n(6)); on.ball([0, 1.0, -2.5], [0.13, 0.24, 0.13], g(BLUE, BONE.tail), n(10), n(8));
  return on.done();
}
