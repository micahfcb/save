/** Turns of the joints for each act, in radians, and which face he makes. */
import { Matrix4 } from "three";
import { HANGS, J, JOINT } from "./model.ts";

/** Each joint: turn around x (nod), y, z (tip), and how large. */
export type Pose = [number, number, number, number][];
const { sin, cos, min, max } = Math;
export const rest = (): Pose => JOINT.map(() => [0, 0, 0, 1]);
/** Offended: the arms are folded before his chest, and the nose is up. */
function folded(o: Pose): void { o[J.armL][0] = -0.95; o[J.armL][2] = -0.72; o[J.armR][0] = -1.1; o[J.armR][2] = 0.78; o[J.head][0] = -0.2; }
export type Face = "cross" | "smile" | "dizzy";
export function pose(act: string, t: number, k: number, way: number, fast: number, time: number, face: Face = "cross", part = 0): Pose {
  const o = rest(), [body, head, armL, armR, legL, legR, cape] = o, swing = sin(way * 2.0) * fast;
  body[0] = 0.02 * sin(time * 2.2) + 0.08 * fast; body[2] = 0.05 * swing; legL[0] = 0.62 * swing; legR[0] = -0.62 * swing; armL[0] = -0.5 * swing; armR[0] = 0.5 * swing; armL[2] = 0.1; armR[2] = -0.1; cape[0] = 0.08 + 0.55 * fast + 0.05 * sin(time * 3); o[J.eyes][1] = 0.14 * sin(time * 0.9);
  if (act === "still") { folded(o); head[2] = 0.05 * sin(time * 1.6); legL[0] = 0; legR[0] = -0.16 * max(0, sin(time * 9)) * (t > 0.1 ? 1 : 0); }
  if (act === "walk") { head[0] = -0.16; }
  if (act === "enter") { folded(o); legL[0] = 0.5 * sin(t * 12); legR[0] = -legL[0]; head[1] = 0.5 * (1 - k); }
  if (act === "color") { body[2] = 0.07 * sin(time * 24); body[0] = -0.08; head[0] = -0.16; head[2] = 0.12 * sin(time * 17); armL[2] = 1.05 + 0.3 * sin(time * 21); armR[2] = -1.05 - 0.3 * sin(time * 21 + 1); armL[0] = armR[0] = -0.3; }
  if (act === "no") { body[1] = 0.7 * sin(t * 26) * (1 - k); head[1] = -0.5 * sin(t * 26 + 0.6); armL[2] = 0.7; armR[2] = -0.7; }
  if (act === "aim") { const shake = sin(time * 30); armL[0] = -2.3 + 0.35 * shake; armL[2] = -0.25; armR[0] = -0.7; armR[2] = 0.35; body[0] = -0.1 - 0.12 * k; head[0] = 0.12; }
  if (act === "blot") { armL[0] = -2.3 + 2.0 * min(1, k * 3); body[0] = 0.28 * sin(min(1, k * 2) * 3.14); head[0] = 0.1; }
  if (act === "scrub") { const rub = sin(t * 15), high = part === 2 ? -2.6 : part === 1 ? -1.35 : part === 3 ? -0.75 : -0.35; armR[0] = high + 0.18 * rub; armR[2] = 0.75 + 0.3 * rub; armL[2] = 0.35; head[0] = part === 2 ? 0 : 0.35; head[1] = -0.2; body[0] = part > 2 ? 0.45 : 0.08; }
  if (act === "glad") { const q = t * 3.6; body[2] = 0.2 * sin(q); body[1] = 0.35 * sin(q * 0.5); head[2] = -0.18 * sin(q); armL[2] = 1.9 + 0.35 * sin(q * 2); armR[2] = -1.9 + 0.35 * sin(q * 2); legL[2] = 0.3 * max(0, sin(q)); legR[2] = -0.3 * max(0, -sin(q)); legL[0] = legR[0] = 0; }
  if (act === "fuss") { armL[0] = armR[0] = -0.5; armL[2] = 0.5 * sin(t * 22); armR[2] = -0.5 * sin(t * 22); body[2] = 0.08 * sin(t * 22); head[0] = 0.25; }
  if (act === "hurt") { const q = min(1, t / 0.5), hop = sin(q * 3.14); body[0] = -0.45 * hop; head[0] = -0.4 * hop + (t > 0.7 ? 0.42 : 0); head[1] = t > 0.7 ? 0.5 * sin((t - 0.7) * 5) : 0; armL[2] = 2.3 * hop + (t > 0.7 ? 0.8 : 0); armR[2] = -2.3 * hop - (t > 0.7 ? 0.8 : 0); legL[2] = 0.5 * hop; legR[2] = -0.5 * hop; }
  if (act === "dizzy" || act === "carried" || act === "flying" || act === "squashed") { body[2] = 0.16 * sin(t * 4); body[0] = 0.1 * cos(t * 4); head[2] = 0.3 * sin(t * 4 + 1); armL[2] = 0.7 + 0.2 * sin(t * 5); armR[2] = -0.7 + 0.2 * sin(t * 5); if (act !== "dizzy") { legL[0] = 0.4 * sin(t * 9); legR[0] = -legL[0]; } }
  if (act === "jailed" || act === "sorry") { head[0] = 0.3; head[2] = 0.1 * sin(time * 1.3); armL[0] = armR[0] = -1.0; armL[2] = -0.5; armR[2] = 0.5; }
  if (act === "cheer") { armL[2] = 2.5 + 0.2 * sin(t * 14); armR[2] = -armL[2]; head[0] = -0.2; }
  if (act === "grab" || act === "toss" || act === "spin") armL[0] = armR[0] = -1.6;
  if (act === "carry" || act === "catchAndSlam") armL[0] = armR[0] = -2.9;
  if (act === "kick") { legR[0] = -1.4 * sin(min(1, t / 0.2) * 3.1); armL[0] = -0.8; armR[0] = 0.6; }
  o[J.cross][3] = face === "cross" ? 1 : 0; o[J.smile][3] = face === "smile" ? 1 : 0; o[J.dizzy][3] = face === "dizzy" ? 1 : 0; o[J.eyes][3] = face === "dizzy" ? 0 : 1; o[J.sponge][3] = act === "scrub" ? 1 : 0; o[J.bottle][3] = act === "aim" || (act === "blot" && k < 0.7) ? 1 : 0;
  return o;
}
const m = new Matrix4(), t = new Matrix4(), SNAP = new Set<number>([J.cross, J.smile, J.dizzy, J.eyes, J.sponge, J.bottle]);
export function bend(bones: Matrix4[], now: Pose, to: Pose, soft: number): void {
  now.forEach((turn, i) => {
    for (const a of [0, 1, 2]) turn[a] += (to[i][a] - turn[a]) * soft; turn[3] = SNAP.has(i) ? to[i][3] : 1; const [x, y, z] = JOINT[i], s = Math.max(1e-4, turn[3]);
    bones[i].makeTranslation(x, y, z).multiply(m.makeRotationY(turn[1])).multiply(m.makeRotationZ(turn[2])).multiply(m.makeRotationX(turn[0])).multiply(m.makeScale(s, s, s)).multiply(t.makeTranslation(-x, -y, -z)); if (HANGS[i] >= 0) bones[i].premultiply(bones[HANGS[i]]);
  });
}
