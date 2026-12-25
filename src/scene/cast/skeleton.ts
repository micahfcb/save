/**
 * Poses for clay figures. A pose names joints and gives three numbers, in degrees, the way an animator thinks:
 *
 *   hips chest head body hood bunch tuft skirt cape prop sack   [lean forward, turn to the left, tip to the left]
 *   arm leg   [swing forward, away from the body, twist outward]      180 forward is overhead
 *   fore hand [bend up, outward, twist outward]
 *   shin foot [heel to the seat | toes down, outward, twist]
 *   brow      [centimetres up, worry (inner end up), forward]
 *   wing      [up, forward, twist]: arms that grow sideways, such as the ghost's
 *
 * "arms", "legs", "fores", "hands", "shins", "feet", "brows" and "wings" set both sides. "<joint> at" moves a joint in
 * metres and "<joint> size" scales it. "size" squashes the whole figure from its feet, "at" lifts it.
 */
import type { Model } from "./pack.ts";

export type Pose = Readonly<Record<string, readonly number[]>>;
/** Keys: [seconds, pose]. With `loop` the last key leads back to the first after that many seconds. */
export type Clip = { keys: readonly (readonly [number, Pose])[]; loop?: number };
type Ready = { times: number[]; poses: Float32Array[]; loop: number };

const BOTH: Record<string, string> = { arms: "arm", legs: "leg", fores: "fore", hands: "hand", shins: "shin", feet: "foot", brows: "brow", bunches: "bunch" };
/** Numbers of one bone: turns a, b, c, then place x, y, z, then size x, y, z. */
const PER = 9;
const KIND = { trunk: 0, limb: 1, back: 2, brow: 3, wing: 4 } as const;
const RAD = Math.PI / 180;

export class Skeleton {
  readonly n: number; readonly size: number; private rest: Float32Array; private parent: Int8Array; private kind: Uint8Array; private side: Int8Array; private index = new Map<string, number>(); private world: Float32Array;
  constructor(model: Pick<Model, "bones">, wings = false) {
    const b = model.bones; this.n = b.length; this.size = b.length * PER + 6; this.rest = new Float32Array(b.length * 3); this.parent = new Int8Array(b.length); this.kind = new Uint8Array(b.length); this.side = new Int8Array(b.length); this.world = new Float32Array(b.length * 12);
    b.forEach((x, i) => {
      this.rest.set(x.pos, i * 3); this.parent[i] = x.parent; this.index.set(x.name, i); this.side[i] = x.name.endsWith("L") ? 1 : -1;
      this.kind[i] = /^brow/.test(x.name) ? KIND.brow : wings && /^(arm|fore)/.test(x.name) ? KIND.wing : /^(arm|fore|hand|leg)[LR]/.test(x.name) ? KIND.limb : /^(shin|foot)[LR]/.test(x.name) ? KIND.back : KIND.trunk;
    });
  }
  /** Where a number of a bone lies in a pose. field: 0 to 2 turns, 3 to 5 place, 6 to 8 size. -1 when this figure has no such bone. */
  slot(bone: string, field = 0): number { const i = this.index.get(bone); return i === undefined ? -1 : i * PER + field; }
  /** How many numbers one bone has in a pose. */
  get per(): number { return PER; }
  /** Where the size of the whole figure starts, followed by its lift. */
  get whole(): number { return this.n * PER; }
  neutral(): Float32Array { const p = new Float32Array(this.size); for (let i = 0; i < this.n; i++) p.fill(1, i * PER + 6, i * PER + 9); p.fill(1, this.whole, this.whole + 3); return p; }
  /** Joints that this figure lacks are left out, so several bodies share a pose. `base`: what the pose changes. */
  pose(pose: Pose, base?: Float32Array): Float32Array {
    const out = base ? base.slice() : this.neutral();
    for (const key in pose) {
      const v = pose[key]; if (key === "size") { out.set(v, this.whole); continue; } if (key === "at") { out.set(v, this.whole + 3); continue; }
      const [joint, what] = key.split(" "), field = what === "at" ? 3 : what === "size" ? 6 : 0, names = BOTH[joint] ? [`${BOTH[joint]}L`, `${BOTH[joint]}R`] : [joint];
      for (const name of names) { const s = this.slot(name, field); if (s >= 0) out.set(v, s); }
    }
    return out;
  }
  clip(c: Clip): Ready { return { times: c.keys.map((k) => k[0]), poses: c.keys.map((k) => this.pose(k[1])), loop: c.loop ?? 0 }; }

  /** Writes the bones of a pose as rows of 3 x 4, ready for the pose picture. */
  solve(p: Float32Array, out: Float32Array, at: number): void {
    const { rest, parent, kind, side, world: w } = this;
    for (let i = 0; i < this.n; i++) {
      const o = i * PER, s = side[i], up = parent[i], j = i * 12, k = kind[i]; let a = p[o] * RAD, b = p[o + 1] * RAD, c = p[o + 2] * RAD, x = p[o + 3], y = p[o + 4], z = p[o + 5];
      if (k === KIND.brow) { y += p[o] * 0.01; c = -s * b; a = p[o + 2] * RAD; b = 0; } else if (k === KIND.limb) { a = -a; b *= s; c *= s; } else if (k === KIND.back) { b *= s; c *= s; }
      x += rest[i * 3]; y += rest[i * 3 + 1]; z += rest[i * 3 + 2];
      if (up >= 0) { x -= rest[up * 3]; y -= rest[up * 3 + 1]; z -= rest[up * 3 + 2]; }
      let m0, m1, m2, m3, m4, m5, m6, m7, m8;
      if (k === KIND.limb || k === KIND.back) {
        const cx = Math.cos(a), sx = Math.sin(a), cz = Math.cos(b), sz = Math.sin(b), cy = Math.cos(c), sy = Math.sin(c);
        m0 = cz * cy; m1 = -sz; m2 = cz * sy; m3 = cx * sz * cy + sx * sy; m4 = cx * cz; m5 = cx * sz * sy - sx * cy; m6 = sx * sz * cy - cx * sy; m7 = sx * cz; m8 = sx * sz * sy + cx * cy;
      } else if (k === KIND.wing) {
        const cz = Math.cos(a), sz = Math.sin(a) * s, cy = Math.cos(b), sy = -Math.sin(b) * s, cx = Math.cos(c), sx = Math.sin(c);
        m0 = cz * cy; m1 = cz * sy * sx - sz * cx; m2 = cz * sy * cx + sz * sx; m3 = sz * cy; m4 = sz * sy * sx + cz * cx; m5 = sz * sy * cx - cz * sx; m6 = -sy; m7 = cy * sx; m8 = cy * cx;
      } else {
        const cx = Math.cos(a), sx = Math.sin(a), cy = Math.cos(b), sy = Math.sin(b), cz = Math.cos(c), sz = Math.sin(c);
        m0 = cy * cz + sy * sx * sz; m1 = -cy * sz + sy * sx * cz; m2 = sy * cx; m3 = cx * sz; m4 = cx * cz; m5 = -sx; m6 = -sy * cz + cy * sx * sz; m7 = sy * sz + cy * sx * cz; m8 = cy * cx;
      }
      const u = p[o + 6], v = p[o + 7], t = p[o + 8]; m0 *= u; m3 *= u; m6 *= u; m1 *= v; m4 *= v; m7 *= v; m2 *= t; m5 *= t; m8 *= t;
      if (up < 0) { w[j] = m0; w[j + 1] = m1; w[j + 2] = m2; w[j + 3] = x; w[j + 4] = m3; w[j + 5] = m4; w[j + 6] = m5; w[j + 7] = y; w[j + 8] = m6; w[j + 9] = m7; w[j + 10] = m8; w[j + 11] = z; }
      else for (let r = 0; r < 3; r++) {
        const q = up * 12 + r * 4, A = w[q], B = w[q + 1], C = w[q + 2], e = j + r * 4;
        w[e] = A * m0 + B * m3 + C * m6; w[e + 1] = A * m1 + B * m4 + C * m7; w[e + 2] = A * m2 + B * m5 + C * m8; w[e + 3] = A * x + B * y + C * z + w[q + 3];
      }
      const X = rest[i * 3], Y = rest[i * 3 + 1], Z = rest[i * 3 + 2];
      for (let r = 0; r < 3; r++) { const e = j + r * 4, f = at + j + r * 4; out[f] = w[e]; out[f + 1] = w[e + 1]; out[f + 2] = w[e + 2]; out[f + 3] = w[e + 3] - w[e] * X - w[e + 1] * Y - w[e + 2] * Z; }
    }
  }
  /** Middle between the two palms of the pose that was solved last. */
  palms(out: number[]): void {
    const w = this.world, l = this.index.get("handL")! * 12, r = this.index.get("handR")! * 12;
    for (let k = 0; k < 3; k++) out[k] = (w[l + k * 4 + 3] + w[r + k * 4 + 3]) / 2 - (w[l + k * 4 + 1] + w[r + k * 4 + 1]) * 0.03;
  }
}

export function mix(a: Float32Array, b: Float32Array, k: number, out: Float32Array): void { for (let i = 0; i < out.length; i++) out[i] = a[i] + (b[i] - a[i]) * k; }

/** The pose of a clip at a moment. */
export function sample(c: Ready, t: number, out: Float32Array): void {
  const { times, poses, loop } = c, last = times.length - 1;
  if (loop) t = ((t % loop) + loop) % loop;
  let i = last; while (i > 0 && times[i] > t) i--;
  if (i === last && !loop) { out.set(poses[last]); return; }
  const next = i === last ? 0 : i + 1, end = i === last ? loop : times[next], k = Math.min(1, Math.max(0, (t - times[i]) / Math.max(1e-6, end - times[i])));
  mix(poses[i], poses[next], k * k * (3 - 2 * k), out);
}
export type ReadyClip = Ready;

/** A place in the world as three rows of 3 x 4: turned by yaw, then lean, then tip, and sized before that. */
export function place(out: Float32Array, x: number, y: number, z: number, yaw: number, lean: number, tip: number, sx: number, sy: number, sz: number): void {
  const cx = Math.cos(lean), kx = Math.sin(lean), cy = Math.cos(yaw), ky = Math.sin(yaw), cz = Math.cos(tip), kz = Math.sin(tip);
  out[0] = (cy * cz + ky * kx * kz) * sx; out[1] = (-cy * kz + ky * kx * cz) * sy; out[2] = ky * cx * sz; out[3] = x;
  out[4] = cx * kz * sx; out[5] = cx * cz * sy; out[6] = -kx * sz; out[7] = y;
  out[8] = (-ky * cz + cy * kx * kz) * sx; out[9] = (ky * kz + cy * kx * cz) * sy; out[10] = cy * cx * sz; out[11] = z;
}
/** Moves a place so that the point (0, h, 0) of the model lies where its feet were. */
export function centre(out: Float32Array, h: number): void { out[3] -= out[1] * h; out[7] -= out[5] * h; out[11] -= out[9] * h; }
