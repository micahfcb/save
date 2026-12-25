/**
 * Key poses of the robot. How to read the numbers: ../../cast/skeleton.ts. Bones: hips chest head jaw hat key wick, legs feet, arms fores hands,
 * gripO and gripI (the two hooks of a claw), eyes, brows. The jaw opens with a lean above 0. "head at" pulls the spring of the neck.
 * `share`: the times are shares of the whole act.
 */
import type { Clip, Pose } from "../../cast/skeleton.ts";

export type Move = Clip & { share?: boolean };

/** Clockwork walks from one stiff leg to the other. */
const step = (s: 1 | -1): Pose => ({ hips: [0, s * 7, s * 8], chest: [2, s * -4, s * -3], head: [0, s * -5, s * -8], [s > 0 ? "footR at" : "footL at"]: [0, 0.16, 0.14], [s > 0 ? "legR" : "legL"]: [14, 0, 0], [s > 0 ? "armR" : "armL"]: [26, 8, 0], [s > 0 ? "armL" : "armR"]: [-22, 12, 0], fores: [24, 4, 0] });
const thud: Pose = { hips: [4, 0, 0], "head at": [0, -0.06, 0], jaw: [5, 0, 0], "hat at": [0, 0.05, 0], arms: [4, 16, 0], fores: [20, 8, 0], size: [1.02, 0.97, 1.02] };
const still: Pose = { hips: [2, 0, 0], arms: [6, 12, 0], fores: [20, 6, 0] };
/** Claws on his hips, belly out, chin up. He holds it in. */
const full = (k: number): Pose => ({ hips: [-10 * k, 0, 0], "hips at": [0, -0.08 * k, 0.06 * k], chest: [-14 * k, 0, 0], head: [-8 * k, 0, 0], "head at": [0, -0.14 * k, -0.06 * k], jaw: [-3, 0, 0], arms: [-10 * k, 52 * k, 0], fores: [16 * k, -92 * k, 0], hands: [0, -10 * k, 0], legs: [-10 * k, 9 * k, 0], feet: [0, -9 * k, 12 * k], size: [1 + 0.07 * k, 1 - 0.03 * k, 1 + 0.07 * k] });
/** Everything goes to the front: the head flies out on its spring, the arms fly back. */
const out: Pose = { hips: [16, 0, 0], chest: [12, 0, 0], head: [-24, 0, 0], "head at": [0, 0.12, 0.42], jaw: [40, 0, 0], armL: [-58, 48, 0], armR: [-58, 48, 0], fores: [14, 20, 0], gripOL: [0, 0, 24], gripIL: [0, 0, -24], gripOR: [0, 0, -24], gripIR: [0, 0, 24], legL: [38, 6, 0], legR: [-8, 6, 0], footL: [22, 0, 0], footR: [-24, 0, 0], "hips at": [0, -0.05, 0.1], "hat at": [0, 0.16, -0.05], hat: [-14, 0, 0], size: [0.96, 1.02, 1.08] };
/** The spring of the neck is loose, one eye hangs out, the hat has slipped. */
const swim = (s: 1 | -1): Pose => ({ hips: [4, 0, s * 7], "hips at": [0, -0.14, 0], chest: [6, 0, s * 5], head: [s * 6, s * 10, s * 20], "head at": [s * -0.22, 0.34, 0.05], jaw: [20, 0, s * 9], hat: [-6, 0, -20], "hat at": [0.16, 0.05, 0], "eyeL at": [0.02, -0.03, 0.20], "eyeR at": [0, 0.02, 0.09], armL: [s * 10, 16 + s * 8, 0], armR: [s * -10, 16 - s * 8, 0], fores: [6, 6, 0], legs: [4, 16, 0], feet: [0, -8, 24], brows: [0, 0, 0] });

/** Carried, flying, on his back: the spring still runs, so his legs go on walking in the air. */
const paddle = (s: 1 | -1, k = 1): Pose => ({ [s > 0 ? "legL" : "legR"]: [46 * k, 6, 0], [s > 0 ? "legR" : "legL"]: [-38 * k, 6, 0], feet: [10, 0, 0], armL: [s * 34 * k + 20, 50, 0], armR: [s * -34 * k + 20, 50, 0], fores: [30, 10, 0] });
/** On his back the key holds him up, like the foot of a photo frame. He turns around his heels. */
const flat = (deg: number, up = 0): Pose => { const a = (deg * Math.PI) / 180; return { root: [-deg, 0, 0], "root at": [0, 0.4 * Math.sin(a) + up, -0.4 + 0.4 * Math.cos(a)] }; };
const lie = (s: 1 | -1): Pose => ({ ...paddle(s, 0.8), ...flat(62 + s), chest: [6, 0, s * 4], head: [26, s * 8, s * 6], "head at": [0, 0.06, 0.04], jaw: [12, 0, 0], hat: [4, 0, s * 5] });
/** At the bars: both claws hold on to them, the chin is on the ledge. */
const bars = (tip: number, look: number, sink: number): Pose => ({ hips: [6, 0, 0], head: [10 + sink, look, tip], "head at": [0, -0.05 - sink * 0.006, 0.42], jaw: [2, 0, -tip * 0.3], arms: [86, 16, 0], fores: [24, -6, 0], hands: [-20, 0, 0], legs: [4, 6, 0], hat: [0, 0, -9], "hat at": [0.06, 0.02, 0] });
/** A bow, with both claws in front of the belly. */
const bow = (k: number): Pose => ({ hips: [10 * k, 0, 0], chest: [10 * k, 0, 0], head: [16 * k, 0, 7], "head at": [0, -0.04, 0.08], jaw: [7, 0, 0], arms: [30, 14, 0], fores: [58, -46, 0], legs: [-10 * k, -3, 0], hat: [10 * k, 0, 0], "hat at": [0, 0.05 * k, 0.04 * k] });

export const MOVES: Record<string, Move> = {
  /** A hit from the front: the head flies back on its spring, everything loose jumps. */
  hurt: { keys: [[0, { hips: [-14, 0, 0], chest: [-12, 0, 6], head: [-30, 0, -10], "head at": [0, 0.16, -0.38], jaw: [30, 0, 8], hat: [-24, 0, 14], "hat at": [0, 0.34, -0.12], arms: [58, 58, 0], fores: [30, 20, 0], legL: [40, 8, 0], legR: [16, 8, 0], feet: [-14, 0, 0], size: [1.1, 0.9, 0.94] }], [0.17, { hips: [-10, 0, 4], chest: [-8, 0, 0], head: [22, 0, 8], "head at": [0, 0.02, 0.26], jaw: [20, 0, -6], hat: [10, 0, -10], "hat at": [0, 0.14, 0.05], arms: [30, 44, 0], fores: [40, 10, 0], legs: [10, 8, 0] }], [0.34, { hips: [2, 0, -3], head: [-10, 0, -5], "head at": [0, 0.06, -0.12], jaw: [12, 0, 0], arms: [6, 26, 0], fores: [26, 6, 0] }], [0.6, still]] },
  /** He stands on his heels, rows with both arms, and goes over like a plank. */
  fall: { share: true, keys: [[0, { ...flat(8), head: [16, 0, 0], arms: [70, 30, 0], jaw: [16, 0, 0], legs: [8, 0, 0] }], [0.2, { ...flat(14), armL: [150, 30, 0], armR: [-30, 40, 0], head: [20, 0, 6], jaw: [22, 0, 0] }], [0.4, { ...flat(17), armL: [-30, 40, 0], armR: [150, 30, 0], head: [22, 0, -6], jaw: [22, 0, 0] }], [0.72, { ...flat(66), arms: [120, 50, 0], head: [-14, 0, 0], jaw: [30, 0, 0], "hat at": [0, 0.3, 0], legs: [30, 10, 0], size: [1.04, 0.96, 1] }], [0.84, { ...flat(54), arms: [60, 60, 0], head: [22, 0, 0], jaw: [10, 0, 0], legs: [50, 14, 0] }], [1, lie(1)]] },
  lying: { keys: [[0, lie(1)], [0.24, lie(-1)]], loop: 0.48 },
  /** Two swings, then the legs throw him up. */
  getup: { share: true, keys: [[0, lie(1)], [0.2, { ...flat(68), legs: [74, 8, 0], arms: [40, 50, 0], head: [30, 0, 0] }], [0.34, { ...flat(52), legs: [6, 8, 0], arms: [100, 30, 0], head: [10, 0, 0] }], [0.48, { ...flat(68), legs: [84, 8, 0], arms: [20, 60, 0], head: [34, 0, 0], jaw: [-3, 0, 0] }], [0.66, { ...flat(12, 0.6), legs: [16, 10, 0], feet: [30, 0, 0], arms: [120, 40, 0], size: [0.92, 1.12, 0.92] }], [0.78, { ...thud, hips: [12, 0, 0], legs: [-12, 6, 0], jaw: [14, 0, 0], size: [1.14, 0.82, 1.14] }], [0.9, { "head at": [0, 0.12, 0], arms: [10, 30, 0], size: [0.97, 1.05, 0.97] }], [1, still]] },
  carried: { keys: [[0, { ...paddle(1), head: [-8, 0, 12], jaw: [22, 0, 0] }], [0.11, { ...paddle(-1), head: [-8, 0, -12], jaw: [14, 0, 0] }]], loop: 0.22 },
  flying: { keys: [[0, { arms: [168, 24, 0], fores: [4, 0, 0], legs: [-8, 22, 0], feet: [40, 0, 0], head: [-12, 0, 0], "head at": [0, 0.2, 0], jaw: [34, 0, 0], "hat at": [0, 0.12, 0] }]] },
  jailed: { keys: [[0, bars(0, 0, 0)], [1.1, bars(7, 14, 4)], [2.2, bars(7, 14, 10)], [2.7, bars(0, 0, 0)], [3.6, bars(-7, -14, 5)], [4.4, bars(-7, -14, 10)]], loop: 5 },
  /** In the picture at the end he is not angry any more: one claw waves through the bars. */
  won: { keys: [[0, { ...bars(8, 0, 2), armL: [128, 6, 0], foreL: [20, 16, 0], jaw: [12, 0, 0] }], [0.25, { ...bars(-4, 0, 2), armL: [128, 6, 0], foreL: [20, -36, 0], jaw: [6, 0, 0] }]], loop: 0.5 },
  sorry: { keys: [[0, still], [0.25, bow(1.1)], [0.9, bow(1)], [1.3, { ...bow(0.55), head: [2, 0, 9] }], [2.0, bow(0.6)]] },
  still: { keys: [[0, still], [0.5, { ...still, "head at": [0, -0.03, 0], hips: [3, 0, 0] }]], loop: 1 },
  stroll: { keys: [[0, step(1)], [0.2, thud], [0.4, step(-1)], [0.6, thud]], loop: 0.8 },
  load: { share: true, keys: [[0, still], [0.12, { ...thud, hips: [14, 0, 0], head: [10, 0, 0], jaw: [16, 0, 0] }], [0.32, full(0.75)], [0.9, full(1.05)], [1, full(1.2)]] },
  shoot: { keys: [[0, out], [0.16, { ...out, "head at": [0, 0.1, 0.34], jaw: [34, 0, 0] }], [0.5, { ...thud, hips: [8, 0, 0], jaw: [18, 0, 0] }], [0.8, still]] },
  dizzy: { keys: [[0, swim(1)], [0.4, { ...swim(1), head: [16, 0, 0], "head at": [0, 0.22, 0.14] }], [0.8, swim(-1)], [1.2, { ...swim(-1), head: [-10, 0, 0], "head at": [0, 0.40, -0.12] }]], loop: 1.6 },
};
