/** Every pose of Copycat, twelve times a second. The acts are told in sim/bosses/copycat.ts. While he copies, he takes the pose of the hero. */
import type { Boss, Unit } from "../../../contract.ts";
import { calmPose, LEGS, type Pose } from "./rig.ts";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** Past its end and back. */
export const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** These begin with a jump: no soft way into them. */
export const SNAP = new Set(["cream", "ouch", "flying"]);
/** In the show: she waves for so long. */
const WAVE = 0.6;

/** On his toes, tail up. `run` in meters. */
export function walk(o: Pose, run: number, go: number, high = 1): void { const a = run * 2.3; for (const i of [0, 1]) { const p = a + i * Math.PI, c = Math.cos(p), h = Math.max(0, sin(p)); o.feet[i][2] += c * 0.46 * go; o.feet[i][1] = h * 0.36 * go * high; o.toes[i] = -h * 0.55 * go; o.hands[i] = [i ? -1.15 : 1.15, 0.55, 0.35 - c * 0.55 * go]; } o.tip = 0.12 * sin(a) * go; o.tilt = -0.10 * sin(a) * go; o.up = LEGS - 0.02 + 0.10 * Math.abs(sin(a)) * go; o.tail = [0.35 * sin(a), 0.1]; }

/** `run`: how far he has walked, in meters. `hero`: whom he copies, or null in the show. */
export function want(b: Boss, time: number, beat: number, run: number, hero: Unit | null): Pose {
  const o = calmPose(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.4), go = clamp(Math.hypot(b.vel[0], b.vel[2]) / 4); if (beat % 41 < 2) o.lids = [1, 1]; o.tail = [0.25 * sin(time * 1.6), 0]; o.tall = 1 + 0.012 * breath;
  switch (b.act) {
    // Nose up: he is the finest cat of the whole fair.
    case "enter": case "strut": walk(o, run, Math.max(go, 0.25), 1.2); o.lean = -0.10; o.nod = -0.12; o.lids = [0.55, 0.55]; o.slant = -0.05; o.frown = [-0.05, -0.05]; o.mouth = [0.44, 1, 0, 0.2]; break;
    case "copy": {
      const act = hero?.act ?? (t < WAVE && b.x.demo ? "wave" : "move"); o.brows = [0.03, 0.03]; o.mouth = [0.48, 1, 0.35, 0];
      if (go > 0.12) { walk(o, run, go); o.lean = 0.06 * go; }
      else if (act === "wave") { o.hands[1] = [-1.25, 1.75, 0.4 + 0.25 * odd]; o.tilt = -0.12; }
      if (act === "kick") { const g = soft((hero?.t ?? 0) / 0.2); o.feet[0] = [0.42, 0.35 * sin(g * 3), -0.4 + 1.5 * g]; o.toes[0] = -0.5; o.lean = -0.16 * g; o.hands = [[1.1, 0.8, -0.4], [-1.3, 0.95, 0.7]]; o.mouth = [0.46, 0.8, 0.7, 0]; }
      else if (act === "grab") { o.hands = [[0.6, 0.6, 1.4], [-0.6, 0.6, 1.4]]; o.lean = 0.3; }
      else if (act === "carry" || act === "catchAndSlam") o.hands = [[0.7, 2.6, 0.2], [-0.7, 2.6, 0.2]];
      else if (act === "squashed") { o.tall = 0.7; o.hands = [[1.3, 0.4, 0.3], [-1.3, 0.4, 0.3]]; }
      // The wrong way round: he turns his nose away and laughs about it.
      if (b.x.other) { o.look = 0.22 * sin(time * 3); o.tilt += 0.10 * odd * (1 - go); o.lids = [0.45, 0.20]; o.frown = [-0.10, 0.25]; } break;
    }
    // The hand mirror goes up, and one eye shuts to aim.
    case "shine": { const w = soft(t / 0.35), late = t > b.dur - 0.4; o.hands = [[1.15, 0.35, 0.2], [-0.72, 1.25 * w + 0.35, 1.05]]; o.lean = late ? 0.12 : -0.08 * w; o.mirror = spring(t / 0.4) * 1.15; o.glow = late ? 1.3 : 0.25 + 0.55 * clamp(t / (b.dur - 0.4)) + 0.15 * odd; o.lids = [0.18, 0.85]; o.slant = 0.4; o.frown = [0.45, 0.35]; o.mouth = [0.46, 0.8, late ? 0.8 : 0.2, 0.4]; o.pupil = 0.18; o.feet = [[0.55, 0, 0.35], [-0.5, 0, -0.1]]; break; }
    // He sees nothing, feels about him, and slides.
    case "cream": { const s = clamp(t / 0.45), w = sin(time * 3.1); if (s < 1) { o.up = LEGS + 0.5 * sin(s * Math.PI); o.lean = 0.7 * sin(s * Math.PI); o.feet = [[0.5, 0.5 * sin(s * 3.1), 0.7], [-0.5, 0.3 * sin(s * 3.1), -0.6]]; o.hands = [[1.4, 1.6, 0.4], [-1.4, 1.6, 0.4]]; } else { o.tip = 0.14 * w; o.lean = 0.08; o.hands = [[0.85 + 0.35 * w, 0.85 + 0.2 * odd, 1.0], [-0.85 + 0.35 * w, 0.85 - 0.2 * odd, 1.0]]; o.feet = [[0.5, 0.06 * Math.max(0, w), 0.2], [-0.5, 0.06 * Math.max(0, -w), 0.05]]; o.look = 0.35 * w; o.nod = 0.1; } o.cream = s > 0.35 ? 0.8 + 0.2 * spring((s - 0.35) * 1.6) : 0; o.mouth = [0.30, -0.6, 0.7 + 0.2 * odd, 0]; o.tail = [0.6 * w, 0.25]; break; }
    // One long lick, all around.
    case "clean": o.cream = Math.max(0, 1 - k * 1.7); o.hands = [[0.45, 1.35, 1.0], [-0.45 + 0.35 * sin(k * 12), 1.40 + 0.2 * sin(k * 12), 1.0]]; o.lids = [0.7, 0.7]; o.slant = -0.2; o.mouth = [0.40, 1, 0.55, 0.5 * odd]; o.tilt = 0.14 * sin(k * 12); break;
    // Like a top, and then a look at what is gone.
    case "ouch": if (k < 0.62) { o.hands = [[1.45, 1.3 + 0.2 * odd, 0.2], [-1.45, 1.3 - 0.2 * odd, 0.2]]; o.feet = [[0.3, 0.2, 0.2], [-0.5, 0.05, -0.1]]; o.tall = 1.12; o.lids = [0, 0]; o.slant = 0; o.pupil = 0.12; o.frown = [-0.45, -0.45]; o.brows = [0.12, 0.12]; o.mouth = [0.34, -0.4, 1, 0]; o.tail = [0.9, 0.5]; } else { o.tall = 0.78 + 0.22 * spring((k - 0.62) / 0.3); o.hands = [[0.40, 2.05 + 0.1 * odd, 0.7], [-0.40, 2.05 - 0.1 * odd, 0.7]]; o.gaze = [0, 0.6]; o.lids = [0.05, 0.05]; o.slant = -0.2; o.pupil = 0.22; o.frown = [-0.4, -0.4]; o.mouth = [0.22, -0.9, 0.3, 0]; } break;
    case "dizzy": { const g = sin(time * 2.6), h = sin(time * 5.2); o.up = LEGS - 0.10 + 0.08 * h; o.feet = [[0.62, 0.05 * Math.max(0, h), 0.2 + 0.1 * g], [-0.62, 0.05 * Math.max(0, -h), 0.2 - 0.1 * g]]; o.hands = [[1.35, 0.9 + 0.35 * g, 0.4], [-1.35, 0.9 - 0.35 * g, 0.4]]; o.tip = 0.18 * g; o.lean = 0.10 * sin(time * 1.9); o.turn = 0.25 * sin(time * 1.3); o.tilt = 0.25 * sin(time * 2.6 + 0.8); o.nod = 0.12; o.dizzy = 1; o.lids = [0.04, 0.10]; o.slant = -0.1; o.frown = [-0.35, 0.1]; o.brows = [0.08, 0.04]; o.mouth = [0.34, -0.2, 0.55, 0.7 * g]; o.tail = [0.7 * g, 0.4]; break; }
    case "carried": case "flying": { const g = b.act === "flying" ? 1 : 0.6; o.hands = [[1.4, 1.0 + 0.5 * g * odd, 0.3], [-1.4, 1.0 - 0.5 * g * odd, 0.3]]; o.feet = [[0.5, 0.12 + 0.14 * odd, 0.4 * g * odd], [-0.5, 0.12 - 0.14 * odd, -0.4 * g * odd]]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.frown = [-0.4, -0.4]; o.mouth = [0.36, -0.4, 0.8, 0.3 * odd]; o.tail = [0.8 * odd, 0.3]; break; }
    // Both paws on the bars, ears down. He is sorry for himself.
    case "jailed": o.hands = [[0.62, 0.95, 1.05], [-0.62, 0.95, 1.05]]; o.lids = [0.20, 0.20]; o.slant = -0.42; o.frown = [-0.5, -0.5]; o.brows = [0.04, 0.04]; o.mouth = [0.24 + 0.02 * odd, -1, 0.08, 0]; o.gaze = [0.6 * sin(time * 1.3), 0.25]; o.pupil = 0.62; o.nod = 0.12; o.tilt = 0.08 * sin(time * 1.4); break;
  }
  return o;
}
