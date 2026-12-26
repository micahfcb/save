/** Puts the parts of the spider into place: a pose for body and face, eight feet that stay where they stand until they have to step, loose springs, and pupils that roll. Boss and hero share it. */
import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { SpiderUniforms } from "./plastic.ts";
import { BODY, BONE, EYES, FEET, HIGH, HIPS, NECK, PORTS, SPRINGS } from "./shape.ts";

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
/** y: middle of the body over the ground. lean (forward), roll, twist: the body. nod, look, tilt: the head. pop: how far the eyes stick out. eye: their size. lid 1 open, slant above 0 angry. gx, gy: where he looks. smile, wide, open, zig: the mouth. spread: how far out the feet stand. air: 1 when the feet stand on nothing. curl: 1 when the legs are folded in. paddle: how they beat the air. flap: the cape. swirl: 1 dizzy eyes. */
export type Pose = { y: number; lean: number; roll: number; twist: number; squash: number; nod: number; look: number; tilt: number; pop: number; eye: number; lid: number; slant: number; pupil: number; gx: number; gy: number; smile: number; wide: number; open: number; zig: number; spread: number; air: number; curl: number; paddle: number; shine: number; flap: number; swirl: number };
export const CALM: Pose = { y: HIGH, lean: 0, roll: 0, twist: 0, squash: 1, nod: 0, look: 0, tilt: 0, pop: 0, eye: 1, lid: 0.80, slant: 0.06, pupil: 0.44, gx: 0, gy: -0.12, smile: 0.30, wide: 0.52, open: 0, zig: 0, spread: 1, air: 0, curl: 0, paddle: 0, shine: 1, flap: 0, swirl: 0 };
const UPPER = 1.12, LOWER = 1.30, UP = new Vector3(0, 1, 0);
/** Four feet step together, then the other four. */
const GROUP = [0, 1, 1, 0, 0, 1, 1, 0];
type Foot = { now: Vector3; from: Vector3; to: Vector3; t: number; dur: number };
export type Hand = { leg: number; at: readonly [number, number, number]; k: number };
const NONE: readonly Hand[] = [];
type End = { p: Vector3; v: Vector3; out: number };

export function createRig(own: SpiderUniforms) {
  const bone = own.uBone.value, leg = own.uLeg.value, spring = own.uSpring.value, pupil = own.uPupil.value, now: Pose = { ...CALM }, m = new Matrix4(), hinge = new Matrix4(), part = new Matrix4(), body = new Matrix4(), back = new Matrix4(), a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), pole = new Vector3(), q = new Quaternion(), e = new Euler(), one = new Vector3(1, 1, 1), was = new Vector3(), speed = new Vector3(), bump = new Vector3();
  const feet: Foot[] = FEET.map((f) => ({ now: new Vector3(...f), from: new Vector3(), to: new Vector3(), t: 1, dur: 0.12 })), ends: End[] = PORTS.map(() => ({ p: new Vector3(), v: new Vector3(), out: 0 })), roll = [0, 0, 0, 0], rolled = [0, 0, 0, 0]; let placed = false, turned = 0, whip = 0, whipV = 0;
  const set = (i: number, x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number | [number, number, number] = 1) => { typeof s === "number" ? one.setScalar(s) : one.set(...s); return bone[i].compose(a.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), one); };
  return {
    now, feet, body,
    /** Nothing of before counts any more: a new level, or he was somewhere else. */
    reset() { placed = false; },
    /** The pupils jump, such as from a blow. */
    jolt(x: number, y: number) { for (const i of [0, 1]) { rolled[i * 2] += x * (i ? 0.7 : 1.2); rolled[i * 2 + 1] += y * (i ? 1.2 : 0.7); } whipV += y * 0.6; },
    /**
     * In every frame. `root`: his place in the world. `size`: meters of one unit there. `key`: turn of the key. `wound`: springs that are still inside, of four, and `fresh` how far the newest one is out.
     * `hands`: feet that do something else, in the space of the figure.
     */
    frame(dt: number, root: Matrix4, size: number, time: number, key: number, wound: number, fresh: number, hands: readonly Hand[] = NONE): void {
      const o = now; dt = Math.min(dt, 1 / 20); back.copy(root).invert(); d.setFromMatrixPosition(root); if (!placed || d.distanceTo(was) > 4 * Math.max(1, size)) { was.copy(d); speed.set(0, 0, 0); for (const [i, f] of feet.entries()) { f.now.set(...FEET[i]).applyMatrix4(root); f.t = 1; } }
      c.copy(d).sub(was).divideScalar(Math.max(dt, 1e-3)); bump.copy(c).sub(speed); speed.lerp(c, 1 - Math.exp(-14 * dt)); was.copy(d);
      body.compose(a.set(0, o.y, 0), q.setFromEuler(e.set(o.lean, o.twist, o.roll)), one.set(1 / Math.sqrt(o.squash), o.squash, 1 / Math.sqrt(o.squash)));
      bone[BONE.body].copy(body); set(BONE.key, 0, BODY[1] - 0.05, -0.12, 0, key, 0, 0.82).premultiply(body); set(BONE.head, NECK[0], NECK[1], NECK[2], o.nod, o.look, o.tilt).premultiply(body); set(BONE.mask, 0, 0, 0, 0, 0, 0, own.uShine.value.z > 0.02 ? 1 : 0).premultiply(bone[BONE.head]);
      // The antenna whips after every move.
      whipV += (-whip * 90 - whipV * 5) * dt + clamp(bump.length() * 0.05, 0, 0.5) * (Math.sin(time * 9) > 0 ? 1 : -1); whip += whipV * dt; whip = clamp(whip, -0.7, 0.7); set(BONE.antenna, 0, 0.66, -0.18, -0.25 + whip * 0.7 - o.lean, 0, whip * 0.6).premultiply(bone[BONE.head]);
      set(BONE.cape, 0, BODY[1] * 0.93, 0.62, o.flap, 0, 0).premultiply(body);
      for (const s of [0, 1]) {
        const k = s ? -1 : 1, ex = k * (EYES.x + 0.10 * o.pop), ey = EYES.y + 0.16 * o.pop + 0.06 * Math.sin(time * 11 + s * 2) * o.pop, ez = EYES.z + o.pop * (s ? 0.92 : 1), r = EYES.r * o.eye; set(s ? BONE.eyeR : BONE.eyeL, ex, ey, ez, 0, k * 0.16, 0, [r, r, r * 0.92]).premultiply(bone[BONE.head]);
        // The coil behind it, from the head to the eye.
        a.set(k * 0.40, 0.44, 0.12); b.set(ex, ey, ez).sub(a); const long = b.length(); bone[s ? BONE.stalkR : BONE.stalkL].compose(a, q.setFromUnitVectors(UP, b.divideScalar(long)), one.set(1, long, 1)).premultiply(bone[BONE.head]);
        // The pupil hangs loose behind the glass.
        const i = s * 2, gx = clamp(o.gx, -0.8, 0.8), gy = clamp(o.gy, -0.8, 0.8); rolled[i] += ((gx - roll[i]) * 170 - rolled[i] * 13) * dt; rolled[i + 1] += ((gy - roll[i + 1]) * 170 - rolled[i + 1] * 13) * dt; roll[i] += rolled[i] * dt; roll[i + 1] += rolled[i + 1] * dt; const far = Math.hypot(roll[i], roll[i + 1]); if (far > 0.85) { roll[i] *= 0.85 / far; roll[i + 1] *= 0.85 / far; rolled[i] *= -0.4; rolled[i + 1] *= -0.4; }
      }
      pupil.set(roll[0], roll[1], roll[2], roll[3]); own.uEye.value.set(o.lid, o.slant, o.pupil, o.swirl > 0.5 ? 1 : 0); own.uMouth.value.set(o.smile, o.wide, o.open, o.zig); own.uShine.value.x = o.shine; own.uShine.value.y = Math.floor(time * 12) / 12;
      // Feet. On the ground each of them stands still until it is too far from its place, then it takes a quick high step.
      const v = Math.hypot(speed.x, speed.z), limit = (0.34 + clamp(v / size * 0.05, 0, 0.42)) * size, quick = clamp(0.15 - v / size * 0.007, 0.075, 0.15), busy = [0, 0]; for (const [i, f] of feet.entries()) if (f.t < 1) busy[GROUP[i]]++; let start = -1; if (o.air < 0.5) for (let g = 0; g < 2; g++) { if (busy[1 - g] || busy[g]) continue; let far = 0; for (const [i, f] of feet.entries()) if (GROUP[i] === g) { a.set(FEET[i][0] * o.spread, 0, FEET[i][2] * o.spread).applyMatrix4(root); far = Math.max(far, Math.hypot(a.x - f.now.x, a.z - f.now.z)); } if (far > limit && (start < 0 || g !== turned)) start = g; }
      if (start >= 0) turned = start;
      for (const [i, f] of feet.entries()) {
        const h = FEET[i]; if (!placed || o.air > 0.98) { f.now.set(h[0] * o.spread, 0, h[2] * o.spread).applyMatrix4(root); f.t = 1; }
        else { if (GROUP[i] === start) { f.from.copy(f.now); f.t = 0; f.dur = quick; } if (f.t < 1) { f.t = Math.min(1, f.t + dt / f.dur); f.to.set(h[0] * o.spread, 0, h[2] * o.spread).applyMatrix4(root).addScaledVector(speed, f.dur * 0.8 + 0.02); f.to.y = d.y; f.now.lerpVectors(f.from, f.to, soft(f.t)); f.now.y += Math.sin(f.t * Math.PI) * 0.42 * size; } }
        // In the space of the figure: hip, foot, and the knee above them.
        const H = leg[i * 3], K = leg[i * 3 + 1], F = leg[i * 3 + 2], hip = HIPS[i]; a.set(...hip).applyMatrix4(body); H.set(a.x, a.y, a.z, 0); b.copy(f.now).applyMatrix4(back); let tip = 0;
        if (o.air > 0.01) { const out = o.spread * (1 - 0.52 * o.curl), beat = time * 13 + i * 2.1, y = o.y - 0.95 + 0.75 * o.curl * 0.3; c.set(h[0] * out + Math.sin(beat) * 0.10 * o.paddle, y + Math.sin(beat) * 0.34 * o.paddle, h[2] * out + Math.cos(beat) * 0.42 * o.paddle); b.lerp(c, soft(o.air)); tip = (0.35 + 0.35 * Math.cos(beat) * o.paddle) * o.air; }
        for (const g of hands) if (g.leg === i) { b.lerp(c.set(...g.at), g.k); tip = -0.8 * g.k; } if (f.t < 1) tip += 0.5 * Math.sin(f.t * Math.PI); F.set(b.x, b.y, b.z, tip); b.y += 0.42; c.copy(b).sub(a); const far = Math.min(c.length(), (UPPER + LOWER) * 0.995); c.normalize(); const along = (UPPER * UPPER - LOWER * LOWER + far * far) / (2 * Math.max(far, 0.01)), high = Math.sqrt(Math.max(0.01, UPPER * UPPER - along * along));
        pole.set(hip[0], 0, hip[2]).normalize().multiplyScalar(0.35 + 0.9 * o.air).addScaledVector(UP, 1 - 0.75 * o.air); pole.addScaledVector(c, -pole.dot(c)).normalize(); K.set(a.x + c.x * along + pole.x * high, a.y + c.y * along + pole.y * high, a.z + c.z * along + pole.z * high, 0);
      }
      // Springs that are out hang from the belly and bounce behind him. The lids of the others are shut.
      for (let i = 0; i < SPRINGS; i++) {
        const p = PORTS[i], end = ends[i], loose = i >= wound, newest = i === Math.round(wound), out = loose ? (newest ? fresh : 1) : 0, A = spring[i * 3]; m.compose(a.set(...p), q.setFromEuler(e.set(p[2] * 0.42, 0, p[0] * 0.42 + Math.PI)), one.setScalar(1)); const open = -2.1 * clamp(out * 1.6); bone[BONE.lid + i].multiplyMatrices(body, m).multiply(hinge.makeTranslation(-0.27, 0, 0)).multiply(part.makeRotationZ(-open)).multiply(hinge.makeTranslation(0.27, 0, 0));
        a.set(...p).applyMatrix4(body); A.set(a.x, a.y, a.z, out > 0.02 ? 1 : 0); if (out <= 0.02) { end.out = 0; continue; }
        // Its rest place, in the world. It never goes into the floor.
        b.set(p[0], p[1], p[2]).multiplyScalar(1).add(c.set(p[0] * 1.3, -0.95, p[2] * 1.5).multiplyScalar(0.35 + 0.75 * Math.min(1, out))).applyMatrix4(body).applyMatrix4(root); b.y = Math.max(b.y, d.y + 0.35 * size); a.applyMatrix4(root); if (end.out === 0) { end.p.copy(a); end.v.copy(b).sub(a).multiplyScalar(16); end.out = 1; }
        end.v.addScaledVector(c.copy(b).sub(end.p), 130 * dt).multiplyScalar(Math.exp(-3.4 * dt)); end.p.addScaledVector(end.v, dt); c.copy(end.p).sub(a); const long = c.length(), most = 2.6 * size; if (long > most) { end.p.copy(a).addScaledVector(c, most / long); end.v.multiplyScalar(0.8); } if (end.p.y < 0.16) end.p.y = 0.16;
        c.copy(end.p).applyMatrix4(back); const B = spring[i * 3 + 1], C = spring[i * 3 + 2]; C.set(c.x, c.y, c.z, 0); b.set(p[0] * 0.9, p[1] - 0.75, p[2] * 0.9).applyMatrix4(body); B.set((b.x + c.x * 0.3 + A.x * 0.2) / 1.5, (b.y + c.y * 0.3 + A.y * 0.2) / 1.5, (b.z + c.z * 0.3 + A.z * 0.2) / 1.5, 0);
      }
      placed = true;
    },
  };
}
export type Rig = ReturnType<typeof createRig>;
export function toward(now: Pose, goal: Pose, k: number): void { for (const n of Object.keys(now) as (keyof Pose)[]) now[n] += (goal[n] - now[n]) * k; }
