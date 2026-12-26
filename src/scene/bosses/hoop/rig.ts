/** Puts Hoopzilla into a pose: the boss and his hero version. Hands and feet are given as places, and the arms and legs find their way there by themselves. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ARM, BONE, EYES, FORE, HOOP, SHIN, THIGH } from "./shape.ts";
import type { HoopUniforms } from "./skin.ts";

export const CALM = {
  /** The hips: height and place, how far the belly leans to the front and to the side, twist; how fat he is (1), and the length of his neck. */
  hip: 1.42, hipX: 0, hipZ: 0, bow: 0, side: 0, twist: 0, fat: 1, neck: 0.42,
  /** The head on its neck: nod to the front, tilt, turn. The size of the board: height and width. */
  nod: 0, tilt: 0, turn: 0, high: 1, wide: 1,
  gx: 0, gy: 0, pupil: 0.46, lid: 0.22, slant: 0.1, low: 0, dizzy: 0, browUp: 0, browTurn: 0,
  open: 0, smile: 0.6, jaw: 0, tongue: 0, call: 0,
  /** Hands: right, up, to the front of him, in meters. His left is x above 0. */
  lx: 1.55, ly: 1.35, lz: 0.4, rx: -1.55, ry: 1.35, rz: 0.4,
  /** Feet: aside, up, to the front, and how the toes point up. */
  flx: 0.5, fly: 0, flz: 0, flt: 0, frx: -0.5, fry: 0, frz: 0, frt: 0,
  netX: 0, netZ: 0, bulge: -1, net: 1, balls: 0, tail: 0, cape: 0,
  /** How large his left glove is: 1, or more when it has to be seen. */
  palm: 1,
};
export type Pose = typeof CALM;
/** The squat in which his ring is as low as the hands of a child. */
export const BENT: Partial<Pose> = { hip: 0.8, hipZ: -0.42, bow: 0.42, neck: 0.3, nod: 0.3, flx: 0.78, frx: -0.78, flz: -0.1, frz: 0.12 };
const NONE = 0.001, UP = new Vector3(0, 1, 0);
export type Rig = {
  /** Puts bone n to a place in `base`, turned and sized. */
  set(base: Matrix4, n: number, px: number, py: number, pz: number, rx: number, ry: number, rz: number, sx: number, sy?: number, sz?: number): void;
  /** dull: 1 like the turned ones. */
  pose(base: Matrix4, p: Pose, time: number, dull: number): void;
  /** Where his ring is after the last pose. */
  ring: Vector3;
};
export function createRig(own: HoopUniforms): Rig {
  const bone = own.uBone.value, m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), big = new Vector3(), body = new Matrix4(), head = new Matrix4(), ringAt = new Matrix4(), a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), pole = new Vector3(), x = new Vector3(), y = new Vector3(), z = new Vector3(), ring = new Vector3();
  const set: Rig["set"] = (from, n, px, py, pz, rx, ry, rz, sx, sy = sx, sz = sx) => { bone[n].multiplyMatrices(from, m.compose(at.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz)), big.set(sx, sy, sz))); };
  /** A bone that hangs along -y from p to q, its front toward `front`. */
  const limb = (base: Matrix4, n: number, p: Vector3, to: Vector3, long: number, front: Vector3, fat = 1): void => { y.subVectors(p, to); const l = y.length() || 1e-3; y.divideScalar(l); x.crossVectors(y, front).normalize(); z.crossVectors(x, y); m.makeBasis(x.multiplyScalar(fat), y.multiplyScalar(l / long), z.multiplyScalar(fat)).setPosition(p); bone[n].multiplyMatrices(base, m); };
  /** From joint `a` to place `b`: the joint between them lies toward `pole`. Too far: both get longer. */
  const reach = (base: Matrix4, one: number, two: number, l1: number, l2: number, front: Vector3, fat = 1, end = fat): void => {
    c.subVectors(b, a); const far = Math.max(0.05, c.length()), k = Math.max(1, (far / (l1 + l2) / 0.995) * (end > 1 ? 1.32 : 1)), p = l1 * k, r = l2 * k; c.divideScalar(far); const along = (p * p - r * r + far * far) / (2 * far), off = Math.sqrt(Math.max(0, p * p - along * along)); d.copy(pole).addScaledVector(c, -pole.dot(c)).normalize(); const joint = d.multiplyScalar(off).addScaledVector(c, along).add(a); limb(base, one, a, joint, l1, front, fat); limb(base, two, joint, b, l2, front, end);
  };
  const front = new Vector3();
  return {
    set, ring,
    pose(base, p, time, dull) {
      own.uGaze.value.set(p.gx, p.gy, p.pupil, p.dizzy); own.uLid.value.set(p.lid, p.slant, p.low, time); own.uMouth.value.set(p.open, p.smile, p.call, dull); own.uNet.value.set(p.netX, p.netZ, p.bulge, p.net);
      body.compose(at.set(p.hipX, p.hip, p.hipZ), q.setFromEuler(e.set(p.bow, p.twist, p.side)), big.set(p.fat, 1 / Math.sqrt(p.fat), p.fat)); bone[BONE.body].multiplyMatrices(base, body);
      // The neck comes out of the belly, and the board sits on it upright by itself: `nod` 0 looks straight ahead however far he has bent down.
      a.set(0, 1.12, 0).applyMatrix4(body); b.set(0, 1.12 + p.neck, 0).applyMatrix4(body); limb(base, BONE.neck, b, a, 1, front.set(0, 0, 1)); bone[BONE.neck].multiply(m.makeTranslation(0, -1, 0));
      head.compose(at.set(b.x, b.y - 0.06, b.z), q.setFromEuler(e.set(p.nod, p.twist * 0.6 + p.turn, p.side * 0.5 + p.tilt)), big.set(p.wide, p.high, 1)); bone[BONE.head].multiplyMatrices(base, head); const top = bone[BONE.head];
      for (const [eye, brow, k] of [[BONE.eyeL, BONE.browL, 1], [BONE.eyeR, BONE.browR, -1]] as const) { set(top, eye, k * EYES.x, EYES.y, EYES.z - 0.12, 0, 0, 0, (1 + 0.5 * p.browUp) * (p.pupil < 0.35 ? 1.1 : 1)); set(top, brow, k * EYES.x, EYES.y + 0.56 + p.browUp - 0.17 * Math.max(0, p.browTurn), EYES.z + 0.02, 0, 0, k * p.browTurn, 1); }
      const jaw = p.jaw + p.open * 0.34; set(top, BONE.ring, 0, HOOP.y - 0.06 * p.open, HOOP.z, jaw, 0, 0, 1); ringAt.compose(at.set(0, HOOP.y - 0.06 * p.open, HOOP.z), q.setFromEuler(e.set(jaw, 0, 0)), big.set(1, 1, 1)).premultiply(head); a.set(0, 0, HOOP.out).applyMatrix4(ringAt); ring.copy(a).applyMatrix4(base);
      // The beard hangs down, whatever the head does. Only a little it goes along.
      set(base, BONE.net, a.x, a.y - 0.02, a.z, (p.nod + jaw) * 0.55, p.twist * 0.6 + p.turn, (p.side * 0.5 + p.tilt) * 0.55, 1); set(top, BONE.tongue, 0, HOOP.y + 0.12 - 0.04 * p.open, HOOP.z + 0.2, jaw + (0.1 * Math.sin(time * 6) + 0.12) * p.tongue, 0, 0.1 * Math.sin(time * 5), Math.max(NONE, 0.5 + 0.5 * p.tongue) * (p.tongue > 0.02 ? 1 : NONE), undefined, Math.max(NONE, p.tongue));
      for (const k of [1, -1]) { a.set(k * 0.72, 0.86, 0).applyMatrix4(body); b.set(k > 0 ? p.lx : p.rx, k > 0 ? p.ly : p.ry, k > 0 ? p.lz : p.rz); pole.set(k * 0.9, -0.55, -0.5); front.set(-k * 0.35, 0.1, 1); reach(base, k > 0 ? BONE.armL : BONE.armR, k > 0 ? BONE.foreL : BONE.foreR, ARM, FORE, front, 1, k > 0 ? p.palm : 1); }
      for (const k of [1, -1]) { const fx = k > 0 ? p.flx : p.frx, fy = k > 0 ? p.fly : p.fry, fz = k > 0 ? p.flz : p.frz, ft = k > 0 ? p.flt : p.frt; a.set(k * 0.38, -0.12, 0).applyMatrix4(body); b.set(fx, fy + 0.5, fz); pole.set(k * 0.5, 0, 1); front.set(0, 0, 1); reach(base, k > 0 ? BONE.thighL : BONE.thighR, k > 0 ? BONE.shinL : BONE.shinR, THIGH, SHIN, front); set(base, k > 0 ? BONE.footL : BONE.footR, fx, fy + 0.42, fz, -ft, k * 0.24, 0, 1); }
      set(bone[BONE.body], BONE.tail, 0, 0, -0.62, 0.1 * Math.sin(time * 3), p.tail, 0, 1); set(top, BONE.balls, 0, 2.75, 0.1, 0.14 * Math.sin(time * 2.1), -time * 3, 0.12 * Math.cos(time * 2.1), Math.max(NONE, p.balls)); set(bone[BONE.body], BONE.cape, 0, 1.06, 0.14, 0.12 + p.cape * 0.8, 0, 0, 1); void UP;
    },
  };
}
