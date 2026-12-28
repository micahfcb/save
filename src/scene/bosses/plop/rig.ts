/** Puts King Plop into a pose: the boss and his hero version. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ARM, BONE, REST } from "./shape.ts";
import { bent, type PlopUniforms } from "./skin.ts";

export const CALM = {
  /** The body: height, width, lean to the side and to the front, twist, wobble. */
  tall: 1, wide: 1, side: 0, front: 0, twist: 0, jelly: 0.012,
  gx: 0, gy: 0, pupil: 0.46, lid: 0.3, slant: 0.1, low: 0, dizzy: 0, browUp: 0, browTurn: 0,
  open: 0, smile: 0.55, mouth: 0.72, tache: 0,
  /** Arms: how far up (0 hangs, 1 up) and how far to the front. The plunger: how it leans, to the side and to the front. */
  upL: 0.12, outL: 0.1, upR: 0.5, outR: 0.55, longL: 1, longR: 1, wandSide: 0.12, wandFront: 0.1, wand: 1,
  footL: 0, footR: 0, strideL: 0, strideR: 0, feet: 1,
  cape: 0, crownUp: 0, crownTilt: 0.06, crownCall: 0, foam: 0, beard: 0, ducks: 0,
};
export type Pose = typeof CALM;
const sin = Math.sin, NONE = 0.001;
export type Rig = {
  /** Puts bone n to a place in `base`, turned and sized. */
  set(base: Matrix4, n: number, px: number, py: number, pz: number, rx: number, ry: number, rz: number, sx: number, sy?: number, sz?: number): void;
  /** fresh: 0 as he comes, 1 clean and bright. */
  pose(base: Matrix4, p: Pose, time: number, fresh: number): void;
};
export function createRig(own: PlopUniforms): Rig {
  const bone = own.uBone.value, m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), big = new Vector3(), tip: number[] = [0, 0, 0]; let base = m;
  const set: Rig["set"] = (from, n, px, py, pz, rx, ry, rz, sx, sy = sx, sz = sx) => { bone[n].multiplyMatrices(from, m.compose(at.set(px, py, pz), q.setFromEuler(e.set(rx, ry, rz)), big.set(sx, sy, sz))); };
  /** The same for a bone that sits on his soft body. */
  const on = (n: number, rx: number, ry: number, rz: number, sx: number, sy = sx, sz = sx, oy = 0, oz = 0): void => { const r = REST[n]; bent(r[0], r[1], r[2], own, tip); set(base, n, tip[0], tip[1] + oy, tip[2] + oz, rx, ry, rz, sx, sy, sz); };
  return {
    set,
    pose(from, p, time, fresh) {
      base = from; const h = 1 / 2.6, lean = (y: number) => [p.front * 2 * y * h * h, -p.side * 2 * y * h * h]; own.uBody.value.set(p.tall, p.wide, p.side, p.front); own.uJelly.value.set(p.twist, p.jelly, time * 11, fresh); own.uGaze.value.set(p.gx, p.gy, p.pupil, p.dizzy); own.uLid.value.set(p.lid, p.slant, p.low, time); own.uMouth.value.set(p.open, p.smile, p.mouth, p.crownCall);
      set(base, BONE.body, 0, 0, 0, 0, 0, 0, 1); const [fx, fz] = lean(1.7), turned = p.twist * 0.62, beard = Math.max(NONE, p.beard) * 1.1;
      for (const [eye, brow, k] of [[BONE.eyeL, BONE.browL, 1], [BONE.eyeR, BONE.browR, -1]] as const) { on(eye, fx, turned, fz, (1 + 0.6 * p.browUp) * (p.pupil < 0.35 ? 1.12 : 1)); on(brow, fx, turned, fz - k * p.browTurn, 1, 1, 1, p.browUp - 0.16 * Math.max(0, p.browTurn) + (1 - p.tall) * 0.25, 0.02); }
      on(BONE.tache, fx, turned, fz, 1, 1 + 0.25 * p.tache, 1, 0.04 * p.open); on(BONE.beard, fx, turned, fz, beard, beard, beard, -0.06 - 0.16 * p.open, 0.02); const [cx, cz] = lean(2.4); on(BONE.crown, cx, p.twist, cz + p.crownTilt, 1, 1, 1, p.crownUp);
      // An arm hangs at 0 and points up at 1.
      for (const [n, k, up, out, long] of [[BONE.armL, 1, p.upL, p.outL, p.longL], [BONE.armR, -1, p.upR, p.outR, p.longR]] as const) {
        const a = k * (0.35 + up * 2.35), f = -out * 1.3; on(n, f, p.twist * 0.4, a, 1, long, 1); if (n !== BONE.armR) continue;
        // The hand carries the plunger, which points where it wants whatever the arm does.
        at.set(0, -ARM * long, 0.02).applyEuler(e.set(f, p.twist * 0.4, a)); const { x, y, z } = at; set(base, BONE.wand, tip[0] + x, tip[1] + y, tip[2] + z, p.wandFront, 0, p.wandSide, Math.max(NONE, p.wand));
      }
      for (const [n, up, stride] of [[BONE.footL, p.footL, p.strideL], [BONE.footR, p.footR, p.strideR]] as const) { const r = REST[n]; set(base, n, r[0] * p.wide, up, r[2] * p.wide + stride, -up * 1.4, 0, 0, Math.max(NONE, p.feet)); }
      // Lift the hem backwards so it trails the pot while he runs.
      on(BONE.cape, p.cape * 0.58 + fx * 0.5, p.twist * 0.6, fz * 0.6, p.wide, Math.max(0.24, p.tall), p.wide);
      bent(0, 2.7, 0, own, tip); set(base, BONE.ducks, tip[0], tip[1] + 0.12 + 0.05 * sin(time * 5), tip[2], 0.1 * sin(time * 2.1), -time * 3.2, 0.1 * Math.cos(time * 2.1), Math.max(NONE, p.ducks));
    },
  };
}
