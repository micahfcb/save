/** Small things of clay: ball, bomb, stars, crumbs, sprinkles, dust, arrows. Each shape is one draw call with many copies. */
import { Group, type ShaderMaterial, type Texture } from "three";
import type { Tier } from "../../contract.ts";
import { loadClay } from "../cast/clay.ts";
import { loadModels, type Model } from "../cast/pack.ts";
import { clayFigures, Copies, paint, PosePicture, type Colors } from "../cast/rig.ts";
import { place } from "../cast/skeleton.ts";
import { loadPicture, TIERS } from "../kit.ts";

export type Shape = "ball" | "bomb" | "star" | "splat" | "hand" | "arrow" | "dash" | "rod" | "chunk" | "puff";
const MOST: Record<Shape, number> = { ball: 48, bomb: 4, star: 14, splat: 8, hand: 2, arrow: 40, dash: 48, rod: 150, chunk: 80, puff: 80 };
/** One clay for the whole thing, or colors for its parts. */
const all = (c: string): Colors => Object.fromEntries(["main", "white", "dark", "accent", "trim", "cape", "lining", "third", "skin"].map((k) => [k, c]));
const CLAY = {
  own: { white: "#f7efdf", dark: "#2b2733", accent: "#ff8fbb", trim: "#f8c42c", cape: "#e23a4e", lining: "#2f7de0", third: "#35b8b0", skin: "#c98f63", main: "#e8e0d0" } as Colors,
  gold: all("#ffc62e"), cream: all("#f7ecd6"), pink: all("#ff8fbb"), red: all("#e2413c"), blue: all("#2f86e0"), mint: all("#3cc4b4"), orange: all("#f58a2c"), dust: all("#a5958c"), brick: all("#c4785c"), plum: all("#6b4a80"), silver: all("#c4ccdc"), dark: all("#2b2733"),
};
export type Clay = keyof typeof CLAY;
const NAMES = Object.keys(CLAY) as Clay[];
/** The colors of sprinkles. */
export const SPRINKLES: Clay[] = ["red", "gold", "mint", "cream", "blue", "pink"];

let files: Promise<{ models: Map<string, Model>; relief: Texture }> | undefined;
const load = () => (files ??= Promise.all([loadModels("things"), loadPicture("models/cast/things.webp", "mid", false), loadClay()]).then(([models, relief]) => ({ models, relief })).catch((e) => { files = undefined; throw e; }));

/** What a flying bit does. */
export type Throw = { shape: Shape; clay: Clay; size: number; life: number; /** Stretch along its own length. */ long?: number; gravity?: number; spin?: number; /** Slows down, per second. */ drag?: number; /** Stays on the ground. */ lands?: boolean; delay?: number; /** Turns its flat face to the eye. */ faces?: boolean; yaw?: number; lean?: number; tip?: number };
const POOL = 260;

export class Bits {
  readonly root = new Group(); private copies = new Map<Shape, Copies>(); private picture: PosePicture | undefined; private material: ShaderMaterial | undefined; private m = new Float32Array(12); private next = 0; amount = 1;
  /** Yaw and height angle toward the eye, for flat things. */
  eye = 0; lift = 0;
  private flying = Array.from({ length: POOL }, () => ({ on: false, what: null as unknown as Throw, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, a: 0, b: 0, c: 0, sa: 0, sb: 0 }));

  async prepare(tier: Tier): Promise<void> {
    const { models, relief } = await load(), identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; this.amount = TIERS[tier].amount; this.picture = new PosePicture(NAMES.length); this.material = clayFigures(this.picture.texture, relief, { rim: 0.8 });
    NAMES.forEach((n, i) => { this.picture!.data.set(identity, this.picture!.bones(i)); const c = paint(CLAY[n]); this.picture!.colors(i, c); this.picture!.colors(i, c, true); this.picture!.face(i, 0, 0, 0, 0, 0.5, 0, 1); this.picture!.extra(i, 0, n === "own" ? 0.02 : 0.1, 0); });
    this.m.set([0.001, 0, 0, 0, 0, 0.001, 0, -9, 0, 0, 0.001, 0]);
    for (const s of Object.keys(MOST) as Shape[]) { const model = models.get(s)!, c = new Copies(tier === "high" || s === "hand" || s === "star" ? model.near : model.far, this.material, MOST[s]); c.add(0, this.m); c.done(); this.copies.set(s, c); this.root.add(c.mesh); }
  }
  clear(): void { for (const c of this.copies.values()) c.clear(); }
  /** Puts a thing into this frame only. */
  put(shape: Shape, clay: Clay, x: number, y: number, z: number, yaw = 0, lean = 0, tip = 0, sx = 1, sy = sx, sz = sx): void { const c = this.copies.get(shape)!; if (c.count >= MOST[shape]) return; place(this.m, x, y, z, yaw, lean, tip, sx, sy, sz); c.add(NAMES.indexOf(clay), this.m); }
  /**
   * A gold arrow that points down at a place. It turns its front to the eye, because the side that it lies on is left out of the model.
   * A larger, thinner copy of dark clay behind it is the outline. Both are copies of one shape, so it costs no draw call.
   */
  pointer(x: number, y: number, z: number, size: number): void {
    this.put("arrow", "gold", x, y, z, this.eye + Math.PI, -Math.PI / 2, 0, size, size * 2.9, size); this.put("arrow", "dark", x, y, z, this.eye + Math.PI, -Math.PI / 2, 0, size * 1.3, size * 1.2, size * 1.26);
  }
  /** The same arrow, `far` from a place, that points away from it to the way (dx, dz) on the ground, as the eye sees it: up is ahead, down is behind the player. */
  compass(x: number, y: number, z: number, dx: number, dz: number, far: number, size: number): void {
    const s = Math.sin(this.eye), c = Math.cos(this.eye), sp = Math.sin(this.lift), cp = Math.cos(this.lift), right = dx * c - dz * s, up = -(dx * s + dz * c), l = Math.hypot(right, up) || 1, u = right / l, v = up / l;
    // Its tip lies at -z of the model and its front at +y, so it looks back along the way and rolls until its front meets the eye.
    const wx = c * u - s * sp * v, wy = cp * v, wz = -s * u - c * sp * v, yaw = Math.atan2(-wx, -wz), lean = Math.asin(Math.max(-1, Math.min(1, wy))), ky = Math.sin(yaw), cy = Math.cos(yaw), kx = Math.sin(lean), cx = Math.cos(lean), ex = s * cp, ez = c * cp, tip = Math.atan2(-(ex * cy - ez * ky), ex * ky * kx + sp * cx + ez * cy * kx), px = x + wx * far, py = y + wy * far, pz = z + wz * far;
    this.put("arrow", "gold", px, py, pz, yaw, lean, tip, size, size * 2.9, size); this.put("arrow", "dark", px - ex * 0.04, py - sp * 0.04, pz - ez * 0.04, yaw, lean, tip, size * 1.3, size * 1.2, size * 1.26);
  }
  /** Lets a thing fly. The oldest one makes room when there are too many. */
  toss(what: Throw, x: number, y: number, z: number, vx: number, vy: number, vz: number): void {
    const f = this.flying[this.next]; this.next = (this.next + 1) % POOL; f.on = true; f.what = what; f.x = x; f.y = y; f.z = z; f.vx = vx; f.vy = vy; f.vz = vz; f.t = -(what.delay ?? 0); const s = what.spin ?? 6; f.a = what.yaw ?? Math.random() * 6.3; f.b = what.lean ?? (s ? Math.random() * 6.3 : 0); f.c = what.tip ?? 0; f.sa = (Math.random() - 0.5) * 2 * s; f.sb = (Math.random() - 0.5) * 2 * s;
  }
  frame(dt: number): void {
    for (const f of this.flying) {
      if (!f.on) continue; const w = f.what; f.t += dt; if (f.t < 0) continue; if (f.t > w.life) { f.on = false; continue; }
      const slow = Math.exp(-(w.drag ?? 0) * dt); f.vx *= slow; f.vz *= slow; f.vy = f.vy * slow - (w.gravity ?? 0) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.a += f.sa * dt; f.b += f.sb * dt;
      if (w.gravity && f.y < w.size * 0.3) { f.y = w.size * 0.3; if (w.lands && Math.abs(f.vy) < 2) { f.vx = f.vy = f.vz = f.sa = f.sb = 0; f.b = Math.PI / 2; } else { f.vy *= -0.38; f.vx *= 0.55; f.vz *= 0.55; f.sa *= 0.5; f.sb *= 0.5; } }
      // Turns in held steps, like a filmed thing. It pops in and shrinks away, and never fades.
      const k = f.t / w.life, size = w.size * Math.min(1, 0.45 + f.t * 11) * (k > 0.62 ? 1 - ((k - 0.62) / 0.38) ** 2 : 1), h = 0.6, a = w.faces ? this.eye : w.spin === 0 ? f.a : Math.round(f.a / h) * h, b = w.faces ? -this.lift : w.spin === 0 ? f.b : Math.round(f.b / h) * h; this.put(w.shape, w.clay, f.x, f.y, f.z, a, b, w.faces ? f.c + f.sa * 0.02 : f.c, size, size * (w.long ?? 1), size);
    }
  }
  /** A flat ray that leaves (x, y, z) at the angle a, as the eye sees it. from: how far away it starts. */
  ray(what: Throw, x: number, y: number, z: number, a: number, from: number, speed: number): void {
    const s = Math.sin(this.eye), c = Math.cos(this.eye), sp = Math.sin(this.lift), cp = Math.cos(this.lift), u = Math.sin(a), v = Math.cos(a), dx = c * u - s * sp * v, dy = cp * v, dz = -s * u - c * sp * v;
    // The ray looks along its way, and rolls until its flat side meets the eye.
    const yaw = Math.atan2(dx, dz), lean = -Math.asin(Math.max(-1, Math.min(1, dy))), ky = Math.sin(yaw), cy = Math.cos(yaw), kx = Math.sin(lean), cx = Math.cos(lean), ex = s * cp, ez = c * cp, tip = Math.atan2(-(ex * cy - ez * ky), ex * ky * kx + sp * cx + ez * cy * kx);
    this.toss(what, x + dx * from, y + dy * from, z + dz * from, dx * speed, dy * speed, dz * speed); const f = this.flying[(this.next + POOL - 1) % POOL]; f.a = yaw; f.b = lean; f.c = tip;
  }
  /** Takes everything out of the air. */
  empty(): void { for (const f of this.flying) f.on = false; }
  done(): void { for (const c of this.copies.values()) c.done(); }
  dispose(): void { for (const c of this.copies.values()) c.dispose(); this.copies.clear(); this.material?.dispose(); this.picture?.texture.dispose(); this.picture = undefined; this.root.clear(); this.empty(); }
}
