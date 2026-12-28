/** One material for everything in the workshop: prints in layers, spools, metal, glass, and neon tubes that shine by themselves. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { PLASTIC } from "./plastic.ts";

/** What a surface is made of. NEON shines by itself. CUT is the open top of a print that is not finished: one sees how it is filled. For all others `extra` n above 0 is part of mat n, and swings when somebody bounces off it. */
export const PRINT = 0, WOUND = 1, METAL = 2, GLASS = 3, NEON = 4, CUT = 5, SMOOTH = 6;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A mat nods on its springs.
  if (aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; float k = s.z * smoothstep(.2, s.w, position.y); vW.x += k * .55 * sign(-s.x); vW.y -= abs(k) * .12; }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PLASTIC}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vTint.rgb; if (dot(n, v) < 0.) n = -n; float k = vKind.x, open = vTint.a;
  if (k < .5) { float g = layersOn(n, vW.y, .13); c = plasticLight(c * g, vW, n, v, .8) * open; }
  else if (k < 1.5) { float g = 1. - .30 * (.5 + .5 * cos(vM.y * 6.2832 / .085)) * (1. - smoothstep(.2, .6, fwidth(vM.y) / .085)); c = plasticLight(c * g, vW, n, v, 1.) * open; }
  else if (k < 2.5) { float e = pow(1. - max(dot(n, v), 0.), 4.); c = (c * shadeLight(vW, n) * .75 + (skyMirror(reflect(-v, n), .3) * .3 + e * .25) * c + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 40.) * .5) * open; }
  else if (k < 3.5) { float e = 1. - max(dot(n, v), 0.); c = c * (shadeLight(vW, n) * .4 + .1) + e * e * .4 + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 60.); }
  else if (k < 4.5) { float edge = max(dot(n, v), 0.); c = c * (1.1 + .9 * edge) + .35 * edge * edge; }
  else if (k < 5.5) { vec2 s = vec2(1., 1.7320508), q = vM / .34, a = mod(q, s) - s * .5, b = mod(q - s * .5, s) - s * .5, g = abs(dot(a, a) < dot(b, b) ? a : b); float hex = max(dot(g, normalize(s)), g.x), px = fwidth(q.x) * 1.5; c = c * shadeLight(vW, n) * mix(.35, 1.1, smoothstep(.38 - px, .42 + px, hex)); }
  else c = plasticLight(c, vW, n, v, .7) * open;
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (mats: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, mats.length) }, name: "print lab", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uSwing: { value: mats.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
