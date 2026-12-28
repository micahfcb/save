/** What he does with head, arms, feet and face in each act. Of the boss (sim/bosses/tower.ts) and of the hero (the acts of the cast). */
import { Matrix4 } from "three";
import { calmFace, type Face } from "./face.ts";
import { HIP, J, SHOULDER } from "./model.ts";

export type Pose = Face & { /** Head: nod, turn, tip, and how tall (1). */ head: [number, number, number, number]; /** Arms: forward and up, and out to the side. */ armL: [number, number]; armR: [number, number]; /** Feet: how high each one is, and how far ahead. */ legL: [number, number]; legR: [number, number]; cape: number };
const { sin, cos, max, min, exp } = Math;
export const calm = (): Pose => ({ ...calmFace(), head: [0, 0, 0, 1], armL: [0, 0.18], armR: [0, 0.18], legL: [0, 0], legR: [0, 0], cape: 0.1 });
/** `k` 0 to 1 in this act, `way` meters walked, `fast` 0 to 1, `odd` 1 or -1 in turn. */
export function want(act: string, t: number, k: number, way: number, fast: number, time: number, odd: number, stage = 1): Pose {
  const o = calm(), arms = (x: number, z: number, x2 = x, z2 = z) => { o.armL = [x, z]; o.armR = [x2, z2]; }, angry = (a = 1) => { o.brow = [-0.05, 0.42 * a]; o.lid = 0.26; };
  o.head[0] = 0.02 * sin(time * 2.4); o.head[3] = 1 + 0.012 * sin(time * 3.1); if (Math.floor(time * 12) % 43 < 2) o.lid = 0.95;
  const s = sin(way * 2.6); if (fast > 0.02) { o.legL = [max(0, s) * 0.22 * fast, cos(way * 2.6) * 0.3 * fast]; o.legR = [max(0, -s) * 0.22 * fast, -cos(way * 2.6) * 0.3 * fast]; o.armL[0] = -0.7 * cos(way * 2.6) * fast; o.armR[0] = 0.7 * cos(way * 2.6) * fast; o.head[2] = 0.07 * s * fast; }
  o.cape = 0.1 + 0.7 * fast;
  switch (act) {
    case "enter": arms(-0.4, 2.5); o.mouth = [0.44, 0.3, 0.3, 1]; o.brow = [0.08, 0]; break;
    case "still": case "stand": angry(0.5 + 0.2 * stage); arms(0.1 * sin(time * 2), 0.35 + 0.05 * sin(time * 4)); o.mouth = [0.36, 0.16, 0.05, 0]; if (act === "stand") { const puff = sin(t * 7); o.head[3] = 1 + 0.03 * puff; o.mouth = [0.20, -0.05, 0.13 + 0.05 * puff, 0]; o.brow = [0.03, 0.1]; o.lid = 0.3; } break;
    case "hop": angry(); arms(-0.3, 0.9 + 0.5 * odd * 0.2); o.mouth = [0.42, 0.22, 0.14, 1]; break;
    case "tip": angry(1.2); arms(-2.7 + 0.1 * odd, 0.35); o.mouth = [0.46, 0.18, 0.24 + 0.04 * odd, 1]; o.gaze = [0, -0.5]; break;
    case "slam": arms(-2.9, 0.3); o.mouth = [0.40, 0.2, 0.42, 1]; o.brow = [0.10, 0]; o.lid = 0; break;
    case "lie": arms(-2.6, 0.9); o.lid = 0.6; o.mouth = [0.22, -0.2, 0.04, 0]; break;
    case "up": arms(-1, 0.8); o.lid = 0.4; angry(0.3); o.mouth = [0.30, -0.12, 0.08, 1]; break;
    case "twist": arms(0, 1.4); o.mouth = [0.40, 0.28, 0.16, 1]; o.brow = [0.04, 0.2]; o.gaze = [0.7 * odd, 0]; break;
    // A block is gone under him.
    case "sink": case "startled": arms(-0.5, 2.3 + 0.2 * odd); o.lid = 0; o.pupil = 0.12; o.brow = [0.16, -0.35]; o.mouth = [0.22, -0.1, 0.36, 0]; o.gaze = [0, -0.8]; break;
    // Only a head. He looks for his blocks.
    case "bare": arms(-0.6 + 0.5 * sin(t * 13), 1.5 + 0.4 * odd); o.lid = 0; o.pupil = 0.13; o.brow = [0.15, -0.45]; o.mouth = [0.30, -0.22, 0.18 + 0.05 * odd, 1]; o.gaze = [0.85 * sin(t * 4), -0.2]; o.head[1] = 0.35 * sin(t * 4); break;
    case "hurt": { const j = exp(-t * 5) * cos(t * 22); o.head = [-0.35 * (1 - k), 0, 0.3 * j, 1 - 0.25 * j]; arms(-1.4, 1.9); o.lid = 0.9; o.mouth = [0.34, -0.25, 0.26, 1]; o.brow = [0.05, -0.3]; break; }
    case "mend": arms(-2.4 + 0.2 * odd, 0.8); angry(1); o.mouth = [0.44, 0.25, 0.22, 1]; o.gaze = [0, 0.4]; break;
    case "dizzy": o.dizzy = 1; o.head = [0.1 * sin(time * 2.1), 0.2 * sin(time * 1.7), 0.17 * sin(time * 2.9), 1]; arms(0.3 * sin(time * 2), 0.6); o.mouth = [0.26, 0.06 * sin(time * 3), 0.07, 0]; o.brow = [0.08, -0.25]; break;
    case "carried": case "flying": case "squashed": arms(-0.8 * odd, 1.7); o.lid = 0; o.pupil = 0.12; o.brow = [0.16, -0.4]; o.mouth = [0.30, -0.2, 0.32, 1]; o.legL = [0.1 + 0.1 * odd, 0]; o.legR = [0.1 - 0.1 * odd, 0]; if (act === "flying") o.dizzy = 1; break;
    case "jailed": case "sorry": o.head[0] = 0.18; arms(-0.25, 0.1); o.lid = 0.35; o.gaze = [0.3 * sin(time), -0.7]; o.brow = [0.06, -0.45]; o.mouth = [0.24, -0.22, 0.02, 0]; break;
    case "cheer": case "swapIn": arms(-0.3 * odd, 2.6); o.mouth = [0.44, 0.34, 0.3, 1]; o.brow = [0.12, 0]; o.lid = 0; o.head[2] = 0.1 * odd; break;
    case "grab": case "toss": case "spin": arms(-1.6, 0.15); o.mouth = [0.4, 0.2, 0.14, 1]; break;
    case "carry": case "catchAndSlam": arms(-2.9, 0.25); break;
    case "kick": o.legR = [0.42 * sin(min(1, t / 0.24) * 3.1), 0.62 * sin(min(1, t / 0.2) * 1.6)]; arms(-0.7, 0.6, 0.7, 0.6); o.mouth = [0.4, 0.2, 0.2, 1]; o.brow = [-0.02, 0.25]; break;
    // He plays for the bad guys: his arms are up like claws, and he grins.
    case "turned": arms(-1.9 + 0.12 * odd, 0.55); o.brow = [-0.06, 0.5]; o.lid = 0.3; o.pupil = 0.14; o.mouth = [0.44, 0.3, 0.16, 1]; break;
    case "windup": case "strike": arms(-2.6, 0.4); angry(0.7); break;
  }
  return o;
}
const soften = (a: number, b: number, k: number) => a + (b - a) * k;
/** Comes a part of the way nearer to the pose that is wanted. The figure has a new one 12 times a second. */
const LISTS = ["head", "armL", "armR", "legL", "legR", "mouth", "brow"] as const;
export function toward(now: Pose, to: Pose, k: number): void {
  for (const key of LISTS) { const a: number[] = now[key], b: number[] = to[key]; for (let i = 0; i < a.length; i++) a[i] = soften(a[i], b[i], k); }
  for (const i of [0, 1]) now.gaze[i] = soften(now.gaze[i], to.gaze[i], min(1, k * 1.4));
  now.lid = soften(now.lid, to.lid, min(1, k * 1.5)); now.cape = soften(now.cape, to.cape, k); now.dizzy = to.dizzy; now.pupil = to.pupil;
}
const m = new Matrix4(), q = new Matrix4();
/** Writes the joints of head, arms, brows and cape. `head`: where the head stands. The feet stand on `foot`. */
export function bend(bones: Matrix4[], p: Pose, head: Matrix4, foot: Matrix4, back = -0.78): void {
  const [nod, turn, tip, tall] = p.head, h = bones[J.head].copy(head).multiply(m.makeRotationY(turn)).multiply(m.makeRotationZ(tip)).multiply(m.makeRotationX(nod)).multiply(m.makeScale(2 - tall, tall, 2 - tall));
  for (const s of [1, -1]) {
    const [x, z] = s > 0 ? p.armL : p.armR, [up, ahead] = s > 0 ? p.legL : p.legR;
    bones[s > 0 ? J.armL : J.armR].copy(h).multiply(m.makeTranslation(SHOULDER[0] * s, SHOULDER[1], SHOULDER[2])).multiply(m.makeRotationX(x)).multiply(m.makeRotationZ(z * s));
    bones[s > 0 ? J.legL : J.legR].copy(foot).multiply(m.makeTranslation(HIP * s, up, 0.3 + ahead));
    // The brows sit on the face, right over the eyes. Their inner ends go down when he is angry.
    bones[s > 0 ? J.browL : J.browR].copy(h).multiply(m.makeTranslation(0.265 * s, 1.17 + p.brow[0] * 0.8, 0.79)).multiply(q.makeRotationZ(p.brow[1] * s));
  }
  bones[J.cape].copy(h).multiply(m.makeTranslation(0, 0.06, back)).multiply(q.makeRotationX(p.cape));
}
