/** Leaves in the wind: they drift from the right to the left through the whole place, tumble and fall. One draw call, and all of the way is computed from the clock. */
import { DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import { dice } from "../painting/plan.ts";

export function createLeaves(many: number): { mesh: Mesh; dispose(): void } {
  const flat = new PlaneGeometry(1, 1, 2, 1), g = new InstancedBufferGeometry(), r = dice(23), seed = new Float32Array(many * 4); g.index = flat.index; g.setAttribute("position", flat.getAttribute("position")); g.setAttribute("uv", flat.getAttribute("uv")); for (let i = 0; i < seed.length; i++) seed[i] = r(); g.setAttribute("aSeed", new InstancedBufferAttribute(seed, 4)); g.instanceCount = many;
  const m = new ShaderMaterial({ name: "leaves", side: DoubleSide, uniforms: { ...look }, vertexShader: `${SHADE}
    attribute vec4 aSeed; varying vec2 vUv; varying vec3 vW, vN; varying float vTone;
    void main() {
      vUv = uv; vTone = aSeed.w; float t = uTime * (.75 + .5 * aSeed.y), gust = 1.6 * sin(uTime * .43 + aSeed.z * 2.); vec3 c = vec3(fract(aSeed.x - t * .055) * 56. - 28. - gust, 0., fract(aSeed.z + t * .013) * 52. - 28.);
      c.y = .15 + 7.5 * pow(fract(aSeed.y * 7. - t * .06), 1.3) + .4 * sin(t * 2.3 + aSeed.x * 9.); float a = t * (2. + 3. * aSeed.w) + aSeed.x * 20., b = t * 2.7 + aSeed.z * 20., s = .20 + .16 * aSeed.w;
      vec3 u = vec3(cos(a), sin(a) * .5, sin(a) * .86), v = normalize(cross(u, vec3(sin(b), cos(b), .3))); vec3 p = c + (u * position.x + v * position.y * .75) * s + cross(u, v) * abs(position.x) * s * .5; vW = p; vN = normalize(cross(u, v)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
    }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec2 vUv; varying vec3 vW, vN; varying float vTone;
    void main() {
      vec2 q = vUv * 2. - 1.; float wide = (1. - q.x * q.x) * (.62 + .20 * sin(q.x * 9.)); if (abs(q.y) > wide && !(abs(q.y) < .07 && q.x < -.7)) discard; shadeSee(vW); vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
      vec3 c = mix(mix(vec3(.72, .33, .05), vec3(.80, .52, .08), smoothstep(.2, .5, vTone)), vec3(.46, .15, .04), smoothstep(.72, .95, vTone)); c *= .65 + .35 * smoothstep(.03, .09, abs(q.y)); vec3 col = c * shadeLight(vW, n) + c * uKeyColor * .22;
      gl_FragColor = vec4(shadeFinish(col, vW), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "leaves"; mesh.frustumCulled = false; return { mesh, dispose() { flat.dispose(); g.dispose(); m.dispose(); } };
}
