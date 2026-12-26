/** The poses of King Stripes for each act. Acts: sim/bosses/crest.ts. */
import type { Boss } from "../../../contract.ts";
import { CALM, type Pose } from "./rig.ts";

const sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** These begin with a jump. */
export const SNAP = new Set(["found", "ruffled", "charge", "skid"]);
const PROUD: Partial<Pose> = { lid: 0.52, slant: 0.06, nod: -0.30, lean: -0.12, crest: 1.08, fan: 1.25, brow: 0.7 };
const LIMP: Partial<Pose> = { swirl: 1, lid: 1.05, slant: 0, brow: 0.6, crest: 0.25, beak: 0.22 };
/** Two feet by turns. a: phase, high: how high, far: how long the steps are. */
const walk = (a: number, high: number, far: number): Partial<Pose> => ({ ll: high * Math.max(0, sin(a)), lr: high * Math.max(0, -sin(a)), zl: -far * Math.cos(a), zr: far * Math.cos(a), tl: 0.4 * Math.max(0, sin(a)), tr: 0.4 * Math.max(0, -sin(a)) });

export function want(b: Boss, time: number, won: boolean): Pose {
  const t = b.t, k = clamp(t / Math.max(0.01, b.dur)), beat = Math.floor(time * 12), odd = beat % 2 ? 1 : -1, blink = beat % 43 < 2;
  switch (b.act) {
    // He struts, his beak in the air. Then: behold!
    case "enter": return t < 0.82 ? { ...CALM, ...PROUD, ...walk(t * 15, 0.42, 0.34), roll: 0.09 * sin(t * 15), y: 0.05 * Math.abs(sin(t * 15)), wl: 0.55, wr: 0.55, hand: 0.6, fan: 0.6 } : { ...CALM, ...PROUD, nod: -0.42, lean: -0.20, wl: 2.15, wr: 2.15, hand: -0.35, fan: 1.7, wag: clamp(1.4 - (t - 0.82) * 2), squash: 1.05, beak: 0.30, lid: 0.8 };
    case "twirl": return { ...CALM, ...PROUD, wl: 1.75, wr: 1.75, hand: -0.2, fan: 1.5, squash: 1.06, ll: 0.30, tl: -0.5, beak: 0.12, crest: 1.1 };
    // On tiptoe, as in an old film: high knees, wings before the beak.
    case "sneak": return { ...CALM, ...walk(t * 13, 0.40, 0.42), lean: 0.16, roll: 0.06 * sin(t * 13), y: 0.06 + 0.07 * Math.abs(sin(t * 13)), wl: 0.35, wr: 0.35, fl: 0.9 + 0.3 * sin(t * 13), fr: 0.9 - 0.3 * sin(t * 13), hand: -0.4, lid: 0.8, slant: 0.2, crest: 0.75, gx: 0.6 * sin(t * 6) };
    case "dash": return { ...CALM, ...walk(t * 26, 0.5, 0.55), lean: 0.26, y: 0.05, lid: 1.05, slant: -0.2, pupil: 0.24 };
    case "hid": {
      const tap = b.x.clue >= 1 || b.x.laugh > 0, laughs = b.x.laugh > 0 || b.x.clue === 2, out = b.x.pants, a = time * 7;
      return { ...CALM, wide: 0.86, y: laughs ? 0.05 * Math.abs(sin(time * 19)) : out ? 0.07 * sin(time * 9) : 0, squash: out ? 1 + 0.05 * sin(time * 9) : 1, wl: 0.1, wr: 0.1, tl: tap ? 0.55 * Math.max(0, sin(a)) : 0, tr: tap ? 0.55 * Math.max(0, -sin(a)) : 0, wag: tap ? 0.6 + 0.4 * sin(time * 2) : 0, lid: blink ? 0.05 : b.x.laugh > 0 ? 0.45 : 0.98, slant: b.x.laugh > 0 ? -0.35 : -0.1, pupil: 0.40, gx: laughs ? 0.5 * sin(time * 2.2) : 0, beak: laughs ? 0.15 + 0.1 * odd : 0, lean: 0 };
    }
    // Like a bull: one foot scrapes the floor, and two angry eyes look out of the cloth.
    case "crouch": { const s = soft(k * 2); return { ...CALM, lean: 0.20 * s, y: -0.10 * s, lid: 0.55, slant: 0.60, pupil: 0.30, zl: -0.30 + 0.34 * sin(t * 13), ll: 0.16 * Math.max(0, Math.cos(t * 13)), tl: -0.2, zr: 0.1, wag: 0.5, nod: 0.1, brow: -0.3 }; }
    case "charge": return { ...CALM, ...walk(t * 34, 0.5, 0.7), lean: 0.42, nod: 0.12, y: -0.04, lid: 0.6, slant: 0.6, pupil: 0.28, wl: 0.9, wr: 0.9, fl: -0.9, fr: -0.9, hand: 0, beak: 0.35, crest: 0.4, brow: -0.3 };
    case "skid": return k < 0.3 ? { ...CALM, lean: -0.34, y: -0.10, zl: 0.45, zr: 0.35, tl: 0.7, tr: 0.7, wl: 1.5, wr: 1.5, lid: 1, pupil: 0.3, beak: 0.2, crest: 1.2 } : { ...CALM, ...PROUD, wl: 0.75, wr: 0.75, hand: 1.5, tl: odd > 0 ? 0.4 : 0, fan: 1.3, wag: 0.3 };
    // Caught! Wings up, on the tips of his toes, everything open. Then his knees shake.
    case "found": {
      const u = Math.exp(-t * 3.5), jump = 0.55 * Math.max(0, sin(clamp(t / 0.42) * Math.PI)), look = t > 0.9 ? sin((t - 0.9) * 3.2) : 0;
      return { ...CALM, y: 0.12 + jump, ll: jump * 0.95, lr: jump * 0.95, tl: -0.35, tr: -0.35, lean: -0.10, squash: 1.07 + 0.12 * u * sin(t * 24), wl: 2.55 + 0.14 * sin(time * 17), wr: 2.55 - 0.14 * sin(time * 17), hand: -0.3, lid: 1.12, slant: -0.40, brow: 1.4, pupil: 0.22, beak: 0.58, crest: 1.12, fan: 1.7, wag: 0.5 + 0.5 * u, nod: -0.16, neck: 0.10, look: 0.3 * look, gx: 0.4 * look, wide: 0.72 + 0.06 * odd };
    }
    case "huff": return { ...CALM, wag: 1, twist: 0.20 * sin(t * 40), lid: 0.5, slant: 0.5, crest: 1, fan: 1.4, wl: 0.5, wr: 0.5, hand: 0.9, beak: 0.2, nod: -0.2 };
    // A feather is off. First only the blow, then he feels for it.
    case "ruffled": { const u = clamp(t / 0.35); return t < 0.55 ? { ...CALM, squash: 0.80 + 0.25 * u, lean: -0.42 + 0.3 * u, y: -0.05, wl: 1.9, wr: 1.9, fl: 0.6, fr: 0.6, swirl: 1, lid: 1.1, beak: 0.6, crest: 0.6, brow: 1.2, neck: 0.08, tl: 0.6, tr: 0.6 } : { ...CALM, wl: 2.75, wr: 0.7, hand: 0.6, fl: 0.25, nod: -0.24, tilt: -0.14, gy: 0.75, lid: 1.05, slant: -0.42, brow: 1, pupil: 0.30, beak: 0.32, wag: 0.4, crest: 0.9 }; }
    case "dizzy": return { ...CALM, ...LIMP, y: -0.10 + 0.03 * sin(time * 3), roll: 0.10 * sin(time * 2.2), tilt: 0.24 * sin(time * 2.2 + 0.6), look: 0.25 * Math.cos(time * 2.2), wl: 0.45 + 0.15 * sin(time * 2.2), wr: 0.45 - 0.15 * sin(time * 2.2), wide: 1.35, tl: 0.25, tr: 0.25, nod: 0.05 };
    case "carried": case "flying": return { ...CALM, ...LIMP, dangle: 1, zl: 0.12 * odd, zr: -0.12 * odd, wl: 1.0 + 0.2 * odd, wr: 1.0 - 0.2 * odd, tilt: 0.15 * odd };
    case "jailed": return won ? { ...CALM, y: 0.10 * Math.abs(sin(time * 5)), lid: 0.95, slant: -0.15, pupil: 0.52, beak: 0.24, brow: 0.8, wl: 2.3 + 0.35 * sin(time * 9), wr: 0.4, tilt: 0.12 * sin(time * 2.5), crest: 1 }
      : { ...CALM, lid: 0.82, slant: -0.52, pupil: 0.56, brow: 0.9, nod: 0.10, gx: 0.45 * sin(time * 1.1), gy: 0.10, tilt: 0.10 * sin(time * 0.9), wl: 0.55, wr: 0.55, fl: 1.25, fr: 1.25, hand: -0.7, crest: 0.4 };
    case "sorry": return { ...CALM, lid: 0.85, slant: -0.5, brow: 0.9, pupil: 0.60, gy: 0.3, nod: 0.24, fl: 1.2, fr: 1.2, wl: 0.35, wr: 0.35, hand: -0.9, crest: 0.4 };
    default: { const turn = beat % 90 < 34; return { ...CALM, ...PROUD, y: 0.02 * sin(time * 2.4), look: turn ? 0.4 : -0.12, lid: blink ? 0.05 : 0.56, wl: 0.70, wr: 0.70, hand: 1.4, tl: beat % 30 < 12 && beat % 6 < 3 ? 0.45 : 0, tilt: 0.05 * sin(time * 1.3) }; }
  }
}
