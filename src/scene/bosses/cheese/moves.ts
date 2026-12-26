/** Every pose of Big Cheese, twelve times a second. The acts are told in sim/bosses/cheese.ts. He walks like somebody whose shoulders are too heavy for him. */
import type { Boss } from "../../../contract.ts";
import { calmPose, LEGS, type Pose } from "./rig.ts";

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, sin = Math.sin;
/** Past its end and back. */
export const spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** These begin with a jump: no soft way into them. */
export const SNAP = new Set(["pass", "slide", "rage", "flying"]);
const LEAP = 0.6;

/** He stamps, and everything on him wobbles. `run` in meters. */
export function walk(o: Pose, run: number, go: number, high = 1): void { const a = run * 1.9; for (const i of [0, 1]) { const p = a + i * Math.PI, c = Math.cos(p), h = Math.max(0, sin(p)); o.feet[i][2] += c * 0.52 * go; o.feet[i][1] = h * 0.40 * go * high; o.toes[i] = -h * 0.6 * go; o.hands[i] = [i ? -1.45 : 1.45, 0.45, 0.35 - c * 0.75 * go]; } o.tip = 0.13 * sin(a) * go; o.sway = [-0.24 * sin(a - 0.7) * go, 0.10 * go]; o.up = LEGS - 0.03 + 0.12 * Math.abs(sin(a)) * go; o.pads = 0.10 * Math.abs(sin(a - 0.6)) * go; o.hat = [0.05 * Math.abs(sin(a - 0.9)) * go, 0]; }

/** `run`: how far he has walked, in meters. */
export function want(b: Boss, time: number, beat: number, run: number): Pose {
  const o = calmPose(), t = b.t, k = clamp(t / Math.max(0.01, b.dur)), odd = beat % 2 ? 1 : -1, breath = sin(time * 2.6), go = clamp(Math.hypot(b.vel[0], b.vel[2]) / 3.5); if (beat % 37 < 2) o.lids = [1, 1]; o.tall = 1 + 0.015 * breath; o.pads = 0.03 * breath; o.sway = [0.05 * sin(time * 1.7), 0];
  switch (b.act) {
    // He beats his chest with both fists.
    case "enter": { const w = sin(time * 15); if (t < 0.35) walk(o, t * 5, 0.8); else { o.hands = [[0.45 + 0.5 * Math.max(0, w), 1.0, 0.95 - 0.35 * Math.max(0, w)], [-0.45 - 0.5 * Math.max(0, -w), 1.0, 0.95 - 0.35 * Math.max(0, -w)]]; o.bend = [0.5, 0.5]; o.lean = -0.14; o.mouth = [0.44, 0.9, 0.85, 0]; o.pads = 0.10 * Math.abs(w); } break; }
    case "strut": walk(o, run, Math.max(go, 0.2), 1.2); o.lean = -0.08; o.hands[1] = [-1.5, 1.25, 0.2]; o.mouth = [0.42, 0.9, 0.1, 0.3]; o.lids = [0.42, 0.42]; o.slant = 0; break;
    // The arm goes far back, one foot is up in the air.
    case "wind": { const g = soft(k * 1.3); o.lean = -0.26 * g; o.turn = 0.45 * g; o.tip = -0.10 * g; o.hands = [[1.35, 1.25, 0.9], [-1.55, 1.45 + 0.25 * g, -0.75 * g]]; o.feet[0] = [0.50, 0.55 * g, 0.45 * g]; o.toes[0] = -0.4 * g; o.sway = [0.10 * g, -0.25 * g]; o.lids = [0.1, 0.55]; o.mouth = [0.34, 0.5, 0.05, 0.8]; o.gaze = [0, 0.5]; break; }
    case "pass": { const g = soft(t / 0.16), after = soft((t - 0.45) / 0.35); o.lean = 0.42 * g * (1 - after); o.turn = -0.55 * g * (1 - after); o.hands = [[1.35, 0.5, -0.4], [-0.75, 0.75 + 0.7 * (1 - after), 1.45 * (1 - after * 0.6)]]; o.feet = [[0.5, 0, 0.55], [-0.46, 0.25 * (1 - after), -0.55]]; o.sway = [0, 0.30 * g * (1 - after)]; o.gaze = [0, 0.7]; o.lids = [0.05, 0.05]; o.slant = 0.05; o.frown = [0, 0]; o.mouth = [0.42, 1, 0.5 + 0.2 * odd * after, 0]; o.pads = 0.12 * sin(clamp(t / 0.5) * 6); break; }
    case "watch": {
      if (go > 0.15) { walk(o, run, go, 1.1); o.lean = 0.22; o.hands = [[1.15, 1.0 + 0.12 * odd, 1.0], [-1.15, 1.0 - 0.12 * odd, 1.0]]; o.mouth = [0.42, 0.3, 0.7, 0]; o.slant = 0.4; o.frown = [0.5, 0.5]; break; }
      // He hops from foot to foot, waves his arms, and sends his biscuits on.
      const h = sin(time * 8); o.up = LEGS + 0.12 * Math.abs(h); o.feet[0][1] = 0.25 * Math.max(0, h); o.feet[1][1] = 0.25 * Math.max(0, -h); o.tip = 0.10 * h; o.sway = [-0.18 * h, 0]; o.pads = 0.10 * Math.abs(h); o.hands = [[1.55, 1.35 + 0.35 * h, 0.5], [-1.55, 1.35 - 0.35 * h, 0.5]]; o.mouth = [0.40, -0.2, 0.75 + 0.2 * odd, 0]; o.lids = [0.08, 0.08]; o.frown = [0.4, 0.4]; break;
    }
    // He scrapes with his foot like a bull, head down.
    case "shove": { const g = soft(t / 0.3), s = (t * 1.7) % 1; o.lean = 0.42 * g; o.up = LEGS - 0.08; o.feet = [[0.5, 0, 0.35], [-0.46, 0.18 * sin(s * 3.14), -0.15 - 0.55 * s]]; o.hands = [[1.0, 0.25, 1.05], [-1.0, 0.25, 1.05]]; o.sway = [0, 0.22]; o.lids = [0.34, 0.34]; o.slant = 0.55; o.frown = [0.6, 0.6]; o.gaze = [0, 0.4]; o.mouth = [0.36, -0.3, 0.12 + 0.1 * odd, 0]; break; }
    case "slide": o.lie = 1.5; o.over = 0.86; o.hands = [[0.9, 2.4, 0.3], [-0.9, 2.4, 0.3]]; o.feet = [[0.5, 0.1, 0.2], [-0.5, 0.1, -0.1]]; o.sway = [0.08 * odd, -0.35]; o.mouth = [0.44, 0.8, 1, 0]; o.lids = [0, 0]; o.gaze = [0, 0.8]; break;
    // Knees, and up. In the air he spreads out like a star.
    case "leap": { const left = b.dur - t; if (left > LEAP) { const g = soft(1 - (left - LEAP) / 0.6); o.up = LEGS - 0.16 * g; o.tall = 1 - 0.20 * g; o.hands = [[1.4, 0.2, -0.7 * g], [-1.4, 0.2, -0.7 * g]]; o.lean = 0.2 * g; o.gaze = [0, 0.3]; o.mouth = [0.40, 0.9, 0.1, 0.4]; o.slant = 0.4; } else { const g = clamp(1 - left / LEAP); o.lie = 1.5 * soft(g * 1.25); o.over = 0.86 * soft(g); o.hands = [[1.7, 1.7, 0.2], [-1.7, 1.7, 0.2]]; o.feet = [[0.9, 0.1, 0], [-0.9, 0.1, 0]]; o.mouth = [0.44, 1, 1, 0]; o.lids = [0, 0]; o.slant = 0; o.gaze = [0, 0.8]; } break; }
    // Flat on his belly: only arms and legs go on.
    case "flat": { const h = sin(time * 17), out = soft((t - (b.dur - 0.35)) / 0.35); o.lie = 1.5 * (1 - out); o.over = 0.80 * (1 - out); o.tall = 0.94; o.hands = [[1.7, 1.3 + 0.3 * h, 0.1], [-1.7, 1.3 - 0.3 * h, 0.1]]; o.feet = [[0.5, 0.15, 0.45 * h], [-0.5, 0.15, -0.45 * h]]; o.sway = [0.10 * h, -0.45]; o.mouth = [0.32, -0.7, 0.5, 0]; o.gaze = [0, 0.8]; o.lids = [0.05, 0.05]; o.slant = -0.2; o.frown = [-0.3, -0.3]; o.pads = 0.05 * odd; break; }
    // A tantrum: down on his back, fists and heels drum on the ground. At the end he looks at what is gone.
    case "rage": { const down = soft(t / 0.28), up = b.x.demo ? 0 : soft((k - 0.74) / 0.16), h = sin(time * 21); o.lie = -1.42 * down * (1 - up); o.over = 0.78 * down * (1 - up); if (up < 0.5) { o.hands = [[1.5, 0.9, 0.35 + 0.65 * Math.max(0, h)], [-1.5, 0.9, 0.35 + 0.65 * Math.max(0, -h)]]; o.feet = [[0.5, 0.1, 0.2 + 0.55 * Math.max(0, -h)], [-0.5, 0.1, 0.2 + 0.55 * Math.max(0, h)]]; o.sway = [0.16 * h, 0.1]; o.mouth = [0.44, -0.8, 1, 0]; o.lids = [0.85, 0.85]; o.slant = 0.5; o.frown = [0.6, 0.6]; } else { o.hands = [[0.42, 0.55, 0.95], [-0.42, 0.55, 0.95]]; o.gaze = [0, -0.6]; o.lids = [0.1, 0.1]; o.slant = -0.3; o.frown = [-0.5, -0.5]; o.mouth = [0.22, -0.9, 0.3, 0]; o.sway = [0, 0.18]; } break; }
    case "dizzy": { const g = sin(time * 2.6), h = sin(time * 5.2); o.up = LEGS - 0.10 + 0.08 * h; o.feet = [[0.58, 0.05 * Math.max(0, h), 0.2 + 0.1 * g], [-0.58, 0.05 * Math.max(0, -h), 0.2 - 0.1 * g]]; o.hands = [[1.35, 0.55 + 0.35 * g, 0.4], [-1.35, 0.55 - 0.35 * g, 0.4]]; o.tip = 0.14 * g; o.lean = 0.10 * sin(time * 1.9); o.turn = 0.25 * sin(time * 1.3); o.sway = [0.50 * sin(time * 2.6 + 0.9), 0.20 * sin(time * 2.1)]; o.dizzy = 1; o.lids = [0.04, 0.10]; o.slant = -0.1; o.frown = [-0.35, 0.1]; o.brows = [0.06, 0.02]; o.mouth = [0.36, 0.1, 0.65, 0.7 * g]; break; }
    case "carried": case "flying": { const g = b.act === "flying" ? 1 : 0.6; o.hands = [[1.4, 1.0 + 0.5 * g * odd, 0.3], [-1.4, 1.0 - 0.5 * g * odd, 0.3]]; o.feet = [[0.5, 0.12 + 0.14 * odd, 0.4 * g * odd], [-0.5, 0.12 - 0.14 * odd, -0.4 * g * odd]]; o.sway = [0.35 * odd * g, 0.2]; o.dizzy = 1; o.lids = [0.05, 0.05]; o.frown = [-0.4, -0.4]; o.mouth = [0.38, -0.4, 0.8, 0.3 * odd]; break; }
    // Both gloves on the bars. He looks for his mother.
    case "jailed": o.hands = [[0.72, 0.95, 0.95], [-0.72, 0.95, 0.95]]; o.bend = [0.35, 0.35]; o.lids = [0.18, 0.18]; o.slant = -0.45; o.frown = [-0.55, -0.55]; o.brows = [0.05, 0.05]; o.mouth = [0.24 + 0.02 * odd, -1, 0.10, 0]; o.gaze = [0.6 * sin(time * 1.3), 0.25]; o.pupil = 0.52; o.sway = [0.16 * sin(time * 1.4), 0.12]; break;
  }
  return o;
}
