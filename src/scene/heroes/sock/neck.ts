/** The long neck of the sock hero while he catches somebody: a knitted tube from his shoulders to his head. One draw call. The stitches are drawn here, so they stay small however long he gets. */
import { BufferAttribute, BufferGeometry, Mesh, Vector3 } from "three";
import { clay } from "../../cast/clay.ts";
import { fibers } from "../../bosses/sock/wool.ts";

const LONG = 26, SIDES = 12;
/** Each point: how far along the tube, and the angle around it. */
function tube(): BufferGeometry {
  const at: number[] = [], uv: number[] = [], index: number[] = [], row = SIDES + 1;
  for (let i = 0; i <= LONG; i++) for (let j = 0; j <= SIDES; j++) { at.push(i / LONG, (j / SIDES) * Math.PI * 2, 0); uv.push(j / SIDES, i / 8); if (i < LONG && j < SIDES) { const a = i * row + j; index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(at.length), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(index); return g;
}
/** It leaves his collar upward and bends over to the head. The metres along the bend are counted in eight steps, so that all rows have the same height. */
const SHAPE = /* glsl */ `
  float u = position.x * position.x, m_ = 0.; vec3 last = uFrom, at_ = uFrom; for (int i = 1; i <= 8; i++) { float k = u * float(i) / 8.; at_ = mix(mix(uFrom, uOver, k), mix(uOver, uTo, k), k); m_ += distance(at_, last); last = at_; }
  vec3 way = normalize(mix(uOver - uFrom, uTo - uOver, u)), side = normalize(cross(vec3(0., 1., 0.), uTo - uFrom)), high = cross(way, side), out_ = side * cos(position.y) + high * sin(position.y);
  p = at_ + out_ * .225 * (1. + .05 * sin(m_ * 5. - uBeat * 2.2) * smoothstep(.3, 1., m_)); n = out_; vKnit = vec2(position.y / 6.28318 * 28., m_ / .046);`;
/** The same stitches and stripes as in art/cast/hero_sock.py. */
const STITCHES = /* glsl */ `
  float x_ = abs(vKnit.x - floor(vKnit.x + .5)), r_ = vKnit.y - x_ * 1.5, h_ = sqrt(max(0., sin(3.14159 * fract(r_)))) * sqrt(max(0., sin(3.14159 * min(x_ * 2., 1.)))), fine = clamp(1.5 - fwidth(vKnit.y) * 1.5, 0., 1.);
  base = mix(vec3(.761, .371, .025), vec3(.93, .84, .66), step(4.5, mod(floor(r_), 7.))) * mix(.92, .62 + .44 * h_, fine) * (.8 + .42 * grain.b); shade = mix(.9, .55 + .45 * h_, fine); gloss = .05;`;

export class Neck {
  readonly mesh; private from = { value: new Vector3() }; private over = { value: new Vector3() }; private to = { value: new Vector3() }; private beat = { value: 0 };
  constructor() {
    const m = clay({ grain: "uv", rim: 0.35, uniforms: { uFrom: this.from, uOver: this.over, uTo: this.to, uBeat: this.beat }, vertexHead: "uniform vec3 uFrom, uOver, uTo; uniform float uBeat; varying vec2 vKnit;", vertexMain: SHAPE, fragmentHead: "varying vec2 vKnit;", fragmentColor: STITCHES });
    m.uniforms.uGrain = { value: fibers() }; m.uniforms.uGrainScale.value = 6; m.uniforms.uGrainDepth.value = 0.35; this.mesh = new Mesh(tube(), m); this.mesh.frustumCulled = false; this.mesh.name = "long neck"; this.from.value.set(0, -9, 0); this.over.value.set(0, -8.9, 0.1); this.to.value.set(0, -9, 0.3);
  }
  /** From his collar, over the place above it, to the back of his head. */
  show(from: Vector3, over: Vector3, to: Vector3, beat: number): void { this.mesh.visible = true; this.from.value.copy(from); this.over.value.copy(over); this.to.value.copy(to); this.beat.value = beat; }
  hide(): void { this.mesh.visible = false; }
  clear(): void { this.mesh.geometry.dispose(); (this.mesh.material.uniforms.uGrain.value as { dispose(): void }).dispose(); this.mesh.material.dispose(); }
}
