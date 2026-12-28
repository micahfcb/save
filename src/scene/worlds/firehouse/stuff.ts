/** One material for everything that stands in the fire station: red lacquer, chrome and brass, rubber, wood, cloth, plush, and lamps that shine by themselves. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { HALL_GLSL } from "./hall.ts";

/**
 * What a surface is made of. LACQUER is thick and shiny. METAL is chrome or brass, by its color. SHUTTER is a chrome door that rolls up. BEACON is a lamp whose light goes round slowly.
 * HOSE is cloth with a red line. For HOSE `extra` n above 0 is part of coil n, which swings when somebody bounces off it.
 */
export const LACQUER = 0, METAL = 1, SHUTTER = 2, RUBBER = 3, GLASS = 4, LAMP = 5, BEACON = 6, WOOD = 7, CLOTH = 8, HOSE = 9, PLUSH = 10;

export const SURFACE = /* glsl */ `
vec3 lacquer(vec3 c, vec3 w, vec3 n, vec3 v) {
  float face = max(dot(n, v), 0.), edge = pow(1. - face, 4.); vec3 to = reflect(-v, n);
  return c * (shadeLight(w, n) * .92 + .06) + hallAt(w, to) * (.055 + .50 * edge) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 90.) * .9;
}
vec3 metal(vec3 c, vec3 w, vec3 n, vec3 v) {
  float edge = pow(1. - max(dot(n, v), 0.), 4.); vec3 to = reflect(-v, n), seen = hallAt(w, to); seen = mix(seen, vec3(.95, .92, .90), .10 + .25 * smoothstep(.0, .9, to.y));
  return c * (seen * 1.05 + shadeLight(w, n) * .20) + edge * .25 * seen + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * .8;
}`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; uniform vec4 uSwing[SWINGS]; attribute vec4 aTint; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A coil gets flat and wide.
  if (aKind.x > 8.5 && aKind.x < 9.5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .26 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  vN = normal; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL_GLSL}
${SURFACE}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vTint.rgb; if (dot(n, v) < 0.) n = -n; float k = vKind.x;
  if (k < .5) c = lacquer(c, vW, n, v);
  else if (k < 1.5) c = metal(c, vW, n, v);
  else if (k < 2.5) { float a = vM.y / .17, far = 1. - smoothstep(.25, .7, fwidth(a)); n = normalize(n + vec3(0., sin(a * 6.2832) * .55 * far, 0.)); c = metal(c, vW, n, v) * (1. - .35 * far * smoothstep(.40, .5, abs(fract(a) - .5))); }
  else if (k < 3.5) { float e = pow(1. - max(dot(n, v), 0.), 3.); c = c * shadeLight(vW, n) + e * hallAt(vW, reflect(-v, n)) * .16; }
  else if (k < 4.5) { vec3 to = reflect(-v, n); float e = pow(1. - max(dot(n, v), 0.), 3.); c = c * (.35 + .25 * n.y) + hallAt(vW, to) * (.22 + .6 * e) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 200.) * 2.; }
  else if (k < 5.5) { float f = max(dot(n, v), 0.); c = c * (1.2 + .9 * f) + .30 * f * f; }
  // Once round in five seconds. It never goes on and off.
  else if (k < 6.5) { float a = uTime * 1.25 + vKind.y; vec2 way = vec2(sin(a), cos(a)); float on = pow(max(dot(normalize(n.xz + vec2(1e-3)), way), 0.), 3.); c = c * (.45 + 2.4 * on) + on * .55 + pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * .6; }
  else if (k < 7.5) { float ring = hallNoise(vec2(vM.x * 1.3, vM.y * 13.)) * .6 + hallNoise(vec2(vM.x * 4., vM.y * 46.)) * .4; c = c * mix(.72, 1.14, ring) * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 24.) * .12; }
  else if (k < 8.5) { float w = hallNoise(vM * 9.) * .10 + .95; c = c * w * shadeLight(vW, n) + pow(1. - max(dot(n, v), 0.), 3.) * c * .25; }
  else if (k < 9.5) { float s = sin(vM.x * 38.) * .5 + .5; c = mix(c, vec3(.55, .035, .03), smoothstep(.74, .78, fract(vM.y))); c = c * (.86 + .16 * s) * shadeLight(vW, n) + pow(1. - max(dot(n, v), 0.), 3.) * c * .2; }
  else { float s = hallNoise(vM * 3.1); c = mix(c, vec3(.05, .04, .05), step(.66, s) * vKind.y); float e = pow(1. - max(dot(n, v), 0.), 2.); c = c * (shadeLight(vW, n) * (.9 + .2 * hallNoise(vM * 40.))) + e * (c + .1) * .35; }
  if (k < 4.5 || k > 6.5) c *= vTint.a; gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (coils: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, coils.length) }, name: "fire station", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uSwing: { value: coils.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
