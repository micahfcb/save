/** A pose of Professor Print, and how it gets into his bones. The boss and the hero share it. Lengths are in his own size. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ARM, BODY, BONE, EYE, PRINT } from "./figure.ts";
import type { PrinterUniforms } from "./paint.ts";

export type Pose = {
  /** Hop, squash (1 is right), and how the body leans: forward, turned, to the side. */
  up: number; tall: number; lean: number; turn: number; tip: number;
  /** Feet: how high, how far forward. Left first. */
  lift: [number, number]; step: [number, number];
  /** Arms, left first: from hanging down to the side, from there to the front, and how far the elbow bends. */
  out: [number, number]; front: [number, number]; bend: [number, number];
  /** 0: the eye is in his face. 1: it hangs in his belly over the plate. sweep: where it is over the plate, x and z from -1 to 1. */
  work: number; sweep: [number, number];
  /** How much of the helper is printed, 0 to 1. The plate sinks while he grows. `mess`: the same for the copy of noodles. */
  print: number; mess: number;
  /** 1: what he prints is a duck. */
  toy: number;
  /** 0 to 1: how much of the noodles is around him. */
  tied: number;
  lids: [number, number]; slant: number; gaze: [number, number]; pupil: number; brow: number; frown: number;
  /** Half its width, smile (1) or not (-1), how far open, teeth. */
  mouth: [number, number, number, number];
  /** The lid over his pin: 0 shut, 1 open. */
  lid: number; dizzy: number; swing: number;
};
export const calm = (): Pose => ({
  up: 0, tall: 1, lean: 0, turn: 0, tip: 0, lift: [0, 0], step: [0, 0], out: [0.35, 0.35], front: [0.15, 0.15], bend: [0.5, 0.5], work: 0, sweep: [0, 0], print: 0, mess: 0, toy: 0, tied: 0,
  lids: [0, 0], slant: 0, gaze: [0, 0], pupil: 0.46, brow: 0, frown: 0, mouth: [0.34, 0.8, 0.10, 1], lid: 1, dizzy: 0, swing: 0,
});
type Tree = number | Tree[];
/** These say what is there, not how he moves, so they are taken as they are. */
const EXACT = new Set(["dizzy", "print", "mess", "toy"]);
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const step = (a: Tree, b: Tree): Tree => (typeof b === "number" ? (a as number) + (b - (a as number)) * k : b.map((x, i) => step((a as Tree[])[i], x))), a = now as Record<string, Tree>, b = goal as Record<string, Tree>; for (const name in b) a[name] = EXACT.has(name) ? b[name] : step(a[name], b[name]); }

const GONE = 1e-3, mix = (a: number, b: number, k: number) => a + (b - a) * k;
export function createRig(own: PrinterUniforms, hero = false) {
  const bones = own.uBone.value, q = new Quaternion(), e = new Euler(0, 0, 0, "YXZ"), at = new Vector3(), size = new Vector3(), m = new Matrix4(), one = new Vector3(1, 1, 1);
  const set = (bone: number, from: Matrix4 | null, x: number, y: number, z: number, a: number, b: number, c: number, s: Vector3 = one) => { m.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), s); if (from) bones[bone].copy(from).multiply(m); else bones[bone].copy(m); };
  const some = (k: number) => size.setScalar(Math.max(GONE, k));
  return function pose(o: Pose): void {
    const wide = 1 / Math.sqrt(o.tall), body = bones[BONE.body]; set(BONE.body, null, 0, 0.36 * (1 - o.tall) + o.up, 0, o.lean, o.turn, o.tip, size.set(wide, o.tall, wide));
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, up = i ? BONE.armR : BONE.armL, fore = i ? BONE.foreR : BONE.foreL; set(i ? BONE.footR : BONE.footL, null, s * 0.52, o.up + o.lift[i], o.step[i], -o.lift[i] * 0.8, 0.12 * s, 0);
      set(up, body, s * ARM.at[0], ARM.at[1], ARM.at[2], -o.front[i], 0, s * o.out[i]); set(fore, bones[up], 0, -ARM.upper, 0, -o.bend[i], 0, s * o.bend[i] * 0.25);
    }
    // The eye goes out of the head, down before it, and in over the plate.
    const w = o.work, out = Math.sin(w * Math.PI) * 0.34, ex = mix(EYE.at[0], EYE.work[0] + o.sweep[0] * 0.34, w), ey = mix(EYE.at[1], EYE.work[1], w), ez = mix(EYE.at[2], EYE.work[2] + o.sweep[1] * 0.16, w) + out;
    set(BONE.eye, body, ex, ey, ez, 0.10 * w, 0, 0); set(BONE.brow, bones[BONE.eye], 0, 0.44 + o.brow, 0.16, 0, 0, o.frown); set(BONE.rail, body, 0, EYE.work[1], ez - 0.34, 0, 0, 0, some(w > 0.9 ? 1 : 0));
    set(BONE.spool, body, 0, BODY.top + 0.38, 0, 0, 0, 0); set(BONE.dome, body, 0, BODY.top + 0.02, -0.90, -1.75 * o.lid, 0, 0);
    // The plate: high up when nothing is on it, and lower with every layer.
    const high = EYE.work[1] - EYE.tip - 0.12, bed = o.work > 0.05 || o.print > 0 || o.mess > 0 ? high - Math.max(o.print, o.mess) * (high - BODY.floor - 0.09) : BODY.floor + 0.09; set(BONE.bed, body, 0, bed, 0, 0, 0, 0); own.uGrow.value.x = o.print * PRINT; own.uGrow.value.y = o.mess * 1.02;
    for (const bone of [BONE.print, BONE.toy]) set(bone, body, 0, bed, 0, 0, 0, 0, some(o.print > 0 && (bone === BONE.toy) === o.toy > 0 ? 1 : 0));
    if (hero) set(BONE.cape, body, 0, 2.5, -BODY.deep - 0.14, 0.10 + 0.22 * o.swing, 0, 0);
    else { set(BONE.copy, body, 0, bed, 0.05, 0, 0, 0, some(o.mess > 0 ? 1 : 0)); const t = o.tied; set(BONE.noodle, body, 0, (1 - t) * 1.2, 0, 0, (1 - t) * 2.5, 0, some(t)); }
    own.uEye.value.set(o.lids[0], o.lids[1], o.slant, o.pupil); own.uGaze.value.x = o.gaze[0]; own.uGaze.value.y = o.gaze[1]; own.uGaze.value.z = o.swing; own.uMouth.value.set(...o.mouth); own.uMood.value.x = o.dizzy;
  };
}
