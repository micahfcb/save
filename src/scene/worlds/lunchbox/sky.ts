/** The sky over the picnic, as one sees it out of an open box: warm at the edge, deep blue above, with a few soft clouds. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(140, 24, 12), m = new ShaderMaterial({ name: "picnic sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP;
    float puff(vec2 p, vec2 at, float r) { vec2 q = (p - at) / r; float d = 1e3; for (int i = 0; i < 4; i++) { float k = float(i); d = min(d, length(q - vec2(k * .62 - .9, .16 * sin(k * 2.4))) - (.42 + .16 * sin(k * 1.9 + 1.))); } return d; }
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.), near = max(dot(d, uKey), 0.), a = atan(d.x, -d.z);
      vec3 col = mix(uSkyLow, uSkyHigh, smoothstep(.0, .62, h));
      for (int i = 0; i < 6; i++) { float k = float(i); vec2 at = vec2(-2.7 + k * 1.05 + .012 * uTime * .4, .34 + .11 * sin(k * 2.7)); vec2 p = vec2(mod(a - at.x + 3.1416, 6.2832) - 3.1416 , h - at.y); float c = puff(p * vec2(1., 1.5), vec2(0.), .17 + .04 * sin(k * 5.)), s = smoothstep(.05, -.05, c); col = mix(col, mix(vec3(.80, .86, .95), vec3(1.25, 1.18, 1.05), smoothstep(-.10, .12, p.y)), s); }
      col += uKeyColor * (pow(near, 22.) * .16 + 1.4 * smoothstep(.9965, .9975, near));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
