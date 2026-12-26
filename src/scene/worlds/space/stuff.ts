/** One material for everything in the hall: velvet, polished brass, dark wood, lamps, and the painted toy planets. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";

/** What a surface is made of. The place on the cloth is in meters. VELVET with `extra` n is number n of the bouncy drums, and swings when somebody bounces. GLOW: light, `extra` is how it flickers. PAINT: a painted ball, `extra` is its pattern. */
export const VELVET = 0, BRASS = 1, WOOD = 2, GLOW = 3, PAINT = 4, GLASS = 5;

/** The room as brass sees it: a dark dome, the warm strip of light around it, and the projector. */
export const HALL = /* glsl */ `
vec3 hallAt(vec3 d) { float h = d.y / max(length(d.xz), .2); vec3 c = mix(vec3(.030, .018, .085), vec3(.05, .07, .30), smoothstep(-.1, .9, h)); c += vec3(1.7, .82, .34) * exp(-pow((h - .10) * 5.5, 2.)); c += vec3(.8, .95, 1.6) * pow(max(dot(d, uKey), 0.), 40.) * 3.; return c * (h < 0. ? mix(.3, 1., exp(h * 4.)) : 1.); }`;
/** Patterns of painted planets. p: place on a ball of radius 1. */
export const PLANETS = /* glsl */ `
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + 1.), f.x), f.y), f.z); }
vec3 planetAt(vec3 p, float which) {
  if (which < .5) { float y = p.y * 4.2 + (n3(p * 3.) - .5) * .7, s = sin(y * 2.6); vec3 c = mix(vec3(.93, .78, .52), vec3(.86, .42, .58), smoothstep(-.1, .1, s)); c = mix(c, vec3(.52, .26, .56), smoothstep(.82, .9, s)); vec2 o = vec2(atan(p.x, p.z) - .5, p.y + .28) / vec2(.42, .17); return mix(c, vec3(.96, .90, .76), 1. - smoothstep(.8, 1., length(o))); }
  if (which < 1.5) { float s = sin(p.y * 9. + 1.) * .5 + .5; return mix(vec3(.96, .80, .34), vec3(.99, .92, .66), smoothstep(.4, .6, s)); }
  if (which < 2.5) { float l = n3(p * 2.3 + 4.) * .7 + n3(p * 5.2) * .3, k = smoothstep(.50, .53, l); vec3 c = mix(vec3(.05, .42, .78), vec3(.36, .74, .28), k); c = mix(c, vec3(.55, .86, .95), (1. - k) * smoothstep(.44, .5, l)); float w = n3(p * vec3(3., 7., 3.) + 9.); return mix(c, vec3(.95), max(smoothstep(.66, .72, w), smoothstep(.80, .86, abs(p.y)))); }
  if (which < 3.5) { float s = atan(p.x, p.z) * 2.5465 + p.y * 3.4; float k = abs(fract(s * .5) - .5) * 2.; return mix(vec3(.13, .62, .60), vec3(.80, .97, .86), smoothstep(.45, .55, k)); }
  if (which < 4.5) { vec3 c = vec3(.62, .42, .86); for (int i = 0; i < 7; i++) { float a = float(i) * 2.4, y = 1. - float(i) * .29; vec3 o = vec3(cos(a) * sqrt(max(0., 1. - y * y)), y, sin(a) * sqrt(max(0., 1. - y * y))); float d = distance(p, o), r = .24 + .10 * fract(a * 3.7); c = mix(c, vec3(.42, .24, .66), 1. - smoothstep(r - .03, r, d)); c = mix(c, vec3(.84, .70, .98), smoothstep(r - .02, r + .01, d) * (1. - smoothstep(r + .03, r + .07, d))); } return c; }
  if (which < 5.5) { float a = atan(p.x, p.z) * .9549, y = p.y * 2.6, k = mod(floor(a * 2.) + floor(y), 2.); return mix(vec3(.96, .56, .70), vec3(.98, .93, .86), k); }
  // The gray moon with its craters.
  vec3 c = vec3(.56, .56, .62) * (.86 + .3 * n3(p * 4.)); for (int i = 0; i < 9; i++) { float a = float(i) * 2.4 + 1., y = .92 - float(i) * .23; vec3 o = vec3(cos(a) * sqrt(max(0., 1. - y * y)), y, sin(a) * sqrt(max(0., 1. - y * y))); float d = distance(p, o), r = .16 + .16 * fract(a * 5.3); c = mix(c, vec3(.36, .36, .43), 1. - smoothstep(r - .04, r, d)); c = mix(c, vec3(.80, .80, .84), smoothstep(r - .03, r, d) * (1. - smoothstep(r + .02, r + .06, d))); } return c;
}`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN, vP; varying vec2 vM, vKind; varying vec4 vTint;
#ifdef MOVING
attribute vec4 aTurn; uniform float uTurnTime;
#endif
void main() {
  vec3 p = position, n = normal; vP = n;
  if (aKind.x < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; p.y *= 1. - .24 * s.z; p.xz = s.xy + (p.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  #ifdef MOVING
  // aTurn: speed around the hall, speed around itself, and its own middle (distance, height). It lies on the line x 0 before it is turned.
  float b = uTurnTime * aTurn.y; if (aTurn.y != 0.) { vec3 m = vec3(0., aTurn.w, aTurn.z), q = p - m; float c = cos(b), s = sin(b); q.xz = mat2(c, s, -s, c) * q.xz; n.xz = mat2(c, s, -s, c) * n.xz; p = q + m; }
  float a = aTint.a * 6.28318 + uTurnTime * aTurn.x, c = cos(a), s = sin(a); p.xz = mat2(c, s, -s, c) * p.xz; n.xz = mat2(c, s, -s, c) * n.xz;
  #endif
  vW = p; vN = n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL}
${PLANETS}
uniform sampler2D uGrain; varying vec3 vW, vN, vP; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; vec4 g = texture2D(uGrain, vM / 1.6); float far = smoothstep(.01, .06, length(fwidth(vM))), gloss = 0., tight = 30., open = vTint.a, edge = 1. - max(dot(n, v), 0.);
  #ifdef MOVING
  open = 1.;
  #endif
  if (vKind.x < .5) { albedo *= .84 + .34 * g.g + .30 * (g.r - .5) * (1. - far); extra = (vTint.rgb * 1.3 + vec3(.06, .05, .12)) * pow(edge, 2.) * (uFillUp * .9 + uKeyColor * .30 * max(dot(n, uKey) + .5, 0.)); }
  else if (vKind.x < 1.5) { vec3 m = normalize(n + (g.rgb - .5) * .06); extra = hallAt(reflect(-v, m)) * vTint.rgb * (.75 + .6 * pow(edge, 4.)); albedo *= .30; gloss = .9; tight = 40.; extra *= .88 + .2 * g.b; }
  else if (vKind.x < 2.5) { float ring = sin((vM.x + g.g * .5) * 26.) * .5 + .5; albedo *= .78 + .34 * ring; extra = hallAt(reflect(-v, n)) * (.05 + .30 * pow(edge, 4.)); gloss = .22; tight = 40.; }
  else if (vKind.x < 3.5) { extra = vTint.rgb * (2.1 + .25 * sin(uTime * (1.3 + vKind.y) + vKind.y * 9.)); albedo *= .2; }
  else if (vKind.x < 4.5) { albedo = planetAt(normalize(vP), vKind.y); albedo *= .92 + .14 * g.g; extra = hallAt(reflect(-v, n)) * (.03 + .24 * pow(edge, 4.)) + uRimColor * .32 * pow(edge, 3.); gloss = .30; tight = 26.; }
  else { extra = hallAt(reflect(-v, n)) * (.25 + .75 * pow(edge, 3.)) * vTint.rgb; albedo *= .25; gloss = 1.4; tight = 90.; }
  vec3 col = albedo * shadeLight(vW, n) * open + extra * mix(.45, 1., open) + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, drums: readonly Solid[], moving = false) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, drums.length), ...(moving ? { MOVING: 1 } : {}) }, name: moving ? "orrery" : "velvet and brass", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uTurnTime: look.uTime, uGrain: { value: grain }, uSwing: { value: drums.length ? drums.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
