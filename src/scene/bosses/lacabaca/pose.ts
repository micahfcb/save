/** What Lacabaca does with himself: one pose for every moment of every act. Angles in radians, lengths in meters. */
import type { Boss } from "../../../contract.ts";

export type Pose = {
  /** The whole figure: lifted, leaned back (+), tipped, turned, and squashed (1 is his own height). */
  up: number; lean: number; tip: number; turn: number; tall: number;
  nod: number; shake: number; tilt: number; stretch: number; jaw: number; tongue: number; wag: number; earL: number; earR: number; big: number;
  legFL: number; legFR: number; legBL: number; legBR: number; /** How far the legs are pulled in, 0 to 1. */ low: number; apart: number;
  tail: number; bell: number; brow: number; cross: number; gx: number; gy: number; lid: number; pupil: number; dizzy: number; horns: number; lamps: number;
};
export const CALM: Pose = { up: 0, lean: 0, tip: 0, turn: 0, tall: 1, nod: 0, shake: 0, tilt: 0, stretch: 0, jaw: 0.04, tongue: 0, wag: 0, earL: 0, earR: 0, big: 0, legFL: 0, legFR: 0, legBL: 0, legBR: 0, low: 0, apart: 0, tail: 0, bell: 0, brow: 0, cross: 0, gx: 0, gy: 0, lid: 0.1, pupil: 1, dizzy: 0, horns: 0, lamps: 0 };
const sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** Seconds before his first word, as in the rules. */
const BREATH = 0.35;
/** The mouth of each word: how wide, how much tongue. LA rolls the tongue, CA cracks, BA pops. */
const WORD = [{ open: 0.62, tongue: 0.45 }, { open: 0.5, tongue: 0 }, { open: 0.8, tongue: 0.1 }, { open: 0.5, tongue: 0 }];

/** walk: how far he has rolled, in meters. pace: how fast, meters in a second. */
export function want(b: Boss, time: number, walk: number, pace: number): Pose {
  const o: Pose = { ...CALM }, t = b.t, k = clamp(t / Math.max(0.01, b.dur)), breath = sin(time * 2.4), beat = sin(time * 6.2);
  o.tall = 1 + 0.012 * breath; o.nod = 0.03 * breath; o.tail = 0.35 * sin(time * 3.1); o.bell = 0.12 * sin(time * 3.1 + 1); o.earL = 0.12 * sin(time * 1.7); o.earR = 0.12 * sin(time * 1.9 + 1); if ((time * 0.29) % 1 > 0.96) o.lid = 1;
  const roll = () => { const s = clamp(pace / 6); o.low = 0.3 * s; o.earL = o.earR = -0.5 * s + 0.14 * sin(time * 31); o.lean = 0.07 * s; o.up = 0.03 * Math.abs(sin(walk * 1.9)); o.tip = 0.025 * sin(walk * 1.3); o.tail = 1.1 * s; o.lamps = 1; };
  switch (b.act) {
    // He comes over the jail with stretched legs, lands on all four, and looks round proudly.
    case "enter": { const land = t - 0.95; if (land < 0) { o.legFL = o.legFR = -1.1; o.legBL = o.legBR = 1.1; o.lean = 0.35 * (1 - 2 * clamp(t / 0.95)); o.earL = o.earR = 0.7; o.tail = 1.3; } else { const g = Math.exp(-land * 5); o.tall = 1 - 0.32 * g * Math.cos(land * 14); o.low = 0.5 * g; o.apart = 0.5 * g; o.bell = 0.8 * g * sin(land * 24); o.earL = o.earR = -0.6 * g; } o.jaw = 0.4; o.brow = 0.8; o.lid = 0; break; }
    case "still": case "hop": { o.brow = 0.35; o.nod += 0.05 * beat; o.jaw = 0.12; if (b.act === "hop") { o.jaw = 0.3; o.lid = 0.34; o.brow = 0.5; o.up = 0.12 * Math.abs(beat); o.tilt = 0.12 * beat; } break; }
    case "sing": {
      const beatT = b.x.beat || 1, u = (t - BREATH) / beatT, i = Math.floor(u), f = u - i;
      if (u < 0) { const g = soft(t / BREATH); o.lean = 0.1 * g; o.nod = -0.16 * g; o.tall = 1 + 0.07 * g; o.lid = 0.55 * g; o.brow = 0.6 * g; break; }
      if (i >= b.x.n) { o.jaw = 0.1; o.lid = 0.3; break; }
      // One word: he dips, throws his head back and holds the tone, and a foot stamps.
      const w = WORD[b.x[`ord${i}`]], hit = Math.exp(-f * 5), hold = f < 0.74 ? 1 : 1 - soft((f - 0.74) / 0.2), side = i % 2 ? 1 : -1, stamp = sin(clamp(f / 0.3) * Math.PI);
      o.tall = 1 - 0.13 * sin(clamp(f / 0.24) * Math.PI) + 0.05 * hold; o.nod = -0.26 * hold + 0.2 * hit; o.jaw = w.open * hold * (0.86 + 0.14 * sin(time * 26)); o.tongue = w.tongue * hold; o.wag = sin(time * 26) * hold; o.stretch = 0.12 * hold; o.tilt = side * 0.13 * hold; o.up = 0.16 * stamp; o.lid = 0.12; o.brow = 0.8 * hold; o.horns = hold; o.bell = 0.5 * sin(f * 20) * hold; o.earL = o.earR = 0.4 * hold; if (side > 0) o.legFL = -0.6 * stamp; else o.legFR = -0.6 * stamp; break;
    }
    // His ear gets as large as a sail.
    case "listen": { const g = spring(t / 0.5); o.big = g; o.earR = 0.35 * g; o.tilt = -0.2 * g + 0.02 * beat; o.shake = 0.3 * g; o.gx = -0.3; o.lid = 0.22; o.brow = 0.55; o.jaw = 0.03; o.nod += 0.05 * beat; break; }
    // He paws the road, and it shines out of his lamps.
    case "rev": { o.legFL = 0.75 * sin(t * 13); o.lean = -0.07 - 0.05 * k; o.nod = 0.28; o.tall = 0.95 + 0.012 * sin(time * 60); o.tip = 0.012 * sin(time * 47); o.lid = 0.36; o.cross = 0.55; o.brow = -0.1; o.jaw = 0.06; o.lamps = 1; o.tail = 1.2 + 0.2 * sin(time * 20); o.earL = o.earR = -0.35; o.pupil = 0.9; break; }
    case "drive": roll(); o.nod = 0.16; o.jaw = 0.45 + 0.1 * sin(time * 30); o.tongue = 0.55; o.wag = sin(time * 24); o.lid = 0.18; o.cross = 0.3; o.brow = 0.3; break;
    // The cow who jumped over the moon.
    case "leap": { o.lean = 0.42 * Math.cos(k * Math.PI); o.legFL = o.legFR = -1.15 * sin(k * Math.PI); o.legBL = o.legBR = 1.15 * sin(k * Math.PI); o.jaw = 0.5; o.brow = 0.8; o.lid = 0; o.earL = o.earR = 0.7 * sin(k * 9); o.tail = 1.3; o.tall = 1 + 0.08 * sin(k * Math.PI) - 0.14 * Math.exp(-t * 14); break; }
    // Haha! His tongue is out, and he shakes all over.
    case "wrong": { const g = soft(k / 0.12) * (1 - soft((k - 0.86) / 0.14)), h = sin(t * 17); o.jaw = 0.4 * g; o.tongue = g; o.wag = sin(time * 34); o.lid = 0.62 * g; o.brow = 0.7 * g; o.tall = 1 - 0.05 * Math.abs(h) * g; o.nod = 0.1 * h * g; o.shake = 0.24 * sin(t * 9) * g; o.earL = o.earR = 0.5 * h * g; o.tilt = 0.12 * g; break; }
    // His own song is in his legs, and he cannot help it.
    case "jig": { const s = sin(t * 15), c = Math.abs(s); o.up = 0.42 * c; o.tall = 0.94 + 0.12 * c; o.turn = Math.PI * 4 * soft(k); o.legFL = o.legBR = s; o.legFR = o.legBL = -s; o.apart = 0.5 * c; o.tip = 0.16 * s; o.jaw = 0.5; o.tongue = 0.35; o.wag = s; o.lid = 0; o.brow = 1; o.pupil = 0.62; o.earL = s; o.earR = -s; o.bell = 0.8 * s; o.tail = 1.2 * s; o.dizzy = k > 0.75 ? 1 : 0; break; }
    // His legs slide apart, his chin is near the ground: kick here.
    case "woozy": { const g = soft(t / 0.35); o.low = 0.42 * g; o.apart = 0.62 * g; o.tip = 0.1 * sin(time * 2.1); o.lean = 0.05 * sin(time * 1.6); o.nod = 0.2 * g + 0.07 * sin(time * 2.1); o.tilt = 0.22 * sin(time * 1.9); o.shake = 0.14 * sin(time * 1.3); o.jaw = 0.34; o.tongue = 0.85; o.wag = 0.6 * sin(time * 3); o.lid = 0.16; o.dizzy = 1; o.brow = 0.6; o.cross = -0.35; o.earL = o.earR = -0.75; o.tail = -0.5; break; }
    case "toot": { const g = Math.exp(-t * 3.2); o.tall = 1 - 0.24 * g * Math.cos(t * 20); o.lean = 0.25 * g; o.up = 0.35 * sin(clamp(t / 0.35) * Math.PI); o.jaw = 0.6 * (1 - k); o.brow = 1; o.lid = 0; o.pupil = 0.5; o.gy = 0.9; o.nod = -0.3 * (1 - soft((k - 0.6) / 0.4)); o.earL = o.earR = 0.8 * g; o.legFL = 0.6 * g; o.legFR = -0.6 * g; break; }
    // He shakes his head until it is clear again.
    case "wake": { const g = 1 - k, s = sin(t * 24) * g; o.shake = 0.5 * s; o.earL = 0.9 * s; o.earR = -0.9 * s; o.lid = 0.4 * g; o.low = 0.3 * g; o.cross = 0.3; break; }
    case "jailed": Object.assign(o, { jaw: 0.05, lid: 0.36, brow: 0.5, cross: -0.6, nod: 0.06 + 0.03 * breath, gx: 0.6 * sin(time * 1.1), gy: -0.15, low: 0.5, apart: 0.1, tilt: 0.05 * breath, earL: -0.6, earR: -0.6 }); break;
    case "pack": case "dizzy": case "carried": case "flying": {
      const g = b.act === "pack" ? soft(k * 1.3) : 1; o.low = 0.85 * g; o.apart = 0.8 * g; o.nod = 0.2 * g; o.jaw = 0.22; o.tongue = 0.7 * g; o.lid = 0.18; o.dizzy = 1; o.brow = 0.5; o.cross = -0.5; o.earL = o.earR = -0.8 * g; o.tail = -0.6; o.tip = 0.05 * sin(time * 2); o.tilt = 0.16 * sin(time * 1.9);
      if (b.act === "carried" || b.act === "flying") { o.legFL = o.legBR = 0.5 * sin(time * 11); o.legFR = o.legBL = -o.legFL; o.apart = 0.4; o.low = 0.4; o.earL = 0.6 * sin(time * 9); o.earR = -o.earL; o.jaw = 0.4; }
    }
  }
  return o;
}
