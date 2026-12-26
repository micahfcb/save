/** Feathers that burst, whirl and glide down: from King Stripes when he loses one, and from the hero's gust. One draw call and a fixed number. */
import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, InstancedMesh, Matrix4, ShaderMaterial, Vector3 } from "three";
import { SHADE, look } from "../../kit.ts";

type Feather = { on: boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; t: number; life: number; turn: number; sway: number };
export const PLUMAGE = ["#f6edd6", "#2a55cc", "#e8a92e", "#8fd4e8"];
/** One feather along y, 2 long: a bent blade with a pointed tip and a quill. */
function shape(): BufferGeometry {
  const g = new BufferGeometry(), n = 7, p: number[] = [], m: number[] = [], f: number[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n, w = 0.36 * Math.sin(Math.min(1, k * 0.96 + 0.05) * Math.PI) ** 0.6 + 0.03 * (1 - k), y = k * 2 - 1, z = 0.35 * k * k; for (const s of [-1, 0, 1]) { p.push(s * w, y, z - (s ? 0.10 : 0)); m.push(s, k); } }
  for (let i = 0; i < n; i++) for (const s of [0, 1]) { const a = i * 3 + s; f.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aMeter", new BufferAttribute(new Float32Array(m), 2)); g.setIndex(f); g.computeVertexNormals(); return g;
}
const VERTEX = /* glsl */ `
attribute vec2 aMeter; varying vec3 vW, vN, vC; varying vec2 vM;
void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; vC = instanceColor; vM = aMeter; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW, vN, vC; varying vec2 vM;
void main() { shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float line = .5 + .5 * sin(vM.y * 80. + abs(vM.x) * 14.), quill = 1. - smoothstep(.05, .12, abs(vM.x)); vec3 c = mix(vC * (.78 + .28 * line), vec3(.92, .88, .78), quill); gl_FragColor = vec4(shadeFinish(c * (shadeLight(vW, n) + uKeyColor * .18), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Feathers {
  readonly mesh: InstancedMesh; private list: Feather[]; private next = 0; private m = new Matrix4(); private x = new Vector3(); private y = new Vector3(); private z = new Vector3(); private busy = false; private colors = PLUMAGE.map((c) => new Color(c));
  /** `whirl`: so many more that turn in a small whirlwind. */
  constructor(most: number, private whirl = 0) {
    const material = new ShaderMaterial({ name: "feathers", side: DoubleSide, uniforms: { ...look }, vertexShader: VERTEX, fragmentShader: FRAGMENT }); this.mesh = new InstancedMesh(shape(), material, most + whirl); this.mesh.instanceMatrix.setUsage(DynamicDrawUsage); this.mesh.frustumCulled = false; this.mesh.name = "feathers";
    this.list = Array.from({ length: most }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, life: 0, turn: 0, sway: 0 })); for (let i = 0; i < most + whirl; i++) { this.mesh.setColorAt(i, this.colors[i < most ? 0 : i % 4]); this.hide(i); }
  }
  private hide(i: number): void { this.m.makeScale(0, 0, 0); this.m.elements[13] = -9; this.mesh.setMatrixAt(i, this.m); }
  throw(x: number, y: number, z: number, vx: number, vy: number, vz: number, r: number, life: number, color: number): void {
    const i = this.next++ % this.list.length, b = this.list[i]; b.on = true; b.x = x; b.y = y; b.z = z; b.vx = vx; b.vy = vy; b.vz = vz; b.r = r; b.t = 0; b.life = life; b.turn = i * 2.4; b.sway = i * 1.7; this.mesh.setColorAt(i, this.colors[color % this.colors.length]); this.mesh.instanceColor!.needsUpdate = true; this.busy = true;
  }
  burst(x: number, y: number, z: number, n: number, out: number, up: number, r: number, life: number): void {
    for (let i = 0; i < n; i++) { const k = this.next, a = (i / n) * Math.PI * 2 + (k % 5) * 0.4, s = 0.6 + ((k * 37) % 17) / 22; this.throw(x + Math.sin(a) * 0.4, y + ((k * 13) % 7) * 0.09, z + Math.cos(a) * 0.4, Math.sin(a) * out * s, up * (0.6 + ((k * 53) % 13) / 18), Math.cos(a) * out * s, r * (0.7 + ((k * 29) % 11) / 14), life * (0.75 + ((k * 31) % 7) / 14), k); }
  }
  /** The whirlwind: at a place on the ground, r wide, k: how much of it is there (0 to 1). */
  wind(x: number, y: number, z: number, r: number, k: number, time: number): void {
    const n = this.list.length; for (let i = 0; i < this.whirl; i++) { const h = (i + 0.5) / this.whirl, a = i * 2.4 + time * (15 - 5 * h), far = r * (0.30 + 0.62 * h) * k, s = 0.40 * k * (0.8 + 0.4 * ((i * 7) % 5) / 5), c = Math.cos(a), t = Math.sin(a); if (k <= 0) { this.hide(n + i); continue; }
      // Each one flies along its circle, tip first, and rolls.
      const roll = time * 9 + i * 1.9, cr = Math.cos(roll), sr = Math.sin(roll); this.y.set(c * s, 0.25 * s, -t * s); this.x.set(t * cr * s, sr * s, c * cr * s); this.z.crossVectors(this.x, this.y).normalize().multiplyScalar(s); this.m.makeBasis(this.x, this.y, this.z).setPosition(x + t * far, y + 0.15 + h * 1.75, z + c * far); this.mesh.setMatrixAt(n + i, this.m); }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  /** They fly off fast, then sway down like real feathers. */
  frame(dt: number): void {
    if (!this.busy) return; this.busy = false; dt = Math.min(dt, 0.05);
    for (let i = 0; i < this.list.length; i++) {
      const b = this.list[i]; if (!b.on) continue; this.busy = true; b.t += dt; if (b.t > b.life) { b.on = false; this.hide(i); continue; } const lies = b.y < 0.08 && b.vy <= 0, drag = Math.exp(-3.2 * dt);
      if (!lies) { b.vx *= drag; b.vz *= drag; b.vy = Math.max((b.vy - 9 * dt) * Math.exp(-1.6 * dt), -1.1); const s = Math.cos(b.t * 3.4 + b.sway) * 0.9; b.x += (b.vx + Math.sin(b.turn) * s) * dt; b.z += (b.vz + Math.cos(b.turn) * s) * dt; b.y = Math.max(0.07, b.y + b.vy * dt); b.turn += dt * (1 + 5 * Math.exp(-b.t * 2)); }
      const r = b.r * Math.min(1, (b.life - b.t) / 0.3, b.t / 0.06), tilt = lies ? 1.5 : 1.15 + 0.7 * Math.sin(b.t * 3.4 + b.sway), c = Math.cos(b.turn), s = Math.sin(b.turn), ct = Math.cos(tilt), st = Math.sin(tilt);
      this.x.set(c * r, 0, -s * r); this.y.set(s * st * r, ct * r, c * st * r); this.z.set(-s * ct * r, st * r, -c * ct * r).negate(); this.m.makeBasis(this.x, this.y, this.z).setPosition(b.x, b.y, b.z); this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  get triangles(): number { return (this.mesh.geometry.index!.count / 3) * this.mesh.count; }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); this.mesh.dispose(); }
}
