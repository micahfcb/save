/** What everything in the woven castle is made of. One material for all that stands, one for the banners (hangings.ts). `aKind.x` is the kind, `aKind.y` is told at each kind. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { WEAVE } from "./weave.ts";

/** CLOTH: meters. STRIPE: blue and white, meters. THREAD: x along, y counts the threads side by side. WOOD: smooth paint. WALL: woven stones, meters. FLAG: it blows in the wind, x: meters from its pole, y: 0 plain and 1 striped is \`aKind.y\`. POUF: springy, \`aKind.y\` its number from 1 on. STEEL: a needle. */
export const CLOTH = 0, STRIPE = 1, THREAD = 2, WOOD = 3, WALL = 4, FLAG = 5, POUF = 6, STEEL = 7;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; uniform float uTime; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal;
  if (abs(aKind.x - 6.) < .5) { vec4 s = uSwing[int(aKind.y + .5) - 1]; vW.y *= 1. - .34 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .20 * s.z * smoothstep(0., s.w, position.y)); }
  if (abs(aKind.x - 5.) < .5) { float x = aMeter.x, a = uTime * 4.2 - x * 2.1 + position.z * 1.7 + position.x * .9, k = .16 * x / (1. + .25 * x); vW += normal * sin(a) * k; vW.y -= x * x * .03 + .05 * x * sin(a * .5); vN = normalize(normal + vec3(.0, .25, .0) + cross(normal, vec3(0., 1., 0.)) * cos(a) * .42); }
  vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
export const SURFACE = /* glsl */ `
vec3 surfaceAt(vec3 p, vec3 n, vec3 v, float kind, float more, vec2 m, vec4 tint) {
  if (kind > 1.5 && kind < 2.5) return goldAt(tint.rgb, p, n, v, m.y) * tint.a;
  if (kind > 2.5 && kind < 3.5) { vec3 h = normalize(uKey + v); float e = 1. - max(dot(n, v), 0.); return (tint.rgb * shadeLight(p, n) + (uKeyColor * pow(max(dot(n, h), 0.), 40.) * .5 + skyMirror(reflect(-v, n), .7) * (.03 + .22 * e * e * e))) * tint.a; }
  if (kind > 6.5) { vec3 h = normalize(uKey + v); return (tint.rgb * shadeLight(p, n) * .4 + skyMirror(reflect(-v, n), .35) * .8 + uKeyColor * pow(max(dot(n, h), 0.), 50.)) * tint.a; }
  float px = length(fwidth(m)), far = weaveFar(m); vec4 t = weaveAt(m); vec2 q = stitchAt(m, px); vec3 dye = tint.rgb;
  if (kind > .5 && kind < 1.5 || kind > 4.5 && kind < 5.5 && more > .5) dye = stripesAt(q, .015 + min(.4, px * 1.6)) * (tint.rgb / vec3(.86));
  if (kind > 3.5 && kind < 4.5) {
    // Stones: each has its own shade, and a blue seam.
    vec2 k = vec2(q.x / 1.5, q.y / .75); float row = floor(k.y); k.x += mod(row, 2.) * .5; vec2 id = vec2(floor(k.x), row), f = abs(fract(k) - .5) * vec2(1.5, .75); float r = fract(sin(dot(id, vec2(12.99, 78.23))) * 437.55), w = max(px, .03), seam = max(smoothstep(.75 - .05 - w, .75 - .05, f.x), smoothstep(.375 - .05 - w, .375 - .05, f.y));
    dye *= .84 + .26 * r; dye = mix(dye, dye * vec3(.86, .94, 1.16), step(.7, r)); dye = mix(dye, vec3(.16, .24, .52), seam * .8);
  }
  vec3 a = normalize(cross(vec3(.001, 1., .002), n)), b = cross(n, a); vec3 k = normalize(n + (a * (t.g - .5) + b * (t.b - .5)) * .9 * (1. - far)); float e = 1. - max(dot(n, v), 0.);
  vec3 c = clothAt(dye, t, far); return (c * shadeLight(p, k) + dye * uFillUp * e * e * .7) * tint.a;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WEAVE}
${SURFACE}
varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n;
  gl_FragColor = vec4(shadeFinish(surfaceAt(vW, n, v, floor(vKind.x + .5), vKind.y, vM, vTint), vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const poufsOf = (solids: readonly Solid[]) => solids.filter((s) => s.bouncy);
export const stuff = (weave: Texture, poufs: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, poufs.length) }, name: "woven things", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uWeave: { value: weave }, uSwing: { value: (poufs.length ? poufs : [{ pos: [0, 0, 0], h: 1 }]).map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });
