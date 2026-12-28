/** Every pose of Tricky Tops, twelve times a second. The acts are told in sim/bosses/tricky.ts. On two feet he waddles like a toy, on all fours he means it. */
import type { Boss } from "../../../contract.ts";
import { FOURS, HIP, calmPose, type Pose } from "./rig.ts";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** Past its end and back. */
export const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** These begin with a jump: no soft way into them. */
export const SNAP = new Set(["charge", "stuck", "hurt", "flying"]);

/** He waddles, and the collar and the tail swing behind. `run` in meters. */
export function waddle(o: Pose, run: number, go: number): void { const a = run * 2.3; for (const i of [0, 1]) { const p = a + i * Math.PI; o.legs[i][0] = -0.62 * Math.cos(p) * go; o.step[i] = 0.16 * Math.max(0, sin(p)) * go; o.arms[i][0] = -0.3 + 0.55 * Math.cos(p) * go; } o.tip = 0.13 * sin(a) * go; o.up = HIP + 0.09 * Math.abs(sin(a)) * go; o.head[2] = -0.12 * sin(a - 0.6) * go; o.frill[1] = 0.12 * sin(a - 1.1) * go; o.tail[0] = 0.4 * sin(a - 0.8) * go; }
/** On all fours. `gait`: the turn of his legs, `go`: how much they move. */
export function fours(o: Pose, gait: number, go: number): void { o.lean = FOURS; o.up = 0.62; o.back = 0.62; o.arms = [[0, 0.06], [0, 0.06]]; o.legs = [[0, 0.06], [0, 0.06]]; for (const i of [0, 1]) { const p = gait + i * 0.7; o.legs[i][0] = 0.9 * Math.cos(p) * go; o.arms[i][0] = 0.9 * Math.cos(p + 2.4) * go; } o.up += 0.12 * go * Math.max(0, sin(gait)); o.head = [0.02, 0, 0]; }

/** `run`: how far he has walked, in meters. */
export function want(b: Boss, time: number, beat: number, run: number): Pose {
  const o = calmPose(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.6), go = clamp(Math.hypot(b.vel[0], b.vel[2]) / 2.5); if (beat % 41 < 2) o.lids = [1, 1]; o.tall = 1 + 0.015 * breath; o.tail[0] = 0.18 * sin(time * 2.1);
  switch (b.act) {
    // He shows his horns: head high, collar wide.
    case "enter": if (t < 0.35) waddle(o, t * 4, 0.9); else { const g = spring((t - 0.35) / 0.5); o.head = [-0.30 * g, 0.18 * sin(t * 13), 0]; o.lean = -0.12 * g; o.arms = [[-0.2, 1.1 * g], [-0.2, 1.1 * g]]; o.frill[0] = -0.25 * g; o.lids = [0.42, 0.42]; o.slant = 0; o.mouth = [0.34, 1, 0.5, 0]; } break;
    case "still": waddle(o, run, go); o.head[1] = 0.12 * sin(time * 1.4); o.mouth = [0.30, 0.8, 0.1, 0.1]; break;
    case "trot": waddle(o, run, Math.max(go, 0.25)); o.head[0] = -0.08; o.lids = [0.30, 0.30]; o.slant = 0.05; o.mouth = [0.32, 0.9, 0.12, 0.2]; break;
    // Red! Down on all fours, eyes wide, and he cannot look away from it.
    case "eye": { fours(o, run * 1.7, go); o.lids = [0, 0]; o.slant = 0; o.pupil = 0.30; o.frown = [-0.2, -0.2]; o.brows = [0.08, 0.08]; o.mouth = [0.16, 0.1, 0.55, 0]; o.head[0] = -0.12; o.frill[0] = -0.2; o.tail = [0.5 * sin(time * 9), 0.3]; break; }
    // The foot scrapes, faster and faster, the head goes down, and his cheeks blow.
    case "scrape": { fours(o, 0, 0); const s = t * (6 + 5 * k), f = sin(s * 2); o.arms[0] = [0.5 * f + 0.15, 0.06]; o.up = 0.58; o.back = 0.62 + 0.16 * k; o.head = [0.22 + 0.30 * soft(k * 1.4), 0, 0.05 * f]; o.lean = FOURS + 0.10 * k; o.lids = [0.26, 0.26]; o.slant = 0.55; o.frown = [0.55, 0.55]; o.pupil = 0.36; o.mouth = [0.26, -0.2, 0.10 + 0.25 * Math.max(0, sin(s)), 0]; o.tail = [0.25 * f, 0.6]; o.frill[0] = 0.12 * k; o.aside = 0.03 * odd * k; break; }
    case "charge": { fours(o, t * 24, 1); o.head = [0.50, 0, 0.05 * odd]; o.lids = [0.72, 0.72]; o.slant = 0.2; o.frown = [0.5, 0.5]; o.mouth = [0.32, 0.6, 0.8, 0]; o.frill[0] = 0.35; o.tail = [0.3 * odd, 0.8]; o.back = 0.35; break; }
    // Head in the heap, his bottom up, and it wags.
    case "stuck": { const w = sin(t * 13), hit = Math.exp(-t * 6); fours(o, 0, 0); o.lean = FOURS + 0.38; o.up = 0.92 + 0.06 * Math.abs(w); o.back = 0.5 - 0.35 * hit; o.aside = 0.20 * w; o.turn = 0.20 * w; o.tip = -0.12 * w; o.head = [0.75, -0.25 * w, 0]; o.legs = [[0.3 + 0.35 * sin(t * 17), 0.20], [0.3 - 0.35 * sin(t * 17), 0.20]]; o.step = [0.12 * Math.max(0, w), 0.12 * Math.max(0, -w)]; o.arms = [[0.9 + 0.3 * w, 0.5], [0.9 - 0.3 * w, 0.5]]; o.tail = [0.9 * sin(t * 26), 0.75]; o.lids = [1, 1]; o.tall = 1 - 0.25 * hit; break; }
    // Pulled out: he sits down hard.
    case "free": waddle(o, 0, 0); o.lean = -0.25 * sin(k * 3); o.arms = [[-1.2, 0.7], [-1.2, 0.7]]; o.head = [0.1, 0.35 * sin(t * 18) * (1 - k), 0]; o.mouth = [0.2, -0.3, 0.2, 0.3]; break;
    // The kick lands on his bottom: he shoots up, all four away.
    case "hurt": { const j = sin(clamp(t / 0.75) * 3.14), land = t > 0.75 ? Math.exp(-(t - 0.75) * 9) : 0; o.up = HIP + 1.0 * j; o.lean = -0.25 + 0.2 * k; o.arms = [[-1.4 - 0.4 * odd * j, 1.3], [-1.4 + 0.4 * odd * j, 1.3]]; o.legs = [[-0.7 * j, 0.5 * j], [-0.7 * j, 0.5 * j]]; o.tall = 1 + 0.18 * j - 0.25 * land; o.lids = [0, 0]; o.pupil = 0.24; o.frown = [-0.4, -0.4]; o.brows = [0.12, 0.12]; o.mouth = [0.24, -0.2, 1, 0]; o.gaze = [0.2, 0.8]; if (t > 0.8) { o.gaze = [0.5, 0.9]; o.mouth = [0.18, -0.6, 0.1, 0.2]; } break; }
    // He jumped with his tummy first.
    case "flop": { const left = b.dur - t; if (left > 0.55) { const s = 1 - soft((left - 0.55) / 0.5); o.tall = 1 - 0.20 * s + 0.02 * odd * s; o.arms = [[0.6 * s, 0.5], [0.6 * s, 0.5]]; o.lids = [0.1, 0.1]; o.mouth = [0.34, 1, 0.4, 0]; o.head[0] = -0.15; } else { const j = 1 - left / 0.55; o.lean = 0.5 + 0.9 * j; o.back = 0.4 * j; o.up = HIP - 0.25 * j; o.arms = [[-2.2, 1.0], [-2.2, 1.0]]; o.legs = [[1.1 * j, 0.4], [1.1 * j, 0.4]]; o.head = [-0.1, 0, 0]; o.mouth = [0.36, 1, 1, 0]; o.lids = [0, 0]; } break; }
    case "flat": { const up = soft((k - 0.70) / 0.30); fours(o, 0, 0); o.lean = 1.45 * (1 - up) + 0.1; o.up = 0.34 + 0.26 * up; o.back = 0.55 * (1 - up); o.arms = [[-1.5 * (1 - up), 0.9], [-1.5 * (1 - up), 0.9]]; o.legs = [[1.2 * (1 - up), 0.5], [1.2 * (1 - up), 0.5]]; o.head = [0.05, 0.4 * sin(t * 15) * (1 - k), 0.12]; o.tall = 1 - 0.14 * Math.exp(-t * 7); o.lids = [0.5, 0.35]; o.slant = -0.2; o.frown = [-0.3, -0.3]; o.mouth = [0.22, -0.4, 0.15, 0.4]; break; }
    // Stage 3: he only pretends, and giggles behind his foot.
    case "feint": if (t < 0.8) { fours(o, 0, 0); const f = sin(t * 14); o.arms[0] = [0.4 * f, 0.06]; o.head = [0.2, 0, 0]; o.up += 0.35 * Math.max(0, sin(clamp((t - 0.5) / 0.3) * 3.14)); o.slant = 0.4; o.lids = [0.2, 0.05]; o.mouth = [0.28, 0.9, 0.1, 0.4]; } else { o.arms = [[-2.0, -0.35], [-0.2, 0.4]]; o.head = [0.08 + 0.06 * odd, 0.15, 0.16]; o.up = HIP + 0.05 * odd; o.lids = [0.62, 0.62]; o.slant = -0.3; o.frown = [-0.2, -0.2]; o.mouth = [0.32, 1, 0.5, 0]; } break;
    case "proud": { const g = spring(k * 1.6); o.head = [-0.35 * g, 0.12 * sin(t * 8), 0]; o.lean = -0.14 * g; o.arms = [[0.5, 0.9 * g], [0.5, 0.9 * g]]; o.lids = [0.55, 0.55]; o.slant = 0; o.mouth = [0.34, 1, 0.3, 0.2]; o.up += 0.05 * Math.abs(sin(t * 8)); break; }
    case "dizzy": o.head = [0.12, 0.2 * sin(t * 4), 0.30 * sin(t * 4 + 1)]; o.tip = 0.16 * sin(t * 4); o.arms = [[-0.3, 0.7 + 0.2 * sin(t * 4)], [-0.3, 0.7 - 0.2 * sin(t * 4)]]; waddle(o, t * 1.2, 0.35); o.tip += 0.12 * sin(t * 4); o.dizzy = 1; o.lids = [0.06, 0.06]; o.slant = 0; o.frown = [-0.35, -0.35]; o.mouth = [0.28, -0.3, 0.45, 0.4]; o.frill[1] = 0.12 * sin(t * 4 - 1); break;
    case "carried": case "flying": o.arms = [[-1.5 + 0.5 * odd, 1.0], [-1.5 - 0.5 * odd, 1.0]]; o.legs = [[-0.5 - 0.4 * odd, 0.3], [-0.5 + 0.4 * odd, 0.3]]; o.head = [-0.1, 0.1 * odd, 0]; o.lids = [0, 0]; o.pupil = 0.28; o.frown = [-0.4, -0.4]; o.mouth = [0.26, -0.3, 0.9, 0]; o.tail = [0.5 * odd, 0]; if (b.act === "carried") o.dizzy = 1; break;
    // In jail: arms round his belly, very large eyes. Sorry!
    case "jailed": o.up = 0.40; o.legs = [[-1.35, 0.30], [-1.35, 0.30]]; o.arms = [[-0.9, -0.30], [-0.9, -0.30]]; o.head = [0.16, 0.1 * sin(time * 0.9), 0.12]; o.lids = [0.04, 0.04]; o.slant = -0.2; o.pupil = 0.62; o.gaze = [0, 0.35]; o.frown = [-0.55, -0.55]; o.mouth = [0.18, -0.7, 0.04, 0]; o.frill[0] = 0.3; break;
  }
  return o;
}
