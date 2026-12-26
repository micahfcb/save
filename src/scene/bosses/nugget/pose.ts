/** What Sir Nugget does with himself: one pose for every moment of every act. Angles in radians, lengths in meters. An arm that hangs is 0; its first angle lifts it to the front, its second one to the side. */
import type { Boss } from "../../../contract.ts";

export type Pose = {
  up: number; lean: number; tip: number; turn: number; tall: number; /** 0 on his horse, 1 with his feet on the ground beside it. */ off: number; /** He himself on the horse: forward (+), to the side, and how much he is squashed. */ bow: number; sway: number; fat: number;
  armL: number; outL: number; foreL: number; inL: number; armR: number; outR: number; foreR: number; inR: number; /** The fork: 0 up, 1.57 to the front, below 0 back. */ fork: number; bend: number; pea: number; lance: number;
  legL: number; legR: number; jaw: number; brow: number; cross: number; beard: number; plume: number; helmet: number; neck: number; rear: number;
  gx: number; gy: number; lid: number; pupil: number; dizzy: number; blush: number;
};
export const CALM: Pose = { up: 0, lean: 0, tip: 0, turn: 0, tall: 1, off: 0, bow: 0, sway: 0, fat: 0, armL: 0.7, outL: 0.25, foreL: 0.9, inL: 0.3, armR: 0.35, outR: 0.35, foreR: 0.8, inR: 0, fork: 0, bend: 0, pea: 0, lance: 1, legL: 0, legR: 0, jaw: 0.1, brow: 0.1, cross: 0.1, beard: 0, plume: 0, helmet: 0, neck: 0, rear: 0, gx: 0, gy: 0, lid: 0.16, pupil: 1, dizzy: 0, blush: 0 };
const sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); }, spring = (x: number) => { const k = clamp(x); return 1 - Math.exp(-6 * k) * Math.cos(k * 11); };
/** His hands before his underpants, and his knees together. */
const HIDE: Partial<Pose> = { armL: 0.62, outL: -0.32, foreL: 0.1, inL: 0.85, armR: 0.62, outR: -0.32, foreR: 0.1, inR: 0.85, legL: 0.5, legR: -0.5, lance: 0, off: 1 };

/** ride: how far he has rolled. pace: meters in a second. */
export function want(b: Boss, time: number, ride: number, pace: number): Pose {
  const o: Pose = { ...CALM }, t = b.t, k = clamp(t / Math.max(0.01, b.dur)), breath = sin(time * 2.3), fast = clamp(pace / 7);
  o.tall = 1 + 0.01 * breath; o.fat = 0.02 * breath; o.plume = 0.08 * sin(time * 2.9); o.beard = 0.05 * sin(time * 2.1); if ((time * 0.27) % 1 > 0.96) o.lid = 1;
  // He bobs on his horse, and the plume flies.
  const gallop = (g: number) => { const s = sin(ride * 2.4); o.up += 0.10 * Math.abs(s) * g; o.lean += 0.05 * sin(ride * 2.4 + 0.6) * g; o.neck = 0.13 * s * g; o.plume = -0.55 * g + 0.15 * sin(time * 21) * g; o.fat += 0.05 * s * g; o.legL = 0.25 * s * g; o.legR = -0.25 * s * g; };
  gallop(fast);
  switch (b.act) {
    case "rise": { const g = spring(k); o.fork = 0; o.armR = 2.3 * g; o.jaw = 0.5; o.brow = 0.6; o.rear = 0.3 * Math.sin(k * Math.PI); break; }
    case "ride": { gallop(1); if (k < 0.78) { o.fork = 1.35; o.armR = 0.9; o.bow = 0.22; o.jaw = 0.55; o.brow = 0.5; } else { const g = Math.exp(-(k - 0.78) * 12); o.rear = 0.55 * g; o.bow = -0.35 * g; o.fork = 0.4; o.brow = 0.8; o.jaw = 0.3; } break; }
    case "proud": { const g = spring(k * 1.3); o.armR = 2.75 * g; o.foreR = 0.15; o.outR = 0.45; o.fork = -0.15; o.bow = -0.16 * g; o.fat = 0.10 * g; o.jaw = 0.75; o.lid = 0.55; o.brow = 0.8; o.beard = 0.3 * sin(time * 16) * g; o.rear = 0.22 * g; o.armL = 0.2; o.outL = 0.7; o.foreL = 1.6; o.inL = 1; break; }
    // Aah, aah: his nose goes up in jerks.
    case "tickle": { const g = k + 0.12 * sin(k * 19); o.bow = -0.45 * g; o.fat = 0.16 * g; o.tall = 1 + 0.06 * g; o.lid = 0.72; o.brow = 1.1 * g; o.cross = -0.5; o.jaw = 0.25 + 0.7 * g; o.beard = 0.4 * sin(time * 26) * g; o.armR = 0.7; o.outR = 0.7 * g; o.outL = 0.9 * g; o.armL = 0.5; break; }
    case "choo": { const g = Math.exp(-t * 4.2), r = sin(t * 26) * g; o.bow = 0.75 * g; o.fat = -0.14 * g + 0.05 * r; o.lid = 1 - 0.7 * soft((k - 0.45) * 3); o.jaw = 1 * g; o.brow = -0.3 * g + 0.7 * soft((k - 0.5) * 2); o.plume = 0.9 * g; o.helmet = 0.16 * r + 0.2 * g; o.armR = -0.4 * g + 0.4; o.outR = 0.9 * g; o.outL = 0.9 * g; o.rear = -0.10 * g; o.beard = 0.6 * r; o.up = 0.18 * g; break; }
    // There is a hole. He looks at it, and a hand goes on it.
    case "peek": { const look = soft(t / 0.3), hide = soft((t - 0.62) / 0.16), shy = Math.exp(-Math.max(0, t - 0.62) * 5) * (t > 0.62 ? 1 : 0); o.gy = -0.9 * look + 0.7 * hide; o.gx = 0.25 * look * (1 - hide); o.bow = 0.36 * look * (1 - hide); o.lid = 0.05; o.pupil = 1 - 0.35 * hide; o.brow = 0.9; o.cross = -0.7 * hide; o.armL = 0.7 + 0 * hide; o.outL = 0.4 - 0.75 * hide; o.foreL = 0.9 - 0.7 * hide; o.inL = 0.3 + 0.6 * hide; o.jaw = 0.2 + 0.5 * shy; o.up = 0.16 * shy; o.blush = hide; o.tall = 1 + 0.10 * shy; o.neck = 0.4; o.turn = -0.35 * look; break; }
    case "trot": { o.armL = 0.95; o.foreL = 0.6; o.gy = -0.1; o.neck += 0.03 * sin(time * 3); break; }
    // The wheels spin, the fork goes down: he means it.
    case "aim": { const g = soft(t / 0.35); o.fork = 1.45 * g; o.armR = 0.35 + 0.65 * g; o.outR = 0.3; o.foreR = 0.6; o.bow = 0.28 * g; o.cross = 0.85 * g; o.brow = -0.3 * g; o.lid = 0.3; o.up = 0.02 * sin(time * 60); o.tip = 0.02 * sin(time * 47); o.neck = 0.22 * g; o.lean = -0.05 * g; o.jaw = 0.12; o.beard = 0.12 * sin(time * 30); o.gy = -0.15; break; }
    case "charge": { gallop(1); o.fork = 1.5; o.armR = 1.05; o.foreR = 0.5; o.bow = 0.38; o.cross = 0.9; o.brow = -0.2; o.jaw = 0.9; o.lid = 0.14; o.neck = 0.2; break; }
    // The fork sticks in the ground, and he swings on it.
    case "stuck": { const g = Math.exp(-t * 1.6), s = sin(t * 19) * g, out = soft((k - 0.82) / 0.18); o.fork = 2.15 * (1 - out); o.armR = 0.8 - 0.4 * out; o.foreR = 0.35; o.armL = 1.1; o.outL = -0.15; o.foreL = 0.5; o.bend = 0.35 * s; o.bow = 0.3 * (1 - out) + 0.16 * s; o.rear = -0.16 * (1 - out) - 0.05 * s; o.jaw = 0.6; o.pupil = 0.55; o.brow = 0.9; o.lid = 0.02; o.sway = 0.10 * s; o.helmet = 0.25 * s; o.gx = 0.7 * s; break; }
    // He bends the fork far back with a pea on it, and lets go.
    case "load": { const flick = b.dur - t < 0.7, u = clamp(1 - (b.dur - t) / 0.7), g = soft(t / 0.5); if (!flick) { o.pea = 1; o.armR = 2.5 * g; o.foreR = 0.2; o.outR = 0.3; o.fork = -0.55 * g; o.bend = -0.85 * g + 0.04 * sin(time * 40); o.bow = -0.2 * g; o.cross = 0.4; o.brow = 0.35; o.lid = 0.2; o.jaw = 0.1; o.gy = 0.35; } else { const w = Math.exp(-u * 4); o.armR = 1.6; o.foreR = 0.2; o.fork = 0.9; o.bend = 0.9 * w * sin(u * 26 + 1.2); o.bow = 0.3 * w; o.jaw = 0.7; o.brow = 0.6; } break; }
    case "giggle": { const h = sin(t * 22), g = soft(k / 0.12) * (1 - soft((k - 0.86) / 0.14)); o.up = 0.07 * Math.abs(h) * g; o.fat = 0.06 * h * g; o.lid = 0.72 * g; o.jaw = 0.7 * g; o.brow = 0.7; o.bow = -0.1 + 0.08 * h * g; o.beard = 0.35 * h * g; o.armL = 1.3 * g + 0.4; o.foreL = 1.7; o.inL = 0.9; o.helmet = 0.05 * h; break; }
    // All of it falls off. He looks down at himself.
    case "crumble": { const shake = (1 - soft((k - 0.5) * 3)) * sin(t * 52), g = soft((k - 0.35) / 0.4); o.sway = 0.06 * shake; o.tip = 0.02 * shake; o.lid = 0.02; o.pupil = 0.55; o.brow = 1; o.cross = -0.4; o.jaw = 0.55; o.gy = -0.9 * g; o.bow = 0.25 * g; o.outL = o.outR = 0.8; o.armL = o.armR = 0.3; o.foreL = o.foreR = 0.6; o.lance = 1 - g; o.fork = 1.6 * g; o.off = soft((k - 0.6) / 0.4); break; }
    case "bare": { Object.assign(o, HIDE); const s = sin(time * 34), look = Math.sign(sin(t * 1.9)); o.sway = 0.018 * s; o.gx = 0.75 * look; o.lid = 0.1; o.pupil = 0.62; o.brow = 0.85; o.cross = -0.95; o.jaw = 0.22 + 0.10 * s; o.beard = -0.32 + 0.06 * s; o.blush = 1; o.turn = 0.16 * sin(t * 2.4); o.bow = 0.12; o.legL = 0.35 + 0.05 * s; o.legR = -0.35 + 0.05 * s; o.up = 0.05 * Math.abs(sin(time * 7)); break; }
    // Ooh! Both hands on his behind.
    case "pop": { Object.assign(o, HIDE); const g = Math.exp(-t * 2.6); o.armL = o.armR = -0.95; o.outL = o.outR = 0.1; o.foreL = o.foreR = -0.2; o.inL = o.inR = 0.7; o.tall = 1 + 0.25 * g * Math.cos(t * 17); o.jaw = 1; o.brow = 1.1; o.lid = 0; o.pupil = 0.45; o.gy = 0.6; o.legL = 0.9 * sin(t * 21) * (1 - k); o.legR = -o.legL; o.turn = Math.PI * 2 * soft(k * 1.2); o.blush = 1; break; }
    case "roll": { o.off = 1 - soft((k - 0.72) / 0.28); o.lance = soft((k - 0.72) / 0.28); o.up = 0.55 * Math.abs(sin(k * 9.4)) * (1 - soft((k - 0.8) / 0.2)); o.armL = o.armR = 0.4; o.foreL = o.foreR = 1.6; o.lid = 0.9; o.legL = o.legR = 0.9 * (1 - k); o.turn = Math.PI * 6 * soft(k * 1.15); o.sway = 0.35 * sin(k * 18) * (1 - k); o.jaw = 0.4; break; }
    case "jailed": { Object.assign(o, HIDE); o.lid = 0.34; o.brow = 0.55; o.cross = -0.9; o.jaw = 0.08; o.gx = 0.5 * sin(time * 1.1); o.gy = -0.25; o.beard = -0.4; o.blush = 1; o.sway = 0.03 * breath; o.armR = 1.9 + 0.12 * sin(time * 6); o.outR = 0.35; o.foreR = 0.9; o.inR = 0.2; break; }
    case "dizzy": case "carried": case "flying": { Object.assign(o, HIDE); o.dizzy = 1; o.lid = 0.12; o.brow = 0.6; o.cross = -0.5; o.jaw = 0.5; o.blush = 1; o.armL = 0.5; o.armR = 0.5; o.outL = o.outR = 0.5; o.foreL = o.foreR = 0.4; o.inL = o.inR = 0; o.legL = 0.3; o.legR = -0.3; o.tip = 0.14 * sin(time * 2.1); o.bow = 0.12 * sin(time * 1.7); o.helmet = 0.22 * sin(time * 2.1 + 0.6); o.plume = 0.5 * sin(time * 2.1 + 1); if (b.act !== "dizzy") { const s = sin(time * 13); o.tip = 0; o.legL = 0.9 * s; o.legR = -0.9 * s; o.armL = 1.4 + 0.7 * s; o.armR = 1.4 - 0.7 * s; o.jaw = 0.8; } }
  }
  return o;
}
