/** Puts a pose into the bones, limbs and face of the wax lines. The boss and the hero share it. */
import { Euler, type Matrix4, Matrix4 as M4, Quaternion, Vector3, type Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import { BONE, CRAYON, EYES, HIP, onBody, SHOULDER } from "./lines.ts";
import { HARD, type Pose } from "./moves.ts";
import type { WaxUniforms } from "./wax.ts";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const a = now as unknown as Record<string, unknown>, b = goal as unknown as Record<string, unknown>; for (const n in b) { const q = HARD.has(n) ? 1 : k; if (typeof b[n] === "number") a[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * q; else deep(a[n] as unknown[], b[n] as unknown[], q); } }
function deep(a: unknown[], b: unknown[], k: number): void { for (let i = 0; i < b.length; i++) if (typeof b[i] === "number") a[i] = (a[i] as number) + ((b[i] as number) - (a[i] as number)) * k; else deep(a[i] as unknown[], b[i] as unknown[], k); }

export function createRig(own: WaxUniforms, /** The crayon in his hand, shorter for the hero. */ pen = 1) {
  const bones = own.uBone.value as Matrix4[], limbs = own.uLimb.value as Vector3[], draw = own.uDraw.value as Vector4, form = own.uForm.value as Vector4, q = new Quaternion(), e = new Euler(), at = new Vector3(), one = new Vector3(1, 1, 1), none = new Vector3(1e-4, 1e-4, 1e-4), stretch = new Vector3(), brow = new M4(), UP = new Vector3(0, 1, 0), way = new Vector3(), small = new Vector3(pen, pen, pen);
  const bone = (n: number, p: readonly number[], a = 0, b = 0, c = 0, s = one) => bones[n].compose(at.set(p[0], p[1], p[2]), q.setFromEuler(e.set(a, b, c)), s);
  const limb = (i: number, s: Vector3, h: readonly number[], k: number, side: number) => { const out = side * 0.95 * k; limbs[i * 4 + 1].set(s.x + (h[0] - s.x) * 0.3 + out * 0.8, s.y + (h[1] - s.y) * 0.25 + 0.05, s.z + (h[2] - s.z) * 0.25 - 0.1 * k); limbs[i * 4 + 2].set(s.x + (h[0] - s.x) * 0.75 + out, s.y + (h[1] - s.y) * 0.75 - 0.42 * k, s.z + (h[2] - s.z) * 0.7 - 0.1 * k); limbs[i * 4 + 3].set(h[0], h[1], h[2]); };
  /** Everything that is held for a twelfth of a second. */
  function pose(o: Pose): void {
    stretch.set(1 / Math.sqrt(o.tall), o.tall, 1 / Math.sqrt(o.tall)); bone(BONE.body, [0, o.up, 0], o.lean, o.turn, o.tip, stretch); const b = bones[BONE.body], big = stretch.setScalar(Math.max(1e-4, o.grown));
    for (const i of [0, 1]) {
      const eye = EYES[i], side = i ? -1 : 1, p = onBody(eye.right, eye.up, 1.13), f = o.feet[i], l = 8 + i * 4; bones[i ? BONE.browR : BONE.browL].copy(b).multiply(brow.compose(at.set(p[0] * (1.02 - 0.16 * o.ball), p[1] + eye.r * 0.90 + o.brows[i] - 0.18 * o.ball, p[2] - 0.02), q.setFromEuler(e.set(-0.3, eye.right * 0.6, o.frown[i] * side)), one));
      bone(i ? BONE.handR : BONE.handL, o.hands[i], 0, 0, i ? 0 : 0.5, big); bone(i ? BONE.footR : BONE.footL, f, o.toes[i], side * (0.35 - 0.3 * o.ball), 0, big); limb(i, limbs[i * 4].set(...SHOULDER[i]).applyMatrix4(b), o.hands[i], o.bend[i], side);
      const hip = limbs[l].set(...HIP[i]).applyMatrix4(b); limbs[l + 1].set(hip.x + side * 0.14, hip.y * 0.72 + f[1] * 0.2, hip.z + 0.1 + (f[2] - hip.z) * 0.3); limbs[l + 2].set(f[0] + side * 0.03, f[1] + 0.52 - 0.2 * o.ball, f[2] + 0.04); limbs[l + 3].set(f[0], f[1] + 0.2, f[2] + 0.02);
    }
    // The box hangs on the belt and swings a little.
    const place_ = onBody(0.92, -0.80, 1.16); bones[BONE.box].copy(b).multiply(brow.compose(at.set(place_[0], place_[1] - 0.34, place_[2] + 0.06), q.setFromEuler(e.set(0.10 + o.swing, 0.92, o.swing * 0.8)), o.box > 0.5 ? one : none));
    const h = o.hands[1]; bone(BONE.crayon, [h[0], h[1], h[2] + 0.12], o.crayon[0], o.crayon[1], o.crayon[2], o.pen > 0.5 ? small : none);
    (own.uEye.value as Vector4).set(o.lids[0], o.lids[1], o.slant, o.pupil); (own.uLook.value as Vector4).set(o.gaze[0], o.gaze[1], 0, 0); (own.uMouth.value as Vector4).set(...o.mouth); draw.y = o.dizzy; draw.w = o.wrap; form.x = o.ball; form.y = o.sign;
  }
  /** The tip of the crayon is on the paper, in every frame: tx, tz in his own space. The hand slides along the crayon as far as it must. */
  function aimPen(tx: number, ty: number, tz: number, near: V3): void {
    way.set(near[0] - tx, near[1] - ty, near[2] - tz); const far = clamp(way.length(), 1.1, CRAYON.half * 2 - 0.35); way.normalize(); const hand = [tx + way.x * far, ty + way.y * far, tz + way.z * far]; bones[BONE.handR].compose(at.set(hand[0], hand[1], hand[2]), q.identity(), one); q.setFromUnitVectors(UP, stretch.copy(way).negate()); bones[BONE.crayon].compose(at.set(tx + way.x * CRAYON.half, ty + way.y * CRAYON.half, tz + way.z * CRAYON.half), q, one); limb(1, limbs[4], hand, 0.3, -1);
  }
  return { bones, limbs, pose, aimPen };
}
