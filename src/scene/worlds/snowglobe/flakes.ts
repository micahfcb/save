/** Snow that falls around the camera, as it does after somebody has shaken the globe. One draw call. It is thicker at the start of a wave and when the jail door slams. */
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";

const BOX = 30;
export function createFlakes(many: number): { mesh: Points; stir: { value: number }; dispose(): void } {
  let seed = 5; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, g = new BufferGeometry(), p = new Float32Array(many * 3), k = new Float32Array(many * 2); for (let i = 0; i < many; i++) { p.set([roll() * BOX, roll() * 16, roll() * BOX], i * 3); k.set([roll(), roll()], i * 2); }
  g.setAttribute("position", new BufferAttribute(p, 3)); g.setAttribute("aSeed", new BufferAttribute(k, 2)); const stir = { value: 0 };
  const m = new ShaderMaterial({ name: "flakes", transparent: true, depthWrite: false, uniforms: { ...look, uStir: stir }, vertexShader: `${SHADE}
    attribute vec2 aSeed; uniform float uStir; varying float vOn;
    void main() {
      float t = uTime * (.55 + .5 * aSeed.x); vec3 q = position; q.y -= t; q.x += sin(uTime * .7 + aSeed.y * 40.) * .5 + uTime * .25; q.z += cos(uTime * .5 + aSeed.x * 40.) * .5;
      // Always in a box around the eye, and it swirls up when the globe is shaken.
      float w = uStir * (1. - aSeed.x * .5); q.y += w * 5.; q.x += w * 3. * sin(aSeed.y * 6.3 + w * 5.); q.z += w * 3. * cos(aSeed.y * 6.3 + w * 5.);
      vec3 mid = cameraPosition - vec3(viewMatrix[0].z, 0., viewMatrix[2].z) * 13.; q.xz = mid.xz + mod(q.xz - mid.xz, ${BOX}.) - ${BOX / 2}.; q.y = mod(q.y, 16.);
      vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; float far = -v.z; vOn = smoothstep(2., 5., far) * (1. - smoothstep(20., 27., far)) * smoothstep(0., .5, q.y) * (.55 + .45 * aSeed.y); gl_PointSize = min((.05 + .055 * aSeed.x) / uPixel.y / max(far, 1.) * projectionMatrix[1][1] * .5 * 2., .018 / uPixel.y); }`,
    fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying float vOn; void main() { float d = length(gl_PointCoord - .5) * 2., a = (1. - smoothstep(.35, 1., d)) * vOn * .85; if (a < .01) discard; gl_FragColor = vec4(shadeGrade(vec3(1.05, 1.08, 1.2)), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Points(g, m); mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.name = "flakes"; return { mesh, stir, dispose() { g.dispose(); m.dispose(); } };
}
