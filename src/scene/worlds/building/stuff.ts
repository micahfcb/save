/** One material for everything on the building site: painted wood with worn edges, raw planks, sheet metal, bricks of clay, heaps of sand, rubber, windows with light. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { NOISE } from "./light.ts";

/** What a surface is made of. The place on the cloth is in meters. LAMP shines by itself. For all others `extra` n above 0 is part of mat n, and swings when somebody bounces off it. */
export const PAINT = 0, PLANK = 1, METAL = 2, BRICK = 3, HEAP = 4, GUM = 5, LAMP = 6;

/** Colors of what the surfaces are made of. Used by the crane too, so that it is of the same wood. */
export const SURFACE = /* glsl */ `
${NOISE}
float jointAt(float x, float wide, float px) { return 1. - smoothstep(wide, wide + px, abs(fract(x + .5) - .5)); }
/** albedo and gloss of kind k at the place m of the cloth, w in the world. */
vec4 madeOf(float k, vec2 m, vec3 dyed, vec3 w, inout vec3 n) {
  vec3 c = dyed; float gloss = .25; vec2 px = max(fwidth(m), vec2(1e-4));
  if (k < .5) {
    // Thick paint on wood: the grain shows through a little, and it is worn off in spots.
    float grain = siteNoise(vec2(m.x * 1.6, m.y * 22.)), worn = siteNoise(m * 2.7) * .55 + siteNoise(m * 9.) * .45; c *= .86 + .20 * grain; c = mix(c, vec3(.62, .40, .23), smoothstep(.745, .80, worn) * .8); gloss = .45 * (1. - smoothstep(.70, .78, worn));
  } else if (k < 1.5) {
    float y = m.y / .32, far = smoothstep(.25, .8, px.y / .32), gap = jointAt(y, .05, px.y / .32) * (1. - far), id = floor(y + .5), ring = siteNoise(vec2(m.x * 1.1 + id * 7., m.y * 15.)); c *= (.80 + .30 * mix(siteHash(vec2(id, 4.)), .5, far)) * (.78 + .36 * ring); float knot = length((fract(vec2(m.x * .45 + id * .37, y)) - .5) * vec2(2.2, .8)); c *= mix(.55, 1., smoothstep(.05, .12, knot)); c = mix(c, vec3(.10, .055, .03), gap * .85); gloss = .12;
  } else if (k < 2.5) { c *= .86 + .24 * siteNoise(vec2(m.x * 1.1, m.y * 16.)); gloss = .8; }
  else if (k < 3.5) {
    vec2 b = vec2(m.x / .74, m.y / .34); b.x += step(1., mod(b.y, 2.)) * .5; vec2 id = floor(b); float far = smoothstep(.2, .8, max(px.x / .74, px.y / .34)), gap = max(jointAt(b.x, .04, px.x / .74), jointAt(b.y, .08, px.y / .34)) * (1. - far); c *= mix(.78 + .42 * siteHash(id), .98, far) * (.9 + .2 * siteNoise(m * 11.)); c = mix(c, vec3(.74, .62, .47), gap * .85); n = normalize(n + vec3(0., -.25 * gap, 0.)); gloss = .06;
  } else if (k < 4.5) {
    float g = siteNoise(w.xz * 34. + w.y * 21.), big = siteNoise(w.xz * 1.7 + w.y * 1.3); c *= .80 + .22 * g + .22 * big; c += vec3(.50, .42, .30) * step(.965, siteHash(floor(w.xz * 42. + w.y * 30.))) * .5; gloss = .0;
  } else { c *= .92 + .12 * siteNoise(m * 6.); gloss = .5; }
  return vec4(c, gloss);
}`;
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
${SURFACE}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), own = vec3(0.); if (dot(n, v) < 0.) n = -n; float open = vTint.a; vec4 s = vec4(vTint.rgb * .3, .3);
  if (vKind.x > 5.5) own = vTint.rgb * 1.5; else s = madeOf(vKind.x, vM, vTint.rgb, vW, n);
  float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  // Sand lies on everything that looks up.
  float dust = smoothstep(.55, .95, n.y) * smoothstep(.35, .75, siteNoise(vW.xz * 1.9)) * step(vKind.x, 5.5) * step(abs(vKind.x - 4.), 5.) * .5; s.rgb = mix(s.rgb, vec3(.78, .56, .33), vKind.x > 3.5 && vKind.x < 4.5 ? 0. : dust);
  vec3 col = s.rgb * shadeLight(vW, n) * open + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * s.a * .35 * open + uSkyLow * edge * s.a * .4 * open + own;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (mats: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, mats.length) }, name: "building site", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uSwing: { value: mats.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
