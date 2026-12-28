/** The evening over the bed: honey, rose and lilac, a round cushion for a sun, clouds of cotton, and stars on threads. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { SUN } from "./light.ts";

export function createSky() {
  const g = new SphereGeometry(118, 24, 14), at = SUN.map((v) => v / Math.hypot(...SUN)), m = new ShaderMaterial({ name: "evening", side: BackSide, depthWrite: false, uniforms: { ...look }, vertexShader: "varying vec3 vW; void main() { vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }", fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
varying vec3 vW;
float soft(vec2 p) { return sin(p.x) * sin(p.y + 1.3 * sin(p.x * .7)) * .5 + .5; }
void main() {
  vec3 d = normalize(vW), sun = vec3(${at.map((v) => v.toFixed(4)).join(", ")}); float up = clamp(d.y * 1.7, 0., 1.), q = atan(d.x, -d.z);
  vec3 col = mix(vec3(1.25, .74, .38), vec3(.98, .46, .48), smoothstep(0., .34, up)); col = mix(col, vec3(.42, .30, .66), smoothstep(.26, .78, up)); col = mix(col, vec3(.16, .17, .46), smoothstep(.7, 1., up));
  // Bands of cotton, thicker below.
  float a = q * 5., band = soft(vec2(a, d.y * 26.)) * .6 + soft(vec2(a * 2.3 + 1., d.y * 47.)) * .4; col = mix(col, vec3(1.25, .86, .68), smoothstep(.55, .85, band) * (1. - smoothstep(.15, .62, up)) * .6);
  // The light of the sun cushion around it.
  float near = max(dot(d, sun), 0.); col += vec3(1., .56, .22) * (pow(near, 14.) * .5 + pow(near, 120.) * .8);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }), mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1;
  return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
