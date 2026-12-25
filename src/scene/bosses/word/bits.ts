/**
 * Small solid bits that fly, fall and lie: ink of the Word, scraps of the Pitch. One draw call and a fixed number. No see-through layers.
 * Kinds: a drop gets long while it falls and becomes a flat blot on the ground. A scrap tumbles and glides. A star circles over somebody dizzy.
 */
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedMesh, Matrix4, type ShaderMaterial, Vector3 } from "three";
import { clay } from "../../cast/clay.ts";

type Bit = { on: boolean; kind: 0 | 1; x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; t: number; life: number; spin: number; turn: number; flat: number };
const HELD = 1 / 12;

/** A drop with 5 rows of 7, round below and pointed above. `sheet`: a scrap of paper with one fold instead. */
function shape(sheet: boolean): BufferGeometry {
  const g = new BufferGeometry();
  if (sheet) { const p = new Float32Array([-1, 0, -0.6, 0, 0.3, -0.7, 0, 0.3, 0.6, -1, 0, 0.7, 0, 0.3, -0.7, 1, 0, -0.5, 1, 0, 0.6, 0, 0.3, 0.6]); g.setAttribute("position", new BufferAttribute(p, 3)); g.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]); }
  else {
    const n = 8, rows: [number, number][] = [[0, -1], [0.72, -0.72], [1, -0.1], [0.68, 0.55], [0.26, 1.05], [0, 1.4]], p: number[] = [], f: number[] = [];
    for (const [r, y] of rows) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.push(Math.sin(a) * r, y, Math.cos(a) * r); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); if (j) f.push(a, b, a + n); if (j < rows.length - 2) f.push(b, b + n, a + n); }
    g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(f);
  }
  g.setAttribute("uv", new BufferAttribute(new Float32Array((g.getAttribute("position").count) * 2), 2)); g.computeVertexNormals(); return g;
}

export class Bits {
  readonly mesh: InstancedMesh; private list: Bit[]; private next = 0; private material: ShaderMaterial; private m = new Matrix4(); private x = new Vector3(); private y = new Vector3(); private z = new Vector3(); private clock = 0; private busy = false; private colors: Color[];
  /** `pins`: so many more that somebody else puts into place in every frame. */
  constructor(most: number, colors: string[], sheet: boolean, gloss: number, private pins = 0) {
    this.material = clay({ grain: "box", grainScale: 0.5, gloss, rim: 0.5, side: sheet ? 2 : 0 }); this.colors = colors.map((c) => new Color(c)); this.mesh = new InstancedMesh(shape(sheet), this.material, most + pins); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.name = "bits";
    this.list = Array.from({ length: most }, () => ({ on: false, kind: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, life: 0, spin: 0, turn: 0, flat: 0 })); for (let i = 0; i < most + pins; i++) { this.mesh.setColorAt(i, this.colors[i < most ? 0 : colors.length - 1]); this.hide(i); }
  }
  /** Puts pin k on the ground or into the air: turned by yaw, with three sizes. Size 0 hides it. */
  pin(k: number, x: number, y: number, z: number, yaw: number, sx: number, sy: number, sz: number, color: number): void {
    const i = this.list.length + k, c = Math.cos(yaw), s = Math.sin(yaw); if (k >= this.pins) return; this.m.set(c * sx, 0, s * sz, x, 0, sy, 0, y, -s * sx, 0, c * sz, z, 0, 0, 0, 1); this.mesh.setMatrixAt(i, this.m); this.mesh.setColorAt(i, this.colors[color]); this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor!.needsUpdate = true;
  }
  private hide(i: number): void { this.m.makeScale(0, 0, 0); this.m.elements[13] = -9; this.mesh.setMatrixAt(i, this.m); }
  /** kind 0: a drop that becomes a blot. 1: a scrap that tumbles. */
  throw(kind: 0 | 1, x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number, life: number, color: number): void {
    const i = this.next++ % this.list.length, b = this.list[i]; b.on = true; b.kind = kind; b.x = x; b.y = y; b.z = z; b.vx = vx; b.vy = vy; b.vz = vz; b.r = r; b.t = 0; b.life = life; b.flat = 0; b.turn = i * 2.4; b.spin = 5 + ((i * 7) % 9); this.mesh.setColorAt(i, this.colors[color % this.colors.length]); this.mesh.instanceColor!.needsUpdate = true; this.busy = true;
  }
  /** A ring of them, out and up from a place. */
  burst(kind: 0 | 1, x: number, y: number, z: number, n: number, out: number, up: number, r: number, life: number, colors = 1): void {
    for (let i = 0; i < n; i++) { const k = this.next, a = (i / n) * Math.PI * 2 + (k % 5) * 0.4, s = 0.65 + ((k * 37) % 17) / 24; this.throw(kind, x + Math.sin(a) * 0.3, y, z + Math.cos(a) * 0.3, Math.sin(a) * out * s, up * (0.7 + ((k * 53) % 13) / 20), Math.cos(a) * out * s, r * (0.6 + ((k * 29) % 11) / 12), life * (0.8 + ((k * 31) % 7) / 16), k % colors); }
  }
  /** Travel is smooth. Turning and squashing jump twelve times a second, like everything that is animated by hand. */
  frame(dt: number): void {
    if (!this.busy) return; this.clock += dt; const beat = Math.floor(this.clock / HELD) * HELD; this.busy = false;
    for (let i = 0; i < this.list.length; i++) {
      const b = this.list[i]; if (!b.on) continue; b.t += dt; if (b.t > b.life) { b.on = false; this.hide(i); this.busy = true; continue; } this.busy = true; const end = Math.min(1, (b.life - b.t) / 0.25);
      if (b.y > 0.03 || b.vy > 0) { const drag = b.kind ? 1 - 2.6 * dt : 1 - 0.4 * dt; b.vx *= drag; b.vz *= drag; b.vy = b.kind ? Math.max(b.vy * (1 - 1.2 * dt) - 9 * dt, -2.2) : b.vy - 20 * dt; b.x += b.vx * dt; b.y = Math.max(0.03, b.y + b.vy * dt); b.z += b.vz * dt; if (b.y <= 0.03) { b.vy = 0; b.flat = 1e-4; } }
      else if (b.flat) b.flat = Math.min(1, b.flat + dt * 9);
      const r = b.r * end;
      if (b.kind) { const a = b.flat ? b.turn : b.turn + beat * b.spin, tilt = b.flat ? 0 : 0.5 + Math.sin(beat * b.spin * 0.7) * 0.9, c = Math.cos(a), s = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt); this.x.set(c * r, 0, -s * r); this.y.set(s * st * r, ct * r, c * st * r); this.z.set(s * ct * r, -st * r, c * ct * r); }
      else if (b.flat) { const w = r * (1.2 + b.flat * 0.9), a = b.turn, long = 1 + 0.35 * Math.sin(i * 3.1); this.x.set(Math.cos(a) * w * long, 0, -Math.sin(a) * w * long); this.y.set(0, 0.022, 0); this.z.set(Math.sin(a) * w, 0, Math.cos(a) * w); }
      else { const v = Math.hypot(b.vx, b.vy, b.vz) + 1e-3, long = 1 + Math.min(1.1, v * 0.07), thin = 1 / Math.sqrt(long); this.y.set(-b.vx / v, -b.vy / v, -b.vz / v); this.x.set(this.y.y, -this.y.x, 0); if (this.x.lengthSq() < 0.01) this.x.set(1, 0, 0); this.x.normalize(); this.z.crossVectors(this.x, this.y).normalize(); this.x.multiplyScalar(r * thin); this.z.multiplyScalar(r * thin); this.y.multiplyScalar(r * long); }
      this.m.makeBasis(this.x, this.y, this.z).setPosition(b.x, b.y, b.z); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  /** Triangles of this draw call. */
  get triangles(): number { return (this.mesh.geometry.index!.count / 3) * this.mesh.count; }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.dispose(); this.material.dispose(); }
}
