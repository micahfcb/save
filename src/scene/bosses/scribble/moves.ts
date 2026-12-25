/** What the Scribble does with his body: one pose for each act. Places in meters in his own space, x is his left, z forward. */
import type { Boss, V3 } from "../../../contract.ts";

type Two = [number, number];
export type Pose = {
  up: number; tall: number; lean: number; tip: number; turn: number; hands: [V3, V3]; feet: [V3, V3]; toes: Two; /** How far his elbows stand out. */ bend: Two; /** Turns of the crayon in his hand. */ crayon: V3;
  brows: Two; /** Above 0 angry: down to the nose. Below 0 worried. */ frown: Two; lids: Two; /** Lids: above 0 angry, below 0 sad. */ slant: number; pupil: number; gaze: Two; /** Open, smile, wide, skew. */ mouth: [number, number, number, number];
  dizzy: number; /** How far his own line binds him. */ wrap: number; ball: number; /** The loops say: kick here. */ sign: number; /** Hands and feet are there. */ grown: number; box: number; /** The crayon in his hand is there. */ pen: number; swing: number;
};
/** Proud: a fist on his hip, the crayon beside him like a staff, his chin high. */
export const calmPose = (): Pose => ({ up: 0, tall: 1, lean: -0.05, tip: 0.05, turn: 0, hands: [[1.42, 1.72, 0.30], [-1.86, 1.86, 0.5]], feet: [[0.62, 0, 0.05], [-0.66, 0, 0.12]], toes: [0, 0], bend: [0.95, 0.25], crayon: [0.03, 0, 0.10], brows: [0.10, 0.24], frown: [-0.16, 0.26], lids: [0.24, 0.10], slant: 0.10, pupil: 0.44, gaze: [0, -0.15], mouth: [0.62, 0.62, 0.84, 0.35], dizzy: 0, wrap: 0, ball: 0, sign: 0, grown: 1, box: 1, pen: 1, swing: 0 });
/** These begin with a jump: no soft way into them. */
export const SNAP = new Set(["enter", "snap", "dizzy", "carried", "flying", "jailed", "slip"]);
/** These follow their goal at once. */
export const HARD = new Set<string>(["wrap", "sign", "grown", "box", "pen"]);
/** Seconds that fit the moves well. The rules may take others. */
export const TANGLE = { enter: 3.2, ready: 0.7, admire: 1.6, stare: 1.1, stamp: 1.2, tangle: 0.8, snap: 0.9, untangle: 0.7, pack: 0.8 };

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin, spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** steps: meters that he has walked. sx, sz: which way he goes, seen from himself. */
export type Walk = { steps: number; speed: number; sx: number; sz: number };

export function want(b: Boss, time: number, beat: number, w: Walk): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), breath = sin(time * 2.4), odd = beat % 2 ? 1 : -1, o = calmPose(); o.tall = 1 + 0.02 * breath; o.tip = 0.05 + 0.02 * sin(time * 1.2); if ((time * 0.29) % 1 > 0.965) o.lids = [0.95, 0.95];
  /** His feet follow the ground. */
  const walk = () => { const go = clamp(w.speed / 1.2), a = w.steps * 2.5, far = 0.42 + 0.05 * Math.min(6, w.speed); for (const i of [0, 1]) { const c = Math.cos(a + i * Math.PI) * far * go, h = Math.max(0, sin(a + i * Math.PI)) * 0.42 * go, f = o.feet[i]; f[0] = f[0] * (1 - 0.35 * go) + c * w.sx; f[2] += c * w.sz; f[1] = h; o.toes[i] = -h * 0.9; } o.up += 0.10 * Math.abs(sin(a)) * go; o.tip += 0.07 * sin(a) * go; o.swing = 0.16 * sin(a) * go; };
  /** Bound from his chest to his knees. The crayon sticks in the loops behind him. */
  const bound = (g: number) => { o.wrap = g; const s = soft(g); o.hands = [[1.02 - 0.05 * s, 1.40, 0.62], [-1.02 + 0.05 * s, 1.52, 0.60]]; o.bend = [0.35, 0.35]; o.feet = [[0.24, 0, 0.12], [-0.24, 0, 0.08]]; o.crayon = [0.25, 0.3, 1.02]; };
  switch (b.act) {
    case "walk": walk(); o.hands[1] = [-1.36, 1.75, 0.85]; o.crayon = [-0.85, 0.25, 0.32]; o.hands[0] = [1.42, 1.5 + 0.1 * sin(w.steps * 2.5), 0.15 + 0.5 * sin(w.steps * 2.5)]; o.bend = [0.5, 0.5]; break;
    // Look here! The crayon goes up like a baton.
    case "ready": { const g = spring(t / 0.5); o.hands[1] = [-1.55, 1.8 + 1.35 * g, 0.55]; o.crayon = [0.12, 0, 0.18 * sin(time * 14) * (1 - k)]; o.hands[0] = [1.35, 2.5 * g + 1.4 * (1 - g), 0.5]; o.bend = [0.4, 0.1]; o.tall = 1 + 0.09 * sin(clamp(t / 0.35) * Math.PI); o.brows = [0.26, 0.30]; o.frown = [-0.1, -0.1]; o.lids = [0, 0]; o.mouth = [0.85, 0.8, 0.86, 0]; o.up = 0.35 * sin(clamp(t / 0.35) * Math.PI); break; }
    // Hard at work: his tongue helps, one eye is half shut, and his body follows the line.
    case "draw": walk(); o.lean = 0.20 + 0.03 * odd; o.tip -= 0.14; o.turn = -0.12; o.hands[0] = [1.5, 2.55 + 0.25 * sin(time * 8), 0.1]; o.bend[0] = 0.4; o.lids = [0.10, 0.34]; o.slant = 0.16; o.brows = [0.22, 0]; o.frown = [0.12, -0.32]; o.gaze = [-0.45, -0.8]; o.pupil = 0.40; o.mouth = [0.40, 0.75, 0.5, 0.85]; break;
    // Finished! He throws his arms up and laughs.
    case "admire": { const h = Math.abs(sin(t * 9)); o.up = 0.28 * h; o.tall = 1.04 - 0.10 * (1 - h); o.hands = [[1.5, 3.2, 0.3], [-1.55, 3.0 + 0.1 * odd, 0.4]]; o.bend = [0.15, 0.1]; o.crayon = [0.1, 0, 0.5]; o.mouth = [1.0, 0.85, 0.92, 0]; o.lids = [0.42, 0.42]; o.slant = -0.1; o.brows = [0.24, 0.26]; o.frown = [-0.2, -0.2]; o.lean = -0.14; for (const f of o.feet) f[1] = 0.2 * h; break; }
    // His work! The jaw drops to his feet, the arms hang, and his eyes follow the smear.
    case "stare": { const g = spring(t / 0.45); o.mouth = [1.15 * g, -0.12, 0.60, 0]; o.lids = [0, 0]; o.pupil = 0.21; o.brows = [0.34 * g, 0.36 * g]; o.frown = [-0.34, -0.34]; o.tall = 1 + 0.12 * sin(clamp(t / 0.3) * Math.PI) - 0.04; o.hands = [[1.12, 0.95, 0.45], [-1.18, 1.05, 0.6]]; o.bend = [0.12, 0.12]; o.crayon = [0.5, 0, 0.55]; o.gaze = [0.7 * sin(t * 3.2), -0.62]; o.lean = 0.12; break; }
    // Five times a second a foot comes down. His fists shake.
    case "stamp": { const f = t * 5, i = Math.floor(f) % 2, u = f % 1, h = u < 0.7 ? sin((u / 0.7) * Math.PI) : 0; o.feet[i][1] = 0.72 * h; o.toes[i] = -0.35 * h; o.tall = 0.92 + 0.13 * h; o.tip = (i ? -1 : 1) * 0.13 * h; o.hands = [[1.42, 2.35 + 0.14 * odd, 0.7], [-1.5, 2.45 - 0.14 * odd, 0.7]]; o.bend = [0.5, 0.35]; o.crayon = [0.2, 0, 0.45 + 0.1 * odd]; o.brows = [-0.06, -0.06]; o.frown = [0.48, 0.48]; o.lids = [0.26, 0.26]; o.slant = 0.38; o.pupil = 0.34; o.mouth = [0.46, -0.85, 0.78, 0]; o.lean = 0.10; o.swing = 0.2 * odd; break; }
    case "tangle": bound(k * 1.02); o.tall = 1 - 0.10 * soft(k); o.mouth = [0.6, -0.4, 0.62, 0]; o.lids = [0.05, 0.05]; o.pupil = 0.24; o.gaze = [odd, 0]; o.brows = [0.24, 0.24]; o.frown = [-0.3, -0.3]; break;
    // Kick me: tied like a parcel he sways on two feet that stand too close, and looks down at himself.
    case "tangled": bound(1.05); o.sign = soft(t / 0.25); o.tip = 0.17 * sin(t * 4.4); o.lean = 0.05 + 0.05 * sin(t * 3.1); o.tall = 0.93 + 0.04 * Math.abs(sin(t * 8.8)); o.up = 0.10 * Math.max(0, sin(t * 8.8)); o.gaze = [0.75 * sin(t * 2.2), -0.55]; o.pupil = 0.27; o.lids = [0.02, 0.16]; o.brows = [0.28, 0.10]; o.frown = [-0.42, -0.30]; o.mouth = [0.34 + 0.12 * odd * sin(t * 6), -0.7, 0.66, 0.3 * odd]; o.crayon[2] += 0.06 * odd; o.swing = 0.12 * sin(t * 8); break;
    // Hit. The loops jump off, and he sees his crayon fly.
    case "snap": { const g = 1 - k; o.wrap = Math.max(0, 1 - t / 0.16); o.tall = 1 - 0.30 * Math.exp(-t * 9) * Math.cos(t * 26); o.lean = -0.30 * Math.exp(-t * 4); o.hands = [[1.6, 2.7, 0.4], [-1.65, 2.5, 0.5]]; o.bend = [0.2, 0.2]; o.crayon = [0.3, 0, 0.7]; const shut = t < 0.18; o.lids = shut ? [0.97, 0.97] : [0, 0]; o.pupil = 0.22; o.gaze = [0.8, 0.5 - k]; o.brows = [0.34, 0.34]; o.frown = [-0.4, -0.4]; o.mouth = [shut ? 0.3 : 1.0, -0.35, 0.62, 0]; o.up = 0.4 * sin(clamp(t / 0.4) * Math.PI); o.swing = 0.6 * g * odd; break; }
    case "untangle": { const g = soft((k - 0.2) / 0.4); bound(1.05 * (1 - g)); if (g > 0.4) { o.hands = [[1.7, 2.3, 0.3], [-1.75, 2.2, 0.4]]; o.bend = [0.1, 0.1]; o.crayon = [0.1, 0, 0.35]; } o.mouth = [0.7, 0.7, 0.86, 0]; o.lids = [0.3, 0.3]; o.slant = 0.3; o.frown = [0.35, 0.35]; o.brows = [0, 0]; o.tall = 1 + 0.12 * g * sin(k * 20); break; }
    case "pack": ball(o, soft(k * 1.3)); o.dizzy = k > 0.4 ? 1 : 0; o.mouth = [0.5, -0.4, 0.6, 0]; break;
    case "dizzy": ball(o, 1); o.tip = 0.16 * sin(time * 1.9); o.lean = 0.08 * sin(time * 1.4); o.dizzy = 1; o.mouth = [0.42 + 0.1 * sin(time * 3), -0.45, 0.62, 0.3 * sin(time * 1.9)]; o.frown = [-0.4, -0.4]; break;
    case "carried": case "flying": ball(o, 1); o.dizzy = 1; o.mouth = [0.85, -0.2, 0.62, 0]; o.tip = 0.08 * sin(time * 7); for (const i of [0, 1]) { o.hands[i][1] += 0.25 * sin(time * 13 + i * 2); o.feet[i][1] += 0.12 * sin(time * 15 + i * 3); } break;
    // He holds two bars and sulks.
    case "jailed": o.hands = [[0.92, 1.75, 1.32], [-0.92, 1.85, 1.32]]; o.bend = [0.45, 0.45]; o.lean = 0.10; o.tip = 0.03 * sin(time * 1.1); o.lids = [0.36, 0.36]; o.slant = -0.42; o.brows = [0.08, 0.08]; o.frown = [-0.42, -0.42]; o.gaze = [0.7 * sin(time * 1.1), -0.35]; o.mouth = [0.05, -0.75, 0.52, 0]; o.tall = 0.94 + 0.015 * breath; break;
    // Sorry! Hands together, a foot draws small rings, and big eyes look up.
    case "sorry": o.hands = [[0.24, 1.02, 1.28], [-0.22, 1.04, 1.28]]; o.bend = [0.5, 0.5]; o.lean = 0.16 + 0.04 * sin(time * 2); o.tip = 0.08 * sin(time * 1.3); o.feet[0] = [0.62 + 0.12 * Math.cos(time * 5), 0.05, 0.25 + 0.12 * sin(time * 5)]; o.toes[0] = 0.4; o.lids = [0.04, 0.04]; o.pupil = 0.60; o.gaze = [0.15, 0.42]; o.brows = [0.20, 0.20]; o.frown = [-0.52, -0.52]; o.mouth = [0.12, -0.55, 0.42, 0]; o.tall = 0.93; break;
    // Thin as a line he passes between two bars. Outside he pops open, laughs and is gone.
    case "slip": { const pop = spring((k - 0.54) / 0.14), g = soft((k - 0.06) / 0.16) * clamp(1 - pop), laugh = k > 0.54; o.tall = 1 + 0.85 * g; o.hands = laugh ? [[1.5, 3, 0.3], [-1.5, 3, 0.3]] : [[0.5, 1.2, 0.8], [-0.5, 1.2, 0.8]]; o.bend = [0.1, 0.1]; o.mouth = laugh ? [0.95, 0.8, 0.9, 0] : [0.1, 0.5, 0.4, 0]; o.lids = [0.3, 0.3]; break; }
    // The lines are not all there yet. In the end he shakes himself, and strikes his pose.
    case "enter": { if (k < 0.74) o.grown = 0; else o.grown = clamp((k - 0.74) / 0.06); const u = spring((k - 0.86) / 0.14); if (k < 0.86) { o.lids = [0.95, 0.95]; o.box = 0; } else { o.tall = 1 + 0.14 * (1 - u); o.lids = [0.24 * u, 0.1 * u]; o.pupil = 0.3 + 0.14 * u; o.mouth = [0.62, 0.62, 0.84 * clamp(u), 0.35]; } break; }
  }
  return o;
}
/** A round ball of line. Hands and feet stick out of it. */
function ball(o: Pose, g: number): void { o.ball = g; o.up = -1.0 * g; o.tall = 1 + 0.02 * g; const mix = (a: number, b: number) => a + (b - a) * g; for (const i of [0, 1]) { const s = i ? -1 : 1; o.hands[i] = [mix(o.hands[i][0], s * 1.22), mix(o.hands[i][1], 1.15), mix(o.hands[i][2], 0.35)]; o.feet[i] = [mix(o.feet[i][0], s * 0.44), 0.02, mix(o.feet[i][2], 0.80)]; o.toes[i] = -0.5 * g; } o.bend = [0.1, 0.1]; o.brows = [0.16, 0.16]; o.lids = [0.04, 0.04]; o.frown = [-0.3, -0.3]; }
