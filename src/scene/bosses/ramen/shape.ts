/**
 * Slurp: a porcelain bowl as big as a car on two chopsticks in wooden sandals, with noodles for hair and arms, an egg and a slice of fish cake as hair clips and a sheet of seaweed as a comb.
 * The front looks to +z, he stands on y 0, and everything is in meters at size 1. Each piece belongs to one bone. `BONES` gives where a bone turns and which bone carries it.
 */
import type { BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { Bench } from "../../worlds/noodlebar/bench.ts";
import { FOOD } from "../../worlds/noodlebar/foods.ts";
import { MADE } from "../../worlds/noodlebar/lacquer.ts";
import { type Glaze, put } from "../../worlds/songland/kiln.ts";

type Bone = { up: number; at: V3 };
const names = ["all", "bowl", "mouth", "browL", "browR", "legL", "legR", "footL", "footR", "armL", "armR", "spoon", "hairF", "hairL", "hairR", "hairB", "top"] as const;
export type BoneName = (typeof names)[number];
/** Where the chopsticks go into the bowl. */
export const HIP = 1.62;
const LEG = 0.52, ARM: V3 = [1.38, 2.3, 0.15], RIM = 3;
const AT: Record<BoneName, [BoneName | "", V3]> = {
  all: ["", [0, 0, 0]], bowl: ["all", [0, HIP, 0]], mouth: ["bowl", [0, 2.02, 1.1]], browL: ["bowl", [0.44, 2.84, 1.4]], browR: ["bowl", [-0.44, 2.84, 1.4]],
  legL: ["all", [LEG, HIP, 0]], legR: ["all", [-LEG, HIP, 0]], footL: ["legL", [LEG, 0.2, 0]], footR: ["legR", [-LEG, 0.2, 0]], armL: ["bowl", ARM], armR: ["bowl", [-ARM[0], ARM[1], ARM[2]]], spoon: ["armR", [-2.1, 1.75, 0.75]],
  hairF: ["bowl", [0, RIM, 1.3]], hairL: ["bowl", [1.35, RIM, 0]], hairR: ["bowl", [-1.35, RIM, 0]], hairB: ["bowl", [0, RIM, -1.3]], top: ["bowl", [0, RIM, 0]],
};
export const BONE = Object.fromEntries(names.map((n, i) => [n, i])) as Record<BoneName, number>;
export const BONES: Bone[] = names.map((n) => ({ up: AT[n][0] === "" ? -1 : BONE[AT[n][0] as BoneName], at: AT[n][1] }));
export const EYES: V3[] = [[0.43, 2.47, 1.24], [-0.43, 2.47, 1.24]];
export const EYE_R = 0.36;

const MILK = "#fbf3e2", BLUE = "#2b56b0", GOLD = "#e8b13e", RED = "#b93028", DARK = "#2c161c", NOODLE = "#ffd97a", WOOD = "#c78a4e";
/** The outside of the bowl from its foot to its rim: radius and height. */
const SIDE: [number, number][] = [[0.5, 1.4], [0.62, 1.44], [0.62, 1.6], [0.62, 1.6], [0.95, 1.7], [1.26, 1.98], [1.42, 2.32], [1.49, 2.7], [1.52, RIM], [1.52, RIM], [1.46, RIM + 0.05], [1.4, RIM - 0.02], [1.34, RIM - 0.25]];
export function ramen(low: boolean): BufferGeometry {
  const on = new Bench(), n = (k: number) => Math.max(low ? 5 : 6, Math.round(k * (low ? 0.55 : 1))), b = BONE, g = (color: string, bone: number, kind = 0, free = 0, over?: string): Glaze => ({ color, bone, kind, free, ...(over && { over }) });
  // The bowl, with a blue band of waves below its rim and a gold line on each side of it.
  on.wheel([0, 0, 0], SIDE, g(MILK, b.bowl, MADE.china), n(44), (k) => (k > 0.68 && k < 0.8 ? 0.4 : 0)); on.wheel([0, 0, 0], [[1.499, 2.72], [1.512, 2.72], [1.535, 2.95], [1.52, 2.95]], g(BLUE, b.bowl, MADE.china), n(44)); for (const [r, y] of [[1.505, 2.69], [1.545, 2.97]]) on.wheel([0, 0, 0], [[r, y - 0.02], [r + 0.02, y], [r, y + 0.02]], g(GOLD, b.bowl, MADE.gold), n(44));
  const waves = low ? 14 : 22; for (let i = 0; i < waves; i++) { const a = ((i + 0.5) / waves) * Math.PI * 2; on.ball([Math.sin(a) * 1.515, 2.79, Math.cos(a) * 1.515], [0.1, 0.09, 0.1], g(MILK, b.bowl, MADE.china), 6, 4); }
  on.wheel([0, 0, 0], [[0.63, 1.46], [0.66, 1.49], [0.66, 1.55], [0.63, 1.58]], g(BLUE, b.bowl, MADE.china), n(28));
  // The noodles that fill it to the brim.
  on.ball([0, RIM - 0.02, 0], [1.38, 0.32, 1.38], g(NOODLE, b.top, MADE.noodle, 1), n(30), n(10));
  // The face: round eyes at the edge, two rosy cheeks, and a mouth that can be as wide as the bowl.
  EYES.forEach((e, i) => on.ball(e, [EYE_R, EYE_R * 1.1, EYE_R * 0.8], g("#ffffff", b.bowl, MADE.eye, i, MILK), n(22), n(14))); for (const s of [1, -1]) { on.ball([s * 0.92, 2.1, 0.98], [0.2, 0.13, 0.1], g("#f7a08c", b.bowl, MADE.food), n(12), n(6)); on.ball([s * 0.44, 2.86, 1.42], [0.27, 0.07, 0.09], g(DARK, s > 0 ? b.browL : b.browR), n(12), n(6), 2.6); }
  on.ball([0, 2.02, 1.12], [0.52, 0.3, 0.24], g("#5e1420", b.mouth, MADE.mouth), n(22), n(10), 2.2); on.roll(Array.from({ length: 16 }, (_, i): V3 => { const a = (i / 16) * Math.PI * 2; return [Math.cos(a) * 0.52, 2.02 + Math.sin(a) * 0.3, 1.24 + 0.1 * Math.cos(a * 2) * -0.6]; }), () => 0.055, g("#e07a5e", b.mouth, MADE.food), n(28), 6, true); on.ball([0, 1.86, 1.28], [0.3, 0.12, 0.13], g("#f0708a", b.mouth, MADE.food), n(14), n(7)); for (const s of [1, -1]) on.ball([s * 0.14, 2.24, 1.32], [0.12, 0.09, 0.05], g("#fffaf0", b.mouth), n(8), n(5), 3.4);
  // Two legs of red lacquer with gold rings, and sandals with two teeth.
  for (const s of [1, -1]) {
    const leg = s > 0 ? b.legL : b.legR, foot = s > 0 ? b.footL : b.footR, x = s * LEG; on.wheel([x, 0, 0], [[0.075, 0.2], [0.1, 0.6], [0.15, 1.7]], g(RED, leg), n(10)); for (const y of [1.2, 1.3]) on.wheel([x, 0, 0], [[0.125, y - 0.03], [0.15, y], [0.128, y + 0.03]], g(GOLD, leg, MADE.gold), n(10));
    on.board(x, 0.2, 0.42, 0.52, 0.1, 0.04, g(WOOD, foot, MADE.wood)); on.ball([x, 0.2, 0.08], [0.28, 0.07, 0.46], g(WOOD, foot, MADE.wood), n(14), n(5), 4); for (const z of [0.3, -0.14]) on.ball([x, 0.08, z], [0.26, 0.09, 0.06], g(DARK, foot), n(8), 4, 5); for (const q of [1, -1]) on.roll([[x, 0.28, 0.32], [x + q * 0.13, 0.36, 0.14], [x + q * 0.22, 0.24, -0.08]], () => 0.045, g(RED, foot, MADE.cloth), n(7), 5);
    // Arms are three noodles each, and end in a loose knot.
    const arm = s > 0 ? b.armL : b.armR; for (const [q, w] of [[0, 0], [0.1, 0.07], [-0.09, 0.09]]) on.roll([[s * ARM[0], ARM[1] + q, ARM[2]], [s * (1.75 + w), 2.02 + q, 0.35 + w], [s * 2.0, 1.75 + q * 0.6, 0.62], [s * 2.1, 1.75 + q, 0.75]], () => 0.085, g(NOODLE, arm, MADE.noodle), n(10), n(6)); on.ball([s * 2.12, 1.76, 0.78], [0.23, 0.2, 0.22], g("#ffe6a0", arm, MADE.noodle), n(12), n(8));
  }
  // His spoon, white and blue.
  on.within(put(-2.12, 1.76, 0.78, 0, 1, -0.35), () => { on.roll([[0, -0.2, 0], [0, 0.55, 0.02]], () => 0.07, g(MILK, b.spoon, MADE.china), 2, n(8)); on.ball([0, 0.82, 0.05], [0.27, 0.36, 0.12], g(MILK, b.spoon, MADE.china), n(14), n(8)); on.ball([0, 0.84, 0.11], [0.19, 0.27, 0.09], g(BLUE, b.spoon, MADE.china), n(12), n(6)); });
  // Hair: noodles come out of the middle, go over the rim and hang down, short over the face and long at the sides.
  const strands = low ? 22 : 34; for (let i = 0; i < strands; i++) {
    const a = ((i + 0.5) / strands) * Math.PI * 2, w = Math.atan2(Math.sin(a), Math.cos(a)), front = Math.abs(w) < 0.72, bone = front ? b.hairF : Math.abs(w) > 2.3 ? b.hairB : w > 0 ? b.hairL : b.hairR, own = Math.abs(Math.sin(i * 12.9)), long = front ? 0.16 + 0.12 * own + 0.34 * Math.max(0, Math.abs(w) - 0.45) : Math.abs(w) > 2.3 ? 0.75 + 0.5 * own : 0.85 + 0.7 * own, x = Math.sin(a), z = Math.cos(a), part = front ? Math.sign(w) * 0.16 : 0;
    on.roll([[x * 0.75, RIM + 0.24, z * 0.75], [x * 1.3, RIM + 0.26 + 0.05 * own, z * 1.3], [x * 1.62 + part * 0.4, RIM + 0.02, z * 1.62], [x * 1.66 + part, RIM - long * 0.55, z * 1.66], [x * (1.6 + 0.1 * own) + part, RIM - long, z * (1.6 + 0.1 * own)]], (k) => 0.092 - 0.022 * k, g(i % 3 ? NOODLE : "#ffe9ad", bone, MADE.noodle), n(12), low ? 4 : 6);
  }
  // On top: a sheet of seaweed, half an egg, a slice of fish cake, rings of green onion.
  for (const [x, z, tip, h] of [[0.12, -0.55, 0.12, 1.3], [-0.42, -0.62, -0.2, 1.05]]) on.within(put(x, RIM + 0.1, z, 0.1, 1, -0.12, -tip), () => on.ball([0, h / 2, 0], [0.42, h / 2, 0.05], g("#1c4636", b.top, MADE.wood), n(12), n(6), 6));
  on.within(put(0.68, RIM + 0.02, 0.35, 0.45, 0.62, -0.5, -0.32), () => FOOD.egg(on, { bone: b.top }, n)); on.within(put(-0.66, RIM + 0.02, 0.42, -0.4, 0.62, -0.5, 0.35), () => FOOD.fish(on, { bone: b.top }, n));
  for (const [x, z] of [[0.1, 0.75], [-0.15, 0.35], [0.3, -0.05], [-0.7, -0.2], [0.85, -0.3]]) on.roll(Array.from({ length: 6 }, (_, i): V3 => { const a = (i / 6) * Math.PI * 2; return [x + Math.sin(a) * 0.12, RIM + 0.32 - 0.16 * (x * x + z * z), z + Math.cos(a) * 0.12]; }), () => 0.045, g("#58bd4b", b.top, MADE.food), n(10), 5, true);
  return on.done();
}
/** The soup that he slops: a thick stream of `rings` rings from 0 to 1 along y, and the puddle where it lands (free 1). */
export function stream(low: boolean): BufferGeometry {
  const on = new Bench(), rings = low ? 12 : 22; on.wheel([0, 0, 0], Array.from({ length: rings + 1 }, (_, i): [number, number] => [1, i / rings]), { color: "#f0a13a", kind: MADE.soup }, low ? 8 : 12); on.wheel([0, 0, 0], [[1, 0], [0.92, 0.05], [0.5, 0.07], [0.001, 0.07]], { color: "#e8952f", kind: MADE.soup, free: 1 }, low ? 18 : 30); return on.done();
}
