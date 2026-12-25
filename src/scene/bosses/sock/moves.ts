/**
 * Key poses of the sock. How to read the numbers: ../../cast/skeleton.ts. Bones: b1 to b5 up the leg, head, jaw, snout, tongue1 to tongue3,
 * eyes, lids ("lid size" y is how far it covers the button), brows, tuft, thread. All of them are [lean forward, turn left, tip left].
 * He never stops bending: a move begins in the cuff and arrives in the head a moment later.
 * `share`: the times are shares of the whole act.
 */
import type { Clip, Pose } from "../../cast/skeleton.ts";

export type Move = Clip & { share?: boolean };

/** The model looks up by 34 degrees, so that the wool under the chin is not squeezed. BOW brings it level again: a third in the neck, the rest in the head. */
const BOW = 34;
/** A bend that is spread over the leg. a: at the cuff, b: in the middle, c: at the neck. */
const bend = (a: number, b: number, c: number, tip = 0, back = 0): Pose => ({ b1: [a * 0.6, 0, tip * 0.6], b2: [a * 0.4, 0, tip * 0.4], b3: [b * 0.6, 0, (tip + back) * 0.2], b4: [b * 0.4, 0, back * 0.5], b5: [c + BOW / 3, 0, back * 0.5] });
/** Jaw and snout. 0 shut, 1 as wide as a gate. The tongue lies in the mouth, or hangs over the lip. */
const gape = (k: number): Pose => ({ jaw: [-20 + 50 * k, 0, 0], snout: [9 - 31 * k, 0, 0], "tongue1 size": k > 0.3 ? [1, 1, 1] : [0.8, 0.5, 0.62] });
/** Cheeks full of something. */
const cheeks = (k: number): Pose => ({ ...gape(0), "jaw size": [1 + 0.20 * k, 1 + 0.26 * k, 1 + 0.02 * k], "snout size": [1 + 0.10 * k, 1 + 0.10 * k, 1] });
/** He sways like a snake that hears music, with the mouth nearly shut. */
const sway = (s: number): Pose => ({ ...bend(-8, 14, 6, 9 * s, -13 * s), ...gape(0), head: [BOW * 0.67 - 10, 6 * s, 5 * s], tuft: [0, 0, -12 * s] });
/** Low and long to the front, the mouth as wide as a gate, the tongue on one side. */
const hungry = (k: number, s: number): Pose => ({ ...bend(-20, 40, 26, 3 * s, -4 * s), head: [BOW * 0.67 - 50 - 4 * k, 0, 5 * s], jaw: [30 + 8 * k, 0, 0], snout: [-22 - 6 * k, 0, 0], tongue1: [-3, 8, 0], tongue2: [2, 12, 5], tongue3: [34 + 12 * k, 8, 8], tuft: [-20, 0, 8 * s], size: [1.04, 0.97, 1.04] });
const gulp = (k: number, s: number): Pose => ({ ...bend(-4, -10, -12, 3 * s, -3 * s), ...gape(0), head: [BOW * 0.67 - 46, 0, 6 * s], tuft: [30, 0, 0], size: [0.94 - 0.03 * k, 1.08 + 0.05 * k, 0.94 - 0.03 * k] });
/** A wet sock over a chair: one bend to the side, and the head hangs from it. */
const sick = (s: number, k: number): Pose => ({ ...bend(-12, 10, 8, 40 * s, -62 * s), "b1 at": [0, -0.1, 0], head: [BOW * 0.67 - 14 + 7 * k, 6 * s, -30 * s], jaw: [4 + 12 * k, 0, 5 * s], snout: [2, 0, -4 * s], tongue1: [-3, 0, 0], tongue2: [4, 0, 8 * s], tongue3: [44, 0, 12 * s], eyeL: [8, -14, 0], "eyeL at": [0.12, -0.10, 0.10], eyeR: [-6, 12, 0], tuft: [10, 0, 40 * s], size: [1.08, 0.94, 1.08] });
/** Out over the rim and flat above the ground. How long he is comes from the rules, see `long` in sock.ts. k: 1 open mouth, 0 shut. */
const lunge = (k: number, down = 0): Pose => ({ b1: [52, 0, 0], b2: [32, 0, 0], b3: [8, 0, 0], b4: [4, 0, 0], b5: [0, 0, 0], head: [-60 + down - 8 * k, 0, 0], jaw: [-20 + 46 * k, 0, 0], snout: [9 - 28 * k, 0, 0], tongue1: [-3, 0, 0], "tongue1 size": k ? [1, 1, 1] : [0.8, 0.5, 0.62], tongue3: [20 * k, 0, 0], tuft: [-50, 0, 0] });
/** Straight up through the hole: the toe first, like a periscope. k: how far the lips open, s: which way it looks. */
const pipe = (k: number, s: number, thin = 1): Pose => ({ ...bend(0, -8, -14, 3 * s, 4 * s), ...gape(0.22 * k), head: [BOW * 0.67 - 52, 0, 7 * s], tuft: [40, 0, 0], size: [0.92 * thin, 1.06 / thin, 0.92 * thin] });
/** Turned to one side, to look there. */
const peer = (s: number, near = 0): Pose => ({ ...bend(-6 + 8 * near, 16, 10, 5 * s, -6 * s), ...gape(0.06), b4: [6, 14 * s, -3 * s], b5: [10 + BOW / 3, 16 * s, 0], head: [BOW * 0.67 - 14, 16 * s, 8 * s], tuft: [0, 0, -14 * s] });
/** Pulled back like a spring, with the mouth ready. */
const coil = (k: number, s = 0): Pose => ({ ...bend(-34 * k, 26 * k, 44 * k, 2 * s, 0), ...gape(0.10 + 0.22 * k), head: [BOW * 0.67 - 30 * k, 0, 3 * s], tongue1: [-3, 0, 0], tongue3: [18, 0, 0], tuft: [-10 * k, 0, 0], size: [1 + 0.08 * k, 1 - 0.09 * k, 1 + 0.08 * k] });
const full = (k: number, s: number, up = 0): Pose => ({ ...bend(-14 * k, 6, 8 - up, 2 * s, -2 * s), ...cheeks(k), head: [BOW * 0.67 - 8 - up, 0, 4 * s], tuft: [0, 0, 6 * s], size: [1.04, 0.97, 1.04] });
/** Limp, with a wave that runs through him. */
const limp = (s: number, k = 1): Pose => ({ b1: [8 * s * k, 0, 10 * s * k], b2: [-6 * s * k, 0, 12 * s * k], b3: [-8 * s * k, 0, -10 * s * k], b4: [6 * s * k, 0, -14 * s * k], b5: [10 + BOW / 3, 0, -8 * s * k], head: [BOW * 0.67 + 6, 8 * s, 10 * s], ...gape(0.35), tongue3: [30, 0, 10 * s], tuft: [0, 0, 20 * s] });
/** Behind bars: long neck, chin on the ledge, and a look to the side. */
const bars = (s: number, sink: number): Pose => ({ ...bend(14, 0, 10 + sink, 4 * s, -5 * s), ...gape(0.04), b5: [14 + sink + BOW / 3, 10 * s, 0], head: [BOW * 0.67 - 16 + sink, 8 * s, 8 * s], tuft: [0, 0, -8 * s], size: [1, 1 - 0.004 * sink, 1] });
/** A shudder from the cuff to the tuft. */
const shudder = (s: number): Pose => ({ ...bend(-6, 6, 2, 12 * s, -24 * s), ...gape(0.12), head: [BOW * 0.67 - 14, 26 * s, 14 * s], tuft: [0, 0, 44 * s], size: [0.97, 1.03, 0.97] });

/** Away from the thread, to one side, with the mouth open. */
const strain = (s: number): Pose => ({ ...bend(-26, 32, 34, 16 * s, -10 * s), head: [BOW * 0.67 - 42, 0, 10 * s], jaw: [36, 0, 0], snout: [-25, 0, 0], tongue1: [-3, 0, 0], tongue3: [20, 0, 16 * s], tuft: [-40, 0, 20 * s], size: [0.93, 1.10, 0.93] });

export const MOVES: Record<string, Move> = {
  still: { keys: [[0, sway(1)], [0.7, { ...sway(0), size: [1.03, 0.97, 1.03] }], [1.4, sway(-1)], [2.1, { ...sway(0), size: [0.98, 1.02, 0.98] }]], loop: 2.8 },
  under: { keys: [[0, pipe(0, 0)]] },
  /** Only the tip of the toe is out. It sniffs. */
  shake: { keys: [[0, pipe(0, 1)], [0.12, pipe(1, 0.6)], [0.24, pipe(0, -0.4)], [0.36, pipe(1, -1)], [0.48, pipe(0, -0.6)], [0.6, pipe(1, 0.4)]], loop: 0.72 },
  up: { share: true, keys: [[0, pipe(0, 0, 0.8)], [0.32, { ...pipe(1, 0, 0.78), ...gape(0.5) }], [0.48, { ...sway(0), ...gape(0.7), head: [BOW * 0.67 - 34, 0, 0], tuft: [-50, 0, 0], size: [0.94, 1.08, 0.94] }], [0.68, { ...sway(0), ...gape(0), ...bend(-4, 24, 20), tuft: [34, 0, 0], size: [1.14, 0.84, 1.14] }], [0.84, { ...sway(0), size: [0.96, 1.05, 0.96] }], [1, sway(0)]] },
  /** Left, right, and there he is. */
  look: { share: true, keys: [[0, sway(0)], [0.14, peer(1)], [0.36, peer(1, 0.4)], [0.5, peer(-1)], [0.72, peer(-1, 0.4)], [0.84, { ...sway(0), head: [BOW * 0.67 - 22, 0, 0], tuft: [-24, 0, 0], size: [0.95, 1.06, 0.95] }], [1, coil(0.3)]] },
  aim: { share: true, keys: [[0, coil(0.3)], [0.2, coil(0.6, 1)], [0.4, coil(0.75, -1)], [0.6, coil(0.85, 0.6)], [0.7, coil(0.95)], [0.92, coil(1.02)], [1, coil(1.25)]] },
  bite: { keys: [[0, lunge(1)], [0.17, lunge(1, 4)], [0.25, lunge(0, 6)], [0.35, lunge(0, 4)]] },
  hungry: { keys: [[0, hungry(0, 1)], [0.25, hungry(1, 0)], [0.5, hungry(0, -1)], [0.75, hungry(1, 0)]], loop: 1 },
  /** One look around, then he falls back into the hole like a sack. */
  down: { share: true, keys: [[0, { ...sway(0), size: [1.08, 0.9, 1.08] }], [0.25, { ...sway(0), ...gape(0.1), head: [BOW * 0.67 - 30, 0, 0], tuft: [-20, 0, 0], size: [0.92, 1.1, 0.92] }], [0.45, pipe(1, 0, 0.9)], [1, pipe(0, 0, 0.8)]] },
  swallow: { share: true, keys: [[0, { ...hungry(0, 0), ...gape(0) }], [0.1, gulp(0, 1)], [0.35, gulp(1, -1)], [0.58, gulp(0, 1)], [0.82, gulp(1, -1)], [1, sway(0)]] },
  /** Something comes up again. It is out before he knows it: a look at the ball, and then he is proud of the sound. */
  burp: { share: true, keys: [
    [0, sway(0)], [0.1, { ...full(0.3, 0), size: [1.06, 0.92, 1.06] }], [0.2, full(0.8, 1, 6)], [0.28, full(1.1, -1, 10)],
    [0.34, { ...bend(6, 26, 12), ...gape(0.95), head: [BOW * 0.67 - 40, 0, 0], tongue1: [-8, 0, 0], tongue3: [-10, 0, 0], tuft: [-60, 0, 0], size: [0.95, 1.05, 0.98] }], [0.44, { ...bend(2, 22, 12), ...gape(0.8), head: [BOW * 0.67 - 34, 0, 4], tongue1: [-6, 0, 0], tuft: [-30, 0, 0] }],
    [0.5, { ...bend(-12, 12, 6), ...gape(0.05), head: [BOW * 0.67 - 2, 0, 0], tuft: [30, 0, 0], size: [0.94, 1.07, 0.94] }], [0.62, { ...bend(0, 24, 22), ...gape(0.12), head: [BOW * 0.67 + 2, 0, 16], tuft: [10, 0, 0] }],
    [0.72, { ...bend(-16, 16, 6), ...gape(0), head: [BOW * 0.67 - 14, 12, 12], tuft: [0, 0, 12], size: [1.06, 0.97, 1.06] }], [0.82, { ...bend(-20, 16, 4), ...gape(0), head: [BOW * 0.67 - 18, 8, -14], tuft: [0, 0, -12], size: [1.03, 1.01, 1.03] }], [0.92, { ...bend(-18, 16, 6), ...gape(0), head: [BOW * 0.67 - 14, 12, 10], size: [1.06, 0.97, 1.06] }], [1, sway(0)]] },
  load: { share: true, keys: [[0, full(0.3, 0)], [0.2, full(0.7, 1)], [0.35, full(0.85, -1)], [0.5, full(1, 1, 4)], [0.65, full(1.05, -0.6, 8)], [0.8, full(1.15, 0, 12)], [1, { ...full(1.25, 0, 16), ...bend(-30, 6, 0) }]] },
  spit: { share: true, keys: [[0, { ...bend(14, 30, 20), ...gape(0.42), head: [BOW * 0.67 - 44, 0, 0], tuft: [-50, 0, 0], "snout size": [0.92, 0.96, 1.1], "jaw size": [0.92, 0.96, 1.1], size: [0.94, 1.02, 1.0] }], [0.6, { ...bend(8, 26, 16), ...gape(0.35), head: [BOW * 0.67 - 38, 0, 0], tuft: [-20, 0, 0] }], [1, sway(0)]] },
  /** The pepper: first nothing, then all of him. At the end everything comes out. */
  sick: { share: true, keys: [[0, { ...sway(0), ...bend(-14, 0, 0), head: [BOW * 0.67 - 8, 0, 0], tuft: [-60, 0, 0], size: [0.9, 1.12, 0.9] }], [0.2, shudder(1)], [0.3, shudder(-1)], [0.4, shudder(1)], [0.5, shudder(-1)], [0.6, full(1.1, 0, 6)], [0.68, { ...bend(18, 34, 24), ...gape(1), head: [BOW * 0.67 - 30, 0, 0], tongue1: [-6, 0, 0], tongue3: [30, 0, 0], tuft: [-50, 0, 0] }], [0.86, { ...bend(14, 32, 26), ...gape(0.7), head: [BOW * 0.67 - 22, 0, 6], tongue3: [44, 0, 0] }], [1, sick(0.5, 0.4)]] },
  dizzy: { keys: [[0, sick(1, 0)], [0.5, sick(1, 1)], [1, sick(0.55, 0.4)], [1.5, sick(1, 0.2)]], loop: 2 },
  /** Oh! He sees the pepper, stands up like a candle, and is gone. */
  dive: { share: true, keys: [[0, { ...sway(0), ...bend(-20, 0, -6), ...gape(0), head: [BOW * 0.67 - 4, 0, 0], tuft: [-70, 0, 0], size: [0.86, 1.18, 0.86] }], [0.2, { ...bend(-14, 4, -4), ...gape(0), head: [BOW * 0.67 - 2, 0, 0], tuft: [-60, 0, 0], size: [0.9, 1.12, 0.9] }], [0.38, pipe(0, 0, 0.84)], [1, pipe(0, 0, 0.8)]] },
  /** Is it over? First one side, then the other, and then he is hungry again. */
  peek: { share: true, keys: [[0, pipe(0, 0, 0.8)], [0.35, { ...peer(0.8), size: [0.96, 1.04, 0.96] }], [0.6, { ...peer(-0.8), size: [0.96, 1.04, 0.96] }], [0.82, { ...sway(0), size: [1.06, 0.93, 1.06] }], [1, hungry(0, 0)]] },
  /** The mouth stays open the whole time: now a pepper can go in. He licks his lips from one side to the other. */
  yum: { keys: [[0, { ...hungry(0.2, 1.8), tongue1: [-6, 14, 0], tongue2: [-4, 26, 6], tongue3: [10, 26, 14] }], [0.17, { ...hungry(0.8, 0), tongue3: [30, 0, 0], size: [1.10, 0.90, 1.10] }], [0.34, { ...hungry(0.2, -1.8), tongue1: [-6, -14, 0], tongue2: [-4, -26, -6], tongue3: [10, -26, -14] }], [0.51, { ...hungry(0.8, 0), tongue3: [30, 0, 0], size: [0.97, 1.04, 0.97] }]], loop: 0.68 },
  /** The thread holds him at the cuff. He pulls back with all his length and springs forward again. The mouth never shuts. */
  tied: { keys: [[0, { ...hungry(1, 0), size: [1.12, 0.86, 1.12], tuft: [50, 0, 0] }], [0.2, strain(1)], [0.45, strain(1.25)], [0.54, { ...hungry(1, -1), size: [1.14, 0.84, 1.14], tuft: [50, 0, 0] }], [0.7, strain(-1)], [0.95, strain(-1.25)], [1.04, { ...hungry(1, 1), size: [1.14, 0.84, 1.14], tuft: [50, 0, 0] }]], loop: 1.1 },
  carried: { keys: [[0, limp(1)], [0.17, limp(0)], [0.34, limp(-1)], [0.51, limp(0)]], loop: 0.68 },
  flying: { keys: [[0, { ...limp(0.5, 0.6), ...gape(0.8), tongue2: [-20, 0, 0], tongue3: [-30, 0, 0], tuft: [60, 0, 0], size: [0.86, 1.2, 0.86] }], [0.12, { ...limp(-0.5, 0.6), ...gape(0.8), tongue2: [-20, 0, 0], tongue3: [-30, 0, 0], tuft: [60, 0, 0], size: [0.86, 1.2, 0.86] }]], loop: 0.24 },
  jailed: { keys: [[0, bars(0.2, 0)], [1.1, bars(1, 4)], [2.2, bars(1, 9)], [2.7, bars(0, 0)], [3.6, bars(-1, 4)], [4.6, bars(-1, 9)]], loop: 5.2 },
  /** The heroes have won, and he hums along with their dance. */
  won: { keys: [[0, { ...bars(1.2, 0), size: [1.03, 0.96, 1.03] }], [0.25, { ...bars(0, 3), size: [0.97, 1.04, 0.97] }], [0.5, { ...bars(-1.2, 0), size: [1.03, 0.96, 1.03] }], [0.75, { ...bars(0, 3), size: [0.97, 1.04, 0.97] }]], loop: 1 },

  // The entrance, after the yarn. Which of these he plays follows from what he ate and how green he is (see `entrance` in sock.ts).
  /** A ball of yarn! */
  spot: { keys: [[0, { ...sway(0), size: [0.94, 1.08, 0.94], tuft: [-40, 0, 0] }], [0.25, { ...bend(8, 24, 26), ...gape(0.3), head: [BOW * 0.67 - 12, 0, 8] }], [0.6, { ...bend(10, 26, 28), ...gape(0.5), head: [BOW * 0.67 - 16, 0, -6], tongue3: [30, 0, 0] }], [1, { ...hungry(0, 0) }]] },
  /** A long neck creeps to the pepper. He sniffs twice, tilts his head, and gives it one long lick from below to above. How far he creeps: `long` in sock.ts. */
  sniff: { keys: [[0, sway(0)], [0.5, lunge(0, 6)], [0.62, { ...lunge(0.12, -4), tuft: [-20, 0, 0] }], [0.74, lunge(0, 6)], [0.86, { ...lunge(0.12, -4), head: [-62, 0, 16] }], [1.0, { ...lunge(0, 4), head: [-56, 0, 16] }],
    [1.2, { ...lunge(0.5, 16), tongue1: [10, 0, 0], tongue2: [20, 0, 0], tongue3: [24, 0, 0] }], [1.42, { ...lunge(0.55, -8), tongue1: [-16, 0, 0], tongue2: [-30, 0, 0], tongue3: [-44, 0, 0] }], [1.6, { ...sway(0), ...bend(-20, 10, 6), head: [BOW * 0.67 - 14, 0, 0], tuft: [30, 0, 0] }], [1.9, sway(0)]] },
  queasy: { keys: [[0, { ...sway(0), ...bend(-14, 0, 0), tuft: [-60, 0, 0], size: [0.9, 1.12, 0.9] }], [0.3, sick(0.35, 0.2)], [0.65, sick(-0.35, 0.6)]], loop: 1 },
  shudder: { keys: [[0, shudder(1)], [0.1, shudder(-1)], [0.2, shudder(1)], [0.3, shudder(-0.9)], [0.4, shudder(0.7)], [0.5, shudder(-0.4)], [0.7, sway(0)]] },
};
