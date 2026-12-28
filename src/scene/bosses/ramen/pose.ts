/** What Slurp does with himself: one pose for every moment of every act. Angles in radians, lengths in meters. */
import type { Boss } from "../../../contract.ts";

export type Pose = {
  /** The whole figure: lifted, turned. The bowl: leaned back (+), tipped to the side, squashed (1 is its own height), sunk down to the ground (0 to 1). */
  up: number; turn: number; lean: number; tip: number; tall: number; sit: number; fat: number;
  legL: number; legR: number; apart: number; mouth: number; wide: number; browL: number; browR: number; brow: number;
  armL: number; armR: number; outL: number; outR: number; spoon: number; hair: number; sway: number; top: number;
  gx: number; gy: number; lid: number; pupil: number; dizzy: number;
};
export const CALM: Pose = { up: 0, turn: 0, lean: 0, tip: 0, tall: 1, sit: 0, fat: 0, legL: 0, legR: 0, apart: 0, mouth: 0.25, wide: 1, browL: 0, browR: 0, brow: 0, armL: 0, armR: 0, outL: 0, outR: 0, spoon: 0, hair: 0, sway: 0, top: 0, gx: 0, gy: 0, lid: 0.08, pupil: 1, dizzy: 0 };
const sin = Math.sin, abs = Math.abs, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** Seconds of the flight of a thing into the bowl, as in the rules. */
const FLY = 0.6;

/** walk: how far he has walked, in meters. pace: meters in a second. warn: seconds of the slosh before the soup leaves. */
export function want(b: Boss, time: number, walk: number, pace: number, warn: number): Pose {
  const o: Pose = { ...CALM }, t = b.t, k = clamp(t / Math.max(0.01, b.dur)), breath = sin(time * 2.3), slow = sin(time * 1.7);
  o.tall = 1 + 0.012 * breath; o.sway = 0.06 * slow; o.hair = 0.05 * sin(time * 2.9); o.top = 0.03 * breath; o.armL = 0.08 * breath; o.armR = -0.08 * breath; o.tip = 0.025 * slow; if ((time * 0.27) % 1 > 0.965) o.lid = 1;
  // On stilts nobody stands quite still.
  const totter = 0.10 * Math.max(0, sin(time * 3.4)); o.legL = -totter; o.legR = -0.10 * Math.max(0, -sin(time * 3.4));
  switch (b.act) {
    case "enter": { const land = t - 0.95; if (land < 0) { o.apart = 0.55; o.outL = o.outR = 1.1; o.hair = 0.8; o.lean = 0.12; } else { const g = Math.exp(-land * 5); o.tall = 1 - 0.26 * g * Math.cos(land * 15); o.apart = 0.35 * g; o.top = 0.4 * g; o.hair = -0.4 * g * Math.cos(land * 12); } o.mouth = 0.9; o.brow = 0.8; o.lid = 0; break; }
    case "walk": break;
    case "still": o.mouth = 0.3 + 0.14 * sin(time * 6); o.armR = 0.3 * sin(time * 6); o.spoon = 0.3 * sin(time * 6); o.brow = 0.3; break;
    // The soup runs back in the bowl, and forward again over the rim.
    case "slosh": {
      const g = soft(t / 0.35), late = t - warn; if (late < 0) { const s = sin(time * 9) * clamp(t / warn); o.lean = 0.42 * g + 0.03 * s; o.tip = 0.06 * s; o.legL = 0.3 * g; o.legR = -0.12 * g; o.browL = -0.45 * g; o.browR = -0.45 * g; o.brow = -0.3 * g; o.lid = 0.28; o.mouth = 0.12; o.wide = 0.6; o.outL = o.outR = 0.7 * g; o.hair = -0.35 * g; o.top = -0.12 * g; o.tall = 0.96; }
      else { const q = Math.exp(-late * 3.4); o.lean = -0.62 * q; o.tall = 1 + 0.08 * q; o.mouth = 1.2 * q + 0.3; o.wide = 1.15; o.hair = 0.9 * q; o.outL = o.outR = -0.4 * q; o.legL = -0.25 * q; o.legR = 0.35 * q; o.brow = 0.4; o.lid = 0.05; } break;
    }
    // Hungry! He points up with his spoon at what he thinks of, and licks his lips.
    case "order": { const g = spring(t / 0.5); o.outR = 1.75 * g; o.armR = 0.2 * sin(time * 7) * g; o.brow = 0.75 * g; o.mouth = 0.5 + 0.3 * abs(sin(t * 7)); o.gy = 0.75 * g; o.tall = 1 + 0.05 * sin(t * 12) * Math.exp(-t * 2); o.lid = 0; break; }
    case "ask": case "mix": { const beat = sin(time * 5.4); o.mouth = 0.75 + 0.2 * beat; o.wide = 1.1; o.lean = -0.05 + 0.03 * beat; o.up = 0.05 * abs(beat); o.outL = 0.5 + 0.12 * beat; o.outR = 0.9 - 0.12 * beat; o.spoon = 0.35 * beat; o.brow = 0.55; o.lid = 0.02; o.hair = 0.06 * beat; if (b.act === "mix") { o.lid = 0.6; o.mouth = 0.9; o.tall = 1 - 0.06 * abs(sin(t * 17)); o.tip = 0.1 * sin(t * 13); } break; }
    // He follows it with his eyes, opens wide, and gulps.
    case "gulp": case "yuck": {
      const in1 = t - FLY; o.gy = 0.9 * (1 - soft(in1 / 0.1)); if (in1 < 0) { o.mouth = 1.3; o.wide = 1.2; o.lean = 0.12 * soft(t / 0.3); o.brow = 1; o.lid = 0; o.outL = o.outR = 0.9; break; }
      if (b.act === "gulp") { const g = Math.exp(-in1 * 5); o.tall = 1 - 0.2 * g * Math.cos(in1 * 20); o.mouth = 0.08; o.wide = 1.35; o.lid = 0.8; o.brow = 0.6; o.top = 0.35 * g; break; }
      // Bah. His eyes get small, he shudders, and his cheeks blow up.
      const g = soft(in1 / 0.15), s = sin(in1 * 42); o.tip = 0.06 * s * g; o.turn = 0.09 * s * g; o.lid = 0.55 * g; o.browL = 0.5 * g; o.browR = 0.5 * g; o.mouth = 0.55; o.wide = 0.62; o.fat = 0.08 * g; o.tall = 1 - 0.05 * g; o.gy = -0.6 * g; o.pupil = 0.6; o.hair = 0.2 * s; o.outL = o.outR = 0.5 * g; break;
    }
    case "happy": { const h = t * 11, c = abs(sin(h)); o.up = 0.3 * c; o.tall = 0.95 + 0.1 * c; o.tip = 0.11 * sin(h); o.mouth = 0.85; o.wide = 1.3; o.lid = 0.45; o.brow = 0.8; o.outL = o.outR = 1.4 + 0.3 * sin(h * 2); o.apart = 0.18 * c; o.hair = 0.25 * c; o.spoon = 0.6 * sin(h); break; }
    // Three hiccups, each one throws him up a little, and the soup slops over.
    case "hic": { const u = (t / b.dur) * 3, f = u % 1, hop = f < 0.4 ? sin((f / 0.4) * Math.PI) : 0, side = Math.floor(u) % 2 ? 1 : -1; o.up = 0.45 * hop; o.tall = 1 + 0.16 * hop - 0.12 * Math.exp(-Math.max(0, f - 0.4) * 9) * (f > 0.4 ? 1 : 0); o.mouth = 0.2 + 0.9 * hop; o.wide = 0.75; o.lid = 0; o.pupil = 0.6; o.brow = 1; o.tip = side * 0.16 * (0.4 + hop); o.fat = 0.06; o.outL = o.outR = 0.5 + hop; o.hair = 0.7 * hop; o.top = 0.3 * hop; o.apart = 0.2; break; }
    case "jailed": Object.assign(o, { sit: 0.62, mouth: 0.3, wide: 0.6, lid: 0.32, browL: 0.55, browR: 0.55, brow: 0.3, gx: 0.5 * sin(time * 1.1), gy: 0.1, outL: 0.25, outR: 0.35, tip: 0.03 * slow, hair: -0.05 }); break;
    // His stilts slide away under him, and he sits there with his legs in the air.
    case "tip": case "dizzy": case "carried": case "flying": {
      const g = b.act === "tip" ? soft((t - 0.3) / 0.6) : 1, sag = b.act === "tip" ? sin(clamp(t / 0.35) * Math.PI) : 0; o.sit = g; o.up = 0.3 * sag; o.apart = 0.3 * g + 0.5 * sag; o.fat = 0.07; o.mouth = 0.5 + 0.12 * breath; o.wide = 1.15; o.lid = 0.12; o.dizzy = g; o.browL = 0.35; o.browR = 0.35; o.brow = 0.6; o.tip = 0.13 * sin(time * 2) * g; o.lean = 0.08 * sin(time * 1.6) * g; o.outL = 0.25; o.outR = 0.2; o.hair = 0.1 * sin(time * 2); o.top = 0.05 * sin(time * 4);
      if (b.act === "carried" || b.act === "flying") { o.legL = 0.3 * sin(time * 11); o.legR = -o.legL; o.outL = o.outR = 1.1 + 0.4 * sin(time * 9); }
    }
  }
  const s = clamp(pace / 5); if (s > 0.05 && b.act !== "enter") { const w = sin(walk * 2.1); o.legL = 0.5 * w * s; o.legR = -0.5 * w * s; o.up += 0.12 * abs(Math.cos(walk * 2.1)) * s; o.tip = 0.09 * w * s; o.lean = -0.08 * s; o.hair = 0.16 * s + 0.1 * w * s; o.outL = 0.4 * s; o.outR = 0.4 * s; o.armL = -0.4 * w * s; o.armR = 0.4 * w * s; }
  return o;
}
