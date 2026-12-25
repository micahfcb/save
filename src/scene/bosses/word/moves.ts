/**
 * Key poses of the letters. How to read the numbers: ../../cast/skeleton.ts. Bones:
 *   B: base belly top, brows, eyes, feet. O: ring low high tongue1 tongue2, eyes, feet. S: hip c1 c2 c3 head tip tail, brows, eyes, feet.
 * On the bones of an S a tip above 0 opens the bow and one below 0 curls it.
 * `share`: the times are shares of the whole act.
 */
import type { Clip, Pose } from "../../cast/skeleton.ts";

export type Move = Clip & { share?: boolean };
type Moves = Record<string, Move>;
const drop = (still: Pose): Move => ({ keys: [[0, { size: [0.84, 1.24, 0.84], feet: [50, 0, 0] }], [0.44, { size: [0.8, 1.3, 0.8], feet: [60, 0, 0] }], [0.47, { size: [1.28, 0.6, 1.28] }], [0.62, { size: [0.9, 1.16, 0.9], at: [0, 0.12, 0] }], [0.78, { size: [1.06, 0.93, 1.06] }], [0.95, still]] });
/** The nose itches: a long breath in, a hop apart, and a landing together. */
const sneeze = (inn: Pose, out: Pose, still: Pose): Move => ({ keys: [[0, still], [0.4, { ...inn, size: [0.95, 1.06, 0.95] }], [0.66, { ...inn, size: [0.86, 1.2, 0.86] }], [0.76, { ...out, size: [1.16, 0.8, 1.16], feet: [40, 20, 0] }], [1.15, { ...out, size: [0.94, 1.1, 0.94], feet: [50, 30, 0] }], [1.78, { ...out, size: [0.96, 1.06, 0.96], feet: [10, 0, 0] }], [1.86, { size: [1.2, 0.72, 1.2] }], [2.02, { size: [0.94, 1.08, 0.94] }], [2.15, still]] });

/** Heavy and proud: belly forward, short steps, chin up. */
const proud: Pose = { base: [-4, 0, 0], belly: [-6, 0, 0], top: [8, 0, 0] };
const low1: Pose = { base: [12, 0, 4], belly: [12, 0, 0], top: [16, 0, 0], size: [1.08, 0.92, 1.1] }, low2: Pose = { base: [9, 0, 3], belly: [6, 0, 0], top: [10, 0, 0] };
const bull: Pose = { base: [14, 0, 5], belly: [16, 0, 0], top: [20, 0, 0] };
const stepR: Pose = { ...proud, base: [-6, 10, 10], "footR at": [0, 0.24, 0.12], footR: [26, 0, 0] }, stepL: Pose = { ...proud, base: [-6, -10, -10], "footL at": [0, 0.24, 0.12], footL: [26, 0, 0] }, thud: Pose = { ...proud, belly: [0, 0, 0], size: [1.05, 0.93, 1.05] };
export const B: Moves = {
  rise: drop(proud), sneeze: sneeze({ base: [-14, 0, 0], belly: [-12, 0, 0], top: [-10, 0, 0] }, { base: [16, 0, 12], belly: [20, 0, 0], top: [18, 0, 0] }, proud),
  march: { keys: [[0, stepR], [0.22, thud], [0.45, stepL], [0.67, thud]], loop: 0.9 },
  lift: { share: true, keys: [[0, { base: [8, 0, 0], belly: [10, 0, 0], size: [1.14, 0.8, 1.14] }], [0.3, { base: [-6, 0, 4], belly: [-10, 0, 0], top: [16, 0, 0], size: [0.92, 1.14, 0.92], feet: [40, 0, 0] }], [0.8, { base: [-10, 0, 6], belly: [-14, 0, 0], top: [22, 0, 0], size: [0.88, 1.22, 0.88], feet: [56, 0, 0] }], [1, { base: [-12, 0, 6], belly: [-16, 0, 0], top: [26, 0, 0], size: [0.96, 1.08, 0.96], feet: [56, 0, 0] }]] },
  stamp: { keys: [[0, { size: [0.86, 1.24, 0.86], base: [10, 0, 0], feet: [30, 0, 0] }], [0.2, { size: [1.02, 0.98, 1.02], base: [-8, 0, 0], "feet at": [0, 0.2, 0.1], feet: [-20, 0, 0] }], [0.38, { size: [0.82, 1.28, 0.82], base: [4, 0, 0], feet: [-10, 0, 0] }]] },
  rest: { keys: [[0, { size: [1.3, 0.62, 1.3], belly: [8, 0, 0] }], [0.14, { size: [0.94, 1.1, 0.94] }], [0.36, low1], [0.8, low2], [1.2, low1], [1.6, low2], [2.0, low1], [2.4, low2], [2.8, low1], [3.2, low2], [3.6, low1]] },
  shiver: { keys: [[0, { base: [6, 0, 4], top: [10, 8, 0], size: [1.08, 0.9, 1.08] }], [0.085, { base: [6, 0, -4], top: [10, -8, 0], size: [1.05, 0.93, 1.05] }]], loop: 0.17 },
  shake: { keys: [[0, { size: [0.9, 1.16, 0.9], base: [-10, 0, 0], top: [-10, 0, 0], feet: [30, 0, 0], at: [0, 0.3, 0] }], [0.16, { size: [1.2, 0.76, 1.2], base: [10, 0, 0] }], [0.34, { size: [0.96, 1.05, 0.96] }], [0.5, proud]] },
  stuck: { keys: [[0, { base: [0, 0, 14], belly: [0, 0, 8], top: [6, 0, 6], size: [0.92, 1.14, 0.92], "footR at": [0, 0.1, 0] }], [0.2, { base: [8, 0, 0], size: [1.1, 0.88, 1.1] }], [0.4, { base: [0, 0, -14], belly: [0, 0, -8], top: [6, 0, -6], size: [0.92, 1.14, 0.92], "footL at": [0, 0.1, 0] }], [0.6, { base: [8, 0, 0], size: [1.1, 0.88, 1.1] }]], loop: 0.8 },
  hop: { keys: [[0, { size: [0.8, 1.3, 0.8], base: [-20, 0, 14], feet: [50, 20, 0] }], [0.3, { size: [1.02, 0.98, 1.02], base: [16, 0, -10], feet: [60, 30, 0] }], [0.58, { size: [0.88, 1.18, 0.88], feet: [10, 0, 0] }]] },
  call: { keys: [[0, { size: [1.12, 0.84, 1.12], base: [10, 0, 0] }], [0.17, { size: [0.9, 1.14, 0.9], base: [14, 0, 0], feet: [50, 0, 0] }]], loop: 0.349 },
  stroll: { keys: [[0, stepR], [0.3, thud], [0.6, stepL], [0.9, thud]], loop: 1.2 },
  /** A bull: head low, one foot scrapes, twice, and then everything goes back. */
  puff: { share: true, keys: [[0, { base: [-10, 0, 0], size: [0.96, 1.08, 0.96] }], [0.16, { ...bull, "footR at": [0, 0.14, 0.3] }], [0.3, { ...bull, "footR at": [0, 0, -0.35], footR: [30, 0, 0] }], [0.44, { ...bull, "footR at": [0, 0.14, 0.3] }], [0.58, { ...bull, "footR at": [0, 0, -0.35], footR: [30, 0, 0] }], [0.74, { base: [-16, 0, 0], belly: [-14, 0, 0], top: [24, 0, 0], size: [1.1, 0.9, 1.1] }], [1, { base: [-24, 0, 0], belly: [-18, 0, 0], top: [32, 0, 0], size: [1.12, 0.86, 1.12] }]] },
  charge: { keys: [[0, { base: [26, 0, 5], belly: [14, 0, 0], top: [-10, 0, 0], size: [0.88, 0.98, 1.3], "footL at": [0, 0.1, 0.4], "footR at": [0, 0.24, -0.4], footR: [60, 0, 0] }], [0.09, { base: [26, 0, -5], belly: [14, 0, 0], top: [-10, 0, 0], size: [0.88, 0.94, 1.3], "footR at": [0, 0.1, 0.4], "footL at": [0, 0.24, -0.4], footL: [60, 0, 0] }]], loop: 0.18 },
  /** His face is in the wall, his feet paddle in the air. */
  wedged: { keys: [[0, { base: [24, 0, 6], belly: [6, 0, 0], top: [16, 0, 0], size: [0.94, 1.04, 1.1], "footL at": [0, 0.5, -0.4], "footR at": [0, 0.3, -0.5], feet: [80, 14, 0] }], [0.24, { base: [24, 0, -6], belly: [6, 0, 0], top: [16, 0, 0], "footL at": [0, 0.3, -0.5], "footR at": [0, 0.5, -0.4], feet: [80, 14, 0] }]], loop: 0.48 },
  /** Heels first. Then he is out of breath with his belly down. */
  skid: { keys: [[0, { base: [-30, 0, 0], belly: [-10, 0, 0], top: [20, 0, 0], "feet at": [0, 0.05, 0.5], feet: [-34, 10, 0] }], [0.32, { base: [-24, 0, 6], belly: [-10, 0, 0], top: [20, 0, 0], "feet at": [0, 0.04, 0.46], feet: [-30, 10, 0] }], [0.5, { base: [16, 0, 0], belly: [18, 0, 0], top: [22, 0, 0], size: [1.12, 0.86, 1.12] }], [0.8, { base: [12, 0, 0], belly: [10, 0, 0], top: [14, 0, 0] }], [1.1, { base: [16, 0, 0], belly: [18, 0, 0], top: [22, 0, 0], size: [1.12, 0.86, 1.12] }], [1.35, proud]] },
  dizzy: { keys: [[0, { base: [6, 0, 14], belly: [4, 0, 6], top: [2, 0, 12] }], [0.3, { base: [12, 0, 0], belly: [8, 0, 0], top: [14, 0, 0], size: [1.08, 0.92, 1.08] }], [0.6, { base: [6, 0, -14], belly: [4, 0, -6], top: [2, 0, -12] }], [0.9, { base: [-8, 0, 0], belly: [-4, 0, 0], top: [-8, 0, 0], size: [0.97, 1.04, 0.97] }]], loop: 1.2 },
  carried: { keys: [[0, { base: [0, 0, 6], top: [10, 0, 10], footL: [60, 20, 0], footR: [-20, 20, 0], "footL at": [0, 0.1, -0.2], "footR at": [0, 0.05, 0.2] }], [0.12, { base: [0, 0, -6], top: [10, 0, -10], footR: [60, 20, 0], footL: [-20, 20, 0], "footR at": [0, 0.1, -0.2], "footL at": [0, 0.05, 0.2] }]], loop: 0.24 },
  /** Turned away, he looks over his shoulder. */
  jailed: { keys: [[0, { base: [2, 24, 0], belly: [3, 0, 0], top: [4, -10, 0], size: [0.98, 1.03, 0.98] }], [0.9, { base: [2, 24, 0], belly: [7, 0, 0], top: [8, -10, 0], size: [1.05, 0.94, 1.05] }]], loop: 1.8 },
};

/** Jolly and a bit dizzy: he rocks, and his tongue is always late. */
const jolly: Pose = { ring: [0, 0, 5], tongue1: [0, 0, 6] };
const gone: Pose = { "feet size": [0.05, 0.05, 0.05], "feet at": [0, 0.5, 0], "eyeL at": [0.02, -0.26, 0], "eyeR at": [-0.02, -0.26, 0] };
const long: Pose = { "tongue1 size": [1.1, 1.25, 1] };
const pantA: Pose = { ...long, ring: [8, 0, 10], tongue1: [-14, 0, 0], tongue2: [-16, 0, 0] }, pantB: Pose = { ...long, ring: [6, 0, 0], tongue1: [-34, 0, 0], tongue2: [-24, 0, 0], "low at": [0, -0.05, 0] }, pantC: Pose = { ...pantA, ring: [8, 0, -10] };
export const O: Moves = {
  rise: drop(jolly), sneeze: sneeze({ ring: [-14, 0, 0], high: [-10, 0, 0], tongue1: [30, 0, 0], tongue2: [20, 0, 0] }, { ring: [10, 0, 14], tongue1: [-60, 0, 0], tongue2: [-30, 0, 0], "high at": [0, 0.12, 0] }, jolly),
  march: { keys: [[0, { ring: [0, 0, 12], tongue1: [0, 0, -14], tongue2: [0, 0, -20], "footR at": [0, 0.16, 0], footR: [20, 0, 0] }], [0.22, { size: [0.95, 1.07, 0.95] }], [0.45, { ring: [0, 0, -12], tongue1: [0, 0, 14], tongue2: [0, 0, 20], "footL at": [0, 0.16, 0], footL: [20, 0, 0] }], [0.67, { size: [0.95, 1.07, 0.95] }]], loop: 0.9 },
  lift: { share: true, keys: [[0, { size: [1.18, 0.78, 1.18] }], [0.3, { size: [0.88, 1.2, 0.88], ring: [0, 0, -8], tongue1: [-20, 0, 0], feet: [40, 0, 0] }], [0.8, { size: [0.84, 1.26, 0.84], ring: [-6, 0, 8], tongue1: [-40, 0, 0], tongue2: [-20, 0, 0], feet: [50, 0, 0], "high at": [0, 0.1, 0] }], [1, { size: [0.94, 1.1, 0.94], tongue1: [-50, 0, 0], tongue2: [-30, 0, 0], feet: [50, 0, 0] }]] },
  stamp: { keys: [[0, { size: [0.84, 1.26, 0.84], tongue1: [10, 0, 0] }], [0.2, { size: [1.04, 0.96, 1.04], ring: [0, 0, 20], tongue1: [-50, 0, 0], tongue2: [-50, 0, 0], "feet at": [0, 0.2, 0] }], [0.38, { size: [0.8, 1.3, 0.8], tongue1: [-90, 0, 0], tongue2: [-40, 0, 0] }]] },
  rest: { keys: [[0, { size: [1.36, 0.6, 1.3], tongue1: [-40, 0, 0] }], [0.14, { size: [0.88, 1.18, 0.88], tongue1: [20, 0, 0] }], [0.32, pantA], [0.62, pantB], [0.92, pantC], [1.22, pantB], [1.52, pantA], [1.9, pantB], [2.3, pantC], [2.7, pantB], [3.1, pantA]] },
  shiver: { keys: [[0, { ring: [0, 0, 6], size: [1.1, 0.9, 1.1], tongue1: [0, 0, 16] }], [0.085, { ring: [0, 0, -6], size: [1.04, 0.95, 1.04], tongue1: [0, 0, -16] }]], loop: 0.17 },
  shake: { keys: [[0, { size: [0.86, 1.2, 0.86], tongue1: [-70, 0, 0], tongue2: [-40, 0, 0], at: [0, 0.3, 0] }], [0.16, { size: [1.24, 0.74, 1.24] }], [0.34, { size: [0.94, 1.08, 0.94] }], [0.5, jolly]] },
  stuck: { keys: [[0, { ring: [0, 0, 18], size: [0.88, 1.18, 0.88], tongue1: [0, 0, -20] }], [0.2, { size: [1.16, 0.84, 1.16] }], [0.4, { ring: [0, 0, -18], size: [0.88, 1.18, 0.88], tongue1: [0, 0, 20] }], [0.6, { size: [1.16, 0.84, 1.16] }]], loop: 0.8 },
  hop: { keys: [[0, { size: [0.8, 1.3, 0.8], ring: [-10, 0, 20], tongue1: [-20, 0, 0], feet: [50, 20, 0] }], [0.3, { size: [1.06, 0.95, 1.06], ring: [10, 0, -20], tongue1: [-70, 0, 0], tongue2: [-30, 0, 0], feet: [60, 30, 0] }], [0.58, { size: [0.86, 1.2, 0.86] }]] },
  call: { keys: [[0, { size: [1.16, 0.8, 1.16], tongue1: [-30, 0, 0] }], [0.17, { size: [0.86, 1.2, 0.86], tongue1: [10, 0, 0], feet: [50, 0, 0] }]], loop: 0.349 },
  roll: { keys: [[0, { ...gone, tongue1: [-40, 0, 40], tongue2: [-10, 0, 30], "tongue1 size": [1, 1.3, 1], size: [0.98, 1.02, 0.92] }], [0.12, { ...gone, tongue1: [-30, 0, 56], tongue2: [-10, 0, 40], "tongue1 size": [1, 1.4, 1], size: [1.02, 0.98, 0.92] }]], loop: 0.24 },
  /** He has rolled himself sick: he turns on his feet like a coin that runs out. */
  wobble: { keys: [[0, { size: [1.12, 0.88, 1.05], ring: [0, 0, -16], tongue1: [0, 0, 30] }], [0.18, { size: [0.94, 1.08, 0.94], ring: [10, 14, 14], high: [0, 0, 8], tongue1: [-20, 0, -20] }], [0.38, { ring: [-8, 0, 0], tongue1: [-40, 0, 0] }], [0.58, { ring: [10, -14, -14], high: [0, 0, -8], tongue1: [-20, 0, 20] }], [0.78, { ring: [12, 0, 0], tongue1: [-10, 0, 0], size: [1.06, 0.94, 1.06] }]], loop: 0.95 },
  dizzy: { keys: [[0, { ...long, ring: [8, 0, 18], high: [0, 0, 10], tongue1: [-10, 0, -14], tongue2: [0, 0, -10] }], [0.25, { ...long, ring: [16, 0, 0], tongue1: [-30, 0, 0], size: [1.08, 0.92, 1.08] }], [0.5, { ...long, ring: [8, 0, -18], high: [0, 0, -10], tongue1: [-10, 0, 14], tongue2: [0, 0, 10] }], [0.75, { ...long, ring: [-10, 0, 0], tongue1: [-50, 0, 0] }]], loop: 1.0 },
  carried: { keys: [[0, { ring: [0, 0, 8], tongue1: [-70, 0, 20], tongue2: [-20, 0, 20], footL: [60, 0, 0], "footL at": [0, 0.1, -0.2], "footR at": [0, 0, 0.2] }], [0.14, { ring: [0, 0, -8], tongue1: [-50, 0, -20], tongue2: [-20, 0, -20], footR: [60, 0, 0], "footR at": [0, 0.1, -0.2], "footL at": [0, 0, 0.2] }]], loop: 0.28 },
  /** He does not mind much. He hums and rocks. */
  jailed: { keys: [[0, { ring: [8, 0, 10], tongue1: [0, 0, -10], "low at": [0, 0.08, 0] }], [0.7, { ring: [8, 0, -10], tongue1: [0, 0, 10], "low at": [0, 0.08, 0], size: [1.02, 0.97, 1.02] }]], loop: 1.4 },
};

/** Nervous: thin, never still, ready to roll up. */
const nervous: Pose = { hip: [0, 0, 4], c2: [0, 0, -4], head: [6, 0, 4] };
const sagA: Pose = { hip: [10, 0, 0], c1: [8, 0, -6], c3: [10, 0, 0], head: [22, 0, 0], size: [1.05, 0.93, 1.05] }, sagB: Pose = { hip: [6, 0, 0], c1: [4, 0, 0], c3: [6, 0, 0], head: [12, 0, 0] };
const knotA: Pose = { c1: [0, 14, -14], c2: [0, 14, -14], c3: [0, 10, -10], tail: [0, -20, 10], size: [0.94, 1.08, 0.94] }, knotB: Pose = { c1: [0, 18, -22], c2: [0, 14, -20], c3: [0, 10, -16], head: [14, 0, 0], tail: [0, -20, 16], size: [1.08, 0.9, 1.08] };
export const S: Moves = {
  rise: drop(nervous), sneeze: sneeze({ hip: [-12, 0, 0], c1: [-8, 0, 6], head: [-16, 0, 0] }, { hip: [14, 0, -10], c1: [0, 0, 10], c2: [0, 0, 10], head: [20, 0, 10] }, nervous),
  march: { keys: [[0, { hip: [0, 0, 10], c1: [0, 0, -8], c2: [0, 0, -6], head: [6, 0, 8], "footR at": [0, 0.14, 0.05], footR: [20, 0, 0] }], [0.22, { size: [0.96, 1.05, 0.96] }], [0.45, { hip: [0, 0, -10], c1: [0, 0, 8], c2: [0, 0, 6], head: [6, 0, -8], "footL at": [0, 0.14, 0.05], footL: [20, 0, 0] }], [0.67, { size: [0.96, 1.05, 0.96] }]], loop: 0.9 },
  lift: { share: true, keys: [[0, { size: [1.16, 0.78, 1.16], c1: [0, 0, -10], c2: [0, 0, -10] }], [0.3, { size: [0.9, 1.16, 0.9], c1: [0, 0, 8], c2: [0, 0, 8], feet: [40, 0, 0] }], [0.8, { size: [0.84, 1.26, 0.84], c1: [0, 0, 12], c2: [0, 0, 10], head: [20, 0, 0], feet: [50, 0, 0] }], [1, { size: [0.94, 1.1, 0.94], c1: [0, 0, 14], c2: [0, 0, 12], head: [24, 0, 0], feet: [50, 0, 0] }]] },
  stamp: { keys: [[0, { size: [0.84, 1.24, 0.84] }], [0.2, { size: [1.04, 0.96, 1.04], c1: [0, 0, -14], c2: [0, 0, -12], "feet at": [0, 0.2, 0] }], [0.38, { size: [0.8, 1.3, 0.8], c1: [0, 0, 10], c2: [0, 0, 8] }]] },
  rest: { keys: [[0, { size: [1.34, 0.58, 1.3] }], [0.14, { size: [0.9, 1.14, 0.9] }], [0.34, sagA], [0.7, sagB], [1.06, sagA], [1.42, sagB], [1.8, sagA], [2.3, sagB], [2.7, sagA], [3.1, sagB]] },
  shiver: { keys: [[0, { hip: [0, 0, 5], c1: [0, 0, -12], c2: [0, 0, -10], size: [1.08, 0.9, 1.08] }], [0.085, { hip: [0, 0, -5], c1: [0, 0, -6], c2: [0, 0, -14], size: [1.03, 0.95, 1.03] }]], loop: 0.17 },
  shake: { keys: [[0, { size: [0.86, 1.2, 0.86], c1: [0, 0, 14], c2: [0, 0, 14], at: [0, 0.3, 0] }], [0.16, { size: [1.22, 0.74, 1.22], c1: [0, 0, -12] }], [0.34, { size: [0.95, 1.06, 0.95] }], [0.5, nervous]] },
  stuck: { keys: [[0, { hip: [0, 0, 16], c1: [0, 0, 8], size: [0.9, 1.18, 0.9] }], [0.2, { size: [1.12, 0.86, 1.12], c1: [0, 0, -10] }], [0.4, { hip: [0, 0, -16], c1: [0, 0, 8], size: [0.9, 1.18, 0.9] }], [0.6, { size: [1.12, 0.86, 1.12], c1: [0, 0, -10] }]], loop: 0.8 },
  hop: { keys: [[0, { size: [0.8, 1.28, 0.8], c1: [0, 0, 16], c2: [0, 0, 12], feet: [50, 20, 0] }], [0.3, { size: [1.05, 0.95, 1.05], c1: [0, 0, -16], c2: [0, 0, -14], head: [0, 0, -14], feet: [60, 30, 0] }], [0.58, { size: [0.88, 1.18, 0.88], c1: [0, 0, 6] }]] },
  call: { keys: [[0, { size: [1.14, 0.8, 1.14], c1: [0, 0, -10] }], [0.17, { size: [0.88, 1.18, 0.88], c1: [0, 0, 10], feet: [50, 0, 0] }]], loop: 0.349 },
  /** Each looks at the other, then at the hero. */
  sway: { keys: [[0, { hip: [0, 0, 11], c1: [0, 0, -10], c2: [0, 0, -6], head: [6, -26, 10], "footR at": [0, 0.1, 0] }], [0.24, { size: [0.96, 1.06, 0.96], head: [4, 0, 0] }], [0.48, { hip: [0, 0, -11], c1: [0, 0, 10], c2: [0, 0, 6], head: [6, 26, -10], "footL at": [0, 0.1, 0] }], [0.72, { size: [0.96, 1.06, 0.96], head: [4, 0, 0] }]], loop: 0.96 },
  /** Rolled up like a spring, far back, trembling at the end. */
  curl: { share: true, keys: [[0, { size: [0.94, 1.1, 0.94], hip: [10, 0, 0] }], [0.25, { hip: [-14, 0, 0], c1: [-8, 0, -20], c2: [-6, 0, -22], c3: [0, 0, -22], head: [10, 0, -10], tail: [0, 0, 14], size: [1.12, 0.84, 1.12] }], [0.8, { hip: [-26, 0, 0], c1: [-12, 0, -28], c2: [-8, 0, -28], c3: [0, 0, -28], head: [20, 0, -14], tail: [0, 0, 20], size: [1.2, 0.72, 1.2] }], [1, { hip: [-32, 0, 0], c1: [-12, 0, -30], c2: [-8, 0, -30], c3: [0, 0, -30], head: [24, 0, -16], tail: [0, 0, 24], size: [1.24, 0.66, 1.24] }]] },
  /** Out he shoots, long and flat over the ground, and snaps back. */
  whip: { keys: [[0, { hip: [84, 0, 0], "hip size": [0.75, 5.2, 0.8], "hip at": [0, -0.85, 0.2], c1: [0, 0, 26], c2: [0, 0, 20], c3: [0, 0, 16] }], [0.1, { hip: [82, 0, 0], "hip size": [0.8, 4.8, 0.8], "hip at": [0, -0.8, 0.2], c1: [0, 0, 20], c2: [0, 0, 18], c3: [0, 0, 14] }], [0.24, { hip: [30, 0, 0], "hip size": [0.9, 1.5, 0.9], c1: [0, 0, -14], c2: [0, 0, -12] }], [0.35, { hip: [-16, 0, 0], size: [1.1, 0.88, 1.1] }]] },
  /** One knot: they pull away from each other and hang together. */
  tangled: { keys: [[0, { ...knotA, hip: [0, 0, 8], head: [10, 0, -10] }], [0.22, { ...knotB, hip: [6, 0, 0] }], [0.44, { ...knotA, hip: [0, 0, -8], head: [10, 0, 10] }], [0.66, { ...knotB, hip: [-6, 0, 0] }]], loop: 0.88 },
  dizzy: { keys: [[0, { hip: [4, 0, 16], c1: [0, 0, -12], c3: [6, 0, 0], head: [6, 0, 20] }], [0.28, { hip: [12, 0, 0], c1: [6, 0, -16], head: [16, 0, 0], size: [1.08, 0.9, 1.08] }], [0.56, { hip: [4, 0, -16], c1: [0, 0, 6], c3: [6, 0, 0], head: [6, 0, -20] }], [0.84, { hip: [-8, 0, 0], head: [-10, 0, 0] }]], loop: 1.12 },
  carried: { keys: [[0, { hip: [0, 0, 20], c1: [0, 0, -18], c2: [0, 0, -14], head: [10, 0, 16], footL: [60, 0, 0], "footL at": [0, 0.1, -0.2] }], [0.13, { hip: [0, 0, -20], c1: [0, 0, 14], c2: [0, 0, 10], head: [10, 0, -16], footR: [60, 0, 0], "footR at": [0, 0.1, -0.2] }]], loop: 0.26 },
  jailed: { keys: [[0, { hip: [6, 0, 4], c1: [4, 0, -10], c2: [4, 0, -10], c3: [8, 0, -8], head: [24, 0, 0] }], [0.8, { hip: [6, 0, 4], c1: [4, 0, -12], c2: [4, 0, -12], c3: [10, 0, -10], head: [30, 0, 0], size: [1.04, 0.95, 1.04] }], [1.1, { hip: [6, 0, -2], c1: [4, 0, -10], c2: [4, 0, -10], c3: [8, 0, -8], head: [14, 24, 0], size: [0.98, 1.03, 0.98] }]], loop: 2.1 },
};
/** The jail does not keep him: he lands on the bench, shakes his head (word.ts turns him), ducks, and jumps out over the threshold. */
const back: Move = { keys: [[0, { size: [1.28, 0.68, 1.28] }], [0.1, { size: [0.92, 1.12, 0.92] }], [0.2, {}], [0.5, {}], [0.64, { size: [1.24, 0.7, 1.24] }], [0.72, { size: [0.8, 1.3, 0.8], feet: [50, 20, 0] }], [1.1, { size: [1.04, 0.97, 1.04], feet: [60, 30, 0] }], [1.42, { size: [0.88, 1.18, 0.88], feet: [10, 0, 0] }]] };
for (const m of [B, O, S]) { m.glued = m.stuck; m.flying = m.carried; m.back = back; }
