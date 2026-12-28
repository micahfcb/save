/** The squadron of the hero: small paper planes that seek bad guys, each with a paper trail that shows its curve. One draw call. */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

const MOST = 6, LONG = 12, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const VERTEX = /* glsl */ `
attribute vec4 aWhat; uniform vec4 uPlane[${MOST}], uTurn[${MOST}], uTrail[${MOST * LONG}]; varying vec3 vW; varying vec4 vIs;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
  // aWhat: which plane, shade of the face, 1 for the trail, its place there. uPlane: place and yaw. uTurn: roll, pitch, size.
  int i = int(aWhat.x + .5); vec3 p = position; vIs = aWhat; if (aWhat.z > .5) { vec4 t = uTrail[i * ${LONG} + int(aWhat.w + .5)]; p = t.xyz + vec3(0., position.x * t.w, 0.) + position.y * t.w * vec3(cos(uPlane[i].w), 0., -sin(uPlane[i].w)); vIs.w = aWhat.w / ${(LONG - 1).toFixed(1)}; }
  else { p.xy = rot(-uTurn[i].x) * p.xy; p.yz = rot(uTurn[i].y) * p.yz; p *= uTurn[i].z; p.xz = rot(uPlane[i].w) * p.xz; p += uPlane[i].xyz; }
  vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW; varying vec4 vIs;
void main() {
  float k = mod(floor(vIs.x + .5), 3.); vec3 c = k < .5 ? vec3(1., .72, .06) : k < 1.5 ? vec3(.08, .62, .46) : vec3(.10, .42, .95);
  if (vIs.z > .5) gl_FragColor = vec4(shadeFinish(mix(vec3(1.), c, .35) * (uFillUp * .5 + uKeyColor * .55), vW), (1. - vIs.w) * .85);
  else { vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; gl_FragColor = vec4(shadeFinish(mix(c, vec3(1.), .12) * vIs.y * shadeLight(vW, n), vW), 1.); }
  if (gl_FragColor.a < .02) discard;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Squad {
  readonly mesh: Mesh; private plane = Array.from({ length: MOST }, () => new Vector4()); private turn = Array.from({ length: MOST }, () => new Vector4(0, 0, 0, 0)); private trail = Array.from({ length: MOST * LONG }, () => new Vector4(0, 0, 0, 0));
  private slots = Array.from({ length: MOST }, () => ({ id: 0, yaw: 0, roll: 0, since: 0, seen: false }));
  constructor(size = 0.78) {
    this.size = size; const p: number[] = [], w: number[] = [], index: number[] = [];
    for (let i = 0; i < MOST; i++) {
      const face = (q: number[][], shade: number) => { const f = p.length / 3; for (const v of q) { p.push(v[0], v[1], v[2]); w.push(i, shade, 0, 0); } for (let k = 2; k < q.length; k++) index.push(f, f + k - 1, f + k); };
      for (const s of [-1, 1]) { face([[0.03 * s, 0, 1.05], [0.66 * s, 0.10, -0.62], [0.08 * s, 0, -0.78]], 1); face([[0.03 * s, 0.014, 1.05], [0.34 * s, 0.06, -0.10], [0.07 * s, 0.016, -0.34]], 0.82); face([[0.03 * s, 0, 1.05], [0.08 * s, 0, -0.78], [0, -0.38, -0.70], [0, -0.28, 0.10]], 0.8); }
      for (const cross of [0, 1]) { const f = p.length / 3; for (let k = 0; k < LONG; k++) for (const e of [-1, 1]) { p.push(cross ? 0 : e, cross ? e : 0, 0); w.push(i, 1, 1, k); } for (let k = 0; k < LONG - 1; k++) { const q = f + k * 2; index.push(q, q + 1, q + 3, q, q + 3, q + 2); } }
    }
    const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aWhat", new BufferAttribute(new Float32Array(w), 4)); g.setIndex(index);
    this.mesh = new Mesh(g, new ShaderMaterial({ name: "paper squad", transparent: true, side: DoubleSide, uniforms: { ...look, uPlane: { value: this.plane }, uTurn: { value: this.turn }, uTrail: { value: this.trail } }, vertexShader: VERTEX, fragmentShader: FRAGMENT })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.name = "paper squad";
  }
  private size: number;
  frame(shots: readonly PowerShot[], dt: number, time: number): void {
    for (const s of this.slots) s.seen = false; let any = false;
    for (const s of shots) {
      const known = this.slots.findIndex((x) => x.id === s.id), i = known >= 0 ? known : this.slots.findIndex((x) => x.id === 0); if (i < 0) continue; const o = this.slots[i], yaw = Math.PI - s.heading, y = s.pos[1] + 0.18 * Math.sin(time * 6 + i * 2); any = true; o.seen = true;
      if (known < 0) { o.id = s.id; o.yaw = yaw; o.roll = 0; o.since = 0; for (let k = 0; k < LONG; k++) this.trail[i * LONG + k].set(s.pos[0], y, s.pos[2], 0); }
      let d = yaw - o.yaw; d -= Math.PI * 2 * Math.round(d / (Math.PI * 2)); o.yaw += d; const fast = Math.min(1, dt * 10); o.roll += (clamp(dt > 0 ? -(d / dt) * 0.13 : 0, -1.1, 1.1) - o.roll) * fast;
      const down = s.act === "down", k = down ? Math.min(1, s.t / Math.max(0.01, s.dur)) : 0, grow = Math.min(1, s.t / 0.12 + (down ? 1 : 0)); this.plane[i].set(s.pos[0], y - k * k * 1.0, s.pos[2], o.yaw + k * 5); this.turn[i].set(o.roll + k * 4, k * 0.8, this.size * (0.4 + 0.6 * grow) * (1 - k * k), 0);
      o.since += dt; if (o.since > 0.035) { o.since = 0; for (let j = LONG - 1; j > 0; j--) this.trail[i * LONG + j].copy(this.trail[i * LONG + j - 1]); } this.trail[i * LONG].set(s.pos[0], y, s.pos[2], 0); for (let j = 0; j < LONG; j++) this.trail[i * LONG + j].w = 0.075 * (1 - j / LONG) * (1 - k) * (j ? 1 : 0.4);
    }
    this.slots.forEach((o, i) => { if (o.seen || !o.id) return; o.id = 0; this.turn[i].set(0, 0, 0, 0); for (let j = 0; j < LONG; j++) this.trail[i * LONG + j].w = 0; }); this.mesh.visible = any;
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as ShaderMaterial).dispose(); }
}
