/** The bones of Tick Tock from his pose. The boss, the hero and the little alarm clocks share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { ClockUniforms } from "./paint.ts";
import { BONE, DRUM } from "./shape.ts";

/** Height of the middle of his drum over the floor when he stands. */
export const MID = 1.60;
const UP = new Vector3(0, 1, 0), sin = Math.sin, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** upL, upR: the lids, -1 shut to 1.3 wide open. tache: the moustache, above 0 it rises. wide, open: the mouth. mood: 0 asleep, 1 awake. bell: how hard they shake. bubble: its size. armUp -1 to 1, armOut to the side, armFore to the front. lift: over the floor. paddle: steps of the feet. key: how far it is out. */
export type Pose = { upL: number; upR: number; low: number; slant: number; pupil: number; eye: number; gx: number; gy: number; brow: number; browTurn: number; tache: number; wide: number; open: number; mood: number; bell: number; bubble: number; armUp: number; armOut: number; armFore: number; reach: number; nod: number; roll: number; tall: number; lift: number; paddle: number; key: number; cap: number };
export const CALM: Pose = { upL: 0.8, upR: 0.8, low: 1.2, slant: 0, pupil: 0.42, eye: 1, gx: 0, gy: 0, brow: 0, browTurn: 0, tache: 0, wide: 0.16, open: 0.05, mood: 0.5, bell: 0, bubble: 0, armUp: -0.45, armOut: 0.7, armFore: 0.15, reach: 0.78, nod: 0, roll: 0, tall: 1, lift: 0, paddle: 0, key: 0, cap: 0 };
/** How he is beside his pose. wheel: he rolls on his edge by this angle, with legs and arms drawn in by `tuck`. keyTurn: its angle. lying: where the key lies on the floor (x, y, z seen from him, and its turn), or null. step: how far he has walked. cape: 0 hangs to 1 flies. feet: false while somebody carries him. */
export type How = { dizzy: boolean; wheel: number; tuck: number; keyTurn: number; lying: readonly number[] | null; step: number; cape: number; feet: boolean };
export function createRig(own: ClockUniforms) {
  const bone = own.uBone.value, p = new Vector3(), q = new Quaternion(), e = new Euler(), s = new Vector3(), v = new Vector3(), u = new Vector3(), c = new Vector3(), d = new Vector3(), whole = new Matrix4();
  const set = (i: number, px: number, py: number, pz: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => bone[i].compose(p.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz, "XYZ")), s.set(sx, sy, sz));
  /** A limb of the length 1 between two places. */
  const limb = (i: number, from: Vector3, to: Vector3, k = 1) => { u.copy(to).sub(from); const long = u.length(); bone[i].compose(p.copy(from), q.setFromUnitVectors(UP, u.normalize()), s.set(k, Math.max(0.05, long), k)); };
  return function build(now: Pose, h: How, t: number): void {
    const B = BONE, F = DRUM.front, tuck = 1 - h.tuck, tall = now.tall + 0.012 * sin(t * 2.2), wide = 1 / Math.sqrt(tall), high = (MID + now.lift) * (1 - h.tuck) + (DRUM.r + 0.10 + now.lift) * h.tuck - (1 - tall) * DRUM.r * 0.8 * tuck;
    whole.compose(p.set(0, high, 0), q.setFromEuler(e.set(now.nod, 0, now.roll + h.wheel, "XYZ")), s.set(wide, tall, wide)); set(B.body, 0, 0, 0, 1, 1, 1);
    for (const i of [0, 1]) {
      const k = i ? 1 : -1, r = 0.315 * now.eye * (h.dizzy && i ? 0.86 : 1), ex = k * 0.33, ey = 0.32; set(i ? B.eyeR : B.eyeL, ex, ey, F + 0.10, r, r * 1.12, r * 0.62, -0.06, k * 0.10, 0);
      set(i ? B.browR : B.browL, ex + k * 0.03, ey + r * 1.12 + 0.10 + now.brow, F + 0.20, 1, 1, 1, -0.15, k * 0.12, k * now.browTurn + (h.dizzy ? 0.25 * sin(t * 3 + i * 2) : 0));
      // The moustache trembles when he snores, and stands up when he is cross.
      set(i ? B.tacheR : B.tacheL, k * 0.06, -0.17, F + 0.17, 1, 1, 1, 0, k * -0.10, k * (now.tache - 0.10 + 0.035 * sin(t * 6 + i)));
      // Bells: they shake and glow when he rings.
      const shake = now.bell * sin(t * 61 + i * 2.1) * 0.13; set(i ? B.bellR : B.bellL, k * 0.70 + shake * 0.3, 1.18 + Math.abs(shake) * 0.4, -0.06, 1, 1, 1, 0, 0, -k * 0.52 + shake);
      const a = i ? B.armR : B.armL, f = i ? B.handR : B.handL, wave = 0.05 * sin(t * 2.2 + i * 1.3); v.set(k * 1.10, -0.10, 0.12); u.set(k * now.armOut * 0.75, now.armUp + wave, 0.12 + now.armFore * 0.85).normalize().multiplyScalar(now.reach * (0.25 + 0.75 * tuck)).add(v); const hx = u.x, hy = u.y, hz = u.z; limb(a, v, c.set(hx, hy, hz)); set(f, hx, hy, hz, 1.12 * (0.4 + 0.6 * tuck), 1.12 * (0.4 + 0.6 * tuck), 1.12 * (0.4 + 0.6 * tuck), 0.10 + now.armFore * 0.35, 0, -k * (now.armUp > 0 ? 0.25 + 0.2 * now.armUp : 1.9 + now.armUp * 0.5));
    }
    set(B.mouth, 0.02, -0.52 - now.open * 0.25, F + 0.075, now.wide, now.open, 1); set(B.hammer, 0, 1.12, 0.02, 1, 1, 1, 0, 0, now.bell * 0.55 * sin(t * 30));
    set(B.cap, -0.06, 1.20 + now.cap * 0.8, 0.02, 1, 1, 1, 0, 0, -0.10 + 0.05 * sin(t * 1.8) - now.roll * 0.6 - now.cap * 0.5);
    const bub = now.bubble * (0.42 + 0.05 * sin(t * 2.4)); set(B.bubble, 0.14 + bub * 0.72, -0.12 - bub * 0.35, F + 0.26 + bub * 0.72, bub, bub, bub);
    set(B.cape, 0, 0.78, DRUM.back - 0.04, 1, 1, 1, 0.04 + 0.65 * h.cape + 0.05 * sin(t * 9) * h.cape, 0, 0);
    set(B.key, 0, 0.05, DRUM.back - 0.05 - now.key, 1, 1, 1, 0, 0, h.keyTurn); bone[B.cog].makeScale(0, 0, 0);
    for (let i = 0; i < bone.length; i++) if (i !== B.cog) bone[i].premultiply(whole);
    if (h.lying) bone[B.key].compose(p.set(h.lying[0] + 0.5 * sin(h.lying[3]), h.lying[1], h.lying[2] + 0.5 * Math.cos(h.lying[3])), q.setFromEuler(e.set(0.12, h.lying[3] + 0.4, 0.1, "YXZ")), s.set(1, 1, 1));
    // The feet stay on the floor while he stands, and step when he walks.
    for (const i of [0, 1]) {
      const k = i ? 1 : -1, w = h.step * 2 + (i ? Math.PI : 0), pd = now.paddle; v.set(k * 0.46, -0.92, 0.02).applyMatrix4(whole); if (h.feet && tuck > 0.5) u.set(k * 0.50, now.lift * 0.75 + 0.22 * pd * Math.max(0, sin(w)), 0.10 + 0.34 * pd * Math.cos(w)); else u.set(k * 0.5, -1.35 * tuck - 0.85 * h.tuck + 0.12 * sin(t * 13 + i * 2), 0.18).applyMatrix4(whole);
      const x = u.x, y = u.y, z = u.z; set(i ? B.footR : B.footL, x, y, z, 1.08 * tuck + 0.01, 1.08 * tuck + 0.01, 1.08 * tuck + 0.01, 0.35 * pd * sin(w), k * 0.28, 0); limb(i ? B.legR : B.legL, c.set(x, y + 0.2, z - 0.02), d.copy(v), 0.01 + 0.99 * tuck);
    }
    own.uLid.value.set(now.upL, now.upR, now.low, clamp(now.pupil, 0.1, 0.7)); own.uGaze.value.set(now.gx, now.gy, now.slant, h.dizzy ? 1 : 0); own.uMood.value.set(clamp(now.mood), now.open, 0, t * 0.6);
  };
}
