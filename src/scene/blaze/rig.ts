/** A pose of Little Blaze, and how it gets into his bones. The boss, his twin and the hero share it. Lengths are in his own size. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ARM, BONE, WICK } from "./figure.ts";
import type { BlazeUniforms } from "./paint.ts";

export type Pose = {
  /** Hop, squash (1 is right), and how all of him leans: forward, turned, to the side. */
  up: number; tall: number; lean: number; turn: number; tip: number;
  /** The flame alone: its size, how tall, how it leans on the candle, forward and to the side. */
  fire: number; high: number; nod: number; sway: number;
  /** Arms, left first: from hanging down to the side, from there to the front, and how far the elbow bends. */
  out: [number, number]; front: [number, number]; bend: [number, number];
  /** The helmet: how high above its place, forward, to the side. */
  hat: [number, number, number];
  /** 0 to 1: the tuft of smoke that is there instead of the flame. */
  smoke: number;
  lids: [number, number]; slant: number; gaze: [number, number]; pupil: number;
  /** Half its width, smile (1) or not (-1), how far open, teeth. */
  mouth: [number, number, number, number];
  dizzy: number; angry: number; swing: number;
};
export const calm = (): Pose => ({
  up: 0, tall: 1, lean: 0, turn: 0, tip: 0, fire: 1, high: 1, nod: 0, sway: 0, out: [0.5, 0.5], front: [0.15, 0.15], bend: [0.5, 0.5], hat: [0, 0, 0.10], smoke: 0,
  lids: [0.12, 0], slant: 0.35, gaze: [0, 0], pupil: 0.5, mouth: [0.17, 0.8, 0.05, 1], dizzy: 0, angry: 0, swing: 0,
});
type Tree = number | Tree[];
/** Moves every number of a pose a part of the way to another. `dizzy` says what is there, so it is taken as it is. */
export function toward(now: Pose, goal: Pose, k: number): void { const step = (a: Tree, b: Tree): Tree => (typeof b === "number" ? (a as number) + (b - (a as number)) * k : b.map((x, i) => step((a as Tree[])[i], x))), a = now as Record<string, Tree>, b = goal as Record<string, Tree>; for (const name in b) a[name] = name === "dizzy" ? b[name] : step(a[name], b[name]); }

const GONE = 1e-3;
/** Where the brim of the helmet is on the flame. When there is only smoke, it falls down onto that. */
const HAT = { flame: 1.72, smoke: 1.42 };
export function createRig(own: BlazeUniforms, hero = false) {
  const bones = own.uBone.value, q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), size = new Vector3(), m = new Matrix4(), fire = new Matrix4(), one = new Vector3(1, 1, 1);
  const set = (into: Matrix4, from: Matrix4 | null, x: number, y: number, z: number, a: number, b: number, c: number, s: Vector3 = one) => { m.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), s); if (from) into.copy(from).multiply(m); else into.copy(m); };
  /** `helmet`: 0 for the twin, who has none. */
  return function pose(o: Pose, helmet = 1): void {
    const wide = 1 / Math.sqrt(o.tall), base = bones[BONE.base]; set(base, null, 0, o.up, 0, o.lean, o.turn, o.tip, size.set(wide, o.tall, wide));
    // `fire`: the place of the flame without its size, so that arms and helmet keep theirs.
    set(fire, base, 0, WICK, 0, o.nod, 0, o.sway); const f = Math.max(GONE, o.fire); bones[BONE.flame].copy(fire).scale(size.set(f / Math.sqrt(o.high), f * o.high, f / Math.sqrt(o.high)));
    const g = Math.max(GONE, Math.min(1, o.fire * 1.2)); for (const i of [0, 1]) { const s = i ? -1 : 1, up = bones[i ? BONE.armR : BONE.armL], fore = bones[i ? BONE.foreR : BONE.foreL]; set(up, fire, s * ARM.at[0] * f, (ARM.at[1] - WICK) * f * o.high, ARM.at[2], -o.front[i], 0, s * o.out[i], size.setScalar(g)); set(fore, up, 0, -ARM.upper, 0, -o.bend[i], 0, s * o.bend[i] * 0.25); }
    set(bones[BONE.smoke], base, 0, WICK - 0.02, 0, o.nod * 0.5, 0, o.sway * 0.5, size.setScalar(Math.max(GONE, o.smoke))); const s = o.smoke, h = (HAT.flame - WICK) * f * o.high, y = Math.max(h, (HAT.smoke - WICK) * Math.min(1, s * 1.4), 0.06); set(bones[BONE.helmet], fire, 0, y + o.hat[0], -0.04, o.hat[1] - 0.10, 0, o.hat[2], size.setScalar(Math.max(GONE, helmet)));
    if (hero) set(bones[BONE.cape], fire, 0, 0.62, -0.44, 0.16 + 0.30 * o.swing, 0, 0);
    own.uEye.value.set(o.lids[0], o.lids[1], o.slant, o.pupil); own.uGaze.value.x = o.gaze[0]; own.uGaze.value.y = o.gaze[1]; own.uGaze.value.z = o.swing; own.uMouth.value.set(...o.mouth); own.uFire.value.x = o.dizzy; own.uFire.value.z = o.angry;
  };
}
