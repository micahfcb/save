/** Feathers: they shoot out of a heap, slow down at once, and then sail to the ground from side to side. One draw call, a fixed number. */
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, ShaderMaterial, Vector3, Euler } from "three";
import { SHADE, look } from "../../kit.ts";

type One = { on: boolean; t: number; life: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; s: number; a: number; q: number };
/** A bent leaf of nine points on each side of its quill, along z. */
function shape(): BufferGeometry {
  const p: number[] = [], m: number[] = [], index: number[] = [], n = 5; for (let i = 0; i <= n; i++) { const k = i / n, w = 0.30 * Math.sin(Math.PI * Math.min(1, 0.10 + k * 0.88)) ** 0.7, y = 0.22 * k * k; for (const x of [-1, 0, 1]) { p.push(x * w, y + (x ? 0.07 : 0), k - 0.45); m.push(x, k); } if (i) { const b = i * 3; for (const j of [0, 1]) index.push(b - 3 + j, b - 2 + j, b + 1 + j, b - 3 + j, b + 1 + j, b + j); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aMeter", new BufferAttribute(new Float32Array(m), 2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
export function createFeathers(most: number) {
  const g = shape(), m = new ShaderMaterial({ name: "feathers", side: DoubleSide, uniforms: { ...look }, vertexShader: "attribute vec2 aMeter; varying vec3 vW, vN; varying vec2 vM; void main() { mat4 a = modelMatrix * instanceMatrix; vec4 w = a * vec4(position, 1.); vW = w.xyz; vN = mat3(a) * normal; vM = aMeter; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW, vN; varying vec2 vM;
void main() { vec3 n = normalize(vN); if (dot(n, cameraPosition - vW) < 0.) n = -n; float quill = 1. - smoothstep(.05, .12, abs(vM.x)), barb = .93 + .07 * sin((vM.y * 3. - abs(vM.x)) * 30.); vec3 albedo = mix(vec3(.96, .93, .88), vec3(1., .80, .55), smoothstep(.4, 0., vM.y) * .4) * barb; albedo = mix(albedo, vec3(.80, .62, .42), quill);
  vec3 col = albedo * (shadeLight(vW, n) * .8 + .22); gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }), mesh = new InstancedMesh(g, m, most), list: One[] = Array.from({ length: most }, () => ({ on: false, t: 0, life: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, a: 0, q: 0 })), m4 = new Matrix4(), turn = new Quaternion(), e = new Euler(), at = new Vector3(), size = new Vector3(); let next = 0, busy = true;
  mesh.name = "feathers"; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(DynamicDrawUsage); m4.makeScale(0, 0, 0); for (let i = 0; i < most; i++) mesh.setMatrixAt(i, m4);
  return {
    mesh,
    burst(x: number, y: number, z: number, n: number, out: number, up: number): void { busy = true; for (let k = 0; k < n; k++) { const i = next++ % most, f = list[i], r = ((next * 37) % 41) / 41, q = ((next * 53) % 29) / 29, a = next * 2.39996, s = out * (0.35 + 0.8 * r); Object.assign(f, { on: true, t: 0, life: 3.0 + 2.2 * q, x: x + Math.sin(a) * 0.5, y: y + 0.6 * q, z: z + Math.cos(a) * 0.5, vx: Math.sin(a) * s, vy: up * (0.45 + 0.75 * q), vz: Math.cos(a) * s, s: 0.36 + 0.26 * r, a, q: 1.4 + 1.6 * q }); } },
    frame(dt: number): void {
      if (!busy) return; busy = false;
      for (let i = 0; i < most; i++) {
        const f = list[i]; if (!f.on) continue; busy = true; f.t += dt; if (f.t > f.life) { f.on = false; mesh.setMatrixAt(i, m4.makeScale(0, 0, 0)); continue; }
        const lies = f.y <= 0.07, drag = Math.exp(-3.2 * dt); if (!lies) { f.vx *= drag; f.vz *= drag; f.vy = Math.max(-1.25, f.vy * drag - 5.5 * dt); const sway = Math.sin(f.t * f.q * 2 + f.a) * 1.1 * Math.min(1, f.t); f.x += (f.vx + Math.sin(f.a) * sway) * dt; f.z += (f.vz + Math.cos(f.a) * sway) * dt; f.y = Math.max(0.07, f.y + f.vy * dt); }
        // Turned twelve times a second, like everything that is moved by hand here.
        const beat = Math.floor(f.t * 12) / 12, rock = lies ? 0 : Math.sin(beat * f.q * 2 + f.a), s = f.s * Math.min(1, f.t * 12) * Math.min(1, (f.life - f.t) / 0.4); e.set(rock * 0.9 + (f.vy > 0.5 ? beat * 9 : 0), f.a + beat * (lies ? 0 : 0.8), rock * 0.5); mesh.setMatrixAt(i, m4.compose(at.set(f.x, f.y, f.z), turn.setFromEuler(e), size.set(s, s, s)));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose(): void { g.dispose(); m.dispose(); mesh.dispose(); },
  };
}
