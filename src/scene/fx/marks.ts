/**
 * Everything that is painted on the ground: dangers, the mark on the target, the way of a throw, shock rings.
 * One draw call. Each mark is a thick roll of clay around a field that fills up, so it is read by its shape. A pale rim with
 * a dark edge outside stays visible on cobbles, on grass and in lantern light.
 */
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import { look, SHADE } from "../kit.ts";

/** `lamp`: a lantern that will be blown out. `target`: whom the button would reach. `path`: a piece of the way of a throw. `shock`: a ring that runs outward. `played`: around the hero of the player. */
export const MARK = { line: 0, ring: 1, lamp: 2, target: 3, path: 4, shock: 5, played: 6 } as const;
export const TINT = { danger: 0, gold: 1, cream: 2, orange: 3, blue: 4, pink: 5 } as const;
const MOST = 48;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aPlace, aSize, aState; varying vec2 vP; varying vec4 vSize, vState; varying vec3 vW; varying vec2 vWay;
void main() {
  float pad = .2, half_ = aSize.x + pad; vP = vec2(position.x * half_, mix(-half_, aSize.y + half_, position.y)); vSize = aSize; vState = aState; vWay = aPlace.zw;
  vec2 way = aPlace.zw, side = vec2(-way.y, way.x), p = aPlace.xy + way * vP.y + side * vP.x; vW = vec3(p.x, .035, p.y); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
varying vec2 vP; varying vec4 vSize, vState; varying vec3 vW; varying vec2 vWay;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float soft(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
void put(inout vec4 c, vec3 paint, float a) { c = vec4(mix(c.rgb, paint, a), c.a + (1. - c.a) * a); }
void main() {
  float r = vSize.x, len = vSize.y, fill = vState.x, show = vState.y, kind = vSize.z, beat = floor(uTime * 12.);
  vec2 q = vec2(vP.x, vP.y - clamp(vP.y, 0., len)); float far = length(q), rough = (soft(vW.xz * 3.1 + beat * 7.) - .5) * .05, d = far - r + rough, aa = fwidth(far) + .004;
  vec3 paint = vState.w < .5 ? vec3(1.75, .20, .07) : vState.w < 1.5 ? vec3(1.9, 1.08, .10) : vState.w < 2.5 ? vec3(1.35, 1.25, 1.05) : vState.w < 3.5 ? vec3(1.8, .52, .06) : vState.w < 4.5 ? vec3(.10, 1.15, 1.25) : vec3(1.7, .42, .75);
  vec3 cream = vec3(1.9, 1.75, 1.4), dark = vec3(.035, .015, .045); vec4 c = vec4(0.);
  // The light of the moon on a round roll.
  vec2 out_ = normalize(q + 1e-4), side = vec2(-vWay.y, vWay.x); float lean = dot(vWay * out_.y + side * out_.x, normalize(uKey.xz));
  #define ROLL(x, w) (.78 + .34 * lean * clamp((x) / (w), -1., 1.))
  if (kind < 1.5) {
    // A danger. The field fills from the attacker, or from the middle, and the picture is hit when it is full.
    float at = kind < .5 ? (vP.y + r) / (len + 2. * r) : far / r, soon = smoothstep(.72, .78, fill), flash = soon * step(1., mod(beat, 2.)), in_ = 1. - smoothstep(-aa, aa, d);
    float front = 1. - smoothstep(fill - .015, fill + .015, at + rough * .3), arrows = kind < .5 ? fract((vP.y - abs(vP.x) * -.75) * .8 - uTime * 1.6) : fract(far * 1.1 - uTime * 1.6);
    arrows = smoothstep(.0, .08, arrows) * (1. - smoothstep(.42, .5, arrows));
    put(c, dark, .86 * (1. - smoothstep(.13, .19, d)) * (1. - in_)); put(c, paint * vec3(.30, .16, .3), in_ * .84); put(c, mix(paint, vec3(2.3, .95, .10), arrows * .85), in_ * front * .98);
    float edge = smoothstep(fill - .07, fill - .01, at) * front; put(c, vec3(2.4, 1.7, .5), in_ * edge);
    float w = .12 + .05 * soon, roll = 1. - smoothstep(w - aa, w + aa, abs(d + w)); put(c, mix(cream, vec3(2.6, 2.3, 1.2), flash) * ROLL(d + w, w), roll);
  } else if (kind < 2.5) {
    // The lantern in danger: its light is pulled away in a swirl. Nobody has to run from here.
    float a = atan(q.x, q.y), swirl = sin(a * 3. + far * 7. + uTime * 9.), in_ = 1. - smoothstep(-aa, aa, d); put(c, dark, in_ * .35 * smoothstep(.2, 1., far / r));
    put(c, vec3(.75, 1.15, 1.9), in_ * smoothstep(.1, .5, swirl) * smoothstep(.12, .5, far / r)); float gap = step(.35, fract(a / 6.2832 * 7. - uTime * .7)); put(c, cream * ROLL(d + .06, .06), gap * (1. - smoothstep(.06 - aa, .06 + aa, abs(d + .06))));
  } else if (kind < 3.5) {
    // Four thick hooks that turn around the target and breathe.
    float a = fract(atan(q.x, q.y) / 6.2832 * 4. + uTime * .55), hook = smoothstep(.10, .14, a) * (1. - smoothstep(.66, .70, a)), w = .085; float x = abs(d + w);
    put(c, dark, .8 * hook * (1. - smoothstep(w + .035, w + .07, x))); put(c, paint * ROLL(d + w, w), hook * (1. - smoothstep(w - aa, w + aa, x)));
  } else if (kind < 4.5) {
    // The way of a throw. fill: 1 when it is locked on.
    float w = .055 + .035 * fill, in_ = 1. - smoothstep(-aa, aa, d); put(c, dark, .55 * (1. - in_) * (1. - smoothstep(.05, .12, d))); put(c, paint * mix(.35, .75, fill), in_ * mix(.30, .62, fill)); put(c, paint * 1.15 * ROLL(d + w, w), (1. - smoothstep(w - aa, w + aa, abs(d + w))) * mix(.75, 1., fill));
  } else if (kind > 5.5) {
    // One thick quiet roll. It lies on top of any light on the ground, so it stays gold.
    float w = .095, x = abs(d + w); put(c, dark, .7 * (1. - smoothstep(w + .03, w + .08, x))); put(c, paint * ROLL(d + w, w), 1. - smoothstep(w - aa, w + aa, x));
  } else {
    // A ring of paint that runs outward and tears.
    float w = mix(.34, .03, fill), x = abs(far - r * (.15 + .85 * fill) + rough * 3.), tear = smoothstep(fill * .8 - .1, fill * .8 + .1, soft(vec2(atan(q.x, q.y) * 5., vState.z))); put(c, dark, .5 * tear * (1. - smoothstep(w + .03, w + .08, x))); put(c, paint, tear * (1. - smoothstep(w - aa, w + aa, x)));
  }
  c.a *= show; if (c.a < .01) discard;
  #ifndef TONE_MAPPING
  // As in contact.ts: the wide-range picture is blended before the tone curve.
  c.a = 1. - pow(1. - c.a, 2.2);
  #endif
  gl_FragColor = shadeBlend(vec4(c.rgb * c.a, c.a), vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export class Marks {
  readonly mesh: Mesh; private n = 0; private place: InstancedBufferAttribute; private size: InstancedBufferAttribute; private state: InstancedBufferAttribute; private geometry = new InstancedBufferGeometry(); private material: ShaderMaterial;
  constructor() {
    const g = this.geometry, make = () => { const a = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4); a.setUsage(DynamicDrawUsage); return a; };
    g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aPlace", this.place = make()); g.setAttribute("aSize", this.size = make()); g.setAttribute("aState", this.state = make()); g.instanceCount = 0;
    this.material = new ShaderMaterial({ name: "marks", vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look }, transparent: true, premultipliedAlpha: true, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.mesh = new Mesh(g, this.material); this.mesh.name = "marks"; this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
  clear(): void { this.n = 0; }
  /** From a to b with half the width r. For round marks a and b are the same place. fill: 0 to 1. show: how strong, 0 to 1. */
  add(kind: number, tint: number, ax: number, az: number, bx: number, bz: number, r: number, fill: number, show = 1, seed = 0): void {
    if (this.n >= MOST) return; const l = Math.hypot(bx - ax, bz - az), i = this.n++; this.place.setXYZW(i, ax, az, l > 1e-4 ? (bx - ax) / l : 0, l > 1e-4 ? (bz - az) / l : 1); this.size.setXYZW(i, r, l, kind, seed); this.state.setXYZW(i, fill, show, seed, tint);
  }
  done(): void { this.geometry.instanceCount = this.n; this.mesh.visible = this.n > 0; this.place.needsUpdate = this.size.needsUpdate = this.state.needsUpdate = true; }
  dispose(): void { this.geometry.dispose(); this.material.dispose(); }
}
