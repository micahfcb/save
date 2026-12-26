/** Puts a pose into the bones and the face of a present with legs. The boss, the small fellow inside of the boxes and the hero share it. */
import { Euler, Matrix4, Quaternion, Vector3, type Vector4 } from "three";
import { BONE, BOX, type GiftUniforms } from "./model.ts";

type N3 = [number, number, number];
/** Meters and radians at size 1. Hands are told from the bottom of the box, feet from the ground. Index 0 is his left, on the right in the picture. */
export type Pose = {
  /** Bottom of the box over the ground. */ up: number; /** Forward, turned, to the side. */ lean: number; turn: number; tip: number; /** 1: not squashed. */ tall: number;
  /** Lid: how far it is lifted, how far it opens at the front, tilted to the side. `bare` 1: no lid at all. */ lid: number; open: number; tilt: number; bare: number;
  feet: N3[]; toes: number[]; hands: N3[]; bend: number[]; /** 0: legs and arms are in the box. */ legs: number; arms: number;
  /** 0: no face, he looks like any box. */ face: number; /** Lids of the eyes, 0 open to 1 shut, and their slant: above 0 angry. */ lids: number[]; slant: number; pupil: number; gaze: number[]; brows: number[]; frown: number[];
  /** Half the width, -1 sad to 1 glad, 0 to 1 open, crooked. */ mouth: number[]; /** 1: swirls in his eyes. */ dizzy: number;
};
/** How high he stands on his legs. */
export const LEGS = 0.92;
export const calmPose = (): Pose => ({
  up: LEGS, lean: 0, turn: 0, tip: 0, tall: 1, lid: 0, open: 0, tilt: 0, bare: 0, feet: [[0.42, 0, 0.12], [-0.42, 0, 0.12]], toes: [0, 0], hands: [[1.35, 0.35, 0.35], [-1.35, 0.35, 0.35]], bend: [0.25, 0.25], legs: 1, arms: 1,
  face: 1, lids: [0.30, 0.30], slant: 0.28, pupil: 0.46, gaze: [0, 0], brows: [0, 0], frown: [0.32, 0.32], mouth: [0.42, -0.7, 0, 0], dizzy: 0,
});
const HARD = new Set(["dizzy", "bare", "face"]);
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const a = now as unknown as Record<string, unknown>, b = goal as unknown as Record<string, unknown>; for (const n in b) { const q = HARD.has(n) ? 1 : k; if (typeof b[n] === "number") a[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * q; else deep(a[n] as unknown[], b[n] as unknown[], q); } }
function deep(a: unknown[], b: unknown[], k: number): void { for (let i = 0; i < b.length; i++) if (typeof b[i] === "number") a[i] = (a[i] as number) + ((b[i] as number) - (a[i] as number)) * k; else deep(a[i] as unknown[], b[i] as unknown[], k); }

const ANKLE = 0.20, HALF = BOX.w / 2, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export function createRig(own: GiftUniforms) {
  const bones = own.uBone.value, bends = own.uBend.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), from = new Vector3(), to = new Vector3(), way = new Vector3(), side = new Vector3(), front = new Vector3(), m4 = new Matrix4(), back = new Matrix4();
  const bone = (n: number, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), size.set(sx, sy, sz));
  /** From a joint in the box to a hand or an ankle. */
  const limb = (n: number, i: number, a: Vector3, b: Vector3, out: number, ahead: number, thick: number) => {
    way.copy(a).sub(b); const long = Math.max(0.02, way.length()); way.divideScalar(long); side.set(1, 0, 0).addScaledVector(way, -way.x); if (side.lengthSq() < 0.05) side.set(0, 0, 1).addScaledVector(way, -way.z); side.normalize(); front.crossVectors(side, way);
    bones[n].makeBasis(side.multiplyScalar(thick), way.multiplyScalar(long), front.multiplyScalar(thick)).setPosition(a); (bends[i] as Vector4).set(out, 0, ahead, 0);
  };
  function pose(o: Pose): void {
    const wide = 1 / Math.sqrt(Math.max(0.2, o.tall)); bone(BONE.box, 0, o.up, 0, o.lean, o.turn, o.tip, wide, o.tall, wide); const b = bones[BONE.box];
    // The lid opens around its back edge.
    bones[BONE.lid].copy(b).multiply(m4.compose(at.set(0, BOX.h + o.lid, -HALF), q.setFromEuler(e.set(-o.open, 0, o.tilt)), size.setScalar(o.bare > 0.5 ? 1e-4 : 1))).multiply(back.makeTranslation(0, 0, HALF));
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, f = o.feet[i], h = o.hands[i], arms = clamp(o.arms), legs = clamp(o.legs);
      from.set(s * 0.42, 0.05, 0).applyMatrix4(b); to.set(f[0], f[1] + ANKLE, f[2]).lerp(from, 1 - legs); bone(i ? BONE.footR : BONE.footL, to.x, to.y, to.z, o.toes[i], s * 0.30, 0, 1.18 * Math.max(1e-4, legs)); limb(BONE.legL + i, i, from, to, s * 0.06, 0.05 + 0.25 * clamp(LEGS - o.up + f[1], 0, 1), Math.max(1e-4, legs));
      from.set(s * (HALF - 0.02), 0.72, 0.05).applyMatrix4(b); to.set(h[0], o.up + h[1] * o.tall, h[2]).lerp(from, 1 - arms); bone(i ? BONE.handR : BONE.handL, to.x, to.y, to.z, -clamp((h[2] - 0.4) * 1.1, 0, 1.35), 0, s * clamp((h[1] - 0.7) * 1.3, 0, 2.6), 1.15 * Math.max(1e-4, arms)); limb(BONE.armL + i, 2 + i, from, to, s * o.bend[i], 0, Math.max(1e-4, arms));
      const g = Math.max(1e-4, o.face); bones[i ? BONE.eyeR : BONE.eyeL].copy(b).multiply(m4.compose(at.set(s * 0.40, 0.94, HALF + 0.02), q.identity(), size.set(g * 1.24, g * 1.24, g * 1.1)));
      bones[i ? BONE.browR : BONE.browL].copy(b).multiply(m4.compose(at.set(s * 0.42, 1.30 + o.brows[i], HALF + 0.24), q.setFromEuler(e.set(0, 0, s * o.frown[i])), size.set(g * 1.25, g * 1.25, g * 1.1)));
    }
    own.uLook.value.y = o.face; own.uLook.value.z = o.dizzy; own.uLids.value.set(o.lids[0], o.lids[1], o.slant, own.uLids.value.w); own.uGaze.value.set(o.gaze[0], o.gaze[1], o.pupil, 0); own.uMouth.value.set(o.mouth[0], o.mouth[1], o.mouth[2], o.mouth[3]);
  }
  return { bones, pose };
}
