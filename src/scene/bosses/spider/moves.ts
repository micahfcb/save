/** The poses of the Robo Spider for each act. Acts: sim/bosses/spider.ts. */
import type { Boss } from "../../../contract.ts";
import { CALM, type Pose } from "./rig.ts";

const sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** These begin with a jump. */
export const SNAP = new Set(["pounce", "thud", "flip", "spring", "hiccup"]);
/** Shares of `enter`: he comes down, hangs there and stares, lets go. */
export const ENTER = { down: 0.60, hang: 0.84 };

const MEAN: Partial<Pose> = { lid: 0.46, slant: 0.52, pupil: 0.27, smile: 0.12, zig: 1, wide: 0.6, shine: 1.35 };
const LIMP: Partial<Pose> = { swirl: 1, lid: 1, slant: 0, smile: -0.06, zig: 0.55, wide: 0.5, shine: 0.75, eye: 1.05 };
export function want(b: Boss, time: number, won: boolean): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), beat = Math.floor(time * 12), odd = beat % 2 ? 1 : -1, blink = beat % 43 < 2;
  switch (b.act) {
    // Thrilling: a black thing with shining eyes sinks out of the dark.
    case "enter": return k < ENTER.hang ? { ...CALM, ...MEAN, air: 1, curl: mix(1, 0.1, soft((k - 0.35) / 0.3)), paddle: 0.12, y: 1.18, shine: 1.7, spread: 1.15, twist: 0.10 * sin(t * 5) } : { ...CALM, ...MEAN, y: 0.72 + 0.4 * soft((k - ENTER.hang) / 0.2), squash: 0.86, spread: 1.15, shine: 1.6 };
    case "glare": return { ...CALM, ...MEAN, y: 1.62, lean: 0.26 + 0.015 * odd, nod: 0.06, spread: 1.1, open: 0.10, shine: 1.7 };
    // And silly: his key squeaks, the eyes jump out, the legs slide apart.
    case "hiccup": { const u = clamp((k - 0.12) / 0.3), wob = Math.exp(-u * 1.5) * sin(t * 30) * 0.2; return k < 0.12 ? { ...CALM, y: 1.75, lid: 1, pupil: 0.16, open: 0.2, wide: 0.22, smile: 0, squash: 1.18 } : { ...CALM, y: mix(1.2, 0.80, u), spread: 1.32 + 0.1 * u, pop: 0.95 * u + wob, lid: 1.05, slant: -0.12, pupil: 0.2, open: 0.24, wide: 0.26, smile: 0, eye: 1.05, squash: 0.9, gx: 0.3 * odd * (1 - u), gy: -0.3 }; }
    // Someone else decides where he runs. He looks back to see who it is.
    case "drive": { const push = b.x.push > 0.5; return { ...CALM, y: 1.02 + 0.05 * odd, lean: push ? 0.18 : -0.20, roll: 0.05 * odd, lid: 1.02, slant: -0.18, pupil: 0.27, eye: 1.05, open: 0.17 + 0.05 * odd, wide: 0.34, smile: -0.05, nod: -0.10, look: push ? 0 : 0.35 * sin(t * 5), pop: push ? 0.22 : 0.10, flap: 0.5, spread: 0.94 }; }
    case "puzzled": { const side = Math.floor(t / 0.7) % 2 ? 1 : -1; return { ...CALM, y: 1.26, tilt: 0.30 * side, look: 0.34 * side, lid: 0.92, slant: -0.05, smile: -0.12, wide: 0.28, zig: 0.4, gx: 0.45 * side, gy: 0.05, pupil: 0.40 }; }
    // He winds himself up. Lower and lower, and he trembles.
    case "crouch": { const g = soft(k * 1.3); return { ...CALM, ...MEAN, y: mix(1.1, 0.66, g), lean: 0.16 * g, roll: 0.03 * odd * g, spread: mix(1, 0.84, g), squash: mix(1, 0.88, g), smile: 0.26, zig: 0, open: 0.08, lid: 0.55, slant: 0.42, pupil: 0.34 }; }
    case "pounce": return { ...CALM, ...MEAN, air: 1, curl: -0.15, paddle: 0.5, spread: 1.08, y: 1.2, lean: 0.12 - 0.3 * (1 - k), open: 0.32, smile: 0.35, zig: 0, squash: 1.1, flap: 1 };
    // Is there somebody below me? He lifts himself and looks.
    case "thud": return k < 0.25 ? { ...CALM, y: 0.62, squash: 0.72, spread: 1.18, lid: 0.3, slant: 0, open: 0, smile: 0.1 } : { ...CALM, y: 1.62, lean: 0.34, nod: 0.75, lid: 0.95, slant: -0.1, gy: -0.7, pupil: 0.36, smile: -0.1, wide: 0.24, open: 0.06, spread: 1.04, tilt: 0.12 * odd * (k > 0.6 ? 1 : 0) };
    case "hop": return { ...CALM, air: 1, curl: 0.15, paddle: 0.35, y: 1.2, lean: -0.30, lid: 1, slant: -0.2, pupil: 0.24, open: 0.20, wide: 0.28, smile: 0, spread: 0.95, flap: 0.8 };
    case "flip": return { ...CALM, air: 1, paddle: 1.1, curl: 0.05, y: 1.2, lid: 1.05, slant: -0.25, pupil: 0.18, open: 0.30, wide: 0.30, smile: 0, pop: 0.45, spread: 1.05, eye: 1.05 };
    // He lies on his key, turns like a top, and his legs run in the air.
    case "back": return { ...CALM, air: 1, paddle: 0.85, curl: 0.10, y: 1.2, lid: 1, slant: -0.24, pupil: 0.26, open: 0.13 + 0.05 * sin(t * 9), wide: 0.36, smile: -0.12, pop: 0.16 + 0.06 * sin(t * 7), gx: 0.6 * sin(t * 4), gy: 0.5, roll: 0.06 * sin(t * 6.4), lean: 0.06 * Math.cos(t * 6.4), nod: -0.2 };
    case "roll": return { ...CALM, air: 1 - soft((k - 0.6) / 0.3), paddle: 0.7, curl: 0.35, y: 1.2, lid: 0.9, slant: 0.2, open: 0.05, smile: 0.1, zig: 0.6 };
    case "spring": return { ...CALM, air: t > 1.1 ? 0 : 1, paddle: 0.4, curl: -0.12, y: 1.2, squash: 1 + 0.22 * Math.exp(-t * 4) * sin(t * 26), lid: 1.05, slant: -0.3, pupil: 0.15, open: 0.30, wide: 0.28, smile: 0, pop: 0.75 * Math.exp(-t * 1.6), eye: 1.08, spread: 1.1 };
    case "unwind": { const g = soft((k - 0.35) / 0.6); return { ...CALM, air: k < 0.3 ? 1 : 0, curl: 0.2, y: mix(1.3, 0.80, g), spread: mix(1, 1.36, g), lid: mix(1, 0.35, g), slant: -0.2, pupil: 0.3, smile: -0.15, wide: 0.3, shine: mix(1, 0.5, g), nod: 0.3 * g, tilt: 0.2 * g }; }
    case "dizzy": return { ...CALM, ...LIMP, y: 0.80 + 0.03 * sin(time * 3), spread: 1.36, roll: 0.07 * sin(time * 2.2), tilt: 0.20 * sin(time * 2.2 + 0.6), look: 0.25 * Math.cos(time * 2.2), pop: 0.20 + 0.10 * sin(time * 4.4), nod: 0.08 };
    case "carried": case "flying": return { ...CALM, ...LIMP, air: 1, curl: 0.15, paddle: b.act === "flying" ? 1.2 : 0.7, y: 1.2, pop: 0.35, open: 0.16, zig: 0, smile: 0, wide: 0.28, tilt: 0.2 * odd };
    case "jailed": return won ? { ...CALM, y: 1.2 + 0.10 * Math.abs(sin(time * 5)), smile: 0.5, wide: 0.56, lid: 0.95, slant: -0.12, pupil: 0.52, gy: 0, tilt: 0.12 * sin(time * 2.5) }
      : { ...CALM, y: 1.12, lid: 0.86, slant: -0.42, pupil: 0.54, smile: -0.34, wide: 0.42, nod: 0.05, gx: 0.45 * sin(time * 1.1), gy: 0.10, tilt: 0.10 * sin(time * 0.9), pop: 0.1, shine: 0.9 };
    case "sorry": return { ...CALM, y: 0.95, lid: 0.9, slant: -0.45, pupil: 0.60, gy: 0.3, smile: -0.2, wide: 0.3, nod: 0.12 };
    // He waits, bobs on his springs, winks, and grins.
    default: { const wink = beat % 58 < 5; return { ...CALM, y: HIGH_ + 0.05 * sin(time * 3.4), roll: 0.03 * sin(time * 1.7), tilt: wink ? 0.16 : 0.05 * sin(time * 1.3), lid: blink || wink ? 0.05 : 0.78, slant: 0.14, smile: wink ? 0.5 : 0.36, wide: 0.55 }; }
  }
}
const HIGH_ = CALM.y;
