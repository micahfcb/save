/** A pose of Zap, and how it gets into his bones. The boss and the hero share it. Lengths are in his own size: 1 is a boss of 2 m. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { FACE, BONE, MIDDLE } from "./figure.ts";
import type { ZapUniforms } from "./spark.ts";

type P3 = [number, number, number];
export type Pose = {
  /** Hop, squash (1 at rest), and how he leans: forward, turned, to the side. */
  up: number; tall: number; lean: number; turn: number; tip: number;
  /** Left first. Places of the gloves and how they turn (around x, around z), the feet and how far the toes point up. */
  hands: [P3, P3]; palm: [[number, number], [number, number]]; feet: [P3, P3]; toes: [number, number]; knees: number;
  lids: [number, number]; slant: number; gaze: [number, number]; pupil: number; brows: [number, number]; frown: [number, number];
  /** Half its width, smile (1) or not (-1), how far open, teeth. tongue: 0 to 1 out. */
  mouth: [number, number, number, number]; tongue: number;
  forks: number; hot: number; dizzy: number; swing: number;
};
export const calm = (): Pose => ({
  up: 0, tall: 1, lean: 0, turn: 0, tip: 0, hands: [[1.02, 0.98, 0.22], [-1.02, 0.98, 0.22]], palm: [[0, 0.3], [0, -0.3]], feet: [[0.33, 0, 0], [-0.33, 0, 0]], toes: [0, 0], knees: 0.1,
  lids: [0, 0], slant: 0, gaze: [0, 0], pupil: 0.40, brows: [0, 0], frown: [0, 0], mouth: [0.36, 0.85, 0.20, 1], tongue: 0, forks: 1, hot: 0, dizzy: 0, swing: 0,
});
type Tree = number | Tree[];
/** Moves every number of a pose a part of the way to another. */
export function toward(now: Pose, goal: Pose, k: number): void { const step = (a: Tree, b: Tree): Tree => (typeof b === "number" ? (a as number) + (b - (a as number)) * k : b.map((x, i) => step((a as Tree[])[i], x))), a = now as Record<string, Tree>, b = goal as Record<string, Tree>; for (const name in b) a[name] = name === "dizzy" ? b[name] : step(a[name], b[name]); }

export function createRig(own: ZapUniforms) {
  const bones = own.uBone.value, limbs = own.uLimb.value, q = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(), m = new Matrix4(), v = new Vector3(), one = new Vector3(1, 1, 1);
  const inBody = (bone: number, x: number, y: number, z: number, a: number, b: number, c: number, s: Vector3) => bones[bone].copy(bones[BONE.body]).multiply(m.compose(at.set(x, y, z), q.setFromEuler(e.set(a, b, c)), s));
  return function pose(o: Pose): void {
    const wide = 1 / Math.sqrt(o.tall); bones[BONE.body].compose(at.set(0, MIDDLE + o.up - (1 - o.tall) * FACE * 0.9, 0), q.setFromEuler(e.set(o.lean, o.turn, o.tip)), size.set(wide, o.tall, wide));
    for (const i of [0, 1]) {
      const s = i ? -1 : 1, h = o.hands[i], f = o.feet[i], l = i * 3, g = 6 + i * 3;
      inBody(i ? BONE.browR : BONE.browL, 0.266 * s, 0.399 + o.brows[i], 0.619 - Math.max(0, o.brows[i]) * 0.72, -0.2, 0.21 * s, o.frown[i] * s, one);
      bones[i ? BONE.handR : BONE.handL].compose(at.set(h[0], h[1], h[2]), q.setFromEuler(e.set(o.palm[i][0], 0, o.palm[i][1])), one); bones[i ? BONE.footR : BONE.footL].compose(at.set(f[0], f[1], f[2]), q.setFromEuler(e.set(-o.toes[i], s * 0.28, 0)), one);
      const a = limbs[l].set(0.60 * s, -0.06, 0.12).applyMatrix4(bones[BONE.body]); v.set(0, 0.10, 0).applyMatrix4(bones[i ? BONE.handR : BONE.handL]); limbs[l + 2].copy(v); limbs[l + 1].copy(a).add(v).multiplyScalar(0.5).add(at.set(0.16 * s, -0.16, -0.06));
      const b = limbs[g].set(0.24 * s, -0.56, 0.02).applyMatrix4(bones[BONE.body]); v.set(0, 0.36, 0).applyMatrix4(bones[i ? BONE.footR : BONE.footL]); limbs[g + 2].copy(v); limbs[g + 1].copy(b).add(v).multiplyScalar(0.5).add(at.set(0.05 * s, 0, o.knees));
    }
    const out = Math.max(1e-3, o.tongue); inBody(BONE.tongue, 0.05, -0.27 - o.mouth[2] * 0.45 - 0.02 * out, 0.60 + 0.09 * out, 0.75, 0, 0, size.setScalar(out));
    // The cape hangs from both golden knobs and flies up behind him when he runs.
    inBody(BONE.cape, 0, 0.38, -0.27, .055 + .14 * o.swing, 0, 0, one);
    own.uEye.value.set(o.lids[0], o.lids[1], o.slant, o.pupil); own.uGaze.value.x = o.gaze[0]; own.uGaze.value.y = o.gaze[1]; own.uGaze.value.z = o.swing; own.uMouth.value.set(...o.mouth); own.uZap.value.y = o.dizzy; own.uZap.value.z = o.forks; own.uZap.value.w = o.hot;
  };
}
