/**
 * Key poses of the crooks, and of the same bodies as pals. How to read the numbers: ../skeleton.ts.
 * Every act must be readable from its outline alone, 10 m away.
 */
import type { Clip, Pose } from "../skeleton.ts";

const slump: Pose = { body: [4, 0, 0], head: [6, 0, 0], arms: [6, 16, 0], fores: [20, 0, 0], legs: [0, 3, 0] };
const flat: Pose = { body: [86, 0, 0], head: [-14, 0, 0], arms: [168, 34, 0], fores: [10, 20, 0], legs: [-4, 22, 0], feet: [40] };

export const CROOK: Record<string, Clip> = {
  /** Out of breath: hands on the knees, the whole body pumps. */
  idle: { keys: [[0, { body: [24, 0, 0], head: [10, 0, 0], arms: [40, 14, 0], fores: [10, -20, 0], legs: [8, 10, 0], size: [1, 0.97, 1] }], [0.28, { body: [14, 0, 0], head: [-14, 0, 0], arms: [30, 22, 0], fores: [16, -16, 0], legs: [4, 10, 0], size: [1.05, 1.03, 1.05] }]], loop: 0.56 },
  /** Nobody chases him, so he makes faces: hands at the ears, and he sways. */
  taunt: { keys: [[0, { body: [6, 0, 12], head: [-6, 0, 10], arms: [150, 60, 0], fores: [70, -60, 0], hands: [-30, 0, 0], legL: [20, 10, 0], legR: [0, 10, 0], at: [0, 0.03, 0] }], [0.24, { body: [6, 0, -12], head: [-6, 0, -10], arms: [150, 48, 0], fores: [70, -30, 0], hands: [30, 0, 0], legR: [20, 10, 0], legL: [0, 10, 0], at: [0, 0.03, 0] }]], loop: 0.48 },
  /** Arms up, off he goes. The legs come from the distance he runs. */
  flee: { keys: [[0, { body: [20, 0, 0], head: [-14, 0, 0], armL: [150, 40, 0], foreL: [30, 0, 0], armR: [120, 62, 0], foreR: [60, 0, 0] }], [0.16, { body: [20, 0, 0], head: [-14, 0, 0], armR: [150, 40, 0], foreR: [30, 0, 0], armL: [120, 62, 0], foreL: [60, 0, 0] }]], loop: 0.32 },
  /** The burglar's walk: paws before the chest. */
  move: { keys: [[0, { body: [10, 0, 0], head: [4, 0, 0], arms: [52, 16, 0], fores: [86, 0, 0], hands: [-50, 0, 0] }], [0.3, { body: [12, 0, 0], head: [0, 0, 0], arms: [60, 14, 0], fores: [80, 0, 0], hands: [-40, 0, 0] }]], loop: 0.6 },
  hide: { keys: [[0, { body: [14, 0, 0], head: [16, 0, 0], arms: [120, -8, 0], fores: [80, -30, 0], legs: [34, 8, 0], size: [1.06, 0.86, 1.06] }], [0.1, { body: [14, 0, 2], head: [16, 0, -3], arms: [122, -8, 0], fores: [82, -30, 0], legs: [34, 8, 0], size: [1.05, 0.87, 1.05] }]], loop: 0.2 },
  hunt: { keys: [[0, { body: [16, 0, 4], head: [-8, 0, -4], arms: [24, 18, 0], fores: [30, 0, 0] }], [0.34, { body: [16, 0, -4], head: [-8, 0, 4], arms: [18, 18, 0], fores: [30, 0, 0] }]], loop: 0.68 },
  /** 1.3 s: he takes a breath, tips back with the sack high, and trembles before the jump. */
  windup: { keys: [
    [0, { body: [20, 0, 0], head: [-10, 0, 0], arms: [40, 20, 0], fores: [30, 0, 0], legs: [14, 10, 0], size: [1.06, 0.9, 1.06] }],
    [0.2, { body: [-14, 0, 0], head: [-10, 0, 0], arms: [150, 22, 0], fores: [20, 0, 0], legs: [16, 12, 0], size: [0.95, 1.09, 0.95] }],
    [0.8, { body: [-24, 0, 0], head: [2, 0, 0], arms: [176, 20, 0], fores: [24, 0, 0], legs: [26, 14, 0], size: [1.02, 1.02, 1.02] }],
    [1.3, { body: [-32, 0, 0], head: [12, 0, 0], arms: [190, 20, 0], fores: [30, 0, 0], legs: [38, 14, 0], size: [1.09, 0.9, 1.09] }]] },
  lunge: { keys: [[0, { body: [58, 0, 0], head: [-30, 0, 0], arms: [140, 16, 0], fores: [0, 0, 0], legL: [-18, 8, 0], legR: [10, 8, 0], feet: [40], size: [0.9, 1.22, 0.9], at: [0, 0.16, 0] }], [0.32, { body: [80, 0, 0], head: [-20, 0, 0], arms: [150, 24, 0], legs: [-10, 14, 0], feet: [50], size: [0.98, 1.08, 0.98], at: [0, 0.02, 0] }]] },
  flat: { keys: [
    [0, { ...flat, size: [1.2, 1, 1.2], at: [0, -0.02, 0] }],
    [0.12, { ...flat, legs: [30, 26, 0], at: [0, -0.08, 0] }],
    [0.3, { ...flat, legs: [-6, 24, 0], at: [0, -0.09, 0] }],
    [1.1, { ...flat, head: [-20, 0, 0], legs: [-4, 24, 0], at: [0, -0.09, 0] }],
    [1.5, { ...flat, body: [70, 0, 0], head: [-34, 0, 0], arms: [110, 40, 0], fores: [40, 0, 0], legs: [10, 24, 0], at: [0, -0.06, 0] }],
    [2, { body: [30, 0, 0], head: [-20, 0, 8], arms: [30, 30, 0], legs: [20, 14, 0] }]] },
  /** A loop, not still: head and hips turn against each other. figure.ts lets the tip of the hood run in circles. */
  dizzy: { keys: [
    [0, { body: [10, 0, 12], head: [-6, 0, -20], arms: [10, 34, 0], fores: [30, 20, 0], hands: [0, 30, 0], legL: [10, 10, 0], legR: [-12, 14, 0] }],
    [0.25, { body: [16, 0, 0], head: [10, 0, 0], arms: [30, 26, 0], fores: [30, 10, 0], hands: [30, 0, 0], legL: [0, 12, 0], legR: [0, 12, 0] }],
    [0.5, { body: [10, 0, -12], head: [-6, 0, 20], arms: [10, 34, 0], fores: [30, 20, 0], hands: [0, 30, 0], legL: [-12, 14, 0], legR: [10, 10, 0] }],
    [0.75, { body: [-6, 0, 0], head: [-14, 0, 0], arms: [-14, 30, 0], fores: [20, 10, 0], hands: [-20, 0, 0], legL: [0, 12, 0], legR: [0, 12, 0] }]], loop: 1 },
  /** Feet fast in the sprinkles. He pulls at one leg, then at the other. */
  stuck: { keys: [
    [0, { body: [-14, 0, 14], head: [10, 0, 6], armL: [130, 50, 0], armR: [40, 70, 0], fores: [30, 0, 0], legL: [-4, 14, 0], legR: [10, 20, 0], size: [0.96, 1.08, 0.96] }],
    [0.2, { body: [18, 0, 4], head: [16, 0, 0], arms: [50, 30, 0], fores: [40, 0, 0], legs: [4, 14, 0], size: [1.05, 0.93, 1.05] }],
    [0.4, { body: [-14, 0, -14], head: [10, 0, -6], armR: [130, 50, 0], armL: [40, 70, 0], fores: [30, 0, 0], legR: [-4, 14, 0], legL: [10, 20, 0], size: [0.96, 1.08, 0.96] }],
    [0.6, { body: [18, 0, -4], head: [16, 0, 0], arms: [50, 30, 0], fores: [40, 0, 0], legs: [4, 14, 0], size: [1.05, 0.93, 1.05] }]], loop: 0.8 },
  /** Lying across two hands overhead, kicking. */
  carried: { keys: [[0, { body: [0, 0, 0], head: [-20, 0, 0], armL: [130, 40, 0], armR: [60, 60, 0], fores: [30, 0, 0], legL: [50, 12, 0], legR: [-10, 12, 0] }], [0.13, { body: [0, 0, 0], head: [-14, 0, 8], armR: [130, 40, 0], armL: [60, 60, 0], fores: [30, 0, 0], legR: [50, 12, 0], legL: [-10, 12, 0] }]], loop: 0.26 },
  /** Held by the feet and swung: long body, arms trailing. */
  swung: { keys: [[0, { head: [-10, 0, 0], armL: [172, 26, 0], armR: [160, 40, 0], fores: [6, 0, 0], legs: [0, -2, 0], feet: [60] }], [0.1, { head: [-6, 0, 6], armL: [160, 40, 0], armR: [172, 26, 0], fores: [10, 0, 0], legs: [0, -2, 0], feet: [60] }]], loop: 0.2 },
  flying: { keys: [[0, { head: [-20, 0, 0], arms: [150, 58, 0], fores: [4, 0, 0], legs: [0, 38, 0], feet: [50] }], [0.09, { head: [-20, 0, 0], arms: [130, 70, 0], fores: [10, 0, 0], legs: [6, 46, 0], feet: [40] }]], loop: 0.18 },
  /** He splats, bounces, and sits up. */
  plop: { keys: [
    [0, { ...flat, arms: [150, 60, 0], legs: [0, 40, 0], size: [1.4, 1.1, 0.5], at: [0, -0.12, 0] }],
    [0.14, { ...flat, arms: [120, 60, 0], legs: [30, 40, 0], size: [1.1, 1, 1], at: [0, 0.02, 0] }],
    [0.3, { ...flat, arms: [150, 60, 0], size: [1.15, 1, 0.86], at: [0, -0.1, 0] }],
    [0.5, { body: [20, 0, 6], head: [10, 0, 0], arms: [20, 40, 0], legs: [40, 20, 0] }]] },
  /** Three ways to sit in jail: at the bars, sulking, shaking the bars. */
  jailed0: { keys: [[0, { body: [10, 0, 0], head: [-6, 0, 0], arms: [100, 14, 0], fores: [30, -8, 0], legs: [0, 6, 0] }], [0.7, { body: [14, 0, 0], head: [6, 0, 6], arms: [94, 14, 0], fores: [36, -8, 0], legs: [0, 6, 0] }]], loop: 1.4 },
  jailed1: { keys: [[0, { body: [-4, 0, 0], head: [18, 0, 0], arms: [44, -22, 0], fores: [100, -46, 0], legs: [80, 16, 0], at: [0, -0.16, 0] }], [0.9, { body: [-2, 0, 0], head: [24, 0, 0], arms: [44, -22, 0], fores: [100, -46, 0], legs: [80, 16, 0], at: [0, -0.16, 0], size: [1.02, 0.98, 1.02] }]], loop: 1.8 },
  jailed2: { keys: [[0, { body: [24, 0, 0], head: [-16, 0, 0], arms: [104, 16, 0], fores: [4, 0, 0], legs: [-10, 8, 0] }], [0.12, { body: [-6, 0, 0], head: [6, 0, 0], arms: [84, 16, 0], fores: [40, 0, 0], legs: [12, 8, 0] }]], loop: 0.24 },
  /** One hand strokes from the hood down over the belly, and the color goes with it. */
  sorry: { keys: [
    [0, { body: [18, 0, 0], head: [26, 0, 0], arms: [30, -14, 0], fores: [50, -40, 0], legs: [0, 4, 0] }],
    [0.25, { body: [16, 0, 0], head: [22, 0, 6], armR: [150, -6, 0], foreR: [64, -20, 0], armL: [26, 8, 0], foreL: [30, 0, 0] }],
    [0.55, { body: [10, 0, 0], head: [8, 0, 4], armR: [96, -20, 0], foreR: [70, -30, 0], armL: [20, 12, 0], foreL: [30, 0, 0] }],
    [0.8, { body: [4, 0, 0], head: [-4, 0, 0], armR: [40, -20, 0], foreR: [60, -30, 0], armL: [10, 20, 0], foreL: [20, 0, 0] }],
    [1.1, { body: [-10, 0, 0], head: [-12, 0, 0], arms: [60, 80, 0], fores: [10, 0, 0], size: [0.97, 1.05, 0.97] }]] },
  cheer: { keys: [
    [0, { body: [8, 0, 0], head: [4, 0, 0], arms: [60, 50, 0], fores: [60, 0, 0], legs: [20, 12, 0], size: [1.08, 0.88, 1.08] }],
    [0.15, { body: [-10, 0, 8], head: [-10, 0, 0], arms: [170, 26, 0], fores: [6, 0, 0], legL: [30, 20, 0], legR: [-14, 14, 0], feet: [40], at: [0, 0.24, 0], size: [0.94, 1.09, 0.94] }],
    [0.3, { body: [-6, 0, -8], head: [-8, 0, 0], arms: [160, 40, 0], fores: [20, 0, 0], legR: [30, 20, 0], legL: [-14, 14, 0], feet: [40], at: [0, 0.16, 0] }]], loop: 0.46 },
  stand: { keys: [[0, slump], [0.6, { ...slump, body: [2, 0, 0], head: [2, 0, 0], size: [0.99, 1.02, 0.99] }]], loop: 1.2 },
};

/** The shield crook keeps the lid before him, whatever his legs do. */
const guard: Pose = { body: [8, 0, 0], head: [-4, 0, 0], arms: [62, 4, 0], fores: [36, -20, 0], "prop at": [0, 0.02, -0.06] };
/** Holds his lid at a place of the ground (metres from his feet: aside, up, ahead) while his body leans by `lean` degrees and sits `low` metres lower. It hangs on the body, so its numbers take both back. tilt: 0 upright, -90 flat with the painted side up. */
const lidAt = (lean: number, low: number, tilt: number, aside: number, up: number, ahead: number): Pose => {
  const a = (lean * Math.PI) / 180, y = up + low - 0.22;
  return { prop: [tilt - lean, 0, 0], "prop at": [aside, y * Math.cos(a) + ahead * Math.sin(a) - 0.18, ahead * Math.cos(a) - y * Math.sin(a) - 0.42] };
};
const LOW = 0.13;
/** He sits, leans back on his hands and shows his bare belly. Out: he sinks. In: he swells and his head goes back. */
const breath = (out: boolean): Pose => ({ body: [-14, 0, 0], head: out ? [24, 0, 6] : [-16, 0, -4], arms: out ? [-34, 34, 0] : [-26, 42, 0], fores: [6, 0, 0], legs: [66, 20, 0], feet: [-10], hood2: [out ? 30 : 0, 0, 0], at: [0, -LOW, 0], size: out ? [0.97, 0.88, 0.97] : [1.1, 1.08, 1.1], ...lidAt(-14, LOW, -84, -0.56, 0.09, 0.3) });
export const SHIELD: Record<string, Clip> = {
  ...CROOK,
  idle: { keys: [[0, guard], [0.6, { ...guard, body: [4, 0, 0], head: [-10, 0, 0], "prop at": [0, 0.05, -0.05] }]], loop: 1.2 },
  hunt: { keys: [[0, { ...guard, body: [12, 0, 5] }], [0.26, { ...guard, body: [12, 0, -5] }]], loop: 0.52 },
  dizzy: { keys: CROOK.dizzy.keys.map(([t, p], i) => [t, { ...p, prop: [76, 0, [16, 0, -16, 0][i]], "prop at": [0.0, -0.3, 0.06] }] as const), loop: 1 },
  /** 2.6 s without cover: the lid falls out of his hands, he sits down and pants four times. Then he heaves the lid up again, and everybody sees that the time is over. */
  rest: { keys: [
    [0, { ...guard, body: [-12, 0, 0], head: [-10, 0, 0], legs: [-6, 12, 0], size: [1.06, 0.94, 1.06] }],
    [0.12, { body: [16, 0, 0], head: [10, 0, 0], arms: [20, 40, 0], fores: [20, 0, 0], legs: [14, 12, 0], ...lidAt(16, 0, -50, -0.5, 0.26, 0.36) }],
    [0.24, { ...breath(true), size: [1.12, 0.8, 1.12] }],
    ...[0.45, 0.7, 0.95, 1.2, 1.45, 1.7].map((t, i) => [t, breath(i % 2 === 1)] as const),
    [1.95, { body: [30, 0, 0], head: [-4, 0, 14], armR: [60, 30, 0], armL: [30, 10, 0], fores: [6, 0, 0], legs: [34, 14, 0], size: [1.05, 0.92, 1.05], ...lidAt(30, 0, -70, -0.5, 0.14, 0.32) }],
    [2.12, { body: [6, 0, 0], head: [-6, 0, 10], arms: [64, 16, 0], fores: [20, -10, 0], legs: [8, 16, 0], size: [0.96, 1.05, 0.96], ...lidAt(6, 0, -8, -0.4, 0.42, 0.42) }],
    [2.28, { body: [22, 0, 0], head: [-10, 0, 0], arms: [40, 6, 0], fores: [20, -10, 0], legs: [22, 18, 0], size: [1.08, 0.9, 1.08], ...lidAt(22, 0, -34, -0.36, 0.29, 0.46) }],
    [2.44, { body: [14, 0, 0], head: [-14, 0, 0], arms: [44, 6, 0], fores: [30, -14, 0], legs: [14, 16, 0], size: [1.04, 0.95, 1.04], ...lidAt(14, 0, -24, -0.24, 0.33, 0.47) }],
    [2.54, { ...guard, body: [-12, 0, 0], arms: [74, 4, 0], prop: [-10, 0, 0], "prop at": [0, 0.1, -0.02], size: [0.95, 1.08, 0.95] }],
    [2.6, guard]] },
  stuck: { keys: CROOK.stuck.keys.map(([t, p]) => [t, { ...p, prop: [70, 0, 8], "prop at": [0.05, -0.28, 0.1] }] as const), loop: 0.8 },
};
/** The dasher runs with his arms swept back. */
export const DASHER: Record<string, Clip> = {
  ...CROOK,
  flee: { keys: [[0, { body: [30, 0, 0], head: [-18, 0, 0], arms: [-74, 26, 0], fores: [4, 0, 0], hands: [-20, 0, 0], size: [0.95, 0.98, 1.12] }], [0.1, { body: [34, 0, 0], head: [-20, 0, 0], arms: [-82, 34, 0], fores: [4, 0, 0], hands: [10, 0, 0], size: [0.96, 0.96, 1.14] }]], loop: 0.2 },
  /** Jogging on the spot, ready to go. */
  idle: { keys: [[0, { body: [12, 0, 0], head: [-6, 0, 0], armL: [60, 10, 0], armR: [-30, 14, 0], fores: [80, 0, 0], legL: [50, 4, 0], legR: [-6, 4, 0], at: [0, 0.03, 0] }], [0.14, { body: [12, 0, 0], head: [-4, 0, 0], armR: [60, 10, 0], armL: [-30, 14, 0], fores: [80, 0, 0], legR: [50, 4, 0], legL: [-6, 4, 0], at: [0, 0.03, 0] }]], loop: 0.28 },
};
/** The grabber drags his sack, throws it over his head, and pushes it out ahead. */
const drag: Pose = { "prop at": [0, 0.02, -0.06], prop: [10, 0, 0] };
export const GRABBER: Record<string, Clip> = {
  ...CROOK,
  hunt: { keys: [[0, { body: [14, 0, 7], head: [-6, 0, -7], arms: [42, 4, 0], fores: [34, -10, 0], ...drag }], [0.34, { body: [14, 0, -7], head: [-6, 0, 7], arms: [36, 4, 0], fores: [34, -10, 0], ...drag }]], loop: 0.68 },
  windup: { keys: CROOK.windup.keys.map(([t, p], i) => [t, { ...p, prop: [[20, 0, 0], [-90, 0, 0], [-140, 0, 0], [-168, 0, 0]][i], "prop at": [[0, 0.02, -0.05], [0, 0.8, 0.1], [0, 1.16, -0.12], [0, 1.1, -0.34]][i], "prop size": [[1, 1, 1], [1.7, 1.7, 1.7], [2.3, 2.3, 2.3], [2.6, 2.6, 2.6]][i], "sack size": [[1, 1, 1], [1.05, 1.05, 1.05], [1.12, 1.15, 1.12], [1.2, 1.2, 1.2]][i] }] as const) },
  lunge: { keys: CROOK.lunge.keys.map(([t, p]) => [t, { ...p, prop: [-100, 0, 0], "prop at": [0, 0.86, 0.12], "prop size": [2.3, 2.3, 2.3], "sack size": [1.2, 1.3, 1.2] }] as const) },
  flat: { keys: CROOK.flat.keys.map(([t, p], i) => [t, { ...p, prop: [i < 5 ? -90 : 0, 0, 0], "prop at": [0, i < 5 ? 0.72 : 0, i < 5 ? -0.18 : 0], "sack size": [1.2, 0.6, 1.2] }] as const) },
  /** He has caught somebody, and laughs with his arms wide. */
  cheer: { keys: [[0, { body: [-14, 0, 0], head: [-20, 0, 0], arms: [20, 60, 0], fores: [40, 0, 0], legs: [4, 12, 0], size: [1.06, 0.95, 1.06], "prop at": [0, -0.1, 0.1] }], [0.12, { body: [-20, 0, 0], head: [-26, 0, 0], arms: [24, 70, 0], fores: [30, 0, 0], legs: [4, 12, 0], size: [1, 1.05, 1], "prop at": [0, -0.1, 0.1] }]], loop: 0.24 },
};

/** The same bodies as pals fly like heroes, a little less elegant. */
const paddle: Pose = { body: [48, 0, 0], head: [-34, 0, 0], armR: [160, 12, 0], foreR: [4, 0, 0], armL: [-20, 24, 0], foreL: [20, 0, 0], legL: [-6, 6, 0], legR: [12, 6, 0], feet: [50] };
const up: Pose = { body: [0, 0, 0], head: [6, 0, 0], arms: [172, 14, 0], fores: [6, 0, 0], legs: [4, 10, 0], feet: [36] };
export const PAL: Record<string, Clip> = {
  idle: { keys: [[0, { body: [10, 0, 3], head: [-12, 0, -4], arms: [-10, 52, 0], fores: [10, -70, 0], legL: [20, 8, 0], footL: [30], legR: [-34, 6, 0], footR: [62] }], [1, { body: [14, 0, -3], head: [-14, 0, 4], arms: [-6, 48, 0], fores: [10, -66, 0], legL: [10, 8, 0], footL: [36], legR: [-42, 6, 0], footR: [66] }]], loop: 2 },
  stand: { keys: [[0, { body: [-6, 0, 3], head: [0, 0, -4], arms: [-10, 52, 0], fores: [10, -70, 0], legs: [0, 6, 0] }], [0.7, { body: [-3, 0, -3], head: [0, 0, 4], arms: [-6, 48, 0], fores: [10, -66, 0], legs: [0, 6, 0] }]], loop: 1.4 },
  move: { keys: [[0, paddle], [0.18, { ...paddle, legL: [14, 6, 0], legR: [-8, 6, 0], armL: [-34, 34, 0] }]], loop: 0.36 },
  kick: { keys: [
    [0, { body: [-30, 16, 0], head: [16, 0, 0], armL: [60, 70, 0], armR: [-40, 60, 0], legR: [112, 4, 0], legL: [-24, 8, 0], feet: [34] }],
    [0.1, { body: [-36, 24, 0], head: [20, 0, 0], armL: [80, 74, 0], armR: [-50, 64, 0], legR: [136, -6, 0], legL: [-30, 8, 0], feet: [34] }],
    [0.25, { body: [8, 8, 0], arms: [10, 56, 0], fores: [30, 0, 0], legR: [20, 6, 0], legL: [-6, 6, 0], feet: [30] }]] },
  throwBomb: { keys: [[0, { body: [-12, 26, 0], head: [6, -16, 0], armR: [156, 24, 0], armL: [80, 30, 0], legL: [26, 6, 0], legR: [-20, 6, 0] }], [0.1, { body: [24, -20, 0], head: [-14, 10, 0], armR: [88, 6, 0], armL: [-30, 40, 0], legs: [-10, 10, 0], feet: [40] }], [0.3, { body: [14, -10, 0], armR: [30, -10, 0], armL: [-10, 44, 0], legs: [-4, 8, 0], feet: [36] }]] },
  grab: { keys: [[0, { body: [60, 0, 0], head: [-36, 0, 0], arms: [84, 24, 0], legs: [-10, 14, 0], feet: [40] }], [0.12, { body: [40, 0, 0], head: [-26, 0, 0], arms: [80, 14, 0], fores: [20, 0, 0], legs: [30, 18, 0], size: [1.08, 0.88, 1.08] }], [0.28, { ...up, size: [0.94, 1.1, 0.94] }]] },
  carry: { keys: [[0, up], [0.3, { ...up, body: [3, 0, 4], arms: [166, 18, 0], fores: [16, 0, 0], legL: [14, 10, 0], legR: [-6, 10, 0] }]], loop: 0.6 },
  spin: { keys: [[0, { body: [-20, 0, 0], head: [14, 0, 0], arms: [148, 0, 0], legL: [30, 26, 0], legR: [6, 30, 0], feet: [40] }], [0.14, { body: [-20, 0, 0], head: [14, 0, 0], arms: [148, 0, 0], legL: [10, 30, 0], legR: [30, 26, 0], feet: [40] }]], loop: 0.28 },
  toss: { keys: [[0, { body: [28, 0, 0], head: [-22, 0, 0], arms: [120, 12, 0], legL: [24, 8, 0], legR: [-30, 8, 0], feet: [44] }], [0.12, { body: [40, 0, 0], head: [-28, 0, 0], arms: [88, 40, 0], legL: [26, 8, 0], legR: [-38, 8, 0], feet: [50] }], [0.3, { body: [8, 0, 0], arms: [30, 56, 0], fores: [24, 0, 0], legs: [0, 10, 0], feet: [36] }]] },
  swapIn: { keys: [[0, { body: [16, 40, 0], arms: [40, 10, 0], fores: [90, 0, 0], legs: [50, 10, 0], size: [0.55, 1.5, 0.55] }], [0.1, { body: [-8, 0, 0], arms: [150, 50, 0], legs: [0, 26, 0], feet: [40], size: [1.24, 0.82, 1.24] }], [0.18, { body: [-8, 0, 0], arms: [130, 60, 0], legs: [0, 20, 0], feet: [40] }]] },
  catchAndSlam: { keys: [
    [0, { ...up, arms: [150, 20, 0] }], [0.1, { ...up, fores: [36, 0, 0], legs: [34, 20, 0], size: [1.16, 0.78, 1.16] }], [0.25, { ...up, body: [32, 0, 0], head: [-20, 0, 0], legL: [-10, 6, 0], legR: [8, 6, 0] }],
    [0.6, { ...up, body: [36, 0, 0], head: [-24, 0, 0], legR: [-10, 6, 0], legL: [8, 6, 0] }], [0.74, { body: [-40, 0, 0], head: [20, 0, 0], arms: [196, 14, 0], legs: [30, 14, 0], size: [0.94, 1.12, 0.94] }],
    [0.84, { body: [50, 0, 0], head: [-36, 0, 0], arms: [80, 18, 0], legL: [30, 12, 0], legR: [-24, 12, 0], size: [1.1, 0.9, 1.1] }], [1, { body: [28, 0, 0], head: [-26, 0, 0], arms: [56, 24, 0], legL: [20, 12, 0], legR: [-14, 12, 0] }]] },
  cheer: CROOK.cheer,
  squashed: { keys: [
    [0, { arms: [10, 84, 0], legs: [0, 40, 0], size: [1.4, 0.18, 1.4] }], [0.06, { arms: [10, 92, 0], legs: [0, 46, 0], feet: [60], size: [1.7, 0.09, 1.7] }], [0.46, { arms: [10, 90, 0], legs: [0, 46, 0], feet: [60], size: [1.62, 0.11, 1.62] }],
    [0.56, { arms: [176, 8, 0], feet: [60], head: [-10, 0, 0], size: [0.68, 1.5, 0.68], at: [0, 0.2, 0] }], [0.68, { arms: [70, 70, 0], legs: [30, 24, 0], size: [1.22, 0.8, 1.22] }], [0.8, { arms: [10, 40, 0], size: [0.97, 1.03, 0.97] }]] },
  turned: CROOK.move, turnedWindup: { keys: [[0, { body: [16, 0, 0], arms: [90, 40, 0], fores: [50, 0, 0], legs: [20, 10, 0] }], [0.25, { body: [-26, 0, 0], head: [10, 0, 0], arms: [160, 36, 0], fores: [40, 0, 0], legs: [36, 14, 0], size: [1.08, 0.9, 1.08] }]] },
  turnedLunge: CROOK.lunge,
  sorry: CROOK.sorry, carried: CROOK.carried, flying: CROOK.flying,
};
