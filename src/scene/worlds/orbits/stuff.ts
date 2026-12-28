/** One material for everything that stands in the park: clipped hedges, stone, glossy paint, gold, water, petals, flags, rubber and lamps. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { dark } from "./light.ts";

/**
 * What a surface is made of. The place on it is in meters. `extra`: 10 + n belongs to moon number n and is pressed together when somebody bounces.
 * PETAL: x along the bed, y up. FLAG: extra 0 to 1 is its place in the wind. SPIN: a ball that turns, x is its turn from 0 to 1, y from -1 to 1. LAMP: it glows in the dark. FLOAT: extra 0 to 1, a balloon that hangs in the air.
 */
export const LEAF = 0, STONE = 1, PAINT = 2, GOLD = 3, WATER = 4, PETAL = 5, FLAG = 6, SPIN = 7, RUBBER = 8, LAMP = 9, MIRROR = 10, FLOAT = 11;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; uniform float uTime; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vec3 p = position;
  if (aKind.y > 9.5) { vec4 s = uSwing[int(aKind.y - 9.5)]; p.y *= 1. - .30 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .10 * s.z * smoothstep(0., s.w, position.y)); }
  else if (abs(aKind.x - ${FLAG}.) < .5) { float k = aTint.a; p += normal * sin(uTime * 3.1 + aKind.y * 40. + position.y * 5.) * .10 * k; }
  else if (abs(aKind.x - ${FLOAT}.) < .5) { p.y += sin(uTime * .45 + aKind.y * 30.) * .55; p.x += sin(uTime * .21 + aKind.y * 17.) * .9; }
  vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * w; }`;
const is = (n: number) => `abs(vKind.x - ${n}.) < .5`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uGrain; uniform float uDark; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float gloss = .05, tight = 20., open = min(vTint.a, 1.), edge = 1. - max(dot(n, v), 0.), far = smoothstep(.012, .07, length(fwidth(vM)));
  vec4 g = texture2D(uGrain, vM / (${is(LEAF)} ? 1.15 : 1.9));
  if (${is(LEAF)}) {
    // Thousands of small leaves: some look at the sun, and between them it is dark.
    float leaf = mix(g.a, .55, far * .8), tone = g.g; n = normalize(n + (vec3(g.r, g.a, g.b) - .5) * (1.1 - .8 * far)); albedo *= (.36 + 1.05 * leaf) * (.80 + .40 * tone); albedo = mix(albedo, albedo * vec3(1.35, 1.2, .55), smoothstep(.72, .95, g.r) * .6 * (1. - far)); extra = vTint.rgb * uKeyColor * (.10 + .22 * pow(edge, 2.)); gloss = .10 * leaf; tight = 12.;
  } else if (${is(STONE)}) { albedo *= .80 + .30 * g.g; vec2 c = fract(vM * 5.3 + g.g * .2) - .5; albedo = mix(albedo, albedo * mix(vec3(.62, .82, .90), vec3(1.05, .70, .74), step(.5, fract(dot(floor(vM * 5.3), vec2(.37, .71))))), (1. - smoothstep(.16, .20, length(c))) * step(.55, fract(sin(dot(floor(vM * 5.3), vec2(12.9, 78.2))) * 437.5)) * (1. - far)); gloss = .18; tight = 24.; }
  else if (${is(PAINT)}) { albedo *= .94 + .10 * g.g; extra = skyMirror(reflect(-v, n), .35) * (.03 + .30 * pow(edge, 3.)); gloss = .8; tight = 60.; }
  else if (${is(GOLD)}) { vec3 m = skyMirror(reflect(-v, normalize(n + (g.rgb - .5) * .06)), .30); extra = m * vTint.rgb * (.75 + .5 * pow(edge, 3.)); albedo *= .45; gloss = 1.; tight = 50.; }
  else if (${is(WATER)}) { vec2 q = vM * .7; float a = texture2D(uGrain, q + vec2(uTime * .05, -uTime * .22)).g, b = texture2D(uGrain, q * 1.7 - vec2(uTime * .07, uTime * .31)).g, w = a + b - 1.; n = normalize(n + vec3(w, 0., a - b) * .5); albedo *= .8 + .5 * w; albedo = mix(albedo, vec3(1.), smoothstep(.18, .42, w)); extra = skyMirror(reflect(-v, n), .2) * (.10 + .6 * pow(edge, 3.)); gloss = 1.2; tight = 70.; }
  else if (${is(PETAL)}) { albedo *= .84 + .30 * smoothstep(0., .22, vM.y); extra = vTint.rgb * uKeyColor * .16; }
  else if (${is(FLAG)}) { albedo *= .92 + .12 * g.b; extra = vTint.rgb * uKeyColor * .20 * (.5 + max(-dot(n, uKey), 0.)); }
  else if (${is(SPIN)}) { float u = vM.x + uTime * .045, s = sin(vM.y * 7. + texture2D(uGrain, vec2(u * 2., vM.y * .5)).g * 3.4); albedo = mix(albedo, vec3(.95, .92, .86), smoothstep(-.15, .15, s) * .75); extra = skyMirror(reflect(-v, n), .15) * (.06 + .5 * pow(edge, 3.)); gloss = 1.4; tight = 90.; }
  else if (${is(RUBBER)}) { albedo *= .90 + .16 * g.g; extra = vTint.rgb * uRimColor * .20 * pow(edge, 2.); gloss = .28; tight = 14.; }
  else if (${is(LAMP)}) { extra = vTint.rgb * (.35 + 3.0 * uDark); albedo *= .75; gloss = .9; tight = 60.; }
  else if (${is(MIRROR)}) { float r = length(vM); vec3 m = mix(vec3(2.6, 2.35, 1.5), vec3(1.25, 1.55, 1.7), smoothstep(.1, .95, r)); m += vec3(1.4, 1.2, .6) * (.5 + .5 * sin(atan(vM.y, vM.x) * 8. + uTime * .8)) * (1. - r) ; extra = mix(m, vec3(.10, .12, .30) + vec3(.9, .85, 1.1) * smoothstep(.55, .5, abs(r - .5) * 6.), uDark); albedo *= .1; gloss = .6; }
  else { albedo *= .95 + .08 * g.g; extra = vTint.rgb * uKeyColor * .13 + vTint.rgb * uDark * .8; gloss = .35; tight = 24.; }
  vec3 col = albedo * shadeLight(vW, n) * open + extra * mix(.5, 1., open) + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`.replace("smoothstep(.55, .5, abs(r - .5) * 6.)", "(1. - smoothstep(.5, .55, abs(r - .5) * 6.))");
export const stuff = (grain: Texture, moons: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, moons.length) }, name: "planet park", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uDark: dark, uGrain: { value: grain }, uSwing: { value: moons.length ? moons.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
