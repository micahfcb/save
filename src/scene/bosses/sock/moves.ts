/**
 * Key poses of the sock. How to read the numbers: ../../cast/skeleton.ts. Bones: b1 to b5 up the leg, head, jaw, snout, tongue1 to tongue3,
 * eyes, lids ("lid size" y is how far it covers the button), brows, tuft, thread. All of them are [lean forward, turn left, tip left].
 * He never stops bending: a move begins in the cuff and arrives in the head a moment later.
 */
import type { Clip, Pose } from "../../cast/skeleton.ts";

export type Move = Clip & { share?: boolean };

/** The model looks up by 34 degrees, so that the wool under the chin is not squeezed. BOW brings it level again: a third in the neck, the rest in the head. */
const BOW = 34;
/** A bend that is spread over the leg. a: at the cuff, b: in the middle, c: at the neck. */
const bend = (a: number, b: number, c: number, tip = 0, back = 0): Pose => ({ b1: [a * 0.6, 0, tip * 0.6], b2: [a * 0.4, 0, tip * 0.4], b3: [b * 0.6, 0, (tip + back) * 0.2], b4: [b * 0.4, 0, back * 0.5], b5: [c + BOW / 3, 0, back * 0.5] });
/** He sways like a snake that hears music, with the mouth nearly shut. */
const sway = (s: number): Pose => ({ ...bend(-8, 14, 6, 9 * s, -13 * s), head: [BOW * 0.67 - 10, 6 * s, 5 * s], jaw: [-20, 0, 0], snout: [9, 0, 0], "tongue1 size": [0.8, 0.5, 0.62], tuft: [0, 0, -12 * s] });
/** Low and long to the front, the mouth as wide as a gate, the tongue on one side. */
const hungry = (k: number, s: number): Pose => ({ ...bend(-20, 40, 26, 3 * s, -4 * s), head: [BOW * 0.67 - 50 - 4 * k, 0, 5 * s], jaw: [30 + 8 * k, 0, 0], snout: [-22 - 6 * k, 0, 0], tongue1: [-3, 8, 0], tongue2: [2, 12, 5], tongue3: [34 + 12 * k, 8, 8], tuft: [-20, 0, 8 * s], size: [1.04, 0.97, 1.04] });
const gulp = (k: number, s: number): Pose => ({ ...bend(-4, -10, -12, 3 * s, -3 * s), head: [BOW * 0.67 - 46, 0, 6 * s], jaw: [-20, 0, 0], snout: [9, 0, 0], tongue1: [0, 0, 0], tongue2: [0, 0, 0], "tongue1 size": [0.8, 0.5, 0.6], tuft: [30, 0, 0], size: [0.94 - 0.03 * k, 1.08 + 0.05 * k, 0.94 - 0.03 * k] });
/** A wet sock over a chair: one bend to the side, and the head hangs from it. */
const sick = (s: number, k: number): Pose => ({ ...bend(-12, 10, 8, 40 * s, -62 * s), "b1 at": [0, -0.1, 0], head: [BOW * 0.67 - 14 + 7 * k, 6 * s, -30 * s], jaw: [4 + 12 * k, 0, 5 * s], snout: [2, 0, -4 * s], tongue1: [-3, 0, 0], tongue2: [4, 0, 8 * s], tongue3: [44, 0, 12 * s], eyeL: [8, -14, 0], "eyeL at": [0.12, -0.10, 0.10], eyeR: [-6, 12, 0], tuft: [10, 0, 40 * s], size: [1.08, 0.94, 1.08] });

export const MOVES: Record<string, Move> = {
  still: { keys: [[0, sway(1)], [0.7, { ...sway(0), size: [1.03, 0.97, 1.03] }], [1.4, sway(-1)], [2.1, { ...sway(0), size: [0.98, 1.02, 0.98] }]], loop: 2.8 },
  hungry: { keys: [[0, hungry(0, 1)], [0.25, hungry(1, 0)], [0.5, hungry(0, -1)], [0.75, hungry(1, 0)]], loop: 1 },
  swallow: { keys: [[0, { ...hungry(0, 0), jaw: [-20, 0, 0], snout: [8, 0, 0] }], [0.14, gulp(0, 1)], [0.42, gulp(1, -1)], [0.7, gulp(0, 1)], [1.0, gulp(1, -1)], [1.4, sway(0)]] },
  sick: { keys: [[0, sick(1, 0)], [0.5, sick(1, 1)], [1, sick(0.55, 0.4)], [1.5, sick(1, 0.2)]], loop: 2 },
};
