/** Puts Bun Bao into a pose: the boss and his hero version. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { BONE, REST } from "./shape.ts";
import { bent, type BaoUniforms } from "./skin.ts";

export const CALM = {
  /** The body: height, width, lean to the side and to the front, wobble, how far puffed up, how far rolled. */
  tall: 1, wide: 1, side: 0, front: 0, jelly: 0.008, puff: 0, roll: 0,
  /** Eyes: where they look, how large, closed, 1 closed and happy, dizzy. Brows: turned (below 0: worried), up. */
  gx: 0, gy: 0, eyes: 1, shut: 0, happy: 0, dizzy: 0, browTurn: -0.25, browUp: 0,
  open: 0, smile: 0.7, mouth: 1, tongue: 0, blush: 0.55, warm: 0,
  /** Arms: how far up (0 hangs, 1 up), to the front, and inward (1: the hands meet before him). */
  upL: 0.1, upR: 0.1, outL: 0.15, outR: 0.15, inL: 0, inR: 0, arms: 1,
  footL: 0, footR: 0, strideL: 0, strideR: 0, feet: 1,
  hatUp: 0, hatTilt: 0.10, hatTurn: 0, hat: 1, ring: 0, cape: 0,
};
export type Pose = typeof CALM;
export type Rig = {
  /** Puts bone n to a place in `base`, turned and sized. */
  set(base: Matrix4, n: number, px: number, py: number, pz: number, rx: number, ry: number, rz: number, sx: number, sy?: number, sz?: number): void;
  /** dull: 0, or 1 for the turned ones. */
  pose(base: Matrix4, p: Pose, time: number, dull: number): void;
  /** Where the top of his head is, in his own measure. */
  top: number[];
};
const NONE = 0.001;
export function createRig(own: BaoUniforms): Rig {
  const bone = own.uBone.value, m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), big = new Vector3(), tip: number[] = [0, 0, 0], top: number[] = [0, 1.92, 0];
  const set: Rig["set"] = (base, n, px, py, pz, rx, ry, rz, sx, sy = sx, sz = sx) => { bone[n].multiplyMatrices(base, m.compose(at.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz)), big.set(sx, sy, sz))); };
  return {
    set, top,
    pose(base, p, time, dull) {
      own.uBody.value.set(p.tall, p.wide, p.side, p.front); own.uAir.value.set(p.puff, p.roll, p.jelly, time * 10); own.uGaze.value.set(p.gx, p.gy, p.eyes, p.dizzy); own.uLid.value.set(p.shut, p.happy, p.browTurn, p.browUp); own.uMouth.value.set(p.open, p.smile, p.mouth, p.tongue); own.uMood.value.set(p.blush, dull, time, p.warm); set(base, BONE.body, 0, 0, 0, 0, 0, 0, 1);
      for (const [n, k, up, out, into] of [[BONE.armL, 1, p.upL, p.outL, p.inL], [BONE.armR, -1, p.upR, p.outR, p.inR]] as const) { const r = REST[n]; bent(r[0], r[1], r[2], own, tip); set(base, n, tip[0], tip[1], tip[2], -out * 1.5, -k * into * 0.95, k * (0.32 + up * 2.2), Math.max(NONE, p.arms)); }
      for (const [n, up, stride] of [[BONE.footL, p.footL, p.strideL], [BONE.footR, p.footR, p.strideR]] as const) { const r = REST[n]; bent(r[0], r[1], r[2], own, tip); set(base, n, tip[0], (p.puff > 0.3 ? tip[1] : 0) + up, tip[2] + stride, -up * 1.2, 0, 0, Math.max(NONE, p.feet)); }
      bent(...(REST[BONE.hat] as [number, number, number]), own, top); set(base, BONE.hat, top[0], top[1] + p.hatUp - 0.02, top[2], p.front * 0.7, p.hatTurn, p.hatTilt - p.side * 0.7, Math.max(NONE, p.hat));
      set(base, BONE.ring, top[0], top[1] + 0.25 + 0.05 * Math.sin(time * 5), top[2], 0.12 * Math.sin(time * 2.1), -time * 3, 0.12 * Math.cos(time * 2.1), Math.max(NONE, p.ring));
      bent(...(REST[BONE.cape] as [number, number, number]), own, tip); set(base, BONE.cape, tip[0], tip[1], tip[2], -p.cape * 0.6 + p.front * 0.4, 0, -p.side * 0.4, p.wide, Math.max(0.3, p.tall), p.wide);
    },
  };
}
