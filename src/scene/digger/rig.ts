/** A pose of Digger Dan, and how it gets into his bones. The boss and the hero share it. Lengths are in his own size. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ARM, BONE, HALF, HAT, MIDDLE } from "./figure.ts";
import type { DiggerUniforms } from "./paint.ts";

export type Pose = {
  /** Hop, squash (1 is right), and how the body leans over the tracks: forward, turned, to the side. */
  up: number; tall: number; lean: number; turn: number; tip: number;
  /** How each track is turned on its own hinge (he kicks them when he hangs), and how high it is. Left first. */
  kick: [number, number]; lift: [number, number];
  /** The arm: boom from straight up to the front, then the stick against it, then the shovel against that. out: to his side. sand: 0 or 1, how full the shovel is. */
  arm: [number, number, number]; out: number;
  lids: [number, number]; slant: number; gaze: [number, number]; pupil: number; brows: [number, number]; frown: [number, number];
  /** Half its width, smile (1) or not (-1), how far open, teeth. */
  mouth: [number, number, number, number];
  dizzy: number; swing: number;
  /** The wooden hats: how large each is (0 is none), and how much the whole pile leans. */
  hats: [number, number]; wobble: number;
};
export const calm = (): Pose => ({
  up: 0, tall: 1, lean: 0, turn: 0, tip: 0, kick: [0, 0], lift: [0, 0], arm: [0.50, 1.95, 0.80], out: 0.26,
  lids: [0, 0], slant: 0, gaze: [0, 0], pupil: 0.42, brows: [0, 0], frown: [0, 0], mouth: [0.34, 0.8, 0.14, 1], dizzy: 0, swing: 0, hats: [0, 0], wobble: 0,
});
type Tree = number | Tree[];
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const step = (a: Tree, b: Tree): Tree => (typeof b === "number" ? (a as number) + (b - (a as number)) * k : b.map((x, i) => step((a as Tree[])[i], x))), a = now as Record<string, Tree>, b = goal as Record<string, Tree>; for (const name in b) a[name] = name === "dizzy" ? b[name] : step(a[name], b[name]); }

export function createRig(own: DiggerUniforms) {
  const bones = own.uBone.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), m = new Matrix4(), one = new Vector3(1, 1, 1);
  const set = (bone: number, from: Matrix4 | null, x: number, y: number, z: number, a: number, b: number, c: number, s: Vector3 = one) => { m.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), s); if (from) bones[bone].copy(from).multiply(m); else bones[bone].copy(m); };
  return function pose(o: Pose): void {
    const wide = 1 / Math.sqrt(o.tall), body = bones[BONE.body]; set(BONE.body, null, 0, MIDDLE + o.up - (1 - o.tall) * HALF[1], 0, o.lean, o.turn, o.tip, size.set(wide, o.tall, wide));
    for (const i of [0, 1]) { const s = i ? -1 : 1; set(i ? BONE.trackR : BONE.trackL, null, s * 0.62, o.up + o.lift[i], 0, o.kick[i], 0, 0); set(i ? BONE.browR : BONE.browL, body, 0.29 * s, 0.486 + o.brows[i], 0.831, 0, 0.22 * s, o.frown[i] * s - 0.05 * s); }
    set(BONE.boom, body, ARM.at[0], ARM.at[1], ARM.at[2], o.arm[0], 0, 0); m.makeRotationZ(-o.out); bones[BONE.boom].multiply(m); set(BONE.stick, bones[BONE.boom], 0, ARM.boom, 0, o.arm[1], 0, 0); set(BONE.bucket, bones[BONE.stick], 0, ARM.stick, 0, o.arm[2], 0, 0);
    const lean = o.wobble; set(BONE.hatA, body, 0, HALF[1] + HAT - 0.38, 0, lean, 0, lean * 0.7, size.setScalar(Math.max(1e-3, o.hats[0]))); set(BONE.hatB, bones[BONE.hatA], 0.05, 0.34, 0, lean * 1.6, 0.5, 0.10 + lean, size.setScalar(Math.max(1e-3, o.hats[1])));
    set(BONE.cape, body, 0, 0.34, -0.60, 0.10 + 0.22 * o.swing, 0, 0);
    own.uEye.value.set(o.lids[0], o.lids[1], o.slant, o.pupil); own.uGaze.value.x = o.gaze[0]; own.uGaze.value.y = o.gaze[1]; own.uGaze.value.z = o.swing; own.uMouth.value.set(...o.mouth); own.uDig.value.z = o.dizzy;
  };
}
