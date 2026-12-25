/**
 * Key poses of Super Lamine and Super Sprinkle. How to read the numbers: ../skeleton.ts.
 * The rules act at once, so a kick or a throw starts on its strongest pose, and the swing back shows as follow-through.
 */
import type { Clip, Pose } from "../skeleton.ts";

const proud: Pose = { hips: [0, 0, 0], chest: [-7, 0, 0], head: [4, 0, 0], arms: [-14, 44, 0], fores: [8, -96, 0], hands: [0, -14, 0], legL: [26, 5, 0], shinL: [52], footL: [34], legR: [-6, 6, 0], shinR: [14], footR: [42] };
const hang: Pose = { ...proud, hips: [12, 0, 0], chest: [-16, 0, 0], head: [2, 0, 0], legL: [22, 10, 0], shinL: [88], footL: [46], legR: [-16, 4, 0], shinR: [14], footR: [64] };
const fist: Pose = { hips: [54, 0, 0], chest: [4, 0, 0], head: [-34, 0, 0], armR: [168, 6, 0], foreR: [6, 0, 0], armL: [-16, 13, 0], foreL: [24, 0, 0], legL: [-6, 3, 0], shinL: [10], legR: [2, 5, 0], shinR: [26], feet: [52] };
const lift: Pose = { hips: [6, 0, 0], chest: [-10, 0, 0], head: [10, 0, 0], arms: [172, 15, 0], fores: [10, 4, 0], hands: [-60, 0, 0], legL: [14, 8, 0], shinL: [34], legR: [-4, 8, 0], shinR: [20], feet: [40] };
const swing: Pose = { hips: [-16, 0, 0], chest: [-8, 0, 0], head: [20, 0, 0], arms: [146, 0, 0], fores: [4, 0, 0], legL: [34, 26, 0], shinL: [30], legR: [8, 34, 0], shinR: [46], feet: [44] };

export const HERO: Record<string, Clip> = {
  /** At rest in the air: the right foot hangs with its toes down, the left knee is bent, and the back stays upright for the name. */
  idle: { keys: [[0, hang], [1.1, { ...hang, chest: [-12, 0, 0], arms: [-10, 42, 0], legL: [16, 9, 0], shinL: [72], footL: [40], legR: [-22, 4, 0], shinR: [22] }]], loop: 2.2 },
  /** On the ground. */
  stand: { keys: [[0, proud], [0.8, { ...proud, chest: [-4, 0, 0], legL: [20, 5, 0], shinL: [44], legR: [-2, 6, 0], shinR: [22], arms: [-10, 42, 0] }]], loop: 1.6 },
  move: { keys: [[0, fist], [0.25, { ...fist, legL: [4, 3, 0], shinL: [22], legR: [-8, 5, 0], shinR: [8], armL: [-20, 18, 0] }]], loop: 0.5 },
  /** The first picture is the hit: leg high, body thrown back. */
  kick: { keys: [
    [0, { hips: [-24, 20, 0], chest: [6, -34, 0], head: [16, 10, 0], armL: [70, 62, 0], foreL: [30, 0, 0], armR: [-52, 48, 0], foreR: [16, 0, 0], legR: [104, 2, 0], shinR: [4], footR: [38], legL: [-26, 8, 0], shinL: [46], footL: [30] }],
    [0.09, { hips: [-30, 30, 0], chest: [8, -40, 0], head: [22, 8, 0], armL: [84, 70, 0], foreL: [20, 0, 0], armR: [-60, 56, 0], foreR: [10, 0, 0], legR: [128, -10, 0], shinR: [10], footR: [30], legL: [-32, 10, 0], shinL: [58], footL: [40] }],
    [0.25, { hips: [8, 12, 0], chest: [6, 8, 0], head: [-6, 0, 0], arms: [6, 58, 0], fores: [34, 0, 0], legR: [22, 4, 0], shinR: [64], legL: [-8, 6, 0], shinL: [22], feet: [30] }]] },
  /** A high lob: the arm comes over the head. */
  throwBomb: { keys: [
    [0, { hips: [-8, 24, 0], chest: [-14, 26, 0], head: [6, -22, 0], armR: [150, 28, 0], foreR: [44, 0, 0], armL: [84, 34, 0], foreL: [8, 0, 0], legL: [36, 6, 0], shinL: [30], legR: [-26, 8, 0], shinR: [40], feet: [34] }],
    [0.1, { hips: [20, -14, 0], chest: [16, -30, 0], head: [-18, 20, 0], armR: [92, 10, 0], foreR: [2, 0, 0], armL: [-30, 44, 0], foreL: [36, 0, 0], legL: [18, 6, 0], shinL: [44], legR: [-34, 8, 0], shinR: [22], feet: [44] }],
    [0.3, { hips: [16, -10, 0], chest: [12, -24, 0], head: [-16, 16, 0], armR: [34, -18, 0], foreR: [14, 0, 0], armL: [-20, 50, 0], foreL: [40, 0, 0], legL: [10, 6, 0], shinL: [36], legR: [-18, 8, 0], shinR: [20], feet: [40] }]] },
  grab: { keys: [
    [0, { hips: [62, 0, 0], chest: [22, 0, 0], head: [-42, 0, 0], arms: [96, 26, 0], fores: [10, -10, 0], legL: [18, 14, 0], shinL: [62], legR: [-22, 14, 0], shinR: [40], feet: [40] }],
    [0.12, { hips: [44, 0, 0], chest: [30, 0, 0], head: [-34, 0, 0], arms: [84, 14, 0], fores: [36, -8, 0], legs: [30, 18, 0], shins: [78], feet: [20], size: [1.06, 0.9, 1.06] }],
    [0.28, { ...lift, size: [0.96, 1.07, 0.96] }]] },
  carry: { keys: [[0, lift], [0.35, { ...lift, chest: [-4, 0, 3], arms: [168, 18, 0], fores: [20, 4, 0], legL: [2, 8, 0], shinL: [24], legR: [12, 8, 0], shinR: [36] }]], loop: 0.7 },
  spin: { keys: [[0, swing], [0.14, { ...swing, legL: [18, 30, 0], legR: [26, 28, 0], shinL: [44], shinR: [28] }]], loop: 0.28 },
  toss: { keys: [
    [0, { hips: [24, 0, 0], chest: [18, 0, 0], head: [-26, 0, 0], arms: [118, 12, 0], legL: [30, 8, 0], shinL: [30], legR: [-38, 8, 0], shinR: [24], feet: [48] }],
    [0.12, { hips: [36, 0, 0], chest: [20, 0, 0], head: [-34, 0, 0], arms: [86, 40, 0], fores: [6, 0, 0], legL: [34, 8, 0], shinL: [48], legR: [-46, 8, 0], shinR: [12], feet: [54] }],
    [0.3, { hips: [12, 0, 0], chest: [4, 0, 0], head: [-8, 0, 0], arms: [40, 56, 0], fores: [30, 0, 0], legL: [20, 8, 0], shinL: [44], legR: [-14, 8, 0], shinR: [24], feet: [42] }]] },
  swapIn: { keys: [
    [0, { hips: [20, 40, 0], chest: [10, 20, 0], head: [-10, 0, 0], arms: [30, 20, 0], fores: [110, 0, 0], legs: [60, 10, 0], shins: [100], size: [0.55, 1.5, 0.55] }],
    [0.1, { chest: [-14, 0, 0], head: [-6, 0, 0], arms: [150, 50, 0], legs: [-6, 26, 0], shins: [8], feet: [50], size: [1.22, 0.84, 1.22] }],
    [0.18, { chest: [-12, 0, 0], head: [-4, 0, 0], arms: [130, 60, 0], legs: [2, 22, 0], shins: [16], feet: [46] }]] },
  /** Seconds are parts of the whole act here: catch, fly to the door, swing back, slam. */
  catchAndSlam: { keys: [
    [0, { ...lift, hips: [-14, 0, 0], arms: [150, 20, 0], legs: [34, 20, 0], size: [1.04, 1.02, 1.04] }],
    [0.1, { hips: [-6, 0, 0], chest: [-14, 0, 0], head: [14, 0, 0], arms: [168, 24, 0], fores: [40, 8, 0], legs: [40, 22, 0], shins: [84], feet: [30], size: [1.12, 0.84, 1.12] }],
    [0.25, { ...lift, hips: [34, 0, 0], head: [-20, 0, 0], legL: [-14, 6, 0], legR: [-4, 6, 0], shinR: [24] }],
    [0.6, { ...lift, hips: [38, 0, 0], head: [-24, 0, 0], legL: [-4, 6, 0], legR: [-14, 6, 0], shinL: [24], shinR: [8] }],
    [0.74, { hips: [-34, 0, 0], chest: [-24, 0, 0], head: [30, 0, 0], arms: [196, 14, 0], fores: [30, 0, 0], legs: [-20, 12, 0], shins: [70], feet: [30], size: [0.96, 1.08, 0.96] }],
    [0.84, { hips: [44, 0, 0], chest: [34, 0, 0], head: [-46, 0, 0], arms: [84, 16, 0], fores: [0, 0, 0], legL: [40, 12, 0], shinL: [66], legR: [-30, 12, 0], shinR: [22], feet: [40], size: [1.08, 0.93, 1.08] }],
    [1, { hips: [26, 0, 0], chest: [20, 0, 0], head: [-34, 0, 0], arms: [60, 24, 0], fores: [20, 0, 0], legL: [30, 12, 0], shinL: [54], legR: [-20, 12, 0], shinR: [30], feet: [40] }]] },
  cheer: { keys: [
    [0, { hips: [4, 0, 0], chest: [6, 0, 0], head: [6, 0, 0], arms: [70, 46, 0], fores: [96, 0, 0], legs: [36, 16, 0], shins: [82], feet: [24], at: [0, -0.06, 0], size: [1.05, 0.93, 1.05] }],
    [0.16, { hips: [-4, 0, 0], chest: [-16, 0, 6], head: [-16, 0, 0], armR: [176, 14, 0], foreR: [4, 0, 0], armL: [150, 40, 0], foreL: [12, 0, 0], legL: [30, 20, 0], shinL: [76], legR: [-12, 14, 0], shinR: [12], feet: [48], at: [0, 0.2, 0], size: [0.96, 1.06, 0.96] }],
    [0.3, { hips: [-2, 0, 0], chest: [-12, 0, -6], head: [-12, 0, 0], armL: [174, 16, 0], foreL: [6, 0, 0], armR: [146, 42, 0], foreR: [18, 0, 0], legR: [28, 20, 0], shinR: [72], legL: [-10, 14, 0], shinL: [14], feet: [46], at: [0, 0.16, 0] }]], loop: 0.48 },
  /** Flat as a pancake, then he pops up thin and tall, and settles. */
  squashed: { keys: [
    [0, { arms: [10, 84, 0], legs: [0, 44, 0], head: [0, 0, 6], size: [1.45, 0.16, 1.45] }],
    [0.06, { arms: [10, 92, 0], legs: [0, 52, 0], feet: [60], size: [1.75, 0.075, 1.75] }],
    [0.46, { arms: [14, 88, 0], legs: [0, 50, 0], feet: [60], size: [1.68, 0.09, 1.68] }],
    [0.56, { arms: [176, 8, 0], legs: [0, 3, 0], feet: [60], head: [-14, 0, 0], size: [0.7, 1.5, 0.7], at: [0, 0.25, 0] }],
    [0.68, { arms: [80, 70, 0], fores: [40, 0, 0], legs: [40, 24, 0], shins: [70], head: [8, 0, 0], size: [1.2, 0.82, 1.2] }],
    [0.8, { ...proud, size: [0.97, 1.03, 0.97] }]] },
  /** Plays for the bad guys: bent, on tiptoe, fingers up. */
  turned: { keys: [[0, { hips: [24, 0, 0], chest: [22, 0, 0], head: [-34, 0, 0], arms: [58, 26, 0], fores: [84, 10, 0], hands: [40, 0, 0], legs: [34, 12, 0], shins: [52], feet: [18], at: [0, -0.07, 0] }], [0.5, { hips: [24, 0, 0], chest: [16, 0, 5], head: [-30, 0, -6], armL: [70, 26, 0], armR: [44, 30, 0], fores: [92, 10, 0], hands: [20, 0, 0], legs: [30, 12, 0], shins: [46], feet: [16], at: [0, -0.05, 0] }]], loop: 1 },
  turnedWindup: { keys: [
    [0, { hips: [20, 0, 0], chest: [10, 0, 0], head: [-20, 0, 0], arms: [90, 40, 0], fores: [60, 0, 0], legs: [40, 14, 0], shins: [60], feet: [20], at: [0, -0.08, 0] }],
    [0.25, { hips: [-16, 0, 0], chest: [-20, 0, 0], head: [18, 0, 0], arms: [164, 36, 0], fores: [50, 0, 0], hands: [70, 0, 0], legs: [66, 18, 0], shins: [84], feet: [10], at: [0, -0.16, 0], size: [1.05, 0.94, 1.05] }]] },
  turnedLunge: { keys: [[0, { hips: [74, 0, 0], chest: [10, 0, 0], head: [-56, 0, 0], arms: [166, 12, 0], fores: [8, 0, 0], hands: [40, 0, 0], legL: [-8, 8, 0], shinL: [14], legR: [10, 8, 0], shinR: [30], feet: [50], size: [0.92, 1.14, 0.92], at: [0, 0.1, 0] }]] },
};

/** What Super Sprinkle does in her own way: she glides with open arms, and kicks and lifts with her whole skirt. */
const glide: Pose = { hips: [44, 0, 0], chest: [6, 0, 0], head: [-34, 0, 0], arms: [6, 76, 0], fores: [6, 6, 0], hands: [0, 20, 0], legL: [-4, 2, 0], shinL: [16], legR: [2, 4, 0], shinR: [40], feet: [56] };
const sweet: Pose = { chest: [-6, 0, 0], head: [2, 0, 5], armL: [-10, 46, 0], foreL: [10, -98, 0], armR: [16, 30, 0], foreR: [120, 0, 0], legL: [8, 2, 0], shinL: [16], legR: [16, 2, 0], shinR: [70], feet: [44] };
const float: Pose = { ...sweet, hips: [14, 0, 0], chest: [-14, 0, -2], legR: [26, 8, 0], shinR: [98], footR: [44], legL: [-18, 4, 0], shinL: [16], footL: [62] };
export const SPRINKLE: Record<string, Clip> = {
  ...HERO,
  idle: { keys: [[0, float], [1.2, { ...float, chest: [-10, 0, 3], head: [2, 0, -4], legR: [18, 6, 0], shinR: [84], legL: [-24, 3, 0], shinL: [24], foreR: [128, 0, 0] }]], loop: 2.4 },
  stand: { keys: [[0, sweet], [0.9, { ...sweet, chest: [-3, 0, 2], head: [2, 0, -4], legR: [12, 2, 0], shinR: [60], foreR: [128, 0, 0] }]], loop: 1.8 },
  move: { keys: [[0, glide], [0.3, { ...glide, arms: [2, 82, 0], legL: [2, 2, 0], shinL: [30], legR: [-6, 4, 0], shinR: [18] }]], loop: 0.6 },
};
