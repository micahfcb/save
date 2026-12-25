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

/** Claws on the hips. */
const akimbo: Pose = { arms: [-4, 52, 0], fores: [16, -92, 0], hands: [0, -10, 0] };
/** Snaps both claws in front of him. */
const snap = (k: number): Pose => ({ ...still, arms: [96 + 8 * k, 30, 0], fores: [40 + 12 * k, -10 - 10 * k, 0], chest: [-6 - 2 * k, 0, 0], head: [-8 * k, 0, 0], jaw: [-2 + 28 * k, 0, 0], gripOL: [0, 0, 30 * k], gripIL: [0, 0, -30 * k], gripOR: [0, 0, -30 * k], gripIR: [0, 0, 30 * k] });
/** Before the shot: bent over the lane, the head pulled back like the string of a bow, the mouth open. k: how tight. */
const taut = (k: number): Pose => ({ hips: [12 * k, 0, 0], "hips at": [0, -0.10 * k, -0.14 * k], chest: [-20 + 26 * k, 0, 0], head: [-6 * k, 0, 0], "head at": [0, -0.08, -0.12 - 0.22 * k], jaw: [6 + 18 * k, 0, 0], arms: [-34 * k, 40, 0], fores: [30, 0, 0], legL: [16 * k, 9, 0], legR: [-14 * k, 9, 0], feet: [0, -6, 8], size: [1.07, 0.96, 1.05] });
/** Empty: the spring has run down, all hangs, only the bellows go. */
const limp = (k: number, s = 0): Pose => ({ hips: [12, 0, s * 2], "hips at": [0, -0.16 - 0.03 * k, 0], chest: [16 - 7 * k, 0, s * 3], head: [16 - 5 * k, s * 6, s * 7], "head at": [0, -0.10 + 0.05 * k, 0.12], jaw: [13 + 9 * k, 0, 0], arms: [30, 5, 0], fores: [6, 0, 0], hands: [10, 0, 0], legs: [-10, 8, 0], feet: [6, -8, 10], hat: [4, 0, s * 6], size: [1 + 0.035 * k, 0.97 + 0.02 * k, 1 + 0.05 * k] });
/** One push of the volcano. The body is a bellows: down (k 1), and the hat jumps (k 0). */
const push = (k: number, s: number): Pose => ({ hips: [-2, 0, 0], "hips at": [0, -0.22 * k + 0.05, 0], chest: [2, 0, s * 3], head: [3, 0, s * -3], "head at": [0, -0.10 * k + 0.12, 0], jaw: [-3, 0, 0], arms: [16, 30 + 44 * (1 - k), 0], fores: [90 - 60 * (1 - k), 10, 0], legs: [0, 14, 0], feet: [0, -14, 0], "hat at": [0, 0.22 * (1 - k), 0], hat: [0, 0, s * 5 * k], size: [1 + 0.10 * k, 1.03 - 0.12 * k, 1 + 0.10 * k] });
/** Both claws at one leg, and the glue does not give way. */
const tug = (s: 1 | -1, k: number): Pose => ({ hips: [10, 0, s * -10 * k], "hips at": [s * -0.10 * k, -0.06 + 0.12 * k, 0], chest: [16, s * 8, s * -7 * k], head: [10, s * 12, s * 10 * k], "head at": [0, 0.10 * k, 0.06], jaw: [4 + 10 * k, 0, 0], arms: [40, 4, 0], fores: [20 + 26 * k, -14, 0], legs: [-6, 8 + 5 * k, 0], feet: [4, -8, 10], size: [1 - 0.04 * k, 1 + 0.07 * k, 1 - 0.04 * k] });
/** Pleased with himself. */
const nod = (k: number, s: number): Pose => ({ ...still, ...akimbo, chest: [-6 - 4 * k, 0, 0], head: [-4 - 6 * k, 0, s * 6], jaw: [-2 + 24 * k, 0, 0], "head at": [0, -0.05 + 0.13 * k, 0] });
const peer = (k: number, s: number): Pose => ({ hips: [10 + 3 * k, 0, 0], chest: [8 + 2 * k, 0, 0], head: [6 + 4 * k, 0, s * 16], "head at": [0, 0.06 + 0.04 * k, 0.20 + 0.06 * k], jaw: [3 + 2 * k, 0, 0], arms: [-14 - 4 * k, 18, 0], fores: [34, 0, 0], legs: [-8 - 2 * k, 5, 0] });

export const MOVES: Record<string, Move> = {
  /** Dropped into the box from above (the fall itself is in robot.ts). He lands at 0.45 s, the spring throws him up again, and he snaps both claws. */
  rise: { keys: [
    [0, { arms: [150, 30, 0], legs: [10, 20, 0], feet: [30, 0, 0], jaw: [26, 0, 0], "head at": [0, 0.24, 0], "hat at": [0, 0.2, 0], size: [0.92, 1.12, 0.92] }],
    [0.42, { arms: [160, 30, 0], legs: [10, 20, 0], feet: [30, 0, 0], jaw: [30, 0, 0], "head at": [0, 0.28, 0], "hat at": [0, 0.3, 0], size: [0.90, 1.14, 0.90] }],
    [0.46, { hips: [18, 0, 0], "hips at": [0, -0.3, 0], head: [16, 0, 0], "head at": [0, -0.22, 0.1], jaw: [-3, 0, 0], arms: [20, 70, 0], fores: [50, 0, 0], legs: [-16, 18, 0], feet: [0, -18, 14], "hat at": [0, 0.42, 0], size: [1.2, 0.74, 1.2] }],
    [0.6, { hips: [8, 0, 0], "hips at": [0, -0.2, 0], head: [10, 0, 0], "head at": [0, -0.16, 0.05], arms: [16, 50, 0], fores: [40, 0, 0], legs: [-8, 14, 0], feet: [0, -14, 8], "hat at": [0, -0.02, 0], hat: [0, 0, 8], size: [1.12, 0.84, 1.12] }],
    [0.76, { "head at": [0, 0.42, 0], head: [-10, 0, 8], jaw: [24, 0, 0], arms: [60, 60, 0], "hat at": [0, 0.2, 0], hat: [0, 0, -8], size: [0.92, 1.1, 0.92] }],
    [0.92, { "head at": [0, -0.08, 0], head: [6, 0, -6], arms: [20, 30, 0], size: [1.03, 0.97, 1.03] }], [1.05, snap(0)], [1.14, snap(1)], [1.24, snap(0)], [1.34, snap(1)], [1.6, still]] },
  /** The entrance, after his shot: he claps with his jaw and is pleased with himself. */
  proud: { keys: [[0, nod(1, 1)], [0.17, nod(0, 1)], [0.34, nod(1, -1)], [0.51, nod(0, -1)]], loop: 0.68 },
  /** Something rolls toward him. He bends down to it and tilts his head from side to side. */
  puzzled: { keys: [[0, peer(0, 1)], [0.5, peer(1, 1)], [0.62, peer(0, -1)], [1.12, peer(1, -1)]], loop: 1.24 },
  /** Too late to step aside. */
  alarm: { keys: [[0, { hips: [-8, 0, 0], chest: [-8, 0, 0], head: [16, 0, 0], "head at": [0, 0.34, -0.06], jaw: [30, 0, 0], arms: [64, 60, 0], fores: [50, 0, 0], legL: [14, 6, 0], "footL at": [0, 0.1, 0.1], "hat at": [0, 0.16, 0] }], [0.12, { hips: [-10, 0, 0], chest: [-8, 0, 0], head: [18, 0, 0], "head at": [0, 0.30, -0.06], jaw: [26, 0, 0], arms: [80, 60, 0], fores: [40, 0, 0], legR: [14, 6, 0], "footR at": [0, 0.1, 0.1], "hat at": [0, 0.1, 0] }]], loop: 0.24 },
  /** The lump has hit his foot: he hops on the other one, rows with his arms, and comes to rest slowly. */
  bumped: { keys: [
    [0, { hips: [16, 0, 6], chest: [10, 0, 4], head: [-22, 0, 10], "head at": [0, 0.30, 0.10], jaw: [34, 0, 0], legL: [62, 6, 0], footL: [20, 0, 0], arms: [90, 60, 0], fores: [20, 0, 0], "hat at": [0, 0.4, 0], hat: [0, 0, 14], size: [1.08, 0.92, 1.08] }],
    [0.15, { hips: [-6, 0, 12], "hips at": [-0.1, 0.22, 0], chest: [6, 0, 8], head: [16, 0, -14], "head at": [0, 0.04, 0.16], jaw: [20, 0, 0], legL: [70, 4, 0], legR: [-4, 4, 0], armL: [130, 50, 0], armR: [-30, 60, 0], fores: [20, 0, 0], hat: [0, 0, -10], size: [0.95, 1.06, 0.95] }],
    [0.3, { hips: [2, 0, 12], "hips at": [-0.1, -0.06, 0], chest: [8, 0, 6], head: [8, 0, 16], "head at": [0, -0.08, 0.10], jaw: [12, 0, 0], legL: [60, 4, 0], legR: [-6, 4, 0], armL: [-30, 60, 0], armR: [130, 50, 0], fores: [20, 0, 0], hat: [0, 0, 8], size: [1.06, 0.93, 1.06] }],
    [0.44, { hips: [-4, 0, 12], "hips at": [-0.1, 0.18, 0], chest: [6, 0, 8], head: [14, 0, -12], "head at": [0, 0.08, 0.14], jaw: [20, 0, 0], legL: [66, 4, 0], legR: [-4, 4, 0], armL: [130, 50, 0], armR: [-30, 60, 0], fores: [20, 0, 0], hat: [0, 0, -8] }],
    [0.6, { ...swim(1), hips: [2, 0, 8], legs: [0, 10, 0] }], [0.84, { ...swim(-1), hips: [2, 0, -8], legs: [0, 10, 0] }], [1.08, { ...swim(1), hips: [2, 0, 5], head: [4, 6, 12] }],
    [1.24, { ...still, head: [0, 26, 0], jaw: [6, 0, 0] }], [1.33, { ...still, head: [0, -26, 0], jaw: [6, 0, 0] }], [1.42, { ...still, head: [0, 18, 0] }], [1.6, still]] },
  aim: { share: true, keys: [[0, full(1.2)], [0.18, taut(0.55)], [0.5, taut(0.8)], [0.6, { ...taut(0.7), "head at": [0, 0.04, -0.1], jaw: [30, 0, 0] }], [0.7, taut(1)], [0.88, taut(1.1)], [1, taut(1.35)]] },
  rest: { keys: [[0, limp(0, 0)], [0.5, limp(1, 1)], [1.0, limp(0, 0)], [1.5, limp(1, -1)]], loop: 2 },
  /** Down and up, down and up, and three balls fly at 0.45, 0.55 and 0.65 of the act. */
  erupt: { share: true, keys: [[0, still], [0.12, push(0.6, 0)], [0.2, push(0.3, 1)], [0.28, push(0.9, -1)], [0.36, push(1.2, 0)], [0.44, push(1.35, 1)], [0.45, push(0, 0)], [0.5, push(1.1, -1)], [0.55, push(0, 0)], [0.6, push(1.1, 1)], [0.65, push(0, 0)], [0.74, push(0.8, 0)], [0.82, nod(1, 0)], [0.9, nod(0, 0)], [1, still]] },
  stuck: { keys: [[0, tug(1, 0)], [0.25, tug(1, 1)], [0.42, tug(1, 1.15)], [0.5, tug(-1, 0)], [0.75, tug(-1, 1)], [0.92, tug(-1, 1.15)]], loop: 1 },
  /** Thin between two bars, then out like a cork, and a landing on both feet. */
  slip: { share: true, keys: [[0, { arms: [150, 6, 0], fores: [10, 0, 0], jaw: [4, 0, 0], legs: [0, -4, 0], size: [0.78, 1.16, 0.86] }], [0.2, { arms: [160, 4, 0], fores: [6, 0, 0], hips: [0, 0, 8], head: [0, 0, -12], legs: [0, -5, 0], size: [0.62, 1.26, 0.8] }], [0.4, { arms: [164, 4, 0], fores: [6, 0, 0], hips: [0, 0, -8], head: [0, 0, 12], legs: [0, -5, 0], size: [0.6, 1.3, 0.8] }], [0.5, { arms: [60, 70, 0], legs: [30, 14, 0], feet: [30, 0, 0], jaw: [30, 0, 0], "head at": [0, 0.3, 0], "hat at": [0, 0.26, 0], size: [1.1, 1, 1.1] }], [0.72, { ...thud, legs: [-10, 14, 0], arms: [20, 60, 0], jaw: [4, 0, 0], "hat at": [0, 0.24, 0], size: [1.16, 0.80, 1.16] }], [0.86, nod(1, 0)], [1, still]] },
  /** A hit from the front: the head flies back on its spring, everything loose jumps. */
  hurt: { keys: [[0, { hips: [-14, 0, 0], chest: [-12, 0, 6], head: [-30, 0, -10], "head at": [0, 0.16, -0.38], jaw: [30, 0, 8], hat: [-24, 0, 14], "hat at": [0, 0.34, -0.12], arms: [58, 58, 0], fores: [30, 20, 0], legL: [40, 8, 0], legR: [16, 8, 0], feet: [-14, 0, 0], size: [1.1, 0.9, 0.94] }], [0.17, { hips: [-10, 0, 4], chest: [-8, 0, 0], head: [22, 0, 8], "head at": [0, 0.02, 0.26], jaw: [20, 0, -6], hat: [10, 0, -10], "hat at": [0, 0.14, 0.05], arms: [30, 44, 0], fores: [40, 10, 0], legs: [10, 8, 0] }], [0.34, { hips: [2, 0, -3], head: [-10, 0, -5], "head at": [0, 0.06, -0.12], jaw: [12, 0, 0], arms: [6, 26, 0], fores: [26, 6, 0] }], [0.5, { hips: [4, 0, 4], chest: [4, 0, 0], head: [8, 14, 10], "head at": [0, 0.04, 0.08], jaw: [10, 0, 0], arms: [16, 14, 0], fores: [14, 6, 0], hat: [0, 0, 8] }], [0.66, { ...still, head: [0, 26, 0], jaw: [6, 0, 0] }], [0.75, { ...still, head: [0, -26, 0], jaw: [6, 0, 0] }], [0.84, { ...still, head: [0, 18, 0] }], [1.0, { ...thud, head: [-6, 0, 0], jaw: [16, 0, 0] }], [1.2, still]] },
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
