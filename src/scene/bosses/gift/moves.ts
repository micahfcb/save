/** Every pose of Grumpy Gift, twelve times a second. The acts are told in sim/bosses/gift.ts. */
import type { Boss } from "../../../contract.ts";
import { calmPose, LEGS, type Pose } from "./rig.ts";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** Past its end and back. */
export const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** These begin with a jump: no soft way into them. */
export const SNAP = new Set(["enter", "leap", "land", "found", "bored", "fooled", "flying"]);
/** `enter`: he falls down as a box, the legs come out, the eyes open, and he stamps his foot. */
export const ENTER = { down: 0.36, legs: 0.52, eyes: 0.74, stamp: 1.08 };
/** `shut`: legs in, lid down, no face. After `gone` he looks like the others. */
export const SHUT = { wink: 0.42, gone: 0.86 };
/** `found`: the paper is off after so much of it. */
export const RIP = 0.24;

const crossed = (o: Pose, up = 0) => { o.hands = [[-0.26, 0.17 + up, 1.12], [0.26, 0.09 + up, 1.18]]; o.bend = [0.42, 0.42]; };
/** All of him is in the box. */
const box = (o: Pose, k: number) => { o.up *= 1 - k; o.legs = 1 - soft(k * 1.2); o.arms = 1 - soft(k * 1.5); };

/** The big one with legs. `run`: how far he has walked, in meters. */
export function want(b: Boss, time: number, beat: number, run: number): Pose {
  const o = calmPose(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.4); if (beat % 43 < 2 && b.act !== "enter") o.lids = [1, 1];
  switch (b.act) {
    case "enter": {
      if (t < ENTER.legs) { o.legs = o.arms = o.face = 0; o.up = 0; o.tall = t < ENTER.down ? 1.12 : 0.68 + 0.32 * spring((t - ENTER.down) / 0.3); o.lid = t < ENTER.down ? 0.25 : 0; break; }
      const g = spring((t - ENTER.legs) / 0.5); o.up = LEGS * g; o.legs = o.arms = clamp(g * 1.4); o.lid = 0.35 * sin(clamp((t - ENTER.legs) / 0.5) * Math.PI); crossed(o);
      if (t < ENTER.eyes) { o.face = clamp((t - ENTER.legs) / 0.1, 0.3); o.lids = [1, 1]; } else if (t > ENTER.stamp) { const s = sin(clamp((t - ENTER.stamp) / 0.3) * Math.PI); o.feet[0] = [0.44, 0.38 * s, 0.35]; o.toes[0] = -0.4 * s; o.tip = 0.08 * s; o.frown = [0.45, 0.45]; o.mouth = [0.46, -1, 0.1, 0]; } break;
    }
    // Arms crossed. One foot taps.
    case "still": crossed(o, 0.01 * breath); o.toes[0] = beat % 4 < 2 ? -0.45 : 0; o.tall = 1 + 0.012 * breath; o.lid = 0.02 + 0.02 * breath; o.tip = 0.03 * sin(time * 1.3); o.mouth = [0.44, -1, 0.02, 0.15]; break;
    case "crouch": o.tall = 1 - 0.24 * soft(k * 1.5) + 0.02 * odd * k; o.up = LEGS - 0.5 * soft(k * 1.5); o.hands = [[1.2, 0.35, -0.75], [-1.2, 0.35, -0.75]]; o.lean = 0.16; o.lids = [0.36, 0.36]; o.slant = 0.42; o.frown = [0.5, 0.5]; o.mouth = [0.46, 0.75, 0.35, 0.1]; o.pupil = 0.36; o.lid = 0.05 * k * (beat % 2); break;
    case "leap": { const g = sin(k * Math.PI); o.tall = 1.16 - 0.1 * k; o.hands = [[1.5, 1.7, 0.2 + 0.2 * odd], [-1.5, 1.7, 0.2 - 0.2 * odd]]; o.feet = [[0.5, 0.32 * g, 0.3], [-0.5, 0.18 * g, -0.1]]; o.toes = [0.7 * g, 0.7 * g]; o.up = LEGS + 0.1; o.lid = 0.45 * g; o.open = 0.2 * g; o.lids = [0.08, 0.08]; o.slant = 0.2; o.mouth = [0.44, 0.7, 0.9, 0]; o.pupil = 0.34; break; }
    case "land": o.tall = 0.55 + 0.45 * spring(k * 1.2); o.up = 0.25 + (LEGS - 0.25) * soft(k * 1.6); o.feet = [[0.75, 0, 0.3], [-0.75, 0, 0.3]]; o.lid = 0.3 * (1 - k) * (beat % 2); o.hands = [[1.5, 0.9 - 0.5 * k, 0.2], [-1.5, 0.9 - 0.5 * k, 0.2]]; o.lids = [0.6 * (1 - k), 0.6 * (1 - k)]; o.mouth = [0.4, -0.6, 0.2 * (1 - k), 0]; break;
    // He tramps along, nose up.
    case "walk": { const a = run * 2.1; for (const i of [0, 1]) { const p = a + i * Math.PI; o.feet[i][2] += Math.cos(p) * 0.52; o.feet[i][1] = Math.max(0, sin(p)) * 0.42; o.toes[i] = -Math.max(0, sin(p)) * 0.5; o.hands[i] = [i ? -1.3 : 1.3, 0.35, 0.2 - Math.cos(p) * 0.6]; } o.tip = 0.13 * sin(a); o.up = LEGS - 0.04 + 0.08 * Math.abs(Math.cos(a)); o.lean = -0.06; o.lid = 0.05 * Math.abs(Math.cos(a)); o.lids = [0.45, 0.45]; break; }
    // Two fingers in his mouth, and the boxes come down.
    case "call": { const w = soft(k * 4); o.hands = [[0.30, 0.42 * w + 0.2, 1.22], [-1.55, 0.5 + 1.0 * w + 0.1 * odd, 0.2]]; o.bend = [0.5, 0.2]; o.mouth = [0.13, 0, 0.6, 0]; o.lids = [0.5, 0.5]; o.slant = 0.05; o.frown = [0.05, 0.05]; o.brows = [0.08, 0.08]; o.lean = -0.1 * w; o.tall = 1 + 0.07 * w * (beat % 2); o.lid = 0.12 * (beat % 2); break; }
    // A wink, then he is gone.
    case "shut": {
      if (k < SHUT.wink) { o.lids = [0.12, 1]; o.slant = 0; o.frown = [-0.1, 0.35]; o.mouth = [0.46, 0.95, 0.12, 0.3]; o.lid = 0.3 * soft(k / SHUT.wink); o.open = 0.28 * soft(k / SHUT.wink); o.hands = [[0.5, 0.6, 1.3], [-1.4, 0.4, 0.3]]; break; }
      const g = clamp((k - SHUT.wink) / 0.34); box(o, g); o.lid = 0.3 * (1 - soft(g * 1.4 - 0.3)); o.open = 0.28 * (1 - soft(g * 1.4 - 0.3)); o.tall = 1 - 0.18 * sin(clamp((g - 0.5) * 2) * Math.PI); o.lids = [0.25 + 0.75 * g, 0.25 + 0.75 * g]; o.slant = 0; o.mouth = [0.4 * (1 - 0.6 * g), 0.9, 0, 0]; o.face = k > 0.76 ? clamp((SHUT.gone - k) / 0.1) : 1; break;
    }
    // Nobody wants to play: he climbs out and yawns.
    case "bored": { const g = spring(k * 1.6); o.up = LEGS * g; o.legs = o.arms = clamp(g * 1.4); o.hands = [[1.5, 0.95, 0.5], [-1.5, 0.95, 0.5]]; o.lids = [0.6, 0.6]; o.slant = -0.2; o.frown = [-0.2, -0.2]; o.mouth = [0.26, -0.2, 0.95 * sin(k * Math.PI), 0]; o.lid = 0.12 * sin(k * Math.PI); break; }
    // Oh no! He shoots up, the paper goes to bits, and he pats himself: that one is gone.
    case "found": {
      if (k < 0.62) { const g = clamp(k / 0.5); o.tall = 1.2 - 0.25 * g; o.hands = [[1.5, 1.6 + 0.15 * odd, 0.3], [-1.5, 1.6 - 0.15 * odd, 0.3]]; o.feet = [[0.6, 0.16 + 0.14 * odd, 0.3], [-0.6, 0.16 - 0.14 * odd, 0.1]]; o.toes = [0.5, 0.5]; o.lids = [0, 0]; o.slant = 0; o.pupil = 0.24; o.frown = [-0.4, -0.4]; o.brows = [0.14, 0.14]; o.mouth = [0.34, -0.5, 1, 0]; o.lid = 0.7 * (1 - g); o.open = 0.4 * (1 - g); o.tilt = 0.2 * odd; }
      else { o.tall = 0.72 + 0.28 * spring((k - 0.62) / 0.3); o.hands = [[0.62, 0.55 + 0.1 * odd, 1.1], [-0.62, 0.55 - 0.1 * odd, 1.1]]; o.gaze = [0, -0.8]; o.lids = [0.05, 0.05]; o.slant = -0.2; o.pupil = 0.36; o.frown = [-0.35, -0.35]; o.mouth = [0.22, -0.8, 0.35, 0]; } break;
    }
    // His knees are of rubber, and everything goes round.
    case "dizzy": { const g = sin(time * 2.6), h = sin(time * 5.2); o.up = 0.72 + 0.10 * h; o.feet = [[0.66, 0.05 * Math.max(0, h), 0.2 + 0.1 * g], [-0.66, 0.05 * Math.max(0, -h), 0.2 - 0.1 * g]]; o.toes = [-0.25 - 0.2 * g, -0.25 + 0.2 * g]; o.hands = [[1.55, 0.95 + 0.35 * g, 0.4], [-1.55, 0.95 - 0.35 * g, 0.4]]; o.tip = 0.20 * g; o.lean = 0.10 * sin(time * 1.9); o.turn = 0.25 * sin(time * 1.3); o.lid = 0.16 + 0.05 * g; o.tilt = 0.18 * sin(time * 2.6 + 0.8); o.open = 0.22; o.dizzy = 1; o.lids = [0.06, 0.16]; o.slant = -0.1; o.frown = [-0.35, 0.1]; o.brows = [0.08, 0.04]; o.mouth = [0.40, -0.25, 0.5, 0.7 * g]; break; }
    case "carried": case "flying": { const g = b.act === "flying" ? 1 : 0.6; o.hands = [[1.5, 0.9 + 0.5 * g * odd, 0.3], [-1.5, 0.9 - 0.5 * g * odd, 0.3]]; o.feet = [[0.55, 0.12 + 0.14 * odd, 0.4 * g * odd], [-0.55, 0.12 - 0.14 * odd, -0.4 * g * odd]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.frown = [-0.4, -0.4]; o.mouth = [0.36, -0.4, 0.75, 0.3 * odd]; o.lid = 0.12 + 0.08 * odd; o.open = 0.2; break; }
    // He holds two bars. His lower lip trembles.
    case "jailed": o.hands = [[0.72, 0.85, 1.30], [-0.72, 0.85, 1.30]]; o.bend = [0.25, 0.25]; o.lids = [0.22, 0.22]; o.slant = -0.42; o.frown = [-0.5, -0.5]; o.brows = [0.05, 0.05]; o.mouth = [0.26 + 0.02 * odd, -1, 0.08, 0]; o.gaze = [0.6 * sin(time * 1.3), 0.25]; o.pupil = 0.54; o.tip = 0.04 * sin(time * 1.4); o.lid = 0.02; break;
  }
  return o;
}

/** The small fellow of plain card who sits in the box: he peeps out, he laughs, and he moves house. `clue` 2 or 3, or "fooled", or "house". Told as if he stood on the ground. */
export function wantSmall(why: "peep" | "wave" | "laugh" | "house", t: number, k: number, time: number, beat: number): Pose {
  const o = calmPose(), odd = beat % 2 ? 1 : -1; o.bare = 1; o.legs = 0; o.up = 0; o.arms = 0; o.lids = [0.1, 0.1]; o.slant = 0; o.frown = [-0.1, -0.1]; o.brows = [0.08, 0.08]; o.gaze = [0.8 * sin(time * 1.7), 0]; o.pupil = 0.44; o.mouth = [0.2, 0.5, 0.05, 0];
  if (why === "wave") { o.arms = 1; o.hands = [[1.35, 1.7 + 0.12 * odd, 0.5 + 0.2 * odd], [-1.2, 1.0, 0.9]]; o.mouth = [0.34, 0.9, 0.35, 0]; }
  if (why === "laugh") { const h = Math.abs(sin(time * 9)); o.arms = 1; o.hands = [[-0.1 + 0.4, 0.45, 1.25], [-1.1, 1.0 - 0.2 * h, 1.1]]; o.lids = [0.62, 0.62]; o.slant = -0.2; o.gaze = [0, 0]; o.brows = [0.14, 0.14]; o.mouth = [0.44, 1, 0.55 + 0.45 * h, 0]; o.tall = 1 + 0.08 * h; o.tip = 0.1 * sin(time * 4.5); void t; }
  if (why === "house") { const g = sin(clamp((k - 0.2) / 0.6) * Math.PI); o.legs = o.arms = clamp(g * 2.5); o.up = LEGS * o.legs; o.hands = [[1.4, 1.5 + 0.2 * odd, 0.2], [-1.4, 1.5 - 0.2 * odd, 0.2]]; o.feet = [[0.5, 0.15 + 0.12 * odd, 0.35 * odd], [-0.5, 0.15 - 0.12 * odd, -0.35 * odd]]; o.lids = [0, 0]; o.gaze = [0, -0.5]; o.pupil = 0.36; o.mouth = [0.36, 0.9, 0.6, 0]; }
  return o;
}
