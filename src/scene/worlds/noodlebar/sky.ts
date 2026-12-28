/** Over the open box: dark blue cloth with small stars of gold thread, warm at its edge where the lanterns reach it. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "night cloth", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP; float hash21(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.545); }
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.); vec2 q = d.xz / (h + .55) * 11., c = floor(q), own = vec2(hash21(c), hash21(c + 5.3)), f = fract(q) - .25 - .5 * own; float star = own.x > .6 ? exp(-40. * min(abs(f.x) * 3. + abs(f.y) * .5, abs(f.y) * 3. + abs(f.x) * .5)) : 0.;
      vec3 col = mix(uSkyLow * .8, uSkyHigh, smoothstep(.1, .6, h)) + vec3(1., .74, .36) * star * smoothstep(.2, .45, h) * (.6 + .4 * sin(uTime * 2. + own.y * 40.));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
