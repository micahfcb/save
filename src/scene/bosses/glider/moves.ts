/** The poses of Captain Crease for each act. Acts: sim/bosses/glider.ts. */
import type { Boss } from "../../../contract.ts";
import { CALM, type Pose } from "./rig.ts";

const sin = Math.sin, PI = Math.PI, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** A fold snaps: slow at first, then fast. */
const snap = (x: number) => { const k = clamp(x); return k < 1 ? k * k * (3.6 - 2.6 * k) : 1; };
/** These begin with a jump. */
export const SNAP = new Set(["stuck", "hit", "blown", "swoop", "crumple"]);
const PROUD: Partial<Pose> = { lid: 0.60, slant: 0.08, nod: 0.16, brow: 0.6, mouth: 0 };
const LAUGH = (t: number): Partial<Pose> => ({ lid: 0.52, slant: -0.40, mouth: 0.75 + 0.25 * sin(t * 24), nod: 0.24 + 0.08 * sin(t * 24), brow: 0.9, up: 0.03 * sin(t * 24) });
const FLAT: Partial<Pose> = { f0: 0, f1: 0, f2: 0, f3: 0 };
/** When each fold is done in his entrance. The rules say "fold" at the same moments. */
const DONE = [0.85, 1.2, 1.5, 1.8], TAKES = 0.30;

export function want(b: Boss, time: number, won: boolean): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), beat = Math.floor(time * 12), odd = beat % 2 ? 1 : -1, blink = beat % 43 < 2;
  switch (b.act) {
    // Only a sheet of paper. It sails down, folds itself, a cap pops up, two eyes open: here he is.
    case "enter": {
      const s = t * 2.3 / Math.max(0.1, b.dur), f = DONE.map((d) => snap((s - d + TAKES) / TAKES)), w = 1 - soft((s - 0.45) / 0.4), h = clamp((s - 1.82) / 0.2), kick = DONE.reduce((sum, d) => sum + (s > d ? Math.exp(-(s - d) * 12) : 0), 0);
      return { ...CALM, f0: f[0], f1: f[1], f2: f[2], f3: f[3], wave: w, roll: 0.42 * sin(s * 4.6) * w, pitch: 0.70 * (1 - soft((s - 1.5) / 0.4)) + 0.10 * kick, twist: 0.5 * sin(s * 2.4) * w, wl: 0.22 + 0.30 * kick, wr: 0.22 + 0.30 * kick, head: h ? soft(h) * (1 + 0.4 * sin(h * PI)) : 0, cap: 0.55 * Math.max(0, sin(clamp((s - 1.95) / 0.3) * PI)), legs: 1.1 * h, ll: 0.2, lr: 0.3, lid: s < 2.05 ? 0.02 : 1.1, brow: 1, slant: -0.1, mouth: s > 2.08 ? 0.8 : 0, scarf: 0.6 };
    }
    case "buzz": return { ...CALM, ...LAUGH(t), wl: 0.10, wr: 0.10, flap: 1, scarf: 1.6, legs: 0.6, ll: 1.35, lr: 1.45, lid: 0.8 };
    case "climb": return { ...CALM, ...PROUD, wl: 0.34, wr: 0.34, scarf: 1.1, ll: 1.1, lr: 1.2, lid: 0.8 };
    // Look, a hero: he hangs in the air, wings high, and his feet paw at the wind.
    case "aim": { const s = soft(k * 2.2); return { ...CALM, pitch: 0.34 * s, wl: 0.22 + 0.55 * s, wr: 0.22 + 0.55 * s, tl: 0.5 * s, tr: 0.5 * s, flap: 1.4, roll: 0.05 * sin(t * 26) * s, lid: 0.62, slant: 0.62, pupil: 0.30, brow: -0.3, nod: -0.05, legs: 0.7, ll: 0.6 + 0.5 * sin(t * 15), lr: 0.6 - 0.5 * sin(t * 15), scarf: 0.4 }; }
    case "swoop": return { ...CALM, wl: -0.02, wr: -0.02, tl: -0.1, tr: -0.1, flap: 1.8, lid: 0.7, slant: 0.6, pupil: 0.28, brow: -0.3, mouth: 0.85, scarf: 2, legs: 0.5, ll: 1.5, lr: 1.5, squash: 1.10 };
    // Help! The wind turns him about like a leaf.
    case "blown": return { ...CALM, roll: 0.55 * sin(t * 13), pitch: 0.30 * sin(t * 9 + 1), wl: 0.1 + 0.6 * sin(t * 31), wr: 0.1 - 0.6 * sin(t * 31), flap: 2.4, lid: 1.15, slant: -0.45, pupil: 0.20, brow: 1.4, mouth: 1, look: 0.5 * sin(t * 7), up: 0.06, scarf: 2, legs: 1.1, ll: 0.8 * sin(t * 28), lr: -0.8 * sin(t * 28), cap: 0.10 };
    // A loop, just for show.
    case "loopy": return { ...CALM, ...LAUGH(t), pitch: -2 * PI * soft(k), wl: 0.35, wr: 0.35, scarf: 1.4, ll: 1.1, lr: 1.2 };
    // Thunk! The nose is in the cork, all of him trembles, and he looks back at whoever has done that.
    case "stuck": {
      const u = Math.exp(-t * 2.6), pull = t > 1 ? Math.max(0, sin((t - 1) * 4.2)) : 0;
      return { ...CALM, pitch: 0.34 * u * sin(t * 25) - 0.07 * pull, twist: 0.10 * u * sin(t * 21 + 1) + 0.05 * pull * odd, wl: -0.12 + 0.35 * pull * odd + 0.3 * u * sin(t * 30), wr: -0.12 - 0.35 * pull * odd - 0.3 * u * sin(t * 30), tl: -0.1, tr: -0.1, flap: 0.8, look: t < 0.35 ? 0 : 2.55 * soft((t - 0.35) / 0.25) + 0.12 * sin(t * 5), nod: t < 0.35 ? 0 : 0.12, up: t < 0.35 ? 0 : 0.10, lid: 1.12, slant: -0.5, pupil: 0.24, brow: 1.4, mouth: 0.55 + 0.25 * odd, cap: 0.25 * u, legs: 1.25, ll: 0.95 * sin(t * 17), lr: -0.95 * sin(t * 17), feet: 0.5, scarf: 0.3, hang: 0.5, squash: 1 - 0.20 * u * Math.abs(sin(t * 25)) };
    }
    case "pop": return { ...CALM, twist: 0.4 * sin(t * 26) * (1 - k), lid: 0.5, slant: 0.35, wl: 0.8, wr: 0.8, scarf: 0.5, legs: 1, mouth: 0.2 };
    // The kick has cost him a crease. He opens like a letter, is a sheet for a moment, and folds himself another way.
    case "hit": {
      const s = t / Math.max(0.1, b.dur) * 2.2, open = [3, 2, 1, 0].map((i) => 1 - soft((s - 0.22 - i * 0.16) / 0.22)).reverse(), shut = [1.30, 1.50, 1.72, 1.92].map((d) => snap((s - d) / 0.22)), f = s < 1.1 ? open : shut, w = soft((s - 0.5) / 0.4) * (1 - soft((s - 1.2) / 0.3));
      return { ...CALM, f0: f[0], f1: f[1], f2: f[2], f3: f[3], wave: w * 0.8, pitch: 0.85 * w + 0.5 * Math.exp(-s * 6) * sin(s * 20), roll: 0.35 * sin(s * 5) * w, twist: s < 1.1 ? 2 * PI * soft(s / 0.9) : 0, wl: 0.8 * Math.exp(-s * 3) + 0.2, wr: 0.8 * Math.exp(-s * 3) + 0.2, nod: 0.85 * w, swirl: s < 0.95 ? 1 : 0, lid: 1.1, slant: s < 1.1 ? -0.4 : 0.3, brow: 1.2, pupil: 0.3, mouth: s < 1.1 ? 0.9 : 0.1, cap: 0.5 * Math.max(0, sin(clamp(s / 0.7) * PI)), legs: 0.9, ll: 0.7 * sin(s * 14), lr: -0.7 * sin(s * 14), scarf: 1, hang: 0.4 * w, squash: 1 - 0.25 * Math.exp(-s * 9) };
    }
    case "crumple": { const c = soft((t - 0.38) / 0.45), f = 1 - soft((t - 0.05) / 0.3); return { ...CALM, f0: f, f1: f, f2: f, f3: f, wave: 0.5 * (1 - c) * (1 - f), ball: c, pitch: 0.7 * (1 - c) * (1 - f), twist: 6 * soft(t / 1.0), roll: 0.2 * sin(t * 30) * (1 - k), swirl: 1, lid: 1.1, slant: -0.4, brow: 1.3, mouth: 1, cap: 0.6 * Math.max(0, sin(clamp((t - 0.35) / 0.5) * PI)), legs: 0.7, ll: 0.8 * odd, lr: -0.8 * odd, hang: c, scarf: 0.4 }; }
    case "dizzy": return { ...CALM, ...FLAT, ball: 1, swirl: 1, lid: 1.05, slant: -0.2, brow: 0.7, mouth: 0.35, tilt: 0.20 * sin(time * 2.2), look: 0.2 * Math.cos(time * 2.2), roll: 0.12 * sin(time * 2.2), pitch: -0.10 + 0.05 * sin(time * 3.1), legs: 0.75, ll: -0.9 + 0.12 * odd, lr: -0.9 - 0.12 * odd, feet: 0.8, scarf: 0.1, hang: 1, cap: 0.03 + 0.03 * sin(time * 5) };
    case "carried": case "flying": return { ...CALM, ...FLAT, ball: 1, swirl: 1, lid: 1.1, brow: 1, mouth: 0.8, legs: 0.9, ll: 0.7 * odd, lr: -0.7 * odd, scarf: 1, hang: 0.3 };
    case "jailed": return won ? { ...CALM, ...FLAT, ball: 1, lid: 0.95, slant: -0.2, pupil: 0.52, brow: 0.9, mouth: 0.5, tilt: 0.12 * sin(time * 2.5), up: 0.06 * Math.abs(sin(time * 5)), legs: 0.8, ll: -0.2, lr: -0.2, scarf: 0.1, hang: 1 }
      : { ...CALM, ...FLAT, ball: 1, lid: 0.82, slant: -0.52, pupil: 0.56, brow: 0.9, nod: -0.10, gx: 0.45 * sin(time * 1.1), gy: 0.10, tilt: 0.10 * sin(time * 0.9), legs: 0.7, ll: -0.3, lr: -0.3, scarf: 0.05, hang: 1 };
    default: { const s = sin(time * 2.4); return { ...CALM, ...PROUD, lid: blink ? 0.05 : 0.66, wl: 0.24 + 0.05 * s, wr: 0.24 + 0.05 * s, flap: 0.7, tl: 0.15, tr: 0.15, up: 0.02 * s, ll: 0.9 + 0.15 * sin(time * 5), lr: 0.9 - 0.15 * sin(time * 5), scarf: 1, look: beat % 110 < 40 ? 0.12 : 0 }; }
  }
}
