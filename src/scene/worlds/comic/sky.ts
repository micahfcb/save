/** Above the page: pale paper that turns blue in dots, and black speed lines that run in from the top. */
import { BackSide, Mesh, ShaderMaterial, SphereGeometry } from "three";
import { SHADE, look } from "../../kit.ts";
import type { Look } from "./looks.ts";
import { PRINT, ink } from "./print.ts";

export function createSky({ low, mid, high, lines, shape }: Look["sky"]) {
  const g = new SphereGeometry(110, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), uniforms = { ...look, uLow: { value: ink(low) }, uMid: { value: ink(mid) }, uHigh: { value: ink(high) }, uInk: { value: ink(lines) } };
  const m = new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms, defines: shape ? { [shape.toUpperCase()]: 1 } : {}, vertexShader: `varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0., cameraPosition.z), 1.); gl_Position = p.xyww; }`, fragmentShader: /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PRINT}
uniform vec3 uLow, uMid, uHigh, uInk; varying vec3 vD;
void main() {
  vec3 d = normalize(vD); float up = asin(clamp(d.y, -1., 1.)), round_ = atan(d.x, -d.z); vec2 p = vec2(round_, up) * 40.;
  vec3 col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.10, .50, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.42, .95, up)));
  #if defined(RAYS)
  // Broad beams from behind the jail, with dots toward the top.
  float beam = abs(fract(atan(round_, up + .12) * 28. / 6.2832) - .5) - .25; col = mix(uLow, uMid, edgeOf(beam * .2) * smoothstep(-.1, .1, d.y + .3)); col = mix(col, uHigh, dots(p, 1.15, smoothstep(.15, .9, up)));
  #elif defined(MOON)
  col = mix(uLow, uMid, dots(p, 1.15, smoothstep(.02, .28, up))); col = mix(col, uHigh, dots(p + .5, 1.15, smoothstep(.20, .60, up)));
  vec2 m = vec2(round_ + .175, up - .13); float r = length(m) - .095; vec3 pale = mix(vec3(1.25, 1.15, .82), uLow * 1.6, dots(p, .9, smoothstep(-.02, .12, m.x - m.y * .5) * .9)); col = mix(col, uInk, edgeOf(.012 - r)); col = mix(col, pale, edgeOf(-r));
  #else
  // Speed lines: wedges from above, wide at the top. Each has its own length and place.
  float cell = round_ * 57.2958 / 5., id = floor(cell), h = fract(sin(id * 91.7) * 437.5), k = fract(sin(id * 27.3) * 917.3), from = .36 + .55 * h, wide = (up - from) * .36 * (.3 + k); 
  float line = edgeOf((wide - abs(fract(cell) - .3 - .4 * k)) * 1.) * step(from, up); col = mix(col, uInk, line);
  #endif
  gl_FragColor = vec4(shadeGrade(col), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const mesh = new Mesh(g, m); mesh.name = "sky"; mesh.frustumCulled = false; mesh.renderOrder = -1; return { mesh, dispose() { g.dispose(); m.dispose(); } };
}
