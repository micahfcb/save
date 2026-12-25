/** Key poses of the Ghost. His arms are wings: [up, forward, twist]. How to read the numbers: ../skeleton.ts. */
import type { Clip, Pose } from "../skeleton.ts";

const float: Pose = { mid: [2, 0, 0], head: [4, 0, 0], arms: [-14, 40, 0], fores: [20, 20, 0], tip: [-6, 0, 8] };
export const GHOST: Record<string, Clip> = {
  rise: { keys: [[0, { mid: [0, 120, 0], head: [0, 160, 0], arms: [60, 20, 0], size: [0.7, 1.5, 0.7] }], [0.7, { mid: [-8, 40, 0], head: [-8, 50, 0], arms: [70, 10, 0], fores: [30, 0, 0], size: [0.85, 1.25, 0.85] }], [1.1, { mid: [6, 0, 0], head: [10, 0, 0], arms: [0, 20, 0], size: [1.16, 0.84, 1.16] }], [1.4, float]] },
  /** He shows off: one arm on his chest. */
  show: { keys: [[0, { ...float, mid: [-8, 0, 6], head: [-10, 0, -8], armL: [-10, 96, 0], foreL: [10, 70, 0], armR: [30, 0, 0] }], [0.35, { ...float, mid: [-8, 0, -6], head: [-10, 0, 8], armL: [-10, 90, 0], foreL: [10, 74, 0], armR: [46, 0, 0] }]], loop: 0.7 },
  startled: { keys: [
    [0, { mid: [-10, 0, 0], head: [-10, 0, 0], arms: [70, 10, 0], fores: [30, 0, 0], tip: [-30, 0, 0], size: [0.74, 1.4, 0.74], at: [0, 0.35, 0] }],
    [0.25, { mid: [6, 0, 0], head: [14, 0, 0], arms: [30, 60, 0], fores: [50, 30, 0], size: [1.24, 0.78, 1.24] }],
    [0.45, { mid: [-12, 0, 0], head: [16, 0, 0], arms: [26, 84, 0], fores: [60, 40, 0], size: [1.08, 0.98, 1.08] }],
    [1.6, { mid: [-6, 0, 0], head: [20, 0, 6], arms: [20, 88, 0], fores: [50, 50, 0], size: [1.06, 0.97, 1.06] }]] },
  drift: { keys: [[0, float], [0.6, { ...float, mid: [-2, 0, 4], head: [2, 0, -5], arms: [-4, 48, 0], fores: [30, 24, 0], tip: [-6, 0, -8], size: [0.98, 1.03, 0.98] }]], loop: 1.2 },
  /** Before the swoop he tips back, gets long and rubs his hands at the end. */
  aim: { keys: [
    [0, { mid: [14, 0, 0], head: [10, 0, 0], arms: [-20, 60, 0], size: [1.14, 0.84, 1.14] }],
    [0.4, { mid: [-22, 0, 0], head: [16, 0, 0], arms: [62, 10, 0], fores: [30, 0, 0], tip: [-20, 0, 0], size: [0.88, 1.18, 0.88] }],
    [0.8, { base: [-6, 0, 0], mid: [-30, 0, 0], head: [28, 0, 0], arms: [70, -20, 0], fores: [36, 0, 0], tip: [-26, 0, 0], size: [0.86, 1.22, 0.86] }],
    [1, { base: [-8, 0, 0], mid: [-38, 0, 0], head: [34, 0, 0], arms: [66, -34, 0], fores: [30, 0, 0], tip: [-30, 0, 0], size: [0.98, 1.08, 0.98] }]] },
  swoop: { keys: [[0, { base: [22, 0, 0], mid: [34, 0, 0], head: [-26, 0, 0], arms: [16, 82, 0], fores: [10, 6, 0], tip: [-50, 0, 0], size: [0.8, 0.86, 1.34], at: [0, 0.1, 0] }], [0.12, { base: [24, 0, 0], mid: [36, 0, 0], head: [-30, 0, 0], arms: [24, 76, 0], fores: [0, 10, 0], tip: [-60, 0, 0], size: [0.84, 0.82, 1.38], at: [0, 0.16, 0] }]], loop: 0.24 },
  rest: { keys: [[0, { mid: [18, 0, 0], head: [16, 0, 0], arms: [-46, 40, 0], fores: [-20, 10, 0], tip: [20, 0, 10], size: [1.12, 0.86, 1.12] }], [0.4, { mid: [10, 0, 0], head: [2, 0, 0], arms: [-40, 34, 0], fores: [-16, 10, 0], tip: [14, 0, 10], size: [1.05, 0.95, 1.05] }]], loop: 0.8 },
  /** Solid in the light: heavy, one arm before his eyes. */
  dazzled: { keys: [[0, { mid: [-8, 0, 5], head: [12, -14, 0], armL: [34, 84, 0], foreL: [36, 60, 0], armR: [-30, 30, 0], tip: [10, 0, 14], size: [1.12, 0.9, 1.12] }], [0.5, { mid: [-4, 0, -3], head: [16, -12, 0], armL: [38, 84, 0], foreL: [34, 60, 0], armR: [-24, 36, 0], tip: [10, 0, 6], size: [1.08, 0.94, 1.08] }]], loop: 1 },
  /** Before the BOO he breathes in, hides behind his hands and shakes, wider and wider. */
  draw: { keys: [
    [0, { mid: [10, 0, 0], head: [10, 0, 0], arms: [10, 70, 0], fores: [40, 60, 0], size: [1.06, 0.92, 1.06] }],
    [0.3, { mid: [16, 0, 0], head: [22, 0, 0], arms: [34, 88, 0], fores: [30, 70, 0], size: [1.12, 0.74, 1.12] }],
    [1, { mid: [18, 0, 0], head: [28, 0, 0], arms: [38, 90, 0], fores: [30, 72, 0], tip: [30, 0, 0], size: [1.36, 0.7, 1.36] }]] },
  boo: { keys: [[0, { mid: [-14, 0, 0], head: [-14, 0, 0], arms: [40, -10, 0], fores: [30, 0, 0], tip: [-30, 0, 0], size: [1.3, 1.3, 1.3] }], [0.12, { mid: [8, 0, 0], head: [-10, 0, 0], arms: [26, 10, 0], fores: [24, 0, 0], tip: [-40, 0, 0], size: [1.38, 1.18, 1.38] }], [0.45, { mid: [6, 0, 0], head: [2, 0, 0], arms: [-10, 20, 0], size: [1.02, 0.98, 1.02] }]] },
  inhale: { keys: [[0, { mid: [4, 0, 0], head: [6, 0, 0], arms: [-10, 40, 0] }], [0.5, { mid: [-16, 0, 0], head: [-4, 0, 0], arms: [20, -10, 0], fores: [20, 0, 0], "head size": [1.1, 1.02, 1.1], size: [1.1, 1.02, 1.1] }], [1, { mid: [-24, 0, 0], head: [-6, 0, 0], arms: [36, -30, 0], fores: [24, 0, 0], tip: [-20, 0, 0], "head size": [1.22, 1.04, 1.22], size: [1.2, 1.04, 1.2] }]] },
  blow: { keys: [[0, { mid: [30, 0, 0], head: [-8, 0, 0], arms: [10, -50, 0], fores: [0, -20, 0], tip: [-50, 0, 0], size: [0.88, 1, 1.12] }], [0.3, { mid: [36, 0, 0], head: [-14, 0, 0], arms: [0, -60, 0], fores: [0, -20, 0], tip: [-60, 0, 0], size: [0.82, 0.96, 1.1] }], [0.5, { mid: [16, 0, 0], head: [4, 0, 0], arms: [-20, 10, 0], size: [0.96, 0.96, 0.96] }]] },
  /** Off he goes, holding his head. */
  hurt: { keys: [[0, { mid: [-30, 0, 10], head: [-20, 0, -14], arms: [60, 40, 0], fores: [70, 50, 0], size: [1.24, 0.74, 1.24] }], [0.17, { mid: [20, 0, -8], head: [22, 0, 10], arms: [56, 60, 0], fores: [70, 60, 0], size: [0.88, 1.16, 0.88] }], [0.34, { mid: [16, 0, 8], head: [20, 0, -10], arms: [56, 60, 0], fores: [70, 60, 0] }]], loop: 0.5 },
  /** The hem is fast. He pulls himself long, and snaps back. */
  stuck: { keys: [[0, { mid: [-10, 0, 14], head: [-8, 0, 8], arms: [64, 0, 0], fores: [20, 0, 0], tip: [0, 0, -20], size: [0.84, 1.24, 0.84] }], [0.3, { mid: [12, 0, 0], head: [16, 0, 0], arms: [-20, 30, 0], size: [1.16, 0.82, 1.16] }], [0.6, { mid: [-10, 0, -14], head: [-8, 0, -8], arms: [64, 0, 0], fores: [20, 0, 0], tip: [0, 0, 20], size: [0.84, 1.24, 0.84] }], [0.9, { mid: [12, 0, 0], head: [16, 0, 0], arms: [-20, 30, 0], size: [1.16, 0.82, 1.16] }]], loop: 1.2 },
  dizzy: { keys: [[0, { mid: [8, 0, 16], head: [0, 0, -26], arms: [-30, 20, 0], fores: [-10, 0, 0], tip: [0, 0, 40] }], [0.3, { mid: [16, 0, 0], head: [14, 0, 0], arms: [-20, 40, 0], tip: [30, 0, 0] }], [0.6, { mid: [8, 0, -16], head: [0, 0, 26], arms: [-30, 20, 0], fores: [-10, 0, 0], tip: [0, 0, -40] }], [0.9, { mid: [-10, 0, 0], head: [-14, 0, 0], arms: [-20, 0, 0], tip: [-30, 0, 0] }]], loop: 1.2 },
  carried: { keys: [[0, { mid: [-10, 0, 0], head: [-10, 0, 10], arms: [50, 10, 0], fores: [20, 0, 0], tip: [0, 0, 30] }], [0.14, { mid: [10, 0, 0], head: [-6, 0, -10], arms: [10, 30, 0], fores: [30, 0, 0], tip: [0, 0, -30] }]], loop: 0.28 },
  flying: { keys: [[0, { arms: [40, 0, 0], fores: [20, 0, 0], tip: [-40, 0, 0], size: [0.9, 1.2, 0.9] }], [0.1, { arms: [16, 0, 0], fores: [0, 0, 0], tip: [-20, 0, 30], size: [0.94, 1.14, 0.94] }]], loop: 0.2 },
  /** Behind bars: arms crossed, back half turned. */
  /** At the end he hangs behind the bars with crossed arms, sinks and sighs. */
  sulk: { keys: [
    [0, { base: [16, 0, 0], mid: [12, 0, 4], head: [-2, 6, 8], arms: [-10, 92, 0], fores: [10, 84, 0], tip: [34, 0, 14], size: [1.16, 0.82, 1.16] }],
    [0.7, { base: [12, 0, 0], mid: [6, 0, 3], head: [-8, 4, 7], arms: [-2, 92, 0], fores: [12, 84, 0], tip: [26, 0, 10], size: [1.06, 0.92, 1.06] }],
    [1.1, { base: [16, 0, 0], mid: [14, 0, 4], head: [2, 8, 9], arms: [-12, 92, 0], fores: [8, 84, 0], tip: [38, 0, 16], size: [1.2, 0.78, 1.2] }]], loop: 2.8 },
  jailed: { keys: [[0, { mid: [10, 0, 0], head: [16, 0, 0], arms: [-24, 88, 0], fores: [6, 74, 0], tip: [30, 0, 0], size: [1.3, 0.7, 1.3] }], [0.3, { mid: [-4, 0, 0], head: [10, 0, 0], arms: [-20, 92, 0], fores: [6, 80, 0], tip: [10, 0, 10], size: [1, 1, 1] }], [0.9, { mid: [-2, 0, 0], head: [14, 0, 4], arms: [-20, 92, 0], fores: [6, 80, 0], tip: [10, 0, 6], size: [1.03, 0.97, 1.03] }]] },
  /** Thin as a noodle between the bars. */
  slip: { keys: [[0, { mid: [10, 0, 0], arms: [-70, 20, 0], fores: [-10, 0, 0], tip: [-20, 0, 0], size: [0.42, 1.7, 0.42] }], [0.6, { mid: [-10, 0, 10], arms: [-60, 20, 0], tip: [-30, 0, 0], size: [0.6, 1.4, 0.6] }], [1, { mid: [-14, 0, 0], head: [-10, 0, 0], arms: [60, 0, 0], fores: [30, 0, 0], size: [1.1, 1.02, 1.1] }], [1.2, float]] },
  /** A kick went through: he holds his belly and shakes with laughter. */
  giggle: { keys: [[0, { mid: [14, 0, 6], head: [-10, 0, -8], armL: [-24, 90, 0], foreL: [6, 60, 0], armR: [40, 70, 0], foreR: [40, 60, 0], size: [1.05, 0.93, 1.05] }], [0.1, { mid: [8, 0, 6], head: [-16, 0, -8], armL: [-24, 90, 0], foreL: [6, 60, 0], armR: [40, 70, 0], foreR: [40, 60, 0], size: [0.98, 1.04, 0.98] }]], loop: 0.2 },
};
