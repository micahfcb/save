/** One material for everything at the fair: enamel, gold leaf, bent mirrors, lamps, striped cloth, sugar and popcorn, and the teal drums. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { FAIR } from "./fair.ts";
import { WHEEL } from "./light.ts";

/**
 * What a surface is made of. LAMP: `extra` is its place in the running light, below 0 it burns steadily. MIRROR: `extra` is how much it bends the picture. CLOTH: `extra` stripes for each unit of the place on the cloth, its color and cream.
 * DRUM: the bouncy things, `extra` is their number. FLUFF: sugar and popcorn. Add TURNS to one of them: it goes round with the great wheel. HANGS: the same, but it stays upright, `extra` is its angle on the wheel.
 */
export const ENAMEL = 0, GOLD = 1, MIRROR = 2, LAMP = 3, CLOTH = 4, DRUM = 5, FLUFF = 6, TURNS = 10, HANGS = 20;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform float uTime; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; float t = uTime * .13;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A drum gets flat and wide, and springs back.
  if (abs(aKind.x - 5.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .3 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  // The great wheel.
  if (aKind.x > 19.5) { float a = aKind.y + t; vW.xy += vec2(sin(a), cos(a)) * ${WHEEL.r.toFixed(2)}; vKind = vec2(aKind.x - 20., 0.); }
  else if (aKind.x > 9.5) { vec2 q = vW.xy - vec2(${WHEEL.x.toFixed(2)}, ${WHEEL.y.toFixed(2)}); float c = cos(t), s = sin(t); mat2 m = mat2(c, -s, s, c); vW.xy = m * q + vec2(${WHEEL.x.toFixed(2)}, ${WHEEL.y.toFixed(2)}); vN.xy = m * vN.xy; vKind.x -= 10.; }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${FAIR}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  // The strings of the roof hang where the camera flies: near to it they are gone.
  shadeSee(vW); if (vW.y > 6.5 && smoothstep(12., 18., distance(vW, cameraPosition)) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, gloss = .6, tight = 46., open = vTint.a;
  vec3 a = abs(n); vec2 m = (a.y > a.x && a.y > a.z ? vW.xz : a.x > a.z ? vW.zy : vW.xy) / 2.1; vec4 g = texture2D(uGrain, m); float edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  if (is < .5) { albedo *= .88 + .20 * g.g; extra = fairAt(vW, reflect(-v, normalize(n + (g.rgb - .5) * .05)), .6) * (.05 + .55 * edge); }
  else if (is < 1.5) { albedo *= .30; vec3 r = reflect(-v, normalize(n + (g.rgb - .5) * .14)); extra = vTint.rgb * (fairAt(vW, r, .55) * 1.25 + uKeyColor * .55 * smoothstep(.1, .95, dot(r, uKey)) + uFillUp * .30) * (.80 + .36 * g.g); gloss = 1.3; tight = 30.; }
  else if (is < 2.5) {
    // A bent mirror: what it shows is drawn out and squeezed. A soft band of light goes over the glass, and its edge is cut.
    vec3 b = normalize(n + vec3(0., sin(vM.y * 1.5 + vKind.y * 3.) * .10, 0.) * step(.01, vKind.y)), r = reflect(-v, b); albedo *= .10; extra = fairAt(vW, r, .22) * vec3(.95, .95, 1.15) + vec3(.030, .026, .060);
    float slant = vM.x * .55 + vM.y * .32, band = smoothstep(.0, .05, abs(fract(slant * .55 + .2) - .5) - .40); extra += vec3(.16, .14, .20) * band; gloss = 2.6; tight = 160.; }
  else if (is < 3.5) { float on = vKind.y < -.5 ? 1. : .66 + .34 * smoothstep(-.2, .6, sin(uTime * 3.2 - vKind.y * 1.0472)); albedo *= .3; extra = vTint.rgb * 2.5 * on; gloss = 0.; open = 1.; }
  else if (is < 4.5) { float w = clamp(fwidth(vM.x * vKind.y) * 1.2, .004, .4), s = abs(fract(vM.x * vKind.y) - .5) * 2.; albedo = mix(vTint.rgb, vec3(.86, .74, .58), smoothstep(.5 - w, .5 + w, s)); albedo *= .82 + .30 * g.g; extra = albedo * vec3(.30, .15, .07) * (1. - open * .4); gloss = .08; tight = 8.; }
  else if (is < 5.5) { albedo *= .9 + .18 * g.g; extra = fairAt(vW, reflect(-v, n), .7) * (.05 + .5 * edge); }
  else { albedo *= .74 + .5 * g.r; extra = albedo * (.20 + .4 * edge); gloss = .05; tight = 6.; n = normalize(n + (g.rgb - .5) * .6); }
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, drums: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, drums.length) }, name: "fair", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uSwing: { value: drums.length ? drums.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4(0, 0, 0, 1)] } } });
