/** The bones of the Black Hole from his pose. The boss and the hero share it. */
import { Euler, type Matrix4, Quaternion, Matrix4 as M4, Vector3, type Vector4 } from "three";
import type { NightUniforms } from "./night.ts";
import { BONE, BONES } from "./shape.ts";

export const R = 1.36;
/** Height of the middle of his ball over the floor. His mouth is where the planets arrive (MOUTH 1.9 in the rules). */
export const MID = 1.95;
const UP = new Vector3(0, 1, 0), sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** wide, open, mouth, smile: the mouth. puff: cheeks. fat: belly. up, low, tilt, pupil: eyes. armUp: height of the hands, -1 hanging to 1 over the head. armOut: how far to the side, armFore: to the front. float: over the floor. */
/** reach: how long his arms are. */
export type Pose = { reach: number; wide: number; open: number; mouth: number; smile: number; puff: number; fat: number; hot: number; up: number; low: number; tilt: number; pupil: number; gx: number; gy: number; eye: number; brow: number; browTurn: number; tongue: number; armUp: number; armOut: number; armFore: number; float: number; nod: number; roll: number; tall: number; paddle: number };
export const CALM: Pose = { reach: 0.78, wide: 0.46, open: 0.07, mouth: -0.12, smile: 0.14, puff: 0, fat: 0, hot: 0, up: 0.8, low: 1.2, tilt: 0, pupil: 0.46, gx: 0, gy: -0.1, eye: 1, brow: 0, browTurn: 0, tongue: 0, armUp: -0.2, armOut: 0.8, armFore: 0.3, float: 0.12, nod: 0, roll: 0, tall: 1, paddle: 0.3 };

/** How he is beside his pose. dizzy: spirals in his eyes. calm: the feet stay on the floor. bump: seconds since he has swallowed. belts: how many he has, and `burst` 0 to 1 how far the next one has burst. step: how far he has paddled. cape: 0 hangs to 1 flies. */
export type How = { dizzy: boolean; calm: boolean; bump: number; belly: number; belts: number; burst: number; step: number; cape: number };
export const bonesOf = (): Matrix4[] => Array.from({ length: BONES }, () => new M4());
export function createRig(own: NightUniforms) {
  const bone = own.uBone.value as Matrix4[], p = new Vector3(), q = new Quaternion(), e = new Euler(), s = new Vector3(), v = new Vector3(), u = new Vector3(), whole = new M4(), belt = [0, 0, 0];
  const set = (i: number, px: number, py: number, pz: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => bone[i].compose(p.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz));
  return function build(now: Pose, h: How, t: number): void {
    const B = BONE, { dizzy, bump, belly, step } = h, gulp = bump < 0.5 ? sin(bump * 12) * Math.exp(-bump * 6) : 0, tall = now.tall * (1 - 0.16 * gulp) + 0.012 * sin(t * 2.4), wide = R / Math.sqrt(tall) * (1 + 0.05 * gulp), high = MID + now.float - (1 - tall) * R * 0.6;
    whole.compose(p.set(0, high, 0), q.setFromEuler(e.set(now.nod, 0, now.roll)), s.set(1, 1, 1)); set(B.body, 0, 0, 0, wide, R * tall, wide); const face = (px: number, py: number, out: Vector3) => out.set(px, py, Math.sqrt(Math.max(0.03, 1 - px * px - py * py))).multiply(s.set(wide, R * tall, wide));
    for (const i of [0, 1]) {
      const k = i ? 1 : -1, r = 0.36 * now.eye * (dizzy && i ? 0.88 : 1); face(k * 0.325, 0.60 + 0.03 * k * (dizzy ? 1 : 0.4), v); set(i ? B.eyeR : B.eyeL, v.x, v.y, v.z - r * 0.18, r, r * 1.14, r * 0.72, -0.24, k * 0.20, 0);
      set(i ? B.browR : B.browL, v.x + k * 0.02, v.y + r * 1.16 + 0.09 + now.brow, v.z + 0.02 - now.brow * 0.3, 1, 1, 1, -0.3, k * 0.24, k * now.browTurn + (dizzy ? 0.25 * sin(t * 3 + i * 2) : 0));
      // Arms from the shoulder to the hand. Fork and spoon point up.
      const wave = 0.06 * sin(t * 2.2 + i * 1.3); v.set(k * wide * 0.90, -0.12, 0.10);  u.set(k * now.armOut * 0.72, now.armUp * 0.9 + wave, 0.15 + now.armFore * 0.75).normalize().multiplyScalar(now.reach); if (now.armOut < 0.5) u.x -= k * 0.35; q.setFromUnitVectors(UP, p.copy(u).normalize()); const long = u.length(); bone[i ? B.armR : B.armL].compose(p.copy(v), q, s.set(1, long, 1)); u.add(v); set(i ? B.handR : B.handL, u.x, u.y, u.z, 1.18, 1.18, 1.18, 0.10 + now.armFore * 0.25, 0, -k * (0.25 + 0.4 * now.armUp * (now.armUp > 0 ? 1 : 0.2)));
      // The feet paddle like those of a duck.
      const w = step * 2.0 + (i ? Math.PI : 0), pd = now.paddle, lift = h.calm ? 0 : now.float; set(i ? B.footR : B.footL, k * 0.46, -high + lift * 0.5 + 0.02 + 0.20 * pd * Math.max(0, sin(w)), 0.12 + 0.30 * pd * Math.cos(w), 1.08, 1.08, 1.08, 0.35 * pd * sin(w), k * 0.30, 0);
    }
    const tg = now.tongue; if (tg > 0.03) { face(0, now.mouth - now.open * 0.62, v); set(B.tongue, 0.06, v.y + 0.01, v.z - 0.42 + 0.20 * tg, now.wide * 0.86, 0.9, 0.55 + 0.55 * tg, 0.22 + 0.25 * tg + 0.1 * sin(t * 9) * tg); } else set(B.tongue, 0, 0, 0, 0, 0, 0);
    set(B.curl, 0, R * tall * 0.95, -0.02, 1.15, 1.15, 1.15, 0, 0, 0.08 * sin(t * 3.1) - now.roll * 0.8);
    set(B.cape, 0, 0.80 * R * 0.72, -1.05, 1, 1, 1, 0.05 + 0.75 * h.cape + 0.05 * sin(t * 9) * h.cape, 0, 0);
    // The belts sway around his belly. One that has burst grows, gets white, and is gone.
    for (let i = 0; i < 3; i++) { const on = i < h.belts ? 1 : 0, bursting = i === h.belts ? clamp(h.burst) : 0; belt[i] = bursting > 0 && bursting < 1 ? 1 + bursting : on; const k = 1 + bursting * 2.2 + now.fat * 0.75 + 0.03 * sin(t * 3 + i); set(B.ring0 + i, 0, -0.52 + bursting * 0.6, 0, k, 1, k, 0.16 + 0.07 * sin(t * 1.9 + i * 0.9) + now.nod * -0.5, t * (0.7 - i * 0.15), 0.12 * sin(t * 1.5 + i * 1.1)); }
    own.uBelt.value.set(belt[0], belt[1], belt[2]);
    for (let i = 0; i < BONES; i++) if (i !== B.footL && i !== B.footR) bone[i].premultiply(whole); else bone[i].elements[13] += high;
    const m = own.uMouth.value as Vector4; m.set(now.wide, now.open, now.mouth, now.smile); own.uFat.value.set(now.fat + belly, now.puff + 0.5 * Math.max(0, gulp), now.hot, 0.075 + 0.03 * (now.puff > 0.5 ? 1 : 0)); own.uGaze.value.set(now.gx, now.gy, now.tilt, 0); own.uEye.value.set(now.up, now.low, dizzy ? t * 0.6 : now.pupil, dizzy ? 1 : 0);
  };
}
