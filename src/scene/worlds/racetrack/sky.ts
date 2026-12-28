/** The end of a summer day: gold above the edge of the table, magenta, then violet, a few long clouds, and hills of building blocks far away. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { DUSK } from "./toy.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "race sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DUSK}
    varying vec3 vP;
    float bump(float v) { vec2 i = vec2(floor(v), floor(v) + 1.); vec2 h = fract(sin(i * 127.1) * 43758.5); float f = fract(v); return mix(h.x, h.y, f * f * (3. - 2. * f)); }
    float block(float v, float wide) { float i = floor(v / wide); return fract(sin(i * 91.7) * 4375.5); }
    void main() {
      vec3 d = normalize(vP); float a = atan(d.x, -d.z), near = max(dot(d, SUN), 0.), h = d.y; vec3 col = duskSky(vec3(d.x, max(h, 0.), d.z));
      // Broad passes of vermilion and yellow ink behind the skyline.
      float fan = step(.56,fract(a*5.092958 + h*.35));
      col = mix(col, mix(vec3(1.27,.26,.063),vec3(1.39,.76,.28),fan),.51*(1.-smoothstep(.03,.58,h)));
      // Long clouds, lit from below.
      for (int i = 0; i < 3; i++) { float f = float(i), y = .20 + f * .13, k = bump(a * (5. + f * 2.) + f * 7.) * bump(a * 13. + f * 3.), w = .012 + .05 * k, c = smoothstep(.10, .45, k) * (1. - smoothstep(w * .5, w, abs(h - y - .02 * sin(a * 3. + f)))); col = mix(col, mix(vec3(1.25, .55, .42), vec3(.42, .20, .46), smoothstep(-w, w * .8, h - y)), c * .75); }
      col += vec3(1.5, .72, .28) * (pow(near, 30.) * .55 + pow(near, 6.) * .12) + vec3(3.2, 2.2, 1.1) * smoothstep(.9945, .9956, near);
      // Two rows of block towers against the light.
      float far = .035 + .055 * block(a + 10., .085) * (.5 + .5 * sin(a * 2.3 + 1.)), close = .012 + .05 * block(a + 4., .13) * (.55 + .45 * sin(a * 3.1)), soft = fwidth(h) * .8;
      col = mix(col, mix(vec3(.50, .20, .40), vec3(1.2, .50, .25), pow(near, 5.)), (1. - smoothstep(far - soft, far + soft, h)) * .85); col = mix(col, mix(vec3(.24, .10, .28), vec3(.62, .22, .20), pow(near, 5.)), 1. - smoothstep(close - soft, close + soft, h));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
