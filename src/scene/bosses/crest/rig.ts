/** Puts the parts of King Stripes into place: a pose for body, wings and face, feathers and tassel that lag behind, legs that reach from the hips to the feet. Boss and hero share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { CrestUniforms } from "./cloth.ts";
import { BONE, EYES, FEET, HAND, HIP, JAW, NECK, PLUMES, WING } from "./shape.ts";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/**
 * y: how far the hips are above their rest. lean (forward), roll, twist, squash: the body. nod, look, tilt: the head; neck: how far it is stretched. beak: how far it is open. lid 1 open, slant above 0 angry, pupil: its size, gx, gy: where he looks, brow: how high.
 * wl, wr: how far the left and the right wing is lifted to the side (0 down, 1.6 level, 3 up), fl, fr: how far forward, before the shield, hand: how far the hands bend up. crest: how far the three feathers stand up (0 flat to the back, 1 proud), fan: how far apart, wag: they shake.
 * ll, lr: how high each foot is lifted, zl, zr: how far forward, tl, tr: its toes up, wide: how far apart the feet stand, dangle: 1 when they hang. flap: the cape. swirl: 1 dizzy eyes.
 */
export type Pose = { y: number; lean: number; roll: number; twist: number; squash: number; nod: number; look: number; tilt: number; neck: number; beak: number; lid: number; slant: number; pupil: number; gx: number; gy: number; brow: number; wl: number; wr: number; fl: number; fr: number; hand: number; crest: number; fan: number; wag: number; ll: number; lr: number; zl: number; zr: number; tl: number; tr: number; wide: number; dangle: number; flap: number; swirl: number };
export const CALM: Pose = { y: 0, lean: -0.05, roll: 0, twist: 0, squash: 1, nod: -0.10, look: 0, tilt: 0, neck: 0, beak: 0, lid: 0.72, slant: 0.10, pupil: 0.44, gx: 0, gy: -0.05, brow: 0, wl: 0.30, wr: 0.30, fl: 0, fr: 0, hand: 0.2, crest: 1, fan: 1, wag: 0, ll: 0, lr: 0, zl: 0, zr: 0, tl: 0, tr: 0, wide: 1, dangle: 0, flap: 0, swirl: 0 };
const UP = new Vector3(0, 1, 0);

export function createRig(own: CrestUniforms) {
  const bone = own.uBone.value, pupil = own.uPupil.value, now: Pose = { ...CALM }, m = new Matrix4(), body = new Matrix4(), a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), q = new Quaternion(), e = new Euler(), one = new Vector3(1, 1, 1), was = new Vector3(), speed = new Vector3(), roll = [0, 0, 0, 0], rolled = [0, 0, 0, 0], lag = PLUMES.map(() => ({ x: 0, v: 0, z: 0, w: 0 })); let placed = false;
  const set = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number | [number, number, number] = 1) => { typeof s === "number" ? one.setScalar(s) : one.set(...s); return bone[i].compose(a.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one); };
  return {
    now, body,
    /** Nothing of before counts any more: a new level, or he was somewhere else. */
    reset() { placed = false; },
    /** The feathers and pupils jump, such as from a blow. */
    jolt(x: number, z: number) { for (const [i, l] of lag.entries()) { l.v += x * (1 + i * 0.3); l.w += z * (i === 1 ? 1.4 : 0.9); } for (const i of [0, 1]) { rolled[i * 2] += z * (i ? 0.7 : 1.2); rolled[i * 2 + 1] += x * (i ? 1.2 : 0.7); } },
    /** In every frame. `root`: his place in the world. `size`: meters of one unit there. `left`: feathers that he still has. The white one goes first, then the blue one, then the golden one. */
    frame(dt: number, root: Matrix4, size: number, time: number, left: number): void {
      const o = now; dt = Math.min(dt, 1 / 20); d.setFromMatrixPosition(root); if (!placed || d.distanceTo(was) > 4 * Math.max(1, size)) { was.copy(d); speed.set(0, 0, 0); placed = true; } c.copy(d).sub(was).divideScalar(Math.max(dt, 1e-3)); speed.lerp(c, 1 - Math.exp(-12 * dt)); was.copy(d);
      // Speed as he feels it: forward and to his side.
      const E = root.elements, ahead = (speed.x * E[8] + speed.z * E[10]) / Math.max(0.01, size * size), aside = (speed.x * E[0] + speed.z * E[2]) / Math.max(0.01, size * size);
      const wide = 1 / Math.sqrt(o.squash); body.compose(a.set(0, HIP + o.y, 0), q.setFromEuler(e.set(o.lean, o.twist, o.roll)), one.set(wide, o.squash, wide)).multiply(m.makeTranslation(0, -HIP, 0)); bone[BONE.body].copy(body);
      const head = set(BONE.head, NECK[0], NECK[1] + o.neck, NECK[2], o.nod, o.look, o.tilt).premultiply(body); set(BONE.mask, 0, 0, 0, 0, 0, 0, own.uMood.value.x > 0.02 ? 1 : 0).premultiply(head); set(BONE.jaw, JAW[0], JAW[1], JAW[2], 0.08 + o.beak, 0, 0).premultiply(head);
      for (const s of [0, 1]) {
        const k = s ? -1 : 1, r = EYES.r; set(s ? BONE.eyeR : BONE.eyeL, k * EYES.x, EYES.y, EYES.z, 0, k * 0.30, 0, [r, r * 1.12, r * 0.80]).premultiply(head); set(s ? BONE.browR : BONE.browL, k * 0.30, 0.70 + 0.10 * o.brow, 0.52, 0, 0, k * (-0.10 + o.slant * 0.95)).premultiply(head);
        const i = s * 2, gx = clamp(o.gx - k * 0.20, -0.8, 0.8), gy = clamp(o.gy, -0.8, 0.8); rolled[i] += ((gx - roll[i]) * 190 - rolled[i] * 15) * dt; rolled[i + 1] += ((gy - roll[i + 1]) * 190 - rolled[i + 1] * 15) * dt; roll[i] = clamp(roll[i] + rolled[i] * dt, -0.9, 0.9); roll[i + 1] = clamp(roll[i + 1] + rolled[i + 1] * dt, -0.9, 0.9);
        // Wings.
        const lift = s ? o.wr : o.wl, ahead_ = s ? o.fr : o.fl, wing = set(s ? BONE.wingR : BONE.wingL, k * WING[0], WING[1], WING[2], -ahead_, 0, k * lift).premultiply(body); bone[s ? BONE.handR : BONE.handL].compose(a.set(k * 0.04, -HAND, 0), q.setFromEuler(e.set(-ahead_ * 0.35, 0, k * o.hand)), one.setScalar(1)).premultiply(wing);
      }
      pupil.set(roll[0], roll[1], roll[2], roll[3]); own.uEye.value.set(o.lid, o.slant * 0.8, o.pupil, o.swirl > 0.5 ? 1 : 0); own.uMood.value.z = Math.floor(time * 12) / 12;
      // Feathers bend back when he runs, and shake after every move.
      PLUMES.forEach((p, i) => { const l = lag[i], goal = clamp(-ahead * 0.07, -0.8, 0.5) - 1.25 * (1 - o.crest), to = clamp(aside * 0.05, -0.5, 0.5); l.v += ((goal - l.x) * 120 - l.v * 9) * dt; l.x += l.v * dt; l.w += ((to - l.z) * 110 - l.w * 8) * dt; l.z += l.w * dt; 
        set(BONE.plume + i, p.at[0], p.at[1], p.at[2], l.x + 0.05 * Math.sin(time * 2.1 + i) + o.wag * 0.16 * Math.sin(time * 26 + i * 2), 0, p.roll * o.fan + l.z + o.wag * 0.12 * Math.sin(time * 31 + i), i < 3 - left ? 0 : 1).premultiply(head); });
      set(BONE.tail, 0, 0.98, -0.30, 0.12 * Math.sin(time * 1.9) + clamp(ahead * 0.04, 0, 0.5), 0.10 * Math.sin(time * 1.3), 0).premultiply(body); set(BONE.cape, 0, 2.38, -0.30, 0.10 + o.flap, 0, 0).premultiply(body);
      for (const s of [0, 1]) {
        const k = s ? -1 : 1, lift = s ? o.lr : o.ll, z = s ? o.zr : o.zl, toes = s ? o.tr : o.tl; b.set(k * FEET * o.wide, lift, 0.04 + z); if (o.dangle > 0) { a.set(k * 0.36, HIP - 0.60, 0.10 + z).applyMatrix4(body); b.lerp(a, o.dangle); }
        set(s ? BONE.footR : BONE.footL, b.x, b.y, b.z, -toes + 0.7 * o.dangle, k * 0.30, 0); c.set(k * 0.34, 0.86, 0).applyMatrix4(body); b.y += 0.14; c.sub(b); const long = Math.max(0.05, c.length()); bone[s ? BONE.legR : BONE.legL].compose(b, q.setFromUnitVectors(UP, c.divideScalar(long)), one.set(1, long, 1));
      }
    },
  };
}
export type Rig = ReturnType<typeof createRig>;
export function toward(now: Pose, goal: Pose, k: number): void { for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * k; }
