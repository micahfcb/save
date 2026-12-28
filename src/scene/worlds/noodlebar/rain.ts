/** Threads of rain, and steam that rises from the stalls. The rain falls in a box around the camera's goal and never in front of a face: each thread is thin and short. One draw call, moved by the graphics chip alone. */
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector3 } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { look } from "../../kit.ts";

export function createRain(spec: WorldSpec, amount: number): { mesh: Mesh; frame(x: number, z: number): void; dispose(): void } {
  const drops = Math.round(260 * amount), stalls = spec.solids.filter((s) => s.look === "stall" || s.look === "steamer"), puffs = Math.max(2, Math.round(5 * amount)), all = drops + stalls.length * puffs, p = new Float32Array(all * 12), seat = new Float32Array(all * 16), index: number[] = []; let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < all; i++) {
    const steam = i >= drops, s = steam ? stalls[Math.floor((i - drops) / puffs)] : null, one = s ? [s.pos[0] - (s.look === "stall" ? 1.35 * Math.cos(s.turn) : 0), s.look === "stall" ? 2.2 : 2.7, s.pos[2] - (s.look === "stall" ? 1.35 * Math.sin(s.turn) : 0)] : [roll(), roll(), roll()], own = steam ? 2 + ((i - drops) % puffs) / puffs : roll() * 0.99;
    [[-1, 0], [1, 0], [1, 1], [-1, 1]].forEach(([x, y], k) => { p.set([x, y, 0], (i * 4 + k) * 3); seat.set([...one, own], (i * 4 + k) * 4); }); const f = i * 4; index.push(f, f + 1, f + 2, f, f + 2, f + 3);
  }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("aSeat", new BufferAttribute(seat, 4)); g.setIndex(index); const mid = new Vector3();
  const m = new ShaderMaterial({ name: "rain", transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, uniforms: { uTime: look.uTime, uMid: { value: mid } },
    vertexShader: `uniform float uTime; uniform vec3 uMid; attribute vec4 aSeat; varying vec3 vAt; void main() {
      vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), w;
      if (aSeat.w < 1.) { vec3 box = vec3(34., 13., 34.); vec3 q = aSeat.xyz * box; q.y -= uTime * (15. + 5. * aSeat.w); q.xz -= uMid.xz; w = mod(q, box) - vec3(box.x, 0., box.z) * .5; w.xz += uMid.xz; w += right * position.x * .012 + vec3(.03, 1., .01) * position.y * (.45 + .3 * aSeat.w); vAt = vec3(position.xy, .30); }
      else { float t = fract(uTime * .16 + aSeat.w), s = .5 + 1.5 * t; w = aSeat.xyz + vec3(sin(t * 5. + aSeat.w * 40.) * .35, t * 3.4, 0.) + right * position.x * s + up * (position.y * 2. - 1.) * s; vAt = vec3(position.x, position.y * 2. - 1., 2. + .20 * sin(t * 3.1416)); }
      gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `varying vec3 vAt; void main() { if (vAt.z < 1.) gl_FragColor = vec4(vec3(.62, .72, 1.) * vAt.z * sin(vAt.y * 3.1416), 1.); else { float d = max(0., 1. - dot(vAt.xy, vAt.xy)); gl_FragColor = vec4(vec3(1., .74, .52) * d * d * (vAt.z - 2.), 1.); } }` });
  const mesh = new Mesh(g, m); mesh.name = "rain"; mesh.frustumCulled = false; mesh.renderOrder = 6;
  return { mesh, frame(x, z) { mid.set(x, 0, z); }, dispose() { g.dispose(); m.dispose(); } };
}
