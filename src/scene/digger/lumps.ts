/** Lumps of sand that fly and fall. One draw call, no light of its own. Used by the boss and by the power of the hero. */
import { DynamicDrawUsage, BoxGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Vector3, type Mesh } from "three";
import type { V3 } from "../../contract.ts";
import { SHADE, look } from "../kit.ts";

export type Lumps = {
  mesh: Mesh;
  /** So many fly up from here, so fast. */
  burst(at: Readonly<V3>, many: number, speed: number): void;
  /** For this frame: a load on its way from one place to another, k 0 to 1. */
  load(from: Readonly<V3>, to: Readonly<V3>, k: number): void;
  frame(dt: number): void; reset(): void; dispose(): void;
};
/** The last ones are only for a load on its way. */
const LOAD = 9, GRAVITY = 13;
export function createLumps(many: number): Lumps {
  const all = many + LOAD, p = new Float32Array(all * 3), v = new Float32Array(all * 3), size = new Float32Array(all), m = new Matrix4(), wide = new Vector3(); let next = 0, seed = 5, loaded = false; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = new BoxGeometry(1.81, .441, 1.26), tint = new InstancedBufferAttribute(new Float32Array(Array.from({ length: all }, () => 0.75 + roll() * 0.4)), 1); g.setAttribute("aLight", tint);
  const material = new ShaderMaterial({ name: "lumps of sand", uniforms: { ...look }, vertexShader: "attribute float aLight; varying vec3 vW, vN; varying float vL; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; vL = aLight; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec3 vW, vN; varying float vL; void main() { vec3 paper = mix(vec3(.30,.112,.042),vec3(.89,.609,.329),step(.53,abs(normalize(vN).y))); vec3 c = paper * vL * shadeLight(vW, normalize(vN)); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }), mesh = new InstancedMesh(g, material, all); mesh.name = "lumps of sand"; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  const write = (i: number) => { const s = Math.max(1e-4, size[i]), a = i * 1.7 + p[i * 3 + 1] * 2; m.makeRotationX(a).scale(wide.setScalar(s)); m.setPosition(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); mesh.setMatrixAt(i, m); };
  return {
    mesh,
    burst(at, n, speed) { for (let k = 0; k < Math.min(n, many); k++) { const i = next; next = (next + 1) % many; const a = roll() * 6.283, out = (0.25 + roll() * 0.75) * speed * 0.6; p[i * 3] = at[0] + Math.sin(a) * 0.5; p[i * 3 + 1] = Math.max(0.05, at[1]); p[i * 3 + 2] = at[2] + Math.cos(a) * 0.5; v[i * 3] = Math.sin(a) * out; v[i * 3 + 1] = (0.6 + roll() * 0.6) * speed; v[i * 3 + 2] = Math.cos(a) * out; size[i] = 0.07 + roll() * 0.13; } },
    load(from, to, k) { loaded = true; for (let j = 0; j < LOAD; j++) { const i = many + j, q = Math.min(1, k * (1 + 0.02 * j)), a = j * 2.4, w = j ? 0.34 : 0; p[i * 3] = from[0] + (to[0] - from[0]) * q + Math.sin(a) * w; p[i * 3 + 1] = from[1] * (1 - q) + 9 * q * (1 - q) + Math.sin(j * 1.9) * w * 0.8; p[i * 3 + 2] = from[2] + (to[2] - from[2]) * q + Math.cos(a) * w; size[i] = j ? 0.24 : 0.42; } },
    frame(dt) {
      for (let i = 0; i < many; i++) { if (size[i] <= 0) continue; v[i * 3 + 1] -= GRAVITY * dt; for (let k = 0; k < 3; k++) p[i * 3 + k] += v[i * 3 + k] * dt; if (p[i * 3 + 1] < 0.03) { p[i * 3 + 1] = 0.03; v[i * 3] *= 0.8; v[i * 3 + 2] *= 0.8; v[i * 3 + 1] = 0; size[i] = Math.max(0, size[i] - dt * 0.28); } }
      for (let i = 0; i < all; i++) { if (i >= many && !loaded) size[i] = 0; write(i); } loaded = false; mesh.instanceMatrix.needsUpdate = true;
    },
    reset() { size.fill(0); }, dispose() { g.dispose(); material.dispose(); mesh.dispose(); },
  };
}
