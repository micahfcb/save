/** The evening sky with a large sun between the roofs, pink clouds and a flock of pigeons, and the dust that glows before the sun. */
import { BackSide, BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, calm, look } from "../../kit.ts";
import { DUSK } from "./light.ts";
import { STREET } from "./stuff.ts";

const rolls = (i: number, k: number) => { const x = Math.sin((i + 1) * k) * 43758.5; return x - Math.floor(x); };
export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "evening", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DUSK}
    ${STREET}
    varying vec3 vP; void main() { vec3 d = normalize(vP); vec3 low = normalize(vec3(uKey.x, .30, uKey.z)); vec3 c = duskAt(d, 1.); float s = acos(clamp(dot(d, low), -1., 1.)); c = mix(c, vec3(2.0, 1.35, .62), 1. - smoothstep(.115, .122, s)); c += vec3(1., .5, .2) * exp(-s * 5.) * .7;
      vec2 q = vec2(atan(d.x, -d.z) * 3.2, d.y * 9.); float band = cloud(q * vec2(1., 1.6) + vec2(uTime * .012, 0.)) * .6 + cloud(q * vec2(2.7, 4.3)) * .4, puff = smoothstep(.54, .56, band) * smoothstep(.10, .24, d.y) * (1. - smoothstep(.62, .85, d.y)); c = mix(c, mix(vec3(.62, .094, .23), vec3(1.11, .39, .22), smoothstep(.60, .74, band)), puff * .8);
      gl_FragColor = vec4(shadeGrade(c * vec3(.80, .74, .78)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
/** Pigeons (`aOwn.w` below 0) and glowing dust in one draw call. */
export function createAir(dust: number, birds: number): { mesh: Mesh; dispose(): void } {
  const many = dust + birds, g = new InstancedBufferGeometry(), own = new Float32Array(many * 4); for (let i = 0; i < many; i++) { const a = rolls(i, 12.9) * Math.PI * 2, d = 4 + rolls(i, 78.2) * 19; own.set(i < dust ? [Math.sin(a) * d, Math.cos(a) * d, rolls(i, 37.7), rolls(i, 5.3)] : [(rolls(i, 9.1) - 0.5) * 9, (rolls(i, 21.7) - 0.5) * 7, rolls(i, 3.3), -0.5 - rolls(i, 7.7)], i * 4); }
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, 0, -0.28, 0, 0, -0.2, 0, 0, 0.42, 1, 0, -0.28, 0, 0, -0.55, 0, 0, 0.62]), 3)); g.setAttribute("aOwn", new InstancedBufferAttribute(own, 4)); g.setIndex([0, 1, 2, 1, 3, 2, 4, 1, 1]); g.instanceCount = many;
  const m = new ShaderMaterial({ name: "dust and pigeons", transparent: true, depthWrite: false, side: DoubleSide, premultipliedAlpha: true, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec4 aOwn; varying vec3 vW; varying vec2 vAt; varying float vBird; void main() { vec3 at; vBird = aOwn.w < 0. ? 1. : 0.; vAt = vec2(position.x, position.z);
      if (vBird > .5) { float t = uTime * .16, a = t + aOwn.z * .25; vec3 mid = vec3(sin(a) * 25., 16. + 1.5 * sin(t * 2.3), cos(a) * 17. - 22.); float flap = sin(uTime * 9. + aOwn.z * 30.) * step(.1, sin(uTime * .6 + aOwn.z * 9.) + .7); vec3 q = position * .62; q.y += abs(position.x) * flap * .38; float h = a + 1.57; at = mid + vec3(aOwn.x, aOwn.w * 3., aOwn.y) + vec3(q.x * cos(h) + q.z * sin(h), q.y, -q.x * sin(h) + q.z * cos(h)); vW = at; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.); }
      else { float up = fract(aOwn.z + uTime * .012 * (.5 + aOwn.w)); at = vec3(aOwn.x, .3 + up * 8., aOwn.y) + vec3(sin(uTime * .5 + aOwn.w * 40.), 0., cos(uTime * .4 + aOwn.w * 60.)); vW = at; vec4 p = viewMatrix * vec4(at, 1.); float big = (.03 + .05 * aOwn.w) * smoothstep(0., .1, up) * (1. - smoothstep(.8, 1., up)); p.xy += position.xz * big * 1.6 * smoothstep(5., 9., -p.z); gl_Position = projectionMatrix * p; } }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vW; varying vec2 vAt; varying float vBird; void main() { vec4 c = vBird > .5 ? vec4(vec3(.16, .11, .17), 1.) : vec4(vec3(1.4, .85, .4) * .5 * smoothstep(.75, .1, length(vAt)), 0.); gl_FragColor = shadeBlend(c, vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "dust and pigeons"; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.visible = !calm(); return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
