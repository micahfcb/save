/** Long brushstrokes of apricot and blue above the festival. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "festival sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    varying vec3 vP;
    void main() {
      vec3 d = normalize(vP); float h = max(d.y, 0.), near = max(dot(d, uKey), 0.), a = atan(d.x, d.z), wave = h + .008 * sin(a * 7.) + .005 * sin(a * 17. + 2.);
      vec3 col = mix(uSkyLow,uSkyHigh,smoothstep(.015,.48,wave));
      float brush = sin(124.*wave+sin(21.*a))*.017 + sin(42.*wave)*.027;
      col += vec3(.82,.46,.21)*brush + vec3(.036,.021,.006)*cos(20.*a+wave*3.);
      col += uKeyColor * (pow(near, 18.) * .16 + 1.2 * smoothstep(.9955, .9966, near));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
