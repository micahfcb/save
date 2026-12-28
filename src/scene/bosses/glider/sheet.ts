/** The paper of Captain Crease: an airmail letter. Red and blue slanted stripes around its edge, faint lines of writing, a stamp with a star and its postmark. The back is light blue. Folded in the shader: see folds.ts. */
import { DoubleSide, ShaderMaterial, Vector2, Vector4, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { PAPER } from "../../worlds/papersky/paper.ts";
import { FORMS, HALF, MOST_LINES, linesOf } from "./folds.ts";

const f1 = (x: number) => x.toFixed(4);
/** uLine, uAngle: the folds of the form that he has now. uKeel: half its depth at nose and tail, how far it is folded, his bend forward. uWing: how high the left and the right wing is lifted, how far their tips bend up. uBody: how much it waves as an open sheet, crumpled to a ball (0 to 1), how worn it is, turned hero (0 to 1). uDye: the paper, a: 1 for the hero. */
export const sheetUniforms = () => ({ uLine: { value: Array.from({ length: MOST_LINES }, () => new Vector4(0, 0, 1, 0)) }, uAngle: { value: new Array<number>(MOST_LINES).fill(0) }, uKeel: { value: new Vector4(0.3, 0.5, 1, 0) }, uWing: { value: new Vector4(0.15, 0.15, 0, 0) }, uBody: { value: new Vector4(0, 0, 0, 0) }, uDye: { value: new Vector4(1.0, 0.80, 0.42, 0) }, uFlow: { value: new Vector2() } });
export type SheetUniforms = ReturnType<typeof sheetUniforms>;
/** Which form he has. */
export function shape(own: SheetUniforms, form: number): void { linesOf(FORMS[form]).forEach((l, i) => own.uLine.value[i].set(l.x, l.z, l.dx, l.dz)); own.uKeel.value.x = FORMS[form].keel[0]; own.uKeel.value.y = FORMS[form].keel[1]; }
const LINES = FORMS.map((f) => linesOf(f));
/** steps: how far each of the four steps is done, 0 to 1. The third one is the keel. */
export function fold(own: SheetUniforms, form: number, steps: readonly number[]): void { LINES[form].forEach((l, i) => { own.uAngle.value[i] = l.up * steps[l.step]; }); own.uKeel.value.z = steps[2]; }

const VERTEX = /* glsl */ `
attribute vec4 aFold; uniform vec4 uLine[${MOST_LINES}], uKeel, uWing, uBody; uniform float uAngle[${MOST_LINES}]; uniform vec2 uFlow; uniform float uTime; varying vec3 vW, vP; varying vec2 vS;
float cellHash(vec2 p) { return fract(sin(dot(floor(p * 31. + .5), vec2(12.99, 78.23))) * 437.55); }
vec3 around(vec3 p, vec4 l, float a) { vec3 k = vec3(l.z, 0., l.w), o = vec3(l.x, 0., l.y), q = p - o; float c = cos(a), s = sin(a); return o + q * c + cross(k, q) * s + k * dot(k, q) * (1. - c); }
void main() {
  vS = position.xy; vec3 p = vec3(position.x, position.z * .012, position.y);
  // As an open sheet it sails: long soft waves. Between two folds it only trembles.
  p.y += uBody.x * (.30 * sin(p.z * 1.05 + uTime * 3.1) + .20 * sin(p.x * 1.5 - uTime * 2.3 + p.z * .5) + .05 * p.x * p.x * sin(uTime * 1.7));
  for (int i = 0; i < 4; i++) { int f = int(aFold[i] + .5); if (aFold[i] < -.5) break; p = around(p, uLine[f], -uAngle[f]); }
  // The keel: a strip in the middle closes downward, and the wings move together. Then each wing is lifted by itself.
  float k = mix(uKeel.x, uKeel.y, clamp((${f1(HALF.z)} - p.z) / ${f1(HALF.z * 2)}, 0., 1.)), side = p.x < 0. ? -1. : 1., x = abs(p.x), a = uKeel.z * 1.36, c = cos(a), s = sin(a); vec2 q;
  if (x < k) q = vec2(x * c - p.y * s, -(k - x) * s + p.y * c);
  else { float u = x - k, w = (side > 0. ? uWing.x : uWing.y) * uKeel.z, t = (side > 0. ? uWing.z : uWing.w) * uKeel.z, flutter = uFlow.x * .05 * u * u * sin(uTime * 17. + p.z * 2.4 + side); float b = w + t * u * .5; q = vec2(k * c + u * cos(b) - p.y * sin(b), u * sin(b) + p.y * cos(b) + flutter); }
  p = vec3(q.x * side, q.y, p.z);
  // Crumpled: every corner goes to its own place on a rough ball.
  if (uBody.y > 0.) { float h = cellHash(vS), h2 = cellHash(vS + 5.3), e = smoothstep(0., 1., clamp(uBody.y * 1.5 - h * .5, 0., 1.)), lon = vS.x / ${f1(HALF.x)} * 3.1416, lat = vS.y / ${f1(HALF.z)} * 1.5708, r = .84 + .26 * h; vec3 o = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat)) * r; o += (vec3(h2, cellHash(vS + 9.1), h) - .5) * .10; p = mix(p, o, e) + (vec3(h, h2, h) - .5) * .9 * e * (1. - e) * 2.; }
  vP = p; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PAPER}
uniform vec4 uBody, uDye; varying vec3 vW, vP; varying vec2 vS;
float lineOf(float d, float w, float e) { return 1. - smoothstep(w, w + e, abs(d)); }
void main() {
  shadeNear(vW);
  vec3 g = cross(dFdx(vW), dFdy(vW)), n = normalize(g), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float e = max(length(fwidth(vS)), .004); vec4 w = texture2D(uWrinkles, vS * .16);
  // Every crumple leaves its marks: the more, the more kicks he got.
  float worn = max(uBody.z * .55, uBody.y); vec3 t = normalize(cross(n, vec3(.01, .02, 1.))), b = cross(n, t); n = normalize(n + (t * (w.r - .5) + b * (w.g - .5)) * worn * 1.5);
  vec2 q = vec2(${f1(HALF.x)}, ${f1(HALF.z)}) - abs(vS); float edge = min(q.x, q.y); bool front = gl_FrontFacing || uBody.y > .4; vec3 c = uDye.rgb;
  if (front) {
    // Lines of writing, the stamp, the postmark. No letter can be read.
    float row = floor(vS.y * 3.2), y = fract(vS.y * 3.2) - .5, ink = lineOf(y - .16 * sin(vS.x * 19. + row * 4.) * sin(vS.x * 5.3 + row), .05, e * 3.2) * step(abs(vS.x + .2 * sin(row * 3.)), 1.35 + .25 * sin(row * 5.)) * step(vS.y, .7) * step(-2.0, vS.y) * step(.16, abs(sin(vS.x * 2.9 + row * 2.)));
    c = mix(c, vec3(.22, .34, .62), ink * .34 * (1. - uDye.a) * (1. - smoothstep(.05, .2, e)));
  } else { vec2 m = vS * 2.6; c = mix(uDye.a > .5 ? uDye.rgb * .72 : vec3(.20, .46, .86), uDye.a > .5 ? uDye.rgb : vec3(.42, .68, .97), smoothstep(-.2, .2, sin(m.x * 3.1) * sin(m.y * 3.1))); }
  // The edge of an airmail letter.
  float bar = (vS.x + vS.y) * 1.55, f = fract(bar) * 4.; vec3 stripe = f < 1. ? vec3(.84, .09, .10) : f > 2. && f < 3. ? vec3(.05, .17, .52) : vec3(1., .96, .86); if (uDye.a > .5) stripe = f < 1. || (f > 2. && f < 3.) ? vec3(1., .66, .06) : vec3(.96, .94, .88); c = mix(c, stripe, 1. - smoothstep(.30, .30 + e, edge));
  // Old creases are pale.
  c = mix(c, vec3(1., .99, .95), w.a * worn * .55); float lamp = .88 + .12 * smoothstep(0., .9, edge);
  vec3 col = sheet(c, vW, n, w.b) * lamp + c * uRimColor * pow(1. - max(dot(n, v), 0.), 3.) * .22;
  if (uBody.w > 0.) { float l = dot(col, vec3(.3, .5, .2)); col = mix(col, vec3(l) * vec3(1.05, .85, 1.35), uBody.w * .72); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const sheetPaper = (own: SheetUniforms, wrinkles: Texture) => new ShaderMaterial({ name: "airmail", side: DoubleSide, uniforms: { ...look, ...own, uWrinkles: { value: wrinkles } }, vertexShader: VERTEX, fragmentShader: FRAGMENT });
