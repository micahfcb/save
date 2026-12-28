/** The slide of soap that his power lays on the floor: a shining strip with foam along it. It grows from its beginning to the front, and shrinks away at the end. */
import { BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, Vector4 } from "three";
import type { PowerShot } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { BATH } from "../../worlds/bathroom/light.ts";
import { fired } from "../../worlds/bathroom/porcelain.ts";
import { SHINE } from "../../worlds/bathroom/wet.ts";

const FAR = 8.5;
export type Slide = { mesh: Mesh; show(s: PowerShot | undefined, time: number): void; dispose(): void };
export function createSlide(low: boolean): Slide {
  const p: number[] = [], n: number[] = [], own: number[] = [], index: number[] = [], roll = (i: number, k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); };
  // The strip: own.w below 0. Then the balls of foam: where along the slide, how far aside, how large, and which.
  const rows = 20; for (let i = 0; i <= rows; i++) for (const side of [-1, 0, 1]) { p.push(side * (0.92 + 0.12 * Math.sin(i * 1.7 + side)), side ? 0.05 : 0.10, 0); n.push(side * 0.3, 1, 0); own.push(i / rows, 0, 0, -1); }
  for (let i = 0; i < rows; i++) for (const k of [0, 1]) { const a = i * 3 + k; index.push(a, a + 1, a + 4, a, a + 4, a + 3); }
  const balls = low ? 26 : 46, nu = low ? 6 : 9, nv = low ? 4 : 6; for (let i = 0; i < balls; i++) { const first = p.length / 3, edge = i % 3 ? (i % 2 ? 1 : -1) * (0.75 + 0.35 * roll(i, 12.9)) : roll(i, 5.1) - 0.5, r = (i % 3 ? 0.2 : 0.13) + 0.17 * roll(i, 78.2);
    for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const x = (a / nu) * Math.PI * 2, y = (b / nv - 0.5) * Math.PI, d = [Math.sin(x) * Math.cos(y), Math.sin(y), Math.cos(x) * Math.cos(y)]; p.push(d[0] * r, d[1] * r * 0.9, d[2] * r); n.push(...d); own.push((i + 0.5) / balls, edge, r, i); }
    for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const q = first + b * (nu + 1) + a; index.push(q, q + 1, q + nu + 2, q, q + nu + 2, q + nu + 1); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("normal", new BufferAttribute(new Float32Array(n), 3)); g.setAttribute("aOwn", new BufferAttribute(new Float32Array(own), 4)); g.setIndex(index);
  /** Where it begins, its heading; its length, how much of it is still there, seconds. */
  const lane = new Vector4(), now = new Vector4(0, 1, 0, 0), m = fired(new ShaderMaterial({ name: "soap slide", side: DoubleSide, uniforms: { ...look, uLane: { value: lane }, uNow: { value: now } }, vertexShader: `attribute vec4 aOwn; uniform vec4 uLane, uNow; varying vec3 vW, vN; varying vec2 vM; varying float vFoam;
    void main() { float along = aOwn.x * ${FAR.toFixed(1)}, s = sin(uLane.w), c = cos(uLane.w); vec3 q; float side = position.x;
      if (aOwn.w < 0.) { along = min(along, uNow.x); q = vec3(side * uNow.y, position.y, along); vFoam = 0.; vM = vec2(side, along); }
      else { float born = uNow.x - along, size = smoothstep(0., 1.1, born) * (1. + .5 * exp(-born * 1.6)) * uNow.y; float hop = max(0., sin(min(born * .8, 3.14))) * .5 * step(0., born); q = position * size + vec3(aOwn.y, aOwn.z * .7 * size + hop * fract(aOwn.w * .37), along); vFoam = 1.; vM = position.xz * 3. + aOwn.w; }
      vec2 w = vec2(q.x * c + q.z * s, q.x * s - q.z * c); vW = vec3(uLane.x + w.x, uLane.y + q.y, uLane.z + w.y); vN = vec3(normal.x * c + normal.z * s, normal.y, normal.x * s - normal.z * c); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${BATH}
    ${SHINE}
    uniform vec4 uNow; varying vec3 vW, vN; varying vec2 vM; varying float vFoam; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
      if (vFoam > .5) col = foamy(vW, n, v, vM, .6);
      else { float wave = sin(vM.y * 3. - uNow.z * 9. + sin(vM.x * 4.) * 1.2); vec3 m = normalize(n + vec3(.08 * wave, 0., .08 * cos(vM.y * 5. - uNow.z * 7.))); vec3 film = .62 + .38 * cos(6.283 * (vec3(0., .33, .67) + vM.y * .22 + vM.x * .35));
        // The painted wave crest now runs the length of his soapy slide.
        vec3 scroll = underglaze(vec2(vM.y*.63 - .58*uNow.z, .5 + .54*vM.x), 0.);
        vec3 water = mix(vec3(.30,.74,.90), film, .42);
        col = porcelain(vW,m,v,mix(water,scroll,.77)) + .095*film;
        if (abs(vM.x) > .75) col = brassy(vW,m,v,vec3(1.,.73,.36));
       }
      gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })), mesh = new Mesh(g, m); mesh.name = "soap slide"; mesh.frustumCulled = false;
  return {
    mesh,
    show(s, time) { mesh.visible = !!s; if (!s) return; lane.set(s.pos[0], s.pos[1], s.pos[2], s.heading); now.set(s.r, s.act === "foam" ? Math.min(1, Math.max(0, (s.dur - s.t) / 0.35)) : 1, time, 0); },
    dispose() { g.dispose(); m.dispose(); },
  };
}
