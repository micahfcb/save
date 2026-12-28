/** What Madame Glitz does with herself: one pose for every moment of every act. Angles in radians, lengths in meters. An arm that hangs is 0; its first angle lifts it to the front, its second one to the side. */
import type { Boss } from "../../../contract.ts";

export type Pose = {
  up: number; lean: number; tip: number; turn: number; tall: number; bow: number; sway: number; fat: number;
  armL: number; outL: number; foreL: number; inL: number; armR: number; outR: number; foreR: number; inR: number;
  /** legL: to the front, sideL: to the side, toe: 1 on her toes. */ legL: number; sideL: number; legR: number; sideR: number; toe: number;
  jaw: number; brow: number; cross: number; gx: number; gy: number; lid: number; pupil: number; dizzy: number; blush: number;
  /** The tutu: 0 as it stands, 1 straight up, below 0 hanging. wave: how much it ripples. */ skirt: number; wave: number; wig: number; wigSide: number; curl: number;
};
export const CALM: Pose = { up: 0, lean: 0, tip: 0, turn: 0, tall: 1, bow: 0, sway: 0, fat: 0, armL: 0.2, outL: 0.75, foreL: 0.5, inL: 0.2, armR: 0.2, outR: 0.75, foreR: 0.5, inR: 0.2, legL: 0, sideL: 0, legR: 0, sideR: 0, toe: 0, jaw: 0.15, brow: 0.2, cross: 0, gx: 0, gy: 0, lid: 0.2, pupil: 1, dizzy: 0, blush: 0.2, skirt: 0, wave: 0.1, wig: 0, wigSide: 0, curl: 0 };
const sin = Math.sin, cos = Math.cos, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * cos(k * 11); };
/** Both hands flat on her bald head. */
const HIDE: Partial<Pose> = { armL: 0.25, outL: 2.35, foreL: 0.1, inL: 1.55, armR: 0.25, outR: 2.35, foreR: 0.1, inR: 1.55 };

/** pace: meters in a second. */
export function want(b: Boss, time: number, pace: number): Pose {
  const o: Pose = { ...CALM }, t = b.t, k = clamp(t / Math.max(0.01, b.dur)), breath = sin(time * 2.1), fast = clamp(pace / 3); o.fat = 0.012 * breath; o.wigSide = 0.05 * sin(time * 1.7); o.curl = 0.12 * sin(time * 2.3); if ((time * 0.23) % 1 > 0.965) o.lid = 1;
  // A waltz: one, two, three. She turns once in a while, on her toes, with an arm in the air.
  const waltz = (glad: number) => {
    const beat = time * 3.1, s = sin(beat), c = (time * 0.16) % 1, spin = soft((c - 0.62) / 0.24); o.toe = 0.6 + 0.4 * Math.abs(s); o.up = 0.07 * Math.abs(s) * (0.6 + glad); o.tip = 0.08 * s; o.sway = 0.05 * sin(beat + 0.7); o.turn = spin * Math.PI * 2; o.wave = 0.35 + 0.4 * (spin > 0 && spin < 1 ? 1 : 0); o.skirt = 0.12 + 0.05 * s + 0.22 * sin(Math.PI * spin);
    o.outL = 1.25 + 0.55 * s; o.outR = 1.25 - 0.55 * s; o.inL = 0.45 + 0.25 * s; o.inR = 0.45 - 0.25 * s; o.armL = o.armR = 0.35; o.foreL = o.foreR = 0.25; o.legL = 0.35 * Math.max(0, s); o.sideL = 0.35 * Math.max(0, s); o.legR = 0.35 * Math.max(0, -s); o.sideR = 0.35 * Math.max(0, -s); o.wigSide = -0.13 * s; o.wig = 0.05 * cos(beat * 2); o.curl = 0.4 * s;
    o.lid = glad > 0.5 ? 0.1 : 0.26; o.jaw = 0.15 + 0.55 * glad * (0.6 + 0.4 * s); o.brow = 0.35 + 0.35 * glad; o.gy = glad > 0.5 ? -0.05 : 0.05; o.blush = 0.25 + 0.5 * glad; o.lean += 0.06 * fast;
  };
  switch (b.act) {
    case "rise": { const g = spring(k); o.outL = o.outR = 1.9 * g; o.jaw = 0.6; o.brow = 0.6; o.skirt = 0.4 * sin(Math.PI * k); o.up = 0.3 * sin(Math.PI * k); break; }
    // A curtsy into the light.
    case "enter": { const g = sin(Math.PI * soft(k * 1.1)); o.bow = 0.42 * g; o.up = -0.24 * g; o.outL = o.outR = 0.7 + 0.8 * g; o.foreL = o.foreR = 0.3; o.legR = -0.7 * g; o.legL = 0.3 * g; o.lid = 0.25 + 0.5 * g; o.jaw = 0.5; o.brow = 0.5; o.wig = 0.18 * sin(k * 9) * (1 - k); o.skirt = 0.12 * g; break; }
    case "dance": case "strike": waltz(b.x.both ? 1 : 0.25); if (b.act === "strike" && t < 0.7) { o.gy = 0.8; o.brow = 0.8; } break;
    // Oh, another light!
    case "point": { const g = spring(k * 1.6); o.armR = 1.62 * g; o.outR = 0.15; o.foreR = 0; o.inR = 0; o.armL = 0.6; o.outL = 0.6; o.foreL = 1.9 * g; o.inL = 0.9 * g; o.jaw = 0.9 * g; o.brow = 1.1; o.lid = 0.02; o.pupil = 1.15; o.up = 0.18 * sin(Math.PI * clamp(k * 2.2)); o.toe = 1; o.wig = -0.14 * (1 - g); break; }
    case "leap": { const g = sin(Math.PI * k); o.toe = 1; o.legL = 1.25 * g; o.legR = -1.25 * g; o.armL = 1.2 * g; o.outL = 0.9; o.armR = -0.5 * g; o.outR = 1.4; o.foreL = o.foreR = 0.1; o.skirt = 0.35 * g; o.wave = 0.9; o.lean = 0.18 * cos(Math.PI * k); o.jaw = 0.7; o.lid = 0.45; o.brow = 0.7; o.wig = 0.35 * (k - 0.3); o.curl = 1 * g; break; }
    // Hand in hand with the hero, who is behind her front: both arms reach to him.
    case "twirl": { const g = soft(t / 0.35), v = soft(k); o.turn = Math.PI * 0; o.lean = -0.26 * v; o.armL = o.armR = 1.35 * g; o.outL = o.outR = 0.1; o.foreL = o.foreR = 0.12; o.inL = o.inR = 0.15; o.toe = 1; o.skirt = 0.18 + 0.42 * v; o.wave = 0.6 + 0.6 * v; o.jaw = 0.85; o.lid = 0.5 - 0.45 * v; o.brow = 0.8; o.wig = -0.5 * v; o.curl = 1.1 * v; o.legL = 0.5 * sin(time * 16); o.legR = -0.5 * sin(time * 16); o.up = 0.08 * Math.abs(sin(time * 16)); o.dizzy = k > 0.62 ? 1 : 0; o.blush = 0.8; break; }
    case "woozy": { const s = sin(time * 2.7), c = cos(time * 2.1); o.dizzy = 1; o.lid = 0.12; o.jaw = 0.35 + 0.15 * s; o.brow = 0.5; o.cross = -0.5; o.tip = 0.24 * s; o.lean = 0.16 * c; o.turn = 0.7 * sin(time * 1.3) + (1 - soft(k * 6)) * 2; o.outL = 1.0 - 0.6 * s; o.outR = 1.0 + 0.6 * s; o.armL = 0.4 + 0.3 * c; o.armR = 0.4 - 0.3 * c; o.sideL = 0.35 + 0.15 * s; o.sideR = 0.35 - 0.15 * s; o.legL = 0.35 * c; o.legR = -0.35 * c; o.wigSide = -0.42 * s; o.wig = 0.25 * c; o.curl = 0.8 * s; o.wave = 0.35; o.skirt = 0.08; o.blush = 0.7; break; }
    case "regain": { const g = soft(k * 2), s = sin(t * 26) * (1 - g); o.turn = 0.35 * s; o.wigSide = 0.5 * s; o.lid = 0.55; o.brow = 0.7 * g; o.outL = 0.5; o.foreL = 1.9 * g; o.inL = 1.2 * g; o.outR = 0.9; o.jaw = 0.1; o.gy = 0.3 * g; break; }
    // Kicked. First her skirt is up over her bloomers, then the bow is off, then the wig.
    case "hurt": {
      const g = Math.exp(-t * 2.4), s = sin(t * 24) * g; o.up = 0.9 * sin(Math.PI * clamp(t / 0.55)); o.tall = 1 + 0.22 * g * cos(t * 19); o.jaw = 1; o.lid = 0; o.pupil = 0.55; o.brow = 1.2; o.blush = 1; o.wigSide = 0.3 * s; o.wave = 0.8;
      if (b.stage === 1) { const on = 1 - soft((t - 1.02) / 0.2); o.skirt = 1.0 * soft(t / 0.12) * on; o.armL = o.armR = 0.7 * soft((t - 0.5) * 4); o.outL = o.outR = 0.9 - 0.7 * soft((t - 0.5) * 4); o.foreL = o.foreR = 0.2; o.gy = -0.9 * soft((t - 0.4) * 5); o.sideL = o.sideR = 0.35; o.toe = 1; }
      else if (b.stage === 2) { o.turn = Math.PI * 2 * soft(t / 0.6); o.skirt = 0.5 * g; o.armR = 1.5; o.outR = 0.4; o.outL = 1.6; o.gx = 0.8; o.gy = 0.5; }
      else { const h = soft((t - 0.45) / 0.25); Object.assign(o, { armL: 0.25, armR: 0.25, outL: 1.0 + 1.35 * h, outR: 1.0 + 1.35 * h, foreL: 0.1, foreR: 0.1, inL: 1.55 * h, inR: 1.55 * h }); o.gy = 0.95; o.skirt = 0.4 * g; }
      break;
    }
    case "jailed": { Object.assign(o, HIDE); o.lid = 0.3; o.brow = 0.6; o.cross = -0.9; o.jaw = 0.08; o.gx = 0.5 * sin(time * 1.1); o.gy = -0.2; o.blush = 1; o.tip = 0.03 * breath; const wave = soft(sin(time * 0.8) * 2); o.outR = 2.35 - 0.5 * wave; o.inR = 1.55 - 1.5 * wave + 0.25 * sin(time * 7) * wave; break; }
    case "dizzy": case "carried": case "flying": { Object.assign(o, HIDE); o.dizzy = 1; o.lid = 0.1; o.brow = 0.6; o.cross = -0.6; o.jaw = 0.5; o.blush = 1; o.tip = 0.15 * sin(time * 2.1); o.lean = 0.1 * sin(time * 1.7); o.sideL = o.sideR = 0.3; o.wave = 0.3; if (b.act !== "dizzy") { const s = sin(time * 13); o.tip = 0; o.legL = 0.9 * s; o.legR = -0.9 * s; o.jaw = 0.85; o.skirt = 0.25; } }
  }
  return o;
}
