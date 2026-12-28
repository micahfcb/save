import { PRINT } from "./print.ts";
/**
 * The one material of the toys: glossy plastic, metal-flake paint with a clear coat, chrome, rubber, lamps, printed checks and stripes, foam, glass and the brushes of the car wash.
 * It needs no picture. All of it mirrors the same evening: a dark table below, the burning edge of the sky, violet above, and one long bright cloud.
 * `uPart`: places of the moving parts, by the number that each corner carries. `uLit`: how much a part shines by itself.
 */
import { Matrix4, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";
import { SUN_GLSL } from "./light.ts";

/** What a shiny thing sees. soft: 0 a mirror, 1 a dull one. */
export const DUSK = /* glsl */ `${SUN_GLSL}
vec3 duskSky(vec3 d) {
  float up = max(d.y, 0.), near = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-4), SUNWAY), 0.), burn = near * near;
  vec3 low = mix(vec3(.62, .24, .40), vec3(1.55, .66, .22), burn), mid = mix(vec3(.30, .15, .42), vec3(.78, .28, .34), burn), high = vec3(.085, .085, .30);
  return mix(mix(low, mid, smoothstep(.0, .26, up)), high, smoothstep(.16, .78, up));
}
vec3 duskMirror(vec3 r, float soft) {
  float s = .02 + soft * .45; vec3 c = mix(vec3(.10, .05, .10), vec3(.24, .12, .17), smoothstep(-.9, -.05, r.y));
  c = mix(c, duskSky(vec3(r.x, max(r.y, .0), r.z)) * 1.12, smoothstep(-s, s, r.y));
  // The long cloud and the sun.
  float bar = smoothstep(.40 - s, .46 + s * .3, r.y) * (1. - smoothstep(.58 - s * .3, .66 + s, r.y)) * (.55 + .45 * smoothstep(-.6, .5, r.x * .3 - r.z)); c += vec3(1.05, .74, .66) * bar * mix(1., .38, soft);
  c += uKeyColor * mix(3.2, .5, soft) * pow(max(dot(r, uKey), 0.), mix(260., 9., soft)); return c;
}`;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
#ifdef CARS
attribute vec4 aCar;
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  #ifdef WAVES
  // Flags: the free end moves most.
  if (aStuff.z > .5) { float a = uTime * 4.2 + uv.x * 2.1 + aStuff.z * 1.7, k = min(uv.x * .45, 1.); p += normal * sin(a) * .24 * k; p.y += cos(a * .7) * .07 * k; n = normalize(n + vec3(.0, .25, .0) * cos(a) + cross(normal, vec3(0., 1., 0.)) * cos(a) * .55); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  // A tire wall that was hit swells and sways.
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Color and light of one place. Boss and hero use it too. */
export const PAINT = /* glsl */ `${PRINT}
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 painted(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  vec3 r = reflect(-view, n), light = shadeLight(at, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)); vec3 col;
  if (kind > 4.5 && kind < 5.5) { vec2 q = uv / size, w = fwidth(q) * .7 + 1e-4, a = clamp((abs(fract(q - .5) - .5) - .25) / w + .5, 0., 1.); float k = abs(a.x - a.y); base = mix(vec3(.035, .028, .05), vec3(.86, .80, .70), mix(k, .5, clamp(max(w.x, w.y) - .6, 0., 1.))); kind = 0.; }
  if (kind > 7.5 && kind < 8.5) { float q = (uv.x + uv.y) / size, w = fwidth(q) * .7 + 1e-4, k = clamp((abs(fract(q) - .5) - .25) / w + .5, 0., 1.); base = mix(vec3(.88, .82, .70), base, mix(k, .5, clamp(w - .6, 0., 1.))); kind = 0.; }
  if (kind < .5) { // Molded plastic: color in the depth, a clear skin.
    col = base * light * open + duskMirror(r, .16) * (.075 + .62 * rim) * open + base * uFillUp * .10;
  } else if (kind < 1.5) { // Metal flake: it goes dark where it turns away, small flakes flash, and a clear coat lies over it.
    float g = hash13(floor(place * 84.)), h = hash13(floor(place * 84.) + 7.), close = 1. - smoothstep(.005, .022, fine); vec3 tilt = normalize(n + (vec3(g, h, fract(g * 7.7)) - .5) * .9); float flash = pow(max(dot(reflect(-view, tilt), normalize(uKey + vec3(0., .25, 0.))), 0.), 14.) * close;
    col = base * light * (.42 + .75 * ndv) * open + base * duskMirror(r, .75) * .85 * open + (base * 2.4 + .25) * flash * .8 * open + duskMirror(r, .06) * (.055 + .75 * rim) * open;
  } else if (kind < 2.5) col = base * (duskMirror(r, .05) * 1.05 + light * .10) * open;
  else if (kind < 3.5) { col = base * light * open + duskMirror(r, .9) * (.035 + .30 * rim) * open; }
  else if (kind < 4.5) col = base * (light * .35 + .25 + lit * 3.4) + duskMirror(r, .2) * (.05 + .4 * rim);
  else if (kind < 6.5) col = base * (light * .72 + .30) + pow(ndv, 3.) * .06;
  else if (kind < 7.5) col = base * light * .5 * open + duskMirror(r, .03) * (.16 + .8 * rim);
  else if (kind < 9.5) col = base * (light * .8 + .16) * open + duskMirror(r, .02) * (.05 + .5 * rim);
  else { float hair = hash13(floor(vec3(uv * vec2(26., 9.), 1.))); col = base * light * open * (.55 + .75 * hair); }
  float polish = float(kind > .5 && kind < 2.5);
  return rally(col, base, n, view, place, polish) + base * lit * .92;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${DUSK}
${PAINT}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = painted(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type ToyOptions = { parts?: number; swing?: number; waves?: boolean; /** Nothing of it can stand before the camera. */ far?: boolean; double?: boolean; /** A boss or a hero: he fades only right before the lens. */ figure?: boolean };
export function toy({ parts = 0, swing = 0, waves = false, far = false, double = false, figure = false }: ToyOptions = {}): ShaderMaterial {
  const defines: Record<string, string> = {}; if (parts) defines.PARTS = `${parts}`; if (swing) defines.SWING = `${swing}`; if (waves) defines.WAVES = "1"; if (far) defines.FAR = "1"; if (figure) defines.FIGURE = "1";
  return new ShaderMaterial({ name: "race toy", vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, side: double ? 2 : 0, defines, uniforms: { ...look, ...(parts && { uPart: { value: Array.from({ length: parts }, () => new Matrix4()) }, uLit: { value: Array.from({ length: parts }, () => 0) } }), ...(swing && { uSwing: { value: [] } }) } });
}
