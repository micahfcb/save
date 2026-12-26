/** The night over the stadium: clouds full of snow that the floodlights shine on, hills of whipped sugar, and a moon of cheese. And the light that stands in the cold air before every lamp. */
import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, DoubleSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import type { WorldSpec } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 32, 16), m = new ShaderMaterial({ name: "snow night", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP;
    float cell(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float soft_(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(cell(i), cell(i + vec2(1., 0.)), q.x), mix(cell(i + vec2(0., 1.)), cell(i + 1.), q.x), q.y); }
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.), a = atan(d.x, -d.z); vec3 c = mix(vec3(.030, .050, .165), vec3(.006, .010, .050), smoothstep(0., .62, h)); c += vec3(.075, .095, .19) * exp(-h * 7.);
      // Round clouds with a light rim below.
      vec2 q = d.xz / (h + .28) * 1.9 + uTime * .012; float n = soft_(q) * .6 + soft_(q * 2.3 + 7.) * .28 + soft_(q * 5.1) * .12, cloud = smoothstep(.50, .72, n); c = mix(c, vec3(.050, .065, .150) + vec3(.085, .085, .12) * smoothstep(.72, .52, n), cloud * .62 * smoothstep(.02, .22, h));
      vec2 s = vec2(a * 15., h * 19.), i = floor(s); float w = cell(i), r = length(fract(s) - .5 - (vec2(w, fract(w * 13.)) - .5) * .7); c += vec3(.95, .95, 1.2) * step(.62, w) * (1. - smoothstep(.01, .09 * w, r)) * (1. - cloud) * smoothstep(.14, .4, h);
      vec3 to = normalize(vec3(-.50, .47, -.74)); float far = distance(d, to); vec2 on = vec2(dot(d - to, normalize(vec3(.74, 0., -.50))), d.y - to.y) / .082; c += vec3(.75, .60, .30) * .30 * exp(-far * 8.);
      { float hole = 1.; hole = min(hole, smoothstep(.16, .22, length(on - vec2(-.35, .30)))); hole = min(hole, smoothstep(.22, .28, length(on - vec2(.30, -.10)))); hole = min(hole, smoothstep(.10, .15, length(on - vec2(-.20, -.45)))); hole = min(hole, smoothstep(.08, .13, length(on - vec2(.38, .50)))); c = mix(c, vec3(1.35, 1.02, .42) * mix(.66, 1., hole), 1. - smoothstep(.080, .084, far)); }
      // Hills of sugar, one behind the other.
      for (int k = 0; k < 2; k++) { float z = float(k), top = .115 - z * .045 + (.050 - z * .015) * sin(a * (3. + z * 2.) + z * 2.) + .018 * sin(a * 9. + z); c = mix(c, mix(vec3(.030, .045, .130), vec3(.10, .135, .28), smoothstep(top - .10, top, h)) * (.8 + .35 * z), 1. - smoothstep(top - .004, top + .004, h)); }
      gl_FragColor = vec4(shadeGrade(c), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
/** A cone of light from every tower to the field. */
export function createBeams(spec: WorldSpec): { mesh: Mesh; power: { value: number }; dispose(): void } {
  const p: number[] = [], k: number[] = [], index: number[] = [], n = 16, power = { value: 1 };
  for (const s of spec.solids) if (s.look === "tower") { const [x, , z] = s.pos, l = Math.hypot(x, z), dx = -x / l, dz = -z / l, first = p.length / 3; for (const [far, y, r] of [[0.7, 9.0, 1.1], [13, -0.5, 5.6]]) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a) * r, h = Math.sin(a) * r * 0.75; p.push(x + dx * (far + h * 0.6) - dz * c, y + h * 0.8, z + dz * (far + h * 0.6) + dx * c); k.push(far > 1 ? 1 : 0); } for (let i = 0; i < n; i++) { const a = first + i, b = a + n + 1; index.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3)); g.setAttribute("aFar", new BufferAttribute(new Float32Array(k), 1)); g.setIndex(index); g.computeVertexNormals();
  const m = new ShaderMaterial({ name: "beams", side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { ...look, uPower: power }, vertexShader: "attribute float aFar; varying float vFar; varying vec3 vW, vN; void main() { vW = position; vN = normal; vFar = aFar; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `uniform float uPower, uTime; varying float vFar; varying vec3 vW, vN; void main() { vec3 v = normalize(cameraPosition - vW); float face = abs(dot(normalize(vN), v)), a = face * face * pow(clamp(1. - vFar, 0., 1.), 1.6) * smoothstep(3., 9., distance(cameraPosition, vW)); gl_FragColor = vec4(vec3(.70, .82, 1.10) * a * .16 * uPower, 1.); }` }), mesh = new Mesh(g, m); mesh.name = "beams"; mesh.renderOrder = 7; mesh.frustumCulled = false; return { mesh, power, dispose() { g.dispose(); m.dispose(); } };
}
