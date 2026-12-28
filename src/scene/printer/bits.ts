/** Curls of plastic that fly and fall, like the ends that one cuts off a print. One draw call. Used by the boss and by the power of the hero. */
import { Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, TorusGeometry, Vector3, type Mesh } from "three";
import type { V3 } from "../../contract.ts";
import { SHADE, look } from "../kit.ts";

export type Bits = {
  mesh: Mesh;
  /** So many fly up from here, so fast, in this color. */
  burst(at: Readonly<V3>, many: number, speed: number, color: Color): void;
  frame(dt: number): void; reset(): void; dispose(): void;
};
const GRAVITY = 12;
export function createBits(many: number): Bits {
  const p = new Float32Array(many * 3), v = new Float32Array(many * 3), size = new Float32Array(many), m = new Matrix4(), turn = new Matrix4(), wide = new Vector3(); let next = 0, seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = new TorusGeometry(1, 0.34, 4, 8, 4.4), tint = new InstancedBufferAttribute(new Float32Array(many * 3), 3); tint.setUsage(DynamicDrawUsage); g.setAttribute("aTone", tint);
  const material = new ShaderMaterial({ name: "curls of plastic", uniforms: { ...look }, vertexShader: "attribute vec3 aTone; varying vec3 vW, vN, vC; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; vC = aTone; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec3 vW, vN, vC; void main() { vec3 n = normalize(vN), c = vC * (shadeLight(vW, n) + .18) + uKeyColor * pow(max(dot(n, uKey), 0.), 24.) * .3; gl_FragColor = vec4(shadeFinish(c, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }), mesh = new InstancedMesh(g, material, many); mesh.name = "curls of plastic"; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  return {
    mesh,
    burst(at, n, speed, color) {
      for (let k = 0; k < Math.min(n, many); k++) { const i = next; next = (next + 1) % many; const a = roll() * 6.283, out = (0.25 + roll() * 0.75) * speed * 0.6; p[i * 3] = at[0] + Math.sin(a) * 0.4; p[i * 3 + 1] = Math.max(0.1, at[1]); p[i * 3 + 2] = at[2] + Math.cos(a) * 0.4; v[i * 3] = Math.sin(a) * out; v[i * 3 + 1] = (0.6 + roll() * 0.6) * speed; v[i * 3 + 2] = Math.cos(a) * out; size[i] = 0.09 + roll() * 0.10; const s = 0.8 + roll() * 0.4; tint.setXYZ(i, color.r * s, color.g * s, color.b * s); }
      tint.needsUpdate = true;
    },
    frame(dt) {
      for (let i = 0; i < many; i++) {
        if (size[i] > 0) { v[i * 3 + 1] -= GRAVITY * dt; for (let k = 0; k < 3; k++) p[i * 3 + k] += v[i * 3 + k] * dt; if (p[i * 3 + 1] < 0.06) { p[i * 3 + 1] = 0.06; v[i * 3] *= 0.8; v[i * 3 + 2] *= 0.8; v[i * 3 + 1] = 0; size[i] = Math.max(0, size[i] - dt * 0.12); } }
        const a = i * 1.7 + p[i * 3 + 1] * 3; m.makeRotationY(a).multiply(turn.makeRotationX(1.2 + p[i * 3 + 1] * 2.2)).scale(wide.setScalar(Math.max(1e-4, size[i]))).setPosition(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); mesh.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    reset() { size.fill(0); }, dispose() { g.dispose(); material.dispose(); mesh.dispose(); },
  };
}
