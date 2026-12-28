/** His material: soft steamed dough that gives, swells and wobbles, with the face drawn on it, and the bamboo, silk and gold that he wears. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { KITCHEN } from "../../worlds/dimsum/light.ts";
import { COOK } from "../../worlds/dimsum/stuff.ts";
import { BONES, MID } from "./shape.ts";

/** Puffed up he is a ball with this radius, and its middle is so high. */
export const BALL = { r: 1.56, y: 1.42 };
export const baoUniforms = () => ({
  /** One matrix for each bone, in the world. */
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** How high and how wide he is, how far his top leans to the side and to the front. */
  uBody: { value: new Vector4(1, 1, 0, 0) },
  /** How far he is puffed up (0 to 1), how he has rolled (radians), how much he wobbles, where the wobble is. */
  uAir: { value: new Vector4() },
  /** A dent in his dough: from where (as he sees it), and how deep. */
  uDent: { value: new Vector4(0, 0, 1, 0) },
  /** Where he looks (2), size of the eyes, 1 when he is dizzy. */
  uGaze: { value: new Vector4(0, 0, 1, 0) },
  /** Eyes: how far closed (0 to 1), how happy (closed upward), how the brows turn, how high they are. */
  uLid: { value: new Vector4() },
  /** How far the mouth is open, how it smiles, how wide it is, how far the tongue is out. */
  uMouth: { value: new Vector4(0, 0.6, 1, 0) },
  /** How red his cheeks are, 1 dull like the turned ones, time, how warm he is from the steam. */
  uMood: { value: new Vector4(0.6, 0, 0, 0) },
});
export type BaoUniforms = ReturnType<typeof baoUniforms>;
/** The same as in the shader, without rolling, dent and wobble: where a place on his body is now. */
export function bent(x: number, y: number, z: number, u: BaoUniforms, out: number[]): number[] {
  const b = u.uBody.value, k = u.uAir.value.x, l = Math.hypot(x, y - MID, z) || 1, px = x + ((x / l) * BALL.r - x) * k, py = y + (BALL.y + ((y - MID) / l) * BALL.r - y) * k, pz = z + ((z / l) * BALL.r - z) * k, h = py / 2; out[0] = px * b.y + b.z * h * h; out[1] = py * b.x; out[2] = pz * b.y + b.w * h * h; return out;
}
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; uniform vec4 uBody, uAir, uDent; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint; varying float vPit;
vec3 dough(vec3 p) {
  vec3 c = vec3(0., ${MID.toFixed(2)}, 0.), d = normalize(p - c); p = mix(p, vec3(0., ${BALL.y.toFixed(2)}, 0.) + d * ${BALL.r.toFixed(2)}, uAir.x); float s = sin(uAir.y), k = cos(uAir.y); vec3 q = p - c; p = c + vec3(q.x, q.y * k - q.z * s, q.y * s + q.z * k); d = vec3(d.x, d.y * k - d.z * s, d.y * s + d.z * k);
  p.xz *= 1. + uAir.z * sin(p.y * 3.4 - uAir.w); p.y += uAir.z * .4 * sin(p.x * 2.6 + uAir.w * .8); float near = exp(-dot(d - uDent.xyz, d - uDent.xyz) / .22); p -= uDent.xyz * uDent.w * near; p += d * uDent.w * .22 * smoothstep(.0, .5, near) * (1. - smoothstep(.5, 1., near));
  float h = p.y * .5; return vec3(p.x * uBody.y + uBody.z * h * h, p.y * uBody.x, p.z * uBody.y + uBody.w * h * h);
}
void main() {
  vec3 p = position, n = normal; int k = int(aKind.y + .5); vPit = 0.;
  if (k == 0) {
    // The slopes of the moved surface give the light, so dents and swellings are seen.
    vec3 a = normalize(cross(n, abs(n.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))), b = cross(n, a); float e = .03; vec3 m = dough(p); n = normalize(cross(dough(p + a * e) - m, dough(p + b * e) - m)); p = m; // The deepest seams lose their shadow as steam stretches them smooth.
    float h = clamp((position.y - .98)/.97,-1.,1.);
    float pleat = .5 + .5 * cos(9. * atan(position.x, position.z) + 7. * (.5 + asin(h) / 3.14159));
    vPit = pleat * pleat * smoothstep(1.14, 1.59, position.y) * (1. - uAir.x);
  }
  vW = (uBone[k] * vec4(p, 1.)).xyz; vN = mat3(uBone[k]) * n; vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${KITCHEN}
${COOK}
uniform vec4 uGaze, uLid, uMouth, uMood, uAir; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint; varying float vPit;
/** A soft stroke along a curve. */
float ink(float d, float w, float px) { return 1. - smoothstep(w - px, w + px, abs(d)); }
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; float is = vKind.x; if (dot(n, v) < 0.) n = -n; float dull = uMood.y;
  vec3 skin = mix(vTint.rgb, vec3(.40, .36, .50), dull * .6);
  if (is < .1) { vec4 b = plaited(vM, vTint.rgb, .15); col = b.rgb * shadeLight(vW, n) + uKeyColor * b.rgb * pow(max(dot(n, normalize(uKey + v)), 0.), 20.) * .35; }
  else if (is < 1.) col = vTint.rgb * (.80 + .3 * cloud(vec2(vM.x * 1.6, vM.y * 30.))) * shadeLight(vW, n);
  else if (is < 5.) col = steamed(vW, n, v, vTint.rgb);
  else if (is < 20.) { vec3 c = vTint.rgb; vec2 q = vM; float px = fwidth(q.x) + .02; vec2 a = vec2(abs(q.x) - .34, q.y - .05); c = mix(c, vec3(.16, .07, .07), inside(abs(length(a * vec2(1., 1.2)) - .15) - .035, px) * step(a.y, .0)); c = mix(c, vec3(.95, .42, .40), (1. - smoothstep(.06, .17, length((a - vec2(.20, -.20)) * vec2(1., 1.3)))) * .7); col = steamed(vW, n, v, c); }
  else if (is < 30.5) {
    float warm = uMood.w; vec3 c = mix(skin, vec3(1., .80, .70), warm * .35); vec2 q = vM; float px = fwidth(q.x) * .75 + fwidth(q.y) * .5 + .004; vec3 dark = vec3(.085, .035, .045); float shine = 0.;
    // Pleats: a little shade in each fold.
    c *= vec3(1.) - vec3(.25,.49,.65) * vPit;
    if (abs(q.x) < 3.) {
      float side = q.x < 0. ? -1. : 1.;
      // Rosy cheeks with two small strokes.
      vec2 k = vec2(abs(q.x) - .74, q.y - .86); float blush = 1. - smoothstep(.05, .235, length(k * vec2(1., 1.25))); c = mix(c, vec3(.98, .36, .36), blush * uMood.x); vec2 t = vec2(k.x + k.y * .35, k.y); c = mix(c, vec3(.90, .20, .26), max(ink(t.x - .045, .014, px), ink(t.x + .045, .014, px)) * step(abs(t.y), .055) * uMood.x * .8);
      // Eyes: large and dark, with two lights in them. Closed they are a bow, down when he sleeps, up when he is happy.
      vec2 e = vec2(abs(q.x) - .40, q.y - 1.13), g = vec2(q.x - side * .40, q.y - 1.13); float size = uGaze.z, shut = uLid.x, tall = max(.02, 1. - shut); vec2 r = vec2(.150, .205) * size; float eye = length((g - uGaze.xy * vec2(.055, .05)) / vec2(r.x, r.y * tall)) ;
      if (uGaze.w > .5) { float a = atan(g.y, g.x), q1 = length(g) / .20; c = mix(c, dark, ink(sin(a * side + q1 * 9. - uMood.z * 7.) * .5, .26, .06) * (1. - smoothstep(.94, 1., q1))); }
      else if (shut > .82) { float bow = uLid.y > .5 ? g.y + 2.6 * g.x * g.x - .06 : g.y - 2.4 * g.x * g.x + .07; c = mix(c, dark, ink(bow, .030, px) * (1. - smoothstep(.155, .175, abs(g.x)))); }
      else { float in1 = 1. - smoothstep(1. - px * 5., 1. + px * 5., eye); vec3 iris = mix(dark, vec3(.34, .13, .12), smoothstep(.0, -.17, g.y - uGaze.y * .05) * .8); c = mix(c, iris, in1); vec2 h = g - uGaze.xy * vec2(.055, .05) - vec2(-.045, .080 * tall) * size; float li = 1. - smoothstep(.052 - px, .052 + px, length(h) / size); vec2 h2 = g - uGaze.xy * vec2(.055, .05) - vec2(.050, -.075 * tall) * size; li = max(li, .8 * (1. - smoothstep(.026 - px, .026 + px, length(h2) / size))); shine = li * in1 * tall; }
      // Short soft brows.
      vec2 b = vec2(abs(q.x) - .41, q.y - 1.46 - uLid.w); float turn = b.y - uLid.z * b.x + 1.2 * b.x * b.x; c = mix(c, vec3(.42, .22, .16), ink(turn, .026, px) * (1. - smoothstep(.10, .125, abs(b.x))));
      // The mouth. Closed: a bow. Open: round, with a tongue.
      vec2 m = vec2(q.x, q.y - .87); float w = .16 * uMouth.z, x = m.x / w, open = uMouth.x;
      if (open < .06) c = mix(c, dark, ink(m.y - uMouth.y * (x * x - .5) * .075, .026, px) * (1. - smoothstep(.96, 1.1, abs(x))));
      else { float high = .10 + .20 * open, y = (m.y + .02) / high, d = length(vec2(x * (1. - .1 * uMouth.y * y), y - uMouth.y * .35 * (x * x - .3))); float in2 = 1. - smoothstep(1. - px * 5., 1. + px * 5., d); vec3 inner = mix(vec3(.26, .03, .05), vec3(.93, .33, .34), 1. - smoothstep(.62, .70, length(vec2(x, y + .85)))); c = mix(c, inner, in2); }
      if (uMouth.w > .02) { vec2 l = vec2(m.x - .02, m.y + .10 + .10 * uMouth.w); float d = length(max(abs(l) - vec2(.03, .09 * uMouth.w), 0.)) - .07; c = mix(c, vec3(.96, .38, .40), 1. - smoothstep(-px, px, d)); c = mix(c, vec3(.75, .18, .24), ink(l.x, .010, px) * step(d, -.02)); }
    }
    col = steamed(vW, n, v, c) + vec3(1.1) * shine; float e = 1. - max(dot(n, v), 0.); col += vec3(1., .55, .32) * warm * (.05 + .30 * e * e);
  }
  else if (is < 31.5) col = steamed(vW, n, v, skin);
  else if (is < 32.5) col = mix(vTint.rgb, vec3(.12, .11, .17), dull * .75) * (shadeLight(vW, n) + uKeyColor * .10) + kitchenAt(reflect(-v, n), .7) * .12 * fres(n, v) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 24.) * .12;
  else if (is < 33.5) col = brass(vW, n, v, vTint.rgb) + vTint.rgb * .22;
  else { if (vKind.y > 8.5 && abs(vM.x) < 3.) { vec2 e = vec2(abs(vM.x) - .41, vM.y) / vec2(.205, .20); if (length(e) < 1.) discard; } col = vTint.rgb * (shadeLight(vW, n) + .12) + kitchenAt(reflect(-v, n), .5) * .10; }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const baoSkin = (own: BaoUniforms) => new ShaderMaterial({ name: "bao", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, ...own } });
