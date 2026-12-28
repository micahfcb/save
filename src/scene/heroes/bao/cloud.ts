/** The puff of warm steam that his power sends out: a round soft cloud that runs over the ground, wells up into a cushion, and falls apart. Solid, so it costs nothing on weak tablets. */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector4 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

export type Cloud = { mesh: Mesh; show(s: PowerShot | undefined, time: number): void; dispose(): void };
export function createCloud(low: boolean): Cloud {
  const p: number[] = [], n: number[] = [], own: number[] = [], index: number[] = [], roll = (i: number, k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); }, many = low ? 15 : 24, nu = low ? 9 : 14, nv = low ? 6 : 9;
  // Balls of steam: one large one in the middle and a wreath around it. own: angle, how far out, how large, which.
  for (let i = 0; i < many; i++) { const first = p.length / 3, inner = i < 4, a = i * 2.4, out = inner ? 0.35 : 0.75 + 0.5 * roll(i, 12.9), r = inner ? 0.85 : 0.42 + 0.34 * roll(i, 78.2); for (let b = 0; b <= nv; b++) for (let c = 0; c <= nu; c++) { const x = (c / nu) * Math.PI * 2, y = (b / nv - 0.5) * Math.PI, d = [Math.sin(x) * Math.cos(y), Math.sin(y), Math.cos(x) * Math.cos(y)]; p.push(...d); n.push(...d); own.push(a, out, r, roll(i, 3.7)); }
    for (let b = 0; b < nv; b++) for (let c = 0; c < nu; c++) { const q = first + b * (nu + 1) + c; index.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setAttribute("aOwn", new BufferAttribute(new Float32Array(own), 4)); g.setIndex(index);
  /** Where it is, and its heading; how wide, how high, how much of it is there, seconds. */
  const at = new Vector4(), now = new Vector4(1, 1, 1, 0), m = new ShaderMaterial({ name: "warm steam", uniforms: { ...look, uAt: { value: at }, uNow: { value: now } }, vertexShader: `attribute vec4 aOwn; uniform vec4 uAt, uNow; varying vec3 vW, vN;
    void main() { float a = aOwn.x + uNow.w * (.7 + aOwn.w), up = .5 + .5 * sin(uNow.w * 5. + aOwn.w * 20.), size = aOwn.z * uNow.z * (.85 + .25 * up); vec3 c = vec3(sin(a) * aOwn.y * uNow.x, (.35 + (aOwn.y < .5 ? .55 : .2 + .5 * aOwn.w)) * uNow.y + .12 * up, cos(a) * aOwn.y * uNow.x); vec3 q = position * size; q.y *= .86; vW = uAt.xyz + c + q; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW, vN; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float e = 1. - max(dot(n, v), 0.); vec3 col = vec3(.93, .92, .90) * (shadeLight(vW, normalize(n + vec3(0., .5, 0.))) * .72 + .22) + uRimColor * e * e * .22; if (e > .72 + .28 * shadeGrain(gl_FragCoord.xy)) discard; gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "warm steam"; mesh.frustumCulled = false;
  return {
    mesh,
    show(s, time) {
      mesh.visible = !!s; if (!s) return; const k = Math.min(1, s.t / Math.max(0.01, s.dur)), grow = Math.min(1, s.t / 0.3), e = grow * (2 - grow); at.set(s.pos[0], s.pos[1], s.pos[2], s.heading);
      if (s.act === "puff") now.set(0.5, 0.55, 0.55 + 0.1 * Math.sin(time * 20), time); else if (s.act === "lift") now.set(0.5 + 0.75 * e, 0.55 + 1.25 * e, 0.55 + 0.6 * e, time); else now.set(1.25 + 0.7 * k, 1.8 * (1 - 0.7 * k), 1.15 * (1 - k) ** 0.7, time);
    },
    dispose() { g.dispose(); m.dispose(); },
  };
}
