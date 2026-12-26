/** Puts a pose into the bones and the face of the cheese. The boss and the hero share it. */
import { Euler, Matrix4, Quaternion, Vector3, type Vector4 } from "three";
import { BONE, TALL, wedge, type CheeseUniforms } from "./model.ts";

type N3 = [number, number, number];
/** Meters and radians at size 1. Hands are told from the bottom of the wedge, feet from the ground. Index 0 is his left, on the right in the picture. */
export type Pose = {
  /** Bottom of the wedge over the ground. */ up: number; /** Forward, turned, to the side. */ lean: number; turn: number; tip: number; /** 1: not squashed. */ tall: number; /** How far his soft tip hangs to the side and forward. */ sway: number[];
  feet: N3[]; toes: number[]; hands: N3[]; bend: number[]; /** Turn of the fists around the arm. */
  /** Lids of the eyes, 0 open to 1 shut, and their slant: above 0 angry. */ lids: number[]; slant: number; pupil: number; gaze: number[]; brows: number[]; frown: number[];
  /** Half the width, -1 sad to 1 glad, 0 to 1 open, crooked. */ mouth: number[]; /** 1: swirls in his eyes. */ dizzy: number;
  /** Shoulders and helmet hop: up, and how far the helmet has turned. */ pads: number; hat: number[];
  /** The whole figure lies: 1.5 on his belly, -1.5 on his back, and how high it lies then. */ lie: number; over: number;
};
export const LEGS = 0.42;
export const calmPose = (): Pose => ({
  up: LEGS, lean: 0, turn: 0, tip: 0, tall: 1, sway: [0, 0], feet: [[0.36, 0, 0.08], [-0.36, 0, 0.08]], toes: [0, 0], hands: [[1.72, 0.42, 0.42], [-1.72, 0.42, 0.42]], bend: [0.18, 0.18],
  lids: [0.22, 0.22], slant: 0.24, pupil: 0.40, gaze: [0, 0], brows: [0, 0], frown: [0.28, 0.28], mouth: [0.40, 0.6, 0.12, 0], dizzy: 0, pads: 0, hat: [0, 0], lie: 0, over: 0,
});
const HARD = new Set(["dizzy"]);
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const a = now as unknown as Record<string, unknown>, b = goal as unknown as Record<string, unknown>; for (const n in b) { const q = HARD.has(n) ? 1 : k; if (typeof b[n] === "number") a[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * q; else deep(a[n] as unknown[], b[n] as unknown[], q); } }
function deep(a: unknown[], b: unknown[], k: number): void { for (let i = 0; i < b.length; i++) if (typeof b[i] === "number") a[i] = (a[i] as number) + ((b[i] as number) - (a[i] as number)) * k; else deep(a[i] as unknown[], b[i] as unknown[], k); }

const NONE = 1e-4, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** What of his things he still wears: helmet, shoulders, shorts, gum shield. */
export type Wears = [boolean, boolean, boolean, boolean];
export function createRig(own: CheeseUniforms, small = false) {
  const bones = own.uBone.value, bends = own.uBend.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), from = new Vector3(), to = new Vector3(), way = new Vector3(), side = new Vector3(), front = new Vector3(), m4 = new Matrix4();
  const bone = (n: number, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), size.set(sx, sy, sz));
  const on = (n: number, parent: Matrix4, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].copy(parent).multiply(m4.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), size.set(sx, sy, sz)));
  const limb = (n: number, i: number, a: Vector3, b: Vector3, out: number, ahead: number) => { way.copy(a).sub(b); const long = Math.max(0.02, way.length()); way.divideScalar(long); side.set(1, 0, 0).addScaledVector(way, -way.x); if (side.lengthSq() < 0.05) side.set(0, 0, 1).addScaledVector(way, -way.z); side.normalize(); front.crossVectors(side, way); bones[n].makeBasis(side, way.multiplyScalar(long), front).setPosition(a); (bends[i] as Vector4).set(out, 0, ahead, 0); };
  function pose(o: Pose, wears: Wears): void {
    const wide = 1 / Math.sqrt(Math.max(0.2, o.tall)); bone(BONE.body, 0, o.up, 0, o.lean, o.turn, o.tip, wide, o.tall, wide); const b = bones[BONE.body]; own.uSway.value.set(o.sway[0], o.sway[1], wears[3] ? 1 : 0, small || wears[2] ? 0 : 1);
    /** A place on the soft wedge, moved with its tip. */
    const soft = (y: number): N3 => { const k = (y / TALL) ** 2; return [o.sway[0] * k, 0, o.sway[1] * k]; }, tipX = -2 * o.sway[0] / TALL, tipZ = 2 * o.sway[1] / TALL;
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, f = o.feet[i], a = o.hands[i];
      from.set(s * 0.22, 0.10, 0).applyMatrix4(b); to.set(f[0], f[1] + 0.19, f[2]); bone(i ? BONE.footR : BONE.footL, to.x, to.y, to.z, o.toes[i], s * 0.22, 0); limb(BONE.legL + i, i, from, to, s * 0.05, 0.22 * clamp(LEGS - o.up + f[1] * 1.4));
      const w = wedge(0.60)[0], j = soft(1.30); from.set(s * (w - 0.04) + j[0], 1.30, j[2]).applyMatrix4(b); to.set(a[0], o.up + a[1] * o.tall, a[2]); limb(BONE.armL + i, 2 + i, from, to, s * o.bend[i], 0);
      // The fist follows the arm: down, forward, or up.
      way.copy(to).sub(from).normalize(); bone(i ? BONE.handR : BONE.handL, to.x, to.y, to.z, -Math.atan2(way.z, Math.max(0.05, Math.abs(way.y)) * (way.y > 0 ? -1 : 1)), 0, s * clamp(Math.asin(clamp(way.x * s, -1, 1)) * (way.y > 0.1 ? -1 : 1), -1.2, 1.2));
      const p = soft(1.42); on(i ? BONE.eyeR : BONE.eyeL, b, s * 0.34 + p[0], 1.42, 0.535 + p[2], tipZ * 0.6 + 0.12, s * 0.10, tipX * 0.6); on(i ? BONE.browR : BONE.browL, b, s * 0.325 + p[0], 1.72 + o.brows[i], 0.62 + p[2], -0.2, s * 0.12, s * o.frown[i] + tipX * 0.6);
      const c = soft(1.60), pad = wears[1] ? 1 : NONE; on(i ? BONE.padR : BONE.padL, b, s * (small ? 1.14 : 1.20) + c[0], (small ? 1.56 : 1.62) + o.pads, -0.04 + c[2], 0, 0, s * -0.10 + s * o.pads * 0.8, pad);
    }
    const h = soft(2.10); on(BONE.helmet, b, h[0], 2.16 + o.hat[0], h[2] - 0.02, tipZ * 0.7 - 0.05, o.hat[1], tipX * 0.7 + (small ? 0 : 0.10), wears[0] ? 1 : NONE); on(BONE.shorts, b, 0, 0, 0, 0, 0, 0, wears[2] && !small ? 1 : NONE); on(BONE.gum, b, 0, 0.9, 0.5, 0, 0, 0, NONE);
    if (!small) bones[BONE.cape].makeScale(NONE, NONE, NONE);
    own.uLook.value.x = o.dizzy; own.uLids.value.set(o.lids[0], o.lids[1], o.slant, 0); own.uGaze.value.set(o.gaze[0], o.gaze[1], o.pupil, 0); own.uMouth.value.set(o.mouth[0], o.mouth[1], o.mouth[2], o.mouth[3]);
  }
  return { bones, pose };
}
