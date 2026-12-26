/** A clean summer sky. The clouds and the sun are toys and stand in things.ts. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { DAY } from "./light.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "pool sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${DAY}
    varying vec3 vP;
    void main() {
      vec3 d = normalize(vP); float a = atan(d.x, -d.z), h = d.y; vec3 col = daySky(vec3(d.x, max(h, 0.), d.z)) * .92;
      // Rays of the sun, very soft, and round trees far away.
      float way = atan(uKey.x, -uKey.z), ray = .5 + .5 * sin((a - way) * 26. + sin((a - way) * 9.) * 2.); col += vec3(.16, .14, .08) * ray * pow(max(dot(d, uKey), 0.), 5.);
      float tree = .050 + .016 * abs(sin(a * 9.)) + .012 * abs(sin(a * 23. + 1.)), soft = fwidth(h) * .8, near = .026 + .012 * abs(sin(a * 14. + 2.)); col = mix(col, vec3(.26, .62, .52), 1. - smoothstep(tree - soft, tree + soft, h)); col = mix(col, vec3(.13, .47, .24), 1. - smoothstep(near - soft, near + soft, h));
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
