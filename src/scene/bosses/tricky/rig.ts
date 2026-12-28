/** Puts a pose into the bones and the face of the triceratops. The boss and the hero share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { BONE, type TrickyUniforms } from "./model.ts";

/** Meters and radians at size 1. Index 0 is his left, on the right in the picture. */
export type Pose = {
  /** Height of his hips, and how far they are moved back and to the side. */ up: number; back: number; aside: number; /** Forward (1.25: on all fours), turned, to the side. */ lean: number; turn: number; tip: number; /** 1: not squashed. */ tall: number;
  /** Nod (above 0 down), turned, tilted: told from the ground, not from his body. */ head: number[]; /** The collar: folded back, tilted. */ frill: number[];
  /** Around x (below 0 forward) and out to the side, told from the ground. */ arms: number[][]; legs: number[][]; /** How far a foot is lifted. */ step: number[];
  /** To the side, and up. */ tail: number[];
  lids: number[]; slant: number; pupil: number; gaze: number[]; brows: number[]; frown: number[]; /** Half the width, -1 sad to 1 glad, 0 to 1 open, crooked. */ mouth: number[]; dizzy: number;
};
export const HIP = 0.60, FOURS = 1.22;
export const calmPose = (): Pose => ({ up: HIP, back: 0, aside: 0, lean: 0.06, turn: 0, tip: 0, tall: 1, head: [0.04, 0, 0], frill: [0, 0], arms: [[-0.35, 0.35], [-0.35, 0.35]], legs: [[0, 0.10], [0, 0.10]], step: [0, 0], tail: [0, 0], lids: [0.16, 0.16], slant: 0.20, pupil: 0.46, gaze: [0, 0], brows: [0, 0], frown: [0.24, 0.24], mouth: [0.30, 0.7, 0.05, 0], dizzy: 0 });
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const a = now as unknown as Record<string, unknown>, b = goal as unknown as Record<string, unknown>; for (const n in b) { const q = n === "dizzy" ? 1 : k; if (typeof b[n] === "number") a[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * q; else deep(a[n] as unknown[], b[n] as unknown[], q); } }
function deep(a: unknown[], b: unknown[], k: number): void { for (let i = 0; i < b.length; i++) if (typeof b[i] === "number") a[i] = (a[i] as number) + ((b[i] as number) - (a[i] as number)) * k; else deep(a[i] as unknown[], b[i] as unknown[], k); }

const NONE = 1e-4;
/** On which horn the pillows sit, one after the other, and how far up. */
const CAPS = [BONE.hornL, BONE.hornR, BONE.hornN] as const, CAP = [BONE.capL, BONE.capR, BONE.capN] as const;
export function createRig(own: TrickyUniforms) {
  const bones = own.uBone.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), m4 = new Matrix4();
  const bone = (n: number, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c, "YXZ")), size.set(sx, sy, sz));
  const on = (n: number, parent: Matrix4, x: number, y: number, z: number, a = 0, b = 0, c = 0, sx = 1, sy = sx, sz = sx) => bones[n].copy(parent).multiply(m4.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c, "YXZ")), size.set(sx, sy, sz)));
  /** `caps`: how many of his horns are soft. `fresh`: 0 to 1, how far the newest pillow has settled. */
  function pose(o: Pose, caps: number, fresh = 1): void {
    const wide = 1 / Math.sqrt(Math.max(0.2, o.tall)); bone(BONE.body, o.aside, o.up, -o.back, o.lean, o.turn, o.tip, wide, o.tall, wide); const b = bones[BONE.body];
    on(BONE.head, b, 0, 1.18, 0.10, o.head[0] - o.lean, o.head[1], o.head[2]); const h = bones[BONE.head]; on(BONE.frill, h, 0, 0.60, -0.16, -0.20 - o.frill[0], 0, o.frill[1]);
    on(BONE.hornN, h, 0, 0.46, 1.06, 0.62, 0, 0); on(BONE.tail, b, 0, 0.12, -0.55, o.tail[1] - o.lean * 0.55, o.tail[0], 0);
    for (const i of [0, 1]) {
      const s = i ? -1 : 1; on(BONE.hornL + i, h, s * 0.38, 0.92, 0.48, 0.62, 0, -s * 0.24);
      on(BONE.armL + i, b, s * 0.64, 0.88, 0.14, o.arms[i][0] - o.lean, 0, s * o.arms[i][1]); bone(BONE.legL + i, s * 0.36 + o.aside, o.up + 0.04 + o.step[i], -o.back + 0.02, o.legs[i][0], 0, s * o.legs[i][1]);
      on(i ? BONE.eyeR : BONE.eyeL, h, s * 0.36, 0.60, 0.80, -0.10, s * 0.30, 0); on(i ? BONE.browR : BONE.browL, h, s * 0.36, 0.90 + o.brows[i], 0.83, -0.2, s * 0.25, s * o.frown[i]);
    }
    for (let i = 0; i < 3; i++) { const k = i < caps ? (i === caps - 1 ? 1 + 0.5 * Math.exp(-6 * fresh) * Math.cos(fresh * 24) : 1) : NONE; on(CAP[i], bones[CAPS[i]], 0, i === 2 ? 0.42 : 0.62, i === 2 ? 0.06 : 0.10, i === 2 ? 0.35 : 0.15, 0, 0, i === 2 ? k * 0.66 : k); }
    bones[BONE.cape].makeScale(NONE, NONE, NONE);
    own.uLook.value.x = o.dizzy; own.uLids.value.set(o.lids[0], o.lids[1], o.slant, 0); own.uGaze.value.set(o.gaze[0], o.gaze[1], o.pupil, 0); own.uMouth.value.set(o.mouth[0], o.mouth[1], o.mouth[2], o.mouth[3]);
  }
  return { bones, pose };
}
