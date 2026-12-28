/** The bones of Quasar from his pose. The boss and the hero share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { StarUniforms } from "./paint.ts";
import { BONE, STAR } from "./shape.ts";

/** Height of the middle of the star over the floor when he stands. */
export const MID = 1.62;
const UP = new Vector3(0, 1, 0), sin = Math.sin, cos = Math.cos, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** armL, armR: how high the side points are, radians. fore: to the front. slip: how far the glasses have slipped down, 0 to 1. up: the lids, -1 shut to 1.2 open. smile -1 to 1, wide and open: the mouth. lamp: how bright. hat: how far it hops. hoop: 1 it runs round his belly, 0 it lies on the floor. fear: 0 to 1, he gets pale and trembles. paddle: steps of the feet. */
export type Pose = { armL: number; armR: number; fore: number; slip: number; tilt: number; up: number; low: number; pupil: number; eye: number; gx: number; gy: number; brow: number; browTurn: number; smile: number; wide: number; open: number; lamp: number; hat: number; hoop: number; fear: number; nod: number; roll: number; twist: number; tall: number; lift: number; paddle: number };
export const CALM: Pose = { armL: 0, armR: 0, fore: 0.1, slip: 0, tilt: 0, up: 0.9, low: 1.2, pupil: 0.48, eye: 1, gx: 0, gy: 0, brow: 0, browTurn: 0, smile: 0.55, wide: 0.36, open: 0.12, lamp: 0.25, hat: 0, hoop: 1, fear: 0, nod: 0, roll: 0, twist: 0, tall: 1, lift: 0, paddle: 0 };
/** How he is beside his pose. dizzy: spirals. lampTurn: the way of the lamp. hoopTurn: how far the hoop has run. step: how far he has walked. cape: 0 hangs to 1 flies. feet: false while somebody carries him. glint: where the light on the glasses is. */
export type How = { dizzy: boolean; lampTurn: number; hoopTurn: number; step: number; cape: number; feet: boolean };
export function createRig(own: StarUniforms) {
  const bone = own.uBone.value, p = new Vector3(), q = new Quaternion(), e = new Euler(), s = new Vector3(), v = new Vector3(), u = new Vector3(), d = new Vector3(), whole = new Matrix4();
  const set = (i: number, px: number, py: number, pz: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => bone[i].compose(p.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz, "YXZ")), s.set(sx, sy, sz));
  const lamp = new Vector3();
  function build(now: Pose, h: How, t: number): void {
    const B = BONE, F = STAR.front, shake = now.fear * 0.035 * sin(t * 47), tall = now.tall * (1 + 0.014 * sin(t * 2.3)), wide = 1 / Math.sqrt(tall), high = MID + now.lift - (1 - tall) * 1.1;
    whole.compose(p.set(shake, high, 0), q.setFromEuler(e.set(now.nod, now.twist, now.roll, "YXZ")), s.set(wide, tall, wide)); set(B.body, 0, 0, 0, 1, 1, 1);
    for (const i of [0, 1]) {
      const k = i ? 1 : -1, r = 0.285 * now.eye * (h.dizzy && i ? 0.86 : 1); set(i ? B.eyeR : B.eyeL, k * 0.36, 0.30, F - 0.02, r, r * 1.14, r * 0.66, -0.05, k * 0.14, 0);
      set(i ? B.browR : B.browL, k * 0.41, 0.77 + now.brow, F - 0.02, 1, 1, 1, -0.25, k * 0.18, k * now.browTurn + (h.dizzy ? 0.2 * sin(t * 3 + i * 2) : 0));
    }
    // The glasses sit before his eyes, or have slipped to his mouth and hang askew.
    set(B.glasses, -0.86 * now.slip * now.slip, 0.30 - 0.70 * now.slip, F + 0.17 + 0.02 * now.slip, 1, 1, 1, 0.10 * now.slip, -0.35 * now.slip * now.slip, now.tilt);
    set(B.mouth, 0.03, -0.30 - now.open * 0.35, F + 0.055, now.wide, Math.max(0.035, now.open), 1, -0.10);
    const hatY = 1.08 + now.hat; set(B.hat, 0, hatY, -0.04, 1, 1, 1, -0.05, 0, -0.10 - now.roll * 0.5 + 0.03 * sin(t * 2.1)); set(B.lamp, 0, 1.03, 0, 1, 1, 1, 0, h.lampTurn - now.twist, 0); bone[B.lamp].premultiply(bone[B.hat]);
    set(B.cape, 0, 0.55, -0.44, 1, 1, 1, 0.04 + 0.65 * h.cape + 0.05 * sin(t * 9) * h.cape, 0, 0);
    for (let i = 0; i < bone.length; i++) if (i !== B.hoop) bone[i].premultiply(whole);
    lamp.set(0, 0, 0).applyMatrix4(bone[B.lamp]);
    // The hoop runs round his belly, or it lies around his feet.
    const run = h.hoopTurn, up = now.hoop; set(B.hoop, 0.16 * cos(run) * up, 0.10 + (high - 0.92) * up, 0.16 * sin(run) * up, 1, 1, 1, 0.16 * sin(run) * up, run * 0.3, 0.16 * cos(run) * up);
    // The feet stay on the floor while he stands, and step when he walks.
    for (const i of [0, 1]) {
      const k = i ? 1 : -1, w = h.step * 2 + (i ? Math.PI : 0), pd = now.paddle; v.set(k * 0.72, -0.96, 0.02).applyMatrix4(whole); if (h.feet) u.set(k * 0.78, now.lift * 0.8 + 0.22 * pd * Math.max(0, sin(w)), 0.06 + 0.32 * pd * cos(w)); else u.set(k * 0.78, -1.42 + 0.10 * sin(t * 13 + i * 2), 0.16).applyMatrix4(whole);
      const x = u.x, y = u.y, z = u.z; set(i ? B.footR : B.footL, x, y, z, 1.06, 1.06, 1.06, 0.35 * pd * sin(w), k * 0.30, 0); u.set(x, y + 0.24, z - 0.02); d.copy(v).sub(u); const long = d.length(); bone[i ? B.legR : B.legL].compose(u, q.setFromUnitVectors(UP, d.normalize()), s.set(1, Math.max(0.05, long), 1));
    }
    own.uArm.value.set(now.armL + 0.04 * sin(t * 2.3), now.armR + 0.04 * sin(t * 2.3 + 1), now.fore + now.fear * 0.05 * sin(t * 43), 0); own.uLid.value.set(now.up, now.low, clamp(now.pupil, 0.1, 0.7), h.dizzy ? 1 : 0); own.uFace.value.set(now.gx, now.gy, now.smile, now.open); own.uGlow.value.set(clamp(now.lamp), clamp(now.fear), ((t * 0.23) % 1) * 5 - 1, t * 0.6);
  }
  return { build, /** Where the lamp is, seen from the figure. */ lamp };
}
