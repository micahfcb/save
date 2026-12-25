/** The sky is one large sheet with pleats that run away from the sun. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { SUN_GLSL } from "./light.ts";

export function createSky(): { mesh: Mesh; dispose(): void } {
  const g = new SphereGeometry(120, 24, 12), m = new ShaderMaterial({ name: "paper sky", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vP; void main() { vP = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }", fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    ${SUN_GLSL}
    varying vec3 vP;
    void main() {
      vec3 d = normalize(vP), x = normalize(cross(vec3(0., 1., 0.), SUN)), y = cross(SUN, x); float near = max(dot(d, SUN), 0.), h = max(d.y, 0.);
      vec3 col = mix(uSkyLow, uSkyHigh, smoothstep(.02, .72, h - near * .12)); col = mix(col, uKeyColor * vec3(.62, .60, .58), pow(near, 14.) * .34) + uKeyColor * (pow(near, 60.) * .22 + 1.6 * smoothstep(.9958, .9968, near));
      // Pleats: each is lit on one side. Near the sun and far around they fade out.
      float a = atan(dot(d, y), dot(d, x)) / 6.2832 * 44., side = abs(fract(a) - .5) * 2., wide = fwidth(a), fade = smoothstep(.05, .35, length(vec2(dot(d, x), dot(d, y)))) * step(0., dot(d, SUN)) * smoothstep(0., .5, dot(d, SUN));
      col *= 1. + fade * (.075 * smoothstep(.5 - wide, .5 + wide, fract(a)) - .035); col += fade * .035 * (1. - smoothstep(0., wide * 2.5, min(fract(a), 1. - fract(a)))) * step(wide, .5);
      gl_FragColor = vec4(shadeGrade(col), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
