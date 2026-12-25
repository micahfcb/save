/** Above the page: pale paper that turns blue in dots, and black speed lines that run in from the top. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import { BLACK, PRINT, ink } from "./print.ts";

export function createSky() {
  const g = new SphereGeometry(110, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), uniforms = { ...look, uLow: { value: ink("#f1e7cf") }, uMid: { value: ink("#93cbe4") }, uHigh: { value: ink("#4a97d2") }, uInk: { value: ink(BLACK) } };
  const m = new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms, vertexShader: `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0., cameraPosition.z), 1.); gl_Position = p.xyww; }`, fragmentShader: /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PRINT}
uniform vec3 uLow, uMid, uHigh, uInk; varying vec3 vD;
void main() {
  vec3 d = normalize(vD); float up = asin(clamp(d.y, -1., 1.)), round_ = atan(d.x, -d.z); vec2 p = vec2(round_, up) * 40.;
  vec3 col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.10, .50, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.42, .95, up)));
  // Speed lines: wedges from above, wide at the top. Each has its own length and place.
  float cell = round_ * 57.2958 / 5., id = floor(cell), h = fract(sin(id * 91.7) * 437.5), k = fract(sin(id * 27.3) * 917.3), from = .36 + .55 * h, wide = (up - from) * .36 * (.3 + k); 
  float line = edgeOf((wide - abs(fract(cell) - .3 - .4 * k)) * 1.) * step(from, up); col = mix(col, uInk, line);
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
