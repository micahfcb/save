/**
 * All lava outside of the robot, in two draw calls with a fixed number of balls each.
 * Lumps: the nine `parts` of the boss (the shot, three high balls, one lump for each wall of card), and the dark spots on the ground.
 * Drops: the tails of the balls, and splashes that fall, lie flat and cool.
 * `cool` 0 is bright goo, 1 is a dark lump with warm cracks that can be kicked.
 */
import { BufferAttribute, DynamicDrawUsage, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4 } from "three";
import type { Boss, V3 } from "../../../contract.ts";
import { lavaMaterial } from "./tin.ts";

const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** Radius of the shot, of a high ball, and of a lump on a wall or on its way back. The rules use the same. */
const SHOT = 0.5, HIGH = 0.42, LUMP = 0.56, SPOTS = 5;
const PARTS = ["shot", "high1", "high2", "high3", "lump1", "lump2", "lump3", "lump4", "lump5"], AIR = new Set(["fly", "back"]);

class Balls {
  readonly mesh: InstancedMesh; private m = new Matrix4(); private state: InstancedBufferAttribute;
  /** `lumpy`: how uneven the ball is. */
  constructor(readonly most: number, fine: number, lumpy: number, uHeat: { value: number }, name: string) {
    const g = new IcosahedronGeometry(1, fine), p = g.getAttribute("position"), n = new Float32Array(p.array);
    for (let i = 0; i < p.count; i++) { const x = n[i * 3], y = n[i * 3 + 1], z = n[i * 3 + 2], k = 1 + lumpy * (0.6 * Math.sin(x * 3.1 + 1.3 * Math.sin(y * 2.3)) + 0.5 * Math.sin(z * 3.7 + y * 2.1 + 1) + 0.3 * Math.sin(x * 6.1 - z * 5.3)); p.setXYZ(i, x * k, y * k, z * k); }
    g.setAttribute("normal", new BufferAttribute(n, 3)); this.state = new InstancedBufferAttribute(new Float32Array(most * 2), 2); this.state.setUsage(DynamicDrawUsage); g.setAttribute("aCool", this.state); for (let i = 0; i < most; i++) this.state.setY(i, (i * 1.7) % 9);
    this.mesh = new InstancedMesh(g, lavaMaterial(uHeat), most); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.name = name; for (let i = 0; i < most; i++) this.hide(i);
  }
  hide(i: number): void { this.m.makeScale(0, 0, 0); this.m.elements[13] = -9; this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; }
  /** Rolled forward by `roll`, then stretched by three sizes, then turned by yaw. */
  put(i: number, x: number, y: number, z: number, yaw: number, roll: number, sx: number, sy: number, sz: number, cool: number): void {
    const c = Math.cos(yaw), s = Math.sin(yaw), a = Math.cos(roll), b = Math.sin(roll);
    this.m.set(c * sx, s * sz * b, s * sz * a, x, 0, sy * a, -sy * b, y, -s * sx, c * sz * b, c * sz * a, z, 0, 0, 0, 1); this.mesh.setMatrixAt(i, this.m); this.mesh.instanceMatrix.needsUpdate = true; this.state.setX(i, cool); this.state.needsUpdate = true;
  }
  get triangles(): number { return (this.mesh.geometry.getAttribute("position").count / 3) * this.most; }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as { dispose(): void }).dispose(); this.mesh.dispose(); }
}

type Track = { act: string; x: number; y: number; z: number; dx: number; dy: number; dz: number; yaw: number; roll: number; /** Seconds in this act. */ t: number };
type Drop = { on: boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; t: number; life: number; cool: number; flat: number };

export class Lava {
  readonly lumps: Balls; readonly drops: Balls; private tracks: Track[]; private spots = Array.from({ length: SPOTS }, () => ({ x: 0, z: 0, r: 0, t: 99 })); private spot = 0; private flying: Drop[]; private next = 0; private tail: number[]; private stuck = false;
  constructor(low: boolean, uHeat: { value: number }) {
    // The last tail is for the lump that flies back.
    this.tail = low ? [5, 2, 2, 2, 3] : [8, 3, 3, 3, 5]; const tails = this.tail.reduce((a, b) => a + b), loose = low ? 9 : 20;
    this.lumps = new Balls(PARTS.length + SPOTS, low ? 2 : 4, 0.06, uHeat, "lumps"); this.drops = new Balls(tails + loose, 1, 0, uHeat, "drops");
    this.tracks = PARTS.map(() => ({ act: "none", x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, yaw: 0, roll: 0, t: 0 }));
    this.flying = Array.from({ length: loose }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, life: 0, cool: 0, flat: 0 }));
  }
  get triangles(): number { return this.lumps.triangles + this.drops.triangles; }

  private drop(x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number, cool: number): void { const d = this.flying[this.next++ % this.flying.length]; d.on = true; d.x = x; d.y = y; d.z = z; d.vx = vx; d.vy = vy; d.vz = vz; d.r = r; d.t = 0; d.life = 1.1 + (this.next % 5) * 0.16; d.cool = cool; d.flat = 0; }
  /** A crown of drops. */
  private splash(x: number, y: number, z: number, n: number, out: number, up: number, r: number, cool: number): void { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + this.next * 0.7, k = 0.65 + ((this.next * 37) % 17) / 26; this.drop(x + Math.sin(a) * 0.2, y, z + Math.cos(a) * 0.2, Math.sin(a) * out * k, up * (0.7 + ((this.next * 53) % 13) / 22), Math.cos(a) * out * k, r * (0.6 + ((this.next * 29) % 11) / 14), cool); } }
  private puddle(x: number, z: number, r: number): void { const s = this.spots[this.spot++ % SPOTS]; s.x = x; s.z = z; s.r = r; s.t = 0; }
  /** A ball is where it was going to. */
  private landed(t: Track, i: number): void {
    if (t.act === "back") { this.splash(t.x, t.y, t.z, 8, 3.2, 4.5, 0.17, 1); return; }
    this.splash(t.x, Math.max(0.15, t.y), t.z, i ? 5 : 7, 2.8, 4.2, 0.15, 0); if (i || !this.stuck) this.puddle(t.x, t.z, i ? 0.72 : 0.9);
  }

  /** `steps`: how many steps of the rules have passed. `back`: how far this picture lies behind the last one, in steps. */
  frame(dt: number, b: Boss | null, steps: number, back: number, time: number): void {
    const beat = Math.floor(time * 12) / 12; let spark = false; this.stuck = false; for (let i = 4; i < PARTS.length; i++) if (b?.parts?.[i]?.act === "hot" && this.tracks[i].act !== "hot") this.stuck = true;
    let slot = 0; for (let i = 0; i < PARTS.length; i++) {
      const t = this.tracks[i], p = b?.parts?.[i], act = !p || p.act === "wait" ? "none" : p.act, from = slot; if (i < 4) slot += this.tail[i];
      if (act !== t.act) {
        if (b && AIR.has(t.act)) this.landed(t, i); if (p && act === "fly") this.splash(p.pos[0], p.pos[1], p.pos[2], i ? 3 : 5, i ? 1.6 : 2.4, i ? 5 : 2.5, 0.12, 0); if (act === "burnt") this.splash(t.x, t.y, t.z, 6, 2.6, 4, 0.13, 0);
        t.act = act; t.t = 0; if (act !== "ready" && act !== "back") t.roll = 0; t.dx = t.dy = t.dz = 0; if (p) { t.x = p.pos[0]; t.y = p.pos[1]; t.z = p.pos[2]; }
      } else if (p && act !== "none" && steps > 0) { t.dx = (p.pos[0] - t.x) / steps; t.dy = (p.pos[1] - t.y) / steps; t.dz = (p.pos[2] - t.z) / steps; t.x = p.pos[0]; t.y = p.pos[1]; t.z = p.pos[2]; }
      t.t += dt; const flat = Math.hypot(t.dx, t.dz), speed = Math.hypot(flat, t.dy); if (flat > 0.002) t.yaw = Math.atan2(t.dx, t.dz); const x = t.x - t.dx * back, y = t.y - t.dy * back, z = t.z - t.dz * back;

      if (act === "hot" || act === "ready") {
        // It lands flat like a pancake, swells into a ball, and gives a hop when it is ready for a kick. Then it breathes.
        const ready = act === "ready", wide = ready ? 1 : 1 + 0.35 * Math.exp(-7 * t.t) * Math.cos(t.t * 21), hop = ready ? 0.22 * Math.exp(-6 * t.t) * Math.cos(t.t * 20) + 0.03 * Math.sin(t.t * 5) : 0, s = LUMP * (!ready && t.t < 0.07 ? 0.7 : 1) * (1 + hop);
        this.lumps.put(i, x, y, z, 0, i * 1.1, s * wide, s * (2 - wide) * 0.98, s * (ready ? 1 : 0.6 + 0.4 * Math.min(1, t.t * 5)), ready ? 1 : clamp(p!.t / Math.max(0.1, p!.dur), 0, 1) * 0.92);
      } else if (act === "burnt" && t.t < 0.7) { const k = 1 - t.t / 0.7; this.lumps.put(i, x, y - t.t * t.t, z, 0, i * 1.1, LUMP * Math.sqrt(k) * (1.05 + 0.3 * t.t), LUMP * k, LUMP * Math.sqrt(k), Math.max(0, 0.6 - t.t * 3)); }
      else if (act === "back") {
        t.roll += (flat * 60 * dt) / LUMP; this.lumps.put(i, x, y, z, t.yaw, t.roll, LUMP, LUMP * 0.98, LUMP, 1); if (spark) continue; spark = true;
        // Kicked hard it leaves sparks. A lump that only rolls does not.
        const at = this.drops.most - this.flying.length - this.tail[4]; for (let k = 0; k < this.tail[4]; k++) { const d = 3 + k * 2.4; if (speed < 0.12 || t.t < d / 60) { this.drops.hide(at + k); continue; } const r = 0.15 * (1 - k / this.tail[4]) * (0.7 + 0.3 * Math.sin(k * 2.3 + beat * 31)), a = k * 2.4 + beat * 9; this.drops.put(at + k, x - t.dx * d + Math.cos(a) * 0.22, y - t.dy * d + Math.sin(a) * 0.22, z - t.dz * d, t.yaw, 0, r, r, r * 1.5, 0); }
      } else if (act === "fly") {
        // It wobbles like a drop of water, and gets long where it flies to.
        const r = (i ? HIGH : SHOT) * Math.min(1, 0.55 + t.t * 6), long = clamp(1 + speed * 0.7, 1, 1.3), wob = 0.06 * Math.sin(beat * 40 + i), climb = speed > 0.001 && i ? Math.abs(t.dy) / speed : 0; this.lumps.put(i, x, y, z, t.yaw, 0, r * (1 - wob), r * (1 + (long - 1) * climb) * (1 + wob), r * (1 + (long - 1) * (1 - climb)), 0);
        for (let k = 0; k < this.tail[i]; k++) { const d = (i ? 3.2 : 2.6) * (k + 1); if (t.t < d / 60) { this.drops.hide(from + k); continue; } const e = r * 0.62 * Math.exp(-k * (i ? 0.45 : 0.22)) * (0.8 + 0.2 * Math.sin(k * 2.3)), a = k * 2.4 + i; this.drops.put(from + k, x - t.dx * d + Math.cos(a) * 0.05 * k, y - t.dy * d + Math.sin(a) * 0.05 * k - 0.004 * k * k, z - t.dz * d, t.yaw, 0, e, e * (1 + 0.4 * climb), e * (1.4 - 0.4 * climb), 0); }
        continue;
      } else this.lumps.hide(i);
      if (i < 4) for (let k = 0; k < this.tail[i]; k++) this.drops.hide(from + k);
    }
    if (!spark) for (let k = 0; k < this.tail[4]; k++) this.drops.hide(slot + k); slot += this.tail[4];

    for (let i = 0; i < this.flying.length; i++) {
      const d = this.flying[i]; if (!d.on) continue; d.t += dt; if (d.t > d.life) { d.on = false; this.drops.hide(slot + i); continue; }
      if (d.flat) d.flat = Math.min(1, d.flat + dt * 9); else { d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0.04 && d.vy < 0) { d.y = 0.025; d.flat = 0.01; } }
      const r = d.r * Math.min(1, (d.life - d.t) / 0.25), f = d.flat, cool = Math.max(d.cool, f ? clamp((d.t - 0.5) / 0.6, 0, 1) : 0); this.drops.put(slot + i, d.x, d.y, d.z, i * 2.4, d.cool * d.t * 9 * (1 - f), r * (1 + f * 0.7), f ? Math.max(0.03, r * (1 - f)) : r * 1.15, r * (1 + f * 0.4), cool);
    }
    for (let i = 0; i < SPOTS; i++) {
      const s = this.spots[i], n = PARTS.length + i; s.t += dt; if (s.t > 7) { this.lumps.hide(n); continue; }
      const k = s.r * (1 - 0.7 * Math.exp(-s.t * 14)) * (1 + 0.14 * Math.exp(-s.t * 5) * Math.sin(s.t * 24)) * clamp(7 - s.t, 0, 1); this.lumps.put(n, s.x, 0.015, s.z, i * 1.9, 0, k * 1.15, 0.07, k * 0.95, clamp((s.t - 0.25) / 1.1, 0, 1));
    }
  }
  /** What he looks at in the entrance: the shot, or his lump. */
  look(b: Boss): V3 | null { for (const p of b.parts ?? []) if (p.act === "fly" || p.act === "hot" || p.act === "ready" || p.act === "back") return p.pos; return null; }
  dispose(): void { this.lumps.dispose(); this.drops.dispose(); }
}
