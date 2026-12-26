/**
 * Lightning: a pool of jagged lines from one place to another, for the town, for Zap and for his power as a hero. One draw call.
 * They tremble 10 times a second in shape only. Their light fades in and out softly, so nothing flashes.
 */
import { AdditiveBlending, BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from "three";
import type { V3 } from "../../contract.ts";
import { SHADE, look } from "../kit.ts";

const STEPS = 9;
export type Bolts = { mesh: Mesh; /** Only for this frame. wide: in meters. k: how bright. bend: how far it leaves the straight way, as a part of its length. color: 0 cyan to 1 gold. */ add(from: Readonly<V3>, to: Readonly<V3>, wide: number, k?: number, bend?: number, color?: number, seed?: number): void; /** After the last `add` of a frame. */ done(): void; dispose(): void };
export function createBolts(most: number): Bolts {
  const g = new InstancedBufferGeometry(), p: number[] = [], index: number[] = []; for (let i = 0; i <= STEPS; i++) { p.push(i / STEPS, -1, 0, i / STEPS, 1, 0); if (i) { const k = i * 2; index.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setIndex(index);
  const list = (name: string) => { const a = new InstancedBufferAttribute(new Float32Array(most * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; }, from = list("aFrom"), to = list("aTo"), how = list("aHow");
  const m = new ShaderMaterial({ name: "lightning", uniforms: { ...look }, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true, side: 2, vertexShader: `${SHADE}
    attribute vec4 aFrom, aTo, aHow; varying float vV, vK, vU, vC; varying vec3 vW;
    float rnd(float x) { return fract(sin(x * 91.7) * 4375.5) - .5; }
    void main() {
      float u = position.x, step_ = floor(uTime * 10. + aHow.z * 7.), id = floor(u * ${STEPS.toFixed(1)} + .5); vec3 way = aTo.xyz - aFrom.xyz; float l = length(way); vec3 d = way / max(l, .01), eye = normalize(cameraPosition - (aFrom.xyz + aTo.xyz) * .5), a = normalize(cross(d, eye) + 1e-4), b = cross(a, d);
      float loose = aHow.x * l * sin(u * 3.1416) , j1 = rnd(id * 3.1 + aHow.z * 13. + step_ * 1.7), j2 = rnd(id * 5.7 + aHow.z * 29. + step_ * 2.3); vec3 at = aFrom.xyz + way * u + (a * j1 + b * j2) * loose * 2.;
      at += a * position.y * aFrom.w * (.45 + .55 * sin(u * 2.6 + .3)); vV = position.y; vU = u; vK = aTo.w; vC = aHow.y; vW = at; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying float vV, vK, vU, vC; varying vec3 vW;
    void main() { float d = abs(vV), core = 1. - smoothstep(.10, .30, d), soft = (1. - d) * (1. - d); vec3 hue = mix(vec3(.18, .85, 1.35), vec3(1.5, 1.05, .25), vC), c = (vec3(2.4) * core + hue * soft * 1.1) * vK;
      #ifdef TONE_MAPPING
      c *= .7;
      #endif
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      // How much it covers counts only on pictures without a ground, such as portraits.
      gl_FragColor.a = min(1., max(gl_FragColor.g, gl_FragColor.b));
    }` });
  const mesh = new Mesh(g, m); mesh.name = "lightning"; mesh.frustumCulled = false; mesh.renderOrder = 6; g.instanceCount = 0; let n = 0;
  return {
    mesh, add(a, b, wide, k = 1, bend = 0.14, color = 0, seed = n) { if (n >= most || k < 0.02) return; from.setXYZW(n, a[0], a[1], a[2], wide); to.setXYZW(n, b[0], b[1], b[2], k); how.setXYZW(n, bend, color, seed, 0); n++; },
    done() { g.instanceCount = n; mesh.visible = n > 0; from.needsUpdate = to.needsUpdate = how.needsUpdate = true; n = 0; }, dispose() { g.dispose(); m.dispose(); },
  };
}
