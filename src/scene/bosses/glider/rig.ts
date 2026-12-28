/** Puts the paper and the clothes of Captain Crease into place: a pose for folds, wings, head and face, a scarf, and paper legs that hang from his keel. Boss and hero share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { FORMS } from "./folds.ts";
import { fold, shape, type SheetUniforms } from "./sheet.ts";
import { BONE, EYES, HIP, LEG } from "./shape.ts";
import type { WearUniforms } from "./wear.ts";

/** The paper is so much larger than it was cut. */
export const BIG = 1.16;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sin = Math.sin;
/**
 * f0 to f3: the four steps of folding, 0 flat and 1 done, the third is the keel. wave: he sails as an open sheet. ball: he is crumpled.
 * wl, wr: how high the left and the right wing is lifted, tl, tr: how far its tip bends up. flap: they tremble in the wind.
 * head: its size, 0 is none. up: how high it is stretched, nod, look, tilt. lid 1 open, slant above 0 angry, pupil: its size, gx, gy: where he looks, brow: how high, mouth: how far open, cap: how high it jumps.
 * legs: how long they are, ll, lr: how far each one swings back, feet: his toes. scarf: how fast it flies, hang: how much it hangs down.
 * pitch, roll, twist: all of him, besides the way he flies. squash: along his length. swirl: 1 dizzy eyes.
 */
export type Pose = { f0: number; f1: number; f2: number; f3: number; wave: number; ball: number; wl: number; wr: number; tl: number; tr: number; flap: number; head: number; up: number; nod: number; look: number; tilt: number; lid: number; slant: number; pupil: number; gx: number; gy: number; brow: number; mouth: number; cap: number; legs: number; ll: number; lr: number; feet: number; scarf: number; hang: number; pitch: number; roll: number; twist: number; squash: number; swirl: number };
export const CALM: Pose = { f0: 1, f1: 1, f2: 1, f3: 1, wave: 0, ball: 0, wl: 0.22, wr: 0.22, tl: 0.10, tr: 0.10, flap: 0.3, head: 1, up: 0, nod: 0, look: 0, tilt: 0, lid: 0.78, slant: 0.10, pupil: 0.44, gx: 0, gy: 0, brow: 0, mouth: 0, cap: 0, legs: 0.8, ll: 0.7, lr: 0.9, feet: 0.2, scarf: 0.7, hang: 0, pitch: 0, roll: 0, twist: 0, squash: 1, swirl: 0 };

/** `PAPER`: how large the paper is beside his head. */
export function createRig(paper: SheetUniforms, wear: WearUniforms, PAPER = BIG) {
  const bone = wear.uBone.value, pupil = wear.uPupil.value, now: Pose = { ...CALM }, m = new Matrix4(), body = new Matrix4(), a = new Vector3(), q = new Quaternion(), e = new Euler(), one = new Vector3(), roll = [0, 0, 0, 0], rolled = [0, 0, 0, 0], steps = [1, 1, 1, 1]; let form = -1, seat = 0.5;
  const set = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number | [number, number, number] = 1) => { typeof s === "number" ? one.setScalar(s) : one.set(...s); return bone[i].compose(a.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one); };
  return {
    now,
    /** All of him turns by this: pitch, roll and twist of the pose. The paper needs it too. */
    body,
    /** Another way to fold him. Only while he is an open sheet nobody sees the change. */
    form(n: number) { if (n === form) return; form = n; shape(paper, n); },
    get shape() { return form; },
    jolt(x: number, z: number) { for (const i of [0, 1]) { rolled[i * 2] += z * (i ? 0.7 : 1.2); rolled[i * 2 + 1] += x * (i ? 1.2 : 0.7); } },
    frame(dt: number, time: number, worn: number): void {
      const o = now, ball = o.ball, open = 1 - ball; dt = Math.min(dt, 1 / 20); seat += (FORMS[form].seat - seat) * Math.min(1, dt * 6);
      steps[0] = o.f0; steps[1] = o.f1; steps[2] = o.f2; steps[3] = o.f3; fold(paper, form, steps); paper.uWing.value.set(o.wl, o.wr, o.tl, o.tr); paper.uBody.value.x = o.wave; paper.uBody.value.y = ball; paper.uBody.value.z = worn; paper.uFlow.value.x = o.flap;
      body.makeRotationFromEuler(e.set(o.pitch, o.twist, o.roll, "YXZ")); e.order = "XYZ"; m.makeScale(1 / Math.sqrt(o.squash), 1 / Math.sqrt(o.squash), o.squash); body.multiply(m);
      // On a sheet and on a plane he sits a little behind the front edge. On the ball his face is at the front.
      const h = Math.max(0.001, o.head), head = set(BONE.head, 0, 0.24 * open + 0.24 * ball + o.up, seat * PAPER * open + 0.94 * ball, -o.nod - 0.10 * open, o.look, o.tilt, h);
      set(BONE.cap, 0, o.cap, -0.02, 0, 0, 0).premultiply(head); set(BONE.mask, 0, 0, 0, 0, 0, 0, wear.uMood.value.x > 0.02 ? 1 : 0).premultiply(head);
      const speaks = 0.02 * sin(time * 9) * o.mouth; set(BONE.tache, 0, -0.03 + 0.05 * o.brow + speaks, 0.46, 0, 0, 0.05 * sin(time * 2.3), [1, 1 + 0.10 * sin(time * 3.1), 1]).premultiply(head); set(BONE.mouth, 0, -0.18, 0.44, 0.1, 0, 0, [1 + 0.1 * o.mouth, Math.max(0.02, o.mouth), 1]).premultiply(head);
      for (const s of [0, 1]) {
        const k = s ? -1 : 1, r = EYES.r; set(s ? BONE.eyeR : BONE.eyeL, k * EYES.x, EYES.y, EYES.z, 0, k * 0.22, 0, [r, r * 1.12, r * 0.85]).premultiply(head); set(s ? BONE.browR : BONE.browL, k * 0.38, 0.64 + 0.07 * o.brow, 0.50, -0.2, 0, k * (-0.12 + o.slant * 0.95)).premultiply(head);
        const i = s * 2, gx = clamp(o.gx - k * 0.14, -0.8, 0.8), gy = clamp(o.gy, -0.8, 0.8); rolled[i] += ((gx - roll[i]) * 190 - rolled[i] * 15) * dt; rolled[i + 1] += ((gy - roll[i + 1]) * 190 - rolled[i + 1] * 15) * dt; roll[i] = clamp(roll[i] + rolled[i] * dt, -0.9, 0.9); roll[i + 1] = clamp(roll[i + 1] + rolled[i + 1] * dt, -0.9, 0.9);
      }
      pupil.set(roll[0], roll[1], roll[2], roll[3]); wear.uEye.value.set(o.lid, o.slant * 0.8, o.pupil, o.swirl > 0.5 ? 1 : 0); wear.uMood.value.y = Math.floor(time * 12) / 12; wear.uMood.value.z = o.scarf; wear.uMood.value.w = o.hang;
      // The scarf is knotted behind his head and flies over his back.
      set(BONE.scarf, 0, 0.10 * open + 0.34 * ball + o.up, seat * PAPER * open + 0.55 * ball - 0.62, 0.10 * open, 0, 0, h);
      const long = LEG * o.legs * h; for (const s of [0, 1]) { const k = s ? -1 : 1, swing = s ? o.lr : o.ll, x = k * (HIP[0] * open + 0.50 * ball), y = HIP[1] * PAPER * open - 0.90 * ball, z = HIP[2] * PAPER * open + 0.10 * ball, out = 0.30 * ball; set(s ? BONE.legR : BONE.legL, x, y, z, swing, 0, k * out, [1, Math.max(0.01, long), 1]); a.set(0, -1, 0).applyMatrix4(bone[s ? BONE.legR : BONE.legL]); set(s ? BONE.footR : BONE.footL, a.x, a.y - 0.06, a.z, swing * 0.55 - o.feet, k * 0.22, k * out, h); }
      for (const b of bone) b.premultiply(body);
    },
  };
}
export type Rig = ReturnType<typeof createRig>;
export function toward(now: Pose, goal: Pose, k: number, folds = k): void { for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * (n === "f0" || n === "f1" || n === "f2" || n === "f3" || n === "ball" || n === "pitch" ? folds : k); }
