/** Small round things that fly: drops of water, blobs of wax, sparks and steam. One draw call. */
import { Color, DynamicDrawUsage, IcosahedronGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Vector3 } from "three";
import type { V3 } from "../../contract.ts";
import { SHADE, look } from "../kit.ts";

/** `weight`: 1 falls, below 0 rises and gets larger, like steam. `glow`: it shines by itself. */
export type Kind = { color: readonly [number, number, number]; weight: number; size: number; glow: number };
export const WATER: Kind = { color: [0.20, 0.62, 1.15], weight: 1, size: 0.09, glow: 0.35 }, FOAM: Kind = { color: [0.95, 1.15, 1.3], weight: 1, size: 0.08, glow: 0.3 }, WAX: Kind = { color: [0.95, 0.80, 0.52], weight: 1.3, size: 0.17, glow: 0.08 }, SPARK: Kind = { color: [2.2, 0.95, 0.18], weight: 0.35, size: 0.07, glow: 1 }, STEAM: Kind = { color: [0.72, 0.78, 0.92], weight: -0.14, size: 0.20, glow: 0.25 };
const GRAVITY = 11;
export type Drops = {
  mesh: InstancedMesh;
  fly(x: number, y: number, z: number, vx: number, vy: number, vz: number, kind: Kind): void;
  /** So many fly up from here, so fast. */
  burst(at: Readonly<V3>, many: number, speed: number, kind: Kind): void;
  roll(): number; frame(dt: number): void; reset(): void; dispose(): void;
};
export function createDrops(many: number, low: boolean): Drops {
  const p = new Float32Array(many * 3), v = new Float32Array(many * 3), size = new Float32Array(many), weight = new Float32Array(many), m4 = new Matrix4(), long = new Vector3(), up = new Vector3(0, 1, 0), way = new Vector3(), a = new Vector3(), b = new Vector3(), color = new Color(); let next = 0, seed = 9;
  const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const g = new IcosahedronGeometry(1, low ? 0 : 1), tint = new InstancedBufferAttribute(new Float32Array(many * 4), 4); tint.setUsage(DynamicDrawUsage); g.setAttribute("aTone", tint);
  const m = new ShaderMaterial({ name: "drops", uniforms: { ...look }, vertexShader: "attribute vec4 aTone; varying vec3 vW, vN; varying vec4 vT; void main() { vec4 w = instanceMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(instanceMatrix) * normal; vT = aTone; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT\n${SHADE}\nvarying vec3 vW, vN; varying vec4 vT; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float e = pow(1. - max(dot(n, v), 0.), 2.); vec3 c = vT.rgb * mix(shadeLight(vW, n), vec3(1.), vT.a) + e * .35 * (vT.rgb + .2) + pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * .7 * (1. - vT.a); gl_FragColor = vec4(shadeFinish(c, vW), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }), mesh = new InstancedMesh(g, m, many); mesh.name = "drops"; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  function fly(x: number, y: number, z: number, vx: number, vy: number, vz: number, kind: Kind): void { const i = next; next = (next + 1) % many; p.set([x, y, z], i * 3); v.set([vx, vy, vz], i * 3); size[i] = kind.size * (0.6 + roll() * 0.8); weight[i] = kind.weight; const s = 0.85 + roll() * 0.3; color.setRGB(kind.color[0] * s, kind.color[1] * s, kind.color[2] * s); tint.setXYZW(i, color.r, color.g, color.b, kind.glow); tint.needsUpdate = true; }
  return {
    mesh, fly, roll,
    burst(q, n, speed, kind) { for (let i = 0; i < Math.min(n, many); i++) { const h = roll() * 6.283, out = (0.2 + roll() * 0.8) * speed * 0.7; fly(q[0] + Math.sin(h) * 0.2, Math.max(0.1, q[1]), q[2] + Math.cos(h) * 0.2, Math.sin(h) * out, (0.45 + roll() * 0.6) * speed, Math.cos(h) * out, kind); } },
    frame(dt) {
      for (let i = 0; i < many; i++) {
        const j = i * 3, light = weight[i] < 0; if (size[i] > 0) {
          v[j + 1] -= GRAVITY * weight[i] * dt; if (light) { const k = Math.exp(-dt * 3); v[j] *= k; v[j + 2] *= k; v[j + 1] = Math.min(1.5, v[j + 1]); size[i] -= dt * 0.17; } else if (weight[i] < 0.5) size[i] -= dt * 0.08;
          for (let k = 0; k < 3; k++) p[j + k] += v[j + k] * dt; if (p[j + 1] < 0.04) { p[j + 1] = 0.04; if (v[j + 1] < -2.5) { v[j + 1] *= -0.22; v[j] *= 0.5; v[j + 2] *= 0.5; size[i] *= 0.7; } else { v[j] = v[j + 1] = v[j + 2] = 0; size[i] = Math.max(0, size[i] - dt * 0.25); } }
        }
        // A drop is long along its way.
        way.set(v[j], v[j + 1], v[j + 2]); const fast = way.length(), s = Math.max(1e-4, size[i]); if (fast > 0.1) way.divideScalar(fast); else way.copy(up); a.crossVectors(up, way); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.crossVectors(way, a); m4.makeBasis(a, way, b).scale(long.set(s, light ? s : fast > 0.1 ? s * (1 + Math.min(8, fast) * 0.13) : s * 0.35, s)).setPosition(p[j], p[j + 1], p[j + 2]); mesh.setMatrixAt(i, m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    reset() { size.fill(0); }, dispose() { g.dispose(); m.dispose(); mesh.dispose(); },
  };
}
