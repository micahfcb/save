/** Round 3: the pen that drew the first issue. A feather as high as a tower stands in the far corner of the page. One draw call. */
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import type { Extra } from "./looks.ts";
import { PRINT, ink } from "./print.ts";

const LONG = 19, WIDE = 2.5, STEPS = 26;
const VERTEX = /* glsl */ `varying vec3 vW; varying vec2 vAt; void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vAt = uv; gl_Position = projectionMatrix * viewMatrix * q; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PRINT}
uniform vec3 uInk, uPale, uGold; varying vec3 vW; varying vec2 vAt;
void main() {
  // vAt: across in meters, and along from the nib, 0 to 1. The barbs run up and outward, and gaps split them.
  float x = vAt.x, y = vAt.y * ${LONG.toFixed(1)}, side = abs(x), barb = y - side * 1.1, vane = smoothstep(.22, .30, vAt.y) * sqrt(max(0., 1. - pow(max(0., vAt.y - .45) / .56, 2.))) * ${WIDE.toFixed(1)} * (.82 + .10 * sin(barb * 2.1) + .08 * sin(barb * 5.3 + sign(x)));
  float shaft = .20 * (1. - .75 * vAt.y); if (side > max(vane, shaft)) discard;
  float edge = max(vane, shaft) - side, line = 1. - edgeOf(edge - .13); vec3 col = mix(uPale, uGold, dots(vec2(x, y), .5, .75 * step(x, 0.) + .15)); line = max(line, (1. - edgeOf(abs(fract(barb * .55) - .5) - .045)) * step(shaft, side) * step(.32, fract(sin(floor(barb * .55) * 7.7) * 43.)));
  col = mix(col, uPale, 1. - edgeOf(side - shaft)); line = max(line, 1. - edgeOf(abs(side - shaft) - .06)); line = max(line, 1. - step(.10, vAt.y));
  gl_FragColor = vec4(shadeFinish(mix(col, uInk, line), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createQuill(): Extra {
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  // It leans to the side and bends back in a soft curve.
  for (let i = 0; i <= STEPS; i++) { const k = i / STEPS, x = 5.5 * k ** 1.6, y = LONG * k * (1 - 0.12 * k); for (const s of [-1, 1]) { position.push(x + s * WIDE * (1 - 0.1 * k), y - s * WIDE * 0.42 * k, -0.6 * k * k); uv.push(s * WIDE, k); } if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2 + 1, i * 2 - 2, i * 2 + 1, i * 2); }
  const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(position), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(index);
  const m = new ShaderMaterial({ name: "quill", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: 2, uniforms: { ...look, uInk: { value: ink("#1d1712") }, uPale: { value: ink("#fff6dc") }, uGold: { value: ink("#e0a93c") } } });
  const root = new Mesh(g, m); root.name = "quill"; root.position.set(12, 0, -25); return { root, dispose() { g.dispose(); m.dispose(); } };
}
