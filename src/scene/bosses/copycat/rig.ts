/** Puts a pose into the bones and the face of the cat. The boss, the hero and his twin share it. */
import { Euler, Matrix4, Quaternion, Vector3, type Vector4 } from "three";
import { BONE, HEAD, type CatUniforms } from "./model.ts";

type N3 = [number, number, number];
/** Meters and radians at size 1. Hands are told from the bottom of the body, feet from the ground. Index 0 is his left, on the right in the picture. */
export type Pose = {
  /** Bottom of the body over the ground. */ up: number; /** Forward, turned, to the side. */ lean: number; turn: number; tip: number; /** 1: not squashed. */ tall: number;
  /** The head: nods, turns, to the side. */ nod: number; look: number; tilt: number; feet: N3[]; toes: number[]; hands: N3[]; bend: number[];
  /** Lids of the eyes, 0 open to 1 shut, and their slant: above 0 angry. */ lids: number[]; slant: number; pupil: number; gaze: number[]; brows: number[]; frown: number[];
  /** Half the width, -1 sad to 1 glad, 0 to 1 open, crooked. */ mouth: number[]; /** 1: swirls in his eyes. */ dizzy: number; /** Swing, tilt and lean to the side of the tail. */ tail: number[];
  /** Cream on his face, 0 to 1. */ cream: number; /** Size of the hand mirror, and how far it leans. */ mirror: number; glow: number; hat: number;
};
/** How high he stands on his legs. */
export const LEGS = 0.40;
export const calmPose = (): Pose => ({
  up: LEGS, lean: 0, turn: 0, tip: 0, tall: 1, nod: 0, look: 0, tilt: 0, feet: [[0.42, 0, 0.10], [-0.42, 0, 0.10]], toes: [0, 0], hands: [[1.18, 0.45, 0.35], [-1.18, 0.45, 0.35]], bend: [0.12, 0.12],
  lids: [0.24, 0.24], slant: 0.18, pupil: 0.34, gaze: [0, 0], brows: [0, 0], frown: [0.18, 0.18], mouth: [0.46, 0.9, 0.12, 0], dizzy: 0, tail: [0, 0, 0], cream: 0, mirror: 0, glow: 0.2, hat: 0,
});
const HARD = new Set(["dizzy", "cream"]);
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const a = now as unknown as Record<string, unknown>, b = goal as unknown as Record<string, unknown>; for (const n in b) { const q = HARD.has(n) ? 1 : k; if (typeof b[n] === "number") a[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * q; else deep(a[n] as unknown[], b[n] as unknown[], q); } }
function deep(a: unknown[], b: unknown[], k: number): void { for (let i = 0; i < b.length; i++) if (typeof b[i] === "number") a[i] = (a[i] as number) + ((b[i] as number) - (a[i] as number)) * k; else deep(a[i] as unknown[], b[i] as unknown[], k); }

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), NONE = 1e-4;
/** What of his finery he still wears: hat, lens, bow, moustache. */
export type Wears = [boolean, boolean, boolean, boolean];
export function createRig(own: CatUniforms) {
  const bones = own.uBone.value, bends = own.uBend.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), from = new Vector3(), to = new Vector3(), way = new Vector3(), side = new Vector3(), front = new Vector3(), m4 = new Matrix4();
  const bone = (n: number, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), size.set(sx, sy, sz));
  const on = (n: number, parent: Matrix4, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].copy(parent).multiply(m4.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), size.set(sx, sy, sz)));
  /** From a joint in the body to a hand or an ankle. */
  const limb = (n: number, i: number, a: Vector3, b: Vector3, out: number, ahead: number) => { way.copy(a).sub(b); const long = Math.max(0.02, way.length()); way.divideScalar(long); side.set(1, 0, 0).addScaledVector(way, -way.x); if (side.lengthSq() < 0.05) side.set(0, 0, 1).addScaledVector(way, -way.z); side.normalize(); front.crossVectors(side, way); bones[n].makeBasis(side, way.multiplyScalar(long), front).setPosition(a); (bends[i] as Vector4).set(out, 0, ahead, 0); };
  function pose(o: Pose, wears: Wears): void {
    const wide = 1 / Math.sqrt(Math.max(0.2, o.tall)); bone(BONE.body, 0, o.up, 0, o.lean, o.turn, o.tip, wide, o.tall, wide); const b = bones[BONE.body];
    // The head is not squashed with the body: it only sits lower.
    on(BONE.head, b, 0, HEAD.y + 0.075, 0.225, o.nod, o.look, o.tilt, 1 / wide, 1 / Math.max(0.3, o.tall), 1 / wide); const h = bones[BONE.head];
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, f = o.feet[i], a = o.hands[i];
      from.set(s * 0.40, 0.22, 0).applyMatrix4(b); to.set(f[0], f[1] + 0.17, f[2]); bone(i ? BONE.footR : BONE.footL, to.x, to.y, to.z, o.toes[i], s * 0.28, 0); limb(BONE.legL + i, i, from, to, s * 0.05, 0.18 * clamp(LEGS - o.up + f[1]));
      from.set(s * 0.72, 1.02, 0.08).applyMatrix4(b); to.set(a[0], o.up + a[1] * o.tall, a[2]); bone(i ? BONE.handR : BONE.handL, to.x, to.y, to.z, -clamp((a[2] - 0.4) * 1.1, 0, 1.35), 0, s * clamp((a[1] - 0.9) * 1.3, 0, 2.7)); limb(BONE.armL + i, 2 + i, from, to, s * o.bend[i], 0);
      on(i ? BONE.eyeR : BONE.eyeL, h, s * 0.33, 0.19, 0.60, 0, s * 0.16, 0); on(i ? BONE.browR : BONE.browL, h, s * 0.34, 0.585 + o.brows[i], 0.66, -0.2, s * 0.15, s * o.frown[i]);
    }
    const show = (k: number) => (wears[k] ? 1 : NONE);
    on(BONE.hat, h, -0.10, 0.64 + o.hat, -0.02, -0.08, 0, 0.27, 0.96 * show(0)); on(BONE.lens, h, 0.345, 0.18, 0.84, 0, 0.16, 0, 1.06 * show(1)); on(BONE.bow, b, 0, 0.746, 0.956, -0.10, 0, 0, 0.86 * show(2)); on(BONE.lip, h, 0, -0.165, 0.87, 0, 0, 0, 0.90 * show(3));
    on(BONE.tail, b, 0, 0.30, -0.72, -0.12 + o.tail[1], 0, o.tail[2] ?? 0); (bends[4] as Vector4).set(o.tail[0], 0, 0, 0); on(BONE.cream, h, 0, 0, 0.10, 0, 0, 0, Math.max(NONE, o.cream));
    bones[BONE.mirror].copy(bones[BONE.handR]).multiply(m4.compose(at.set(0, -0.05, 0.05), q.setFromEuler(e.set(clamp((o.hands[1][2] - 0.4) * 1.1, 0, 1.35), 0, clamp((o.hands[1][1] - 0.9) * 1.3, 0, 2.7))), size.setScalar(Math.max(NONE, o.mirror))));
    own.uLook.value.x = o.dizzy; own.uLook.value.z = o.glow; own.uLids.value.set(o.lids[0], o.lids[1], o.slant, 0); own.uGaze.value.set(o.gaze[0], o.gaze[1], o.pupil, 0); own.uMouth.value.set(o.mouth[0], o.mouth[1], o.mouth[2], o.mouth[3]);
  }
  return { bones, pose };
}
