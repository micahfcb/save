/** Leather, wool, brass and glass of Captain Crease, his eyes, and a scarf that flies in the wind. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { BONES } from "./shape.ts";

/** uPupil: both pupils. uEye: upper lid (1 open), slant, size of the pupil, swirl. uMood: turned (0 to 1), time in steps, how fast the scarf flies, how much it hangs down. */
export const wearUniforms = () => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uPupil: { value: new Vector4() }, uEye: { value: new Vector4(1, 0, 0.42, 0) }, uMood: { value: new Vector4(0, 0, 1, 0) } });
export type WearUniforms = ReturnType<typeof wearUniforms>;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; uniform vec4 uMood; uniform float uTime; varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
void main() {
  mat4 b = uBone[int(aKind.y + .5)]; mat3 r = mat3(b); vec3 p = position, m = normal; vRest = position; vM = aMeter;
  if (abs(aKind.x - 5.) < .5) { float l = aMeter.x, a = uTime * (5. + 5. * uMood.z) - l * 2.6 + p.x * 1.5, k = (.10 + .10 * uMood.z) * l; p.y += sin(a) * k - uMood.w * l * l * .42; p.x += cos(a * .7) * k * .8; p.z *= 1. - .35 * uMood.w; m = normalize(m + vec3(0., 0., cos(a) * .7)); }
  p = (b * vec4(p, 1.)).xyz; vec3 n = r * (m / vec3(dot(r[0], r[0]) + 1e-6, dot(r[1], r[1]) + 1e-6, dot(r[2], r[2]) + 1e-6)); vTint = aTint; vIs = aKind.x; vPart = aKind.y; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uPupil, uEye, uMood; varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
void main() {
  shadeNear(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vTint.rgb, h = normalize(uKey + v), col; if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), is = floor(vIs + .5), spec = max(dot(n, h), 0.);
  if (is < .5) { float g = .94 + .08 * sin(vRest.x * 31. + sin(vRest.y * 23.) * 2.) * sin(vRest.y * 29. + vRest.z * 17.); col = c * g * shadeLight(vW, n) + uKeyColor * pow(spec, 22.) * .22 + c * uRimColor * edge * edge * .5; }
  else if (is < 1.5) col = c * shadeLight(vW, n) * .62 + c * skyMirror(reflect(-v, n), .35) * .85 + uKeyColor * pow(spec, 60.) * .8;
  else if (is < 2.5) col = c * shadeLight(vW, n) * .42 + skyMirror(reflect(-v, n), .12) * .55 + uKeyColor * pow(spec, 140.) * 1.4 + vec3(.35) * (1. - smoothstep(.0, .02, abs(vRest.x - vRest.y * .5)));
  else if (is < 3.5) {
    bool right = vPart > 2.5; vec3 d = normalize(vRest); vec2 g = right ? uPupil.zw : uPupil.xy; vec3 to = normalize(vec3(g, 1.)); float a = acos(clamp(dot(d, to), -1., 1.)), w = max(fwidth(a), .01), s = uEye.z; c = vec3(.96, .95, .92); vec3 lit = vec3(0.);
    float iris = 1. - smoothstep(s + .17 - w, s + .17 + w, a), pupil = 1. - smoothstep(s - w, s + w, a);
    if (uEye.w > .5) { float r = acos(clamp(d.z, -1., 1.)), q = atan(d.y, d.x) * (right ? -1. : 1.) + r * 6.5 - uMood.y * 5.; pupil = smoothstep(-.12, .12, sin(q)) * (1. - smoothstep(1.02, 1.08, r)); c = mix(c, vec3(.05, .15, .38), pupil); }
    else { c = mix(c, vec3(.05, .32, .66), iris); c = mix(c, vec3(.006), pupil); vec3 o = normalize(vec3(g + vec2(-.16, .22) * (s / .42), 1.)); lit += vec3(.95) * (1. - smoothstep(s * .28, s * .28 + .03, acos(clamp(dot(d, o), -1., 1.)))) * pupil; }
    // The lids are of paper, as he is.
    float lidAt = -1.05 + 2.1 * uEye.x + uEye.y * d.x * (right ? -1. : 1.), over = d.y - lidAt, lw = max(fwidth(d.y), .01), lid = smoothstep(-lw, lw, over); c = mix(c, vec3(.88, .78, .56), lid); c = mix(c, vec3(.36, .18, .07), lid * (1. - smoothstep(.07, .07 + lw * 2., over)));
    col = c * (shadeLight(vW, n) * .72 + .16) + lit * (1. - lid) + uKeyColor * pow(spec, 60.) * .4;
  }
  else if (is < 4.5) { float s = .5 + .5 * sin(vM.x * 9. + vM.y * 40.); col = c * (.80 + .30 * s) * shadeLight(vW, n) + c * uRimColor * edge * edge * 1.1 + uKeyColor * pow(spec, 14.) * .10; }
  else if (is < 5.5 || is > 9.5) { float s = .5 + .5 * sin(vM.x * 34. + vM.y * 3.); col = c * (.88 + .14 * s) * (shadeLight(vW, n) + uKeyColor * .18 * max(-dot(n, uKey), 0.)); }
  else if (is < 6.5) col = c * shadeLight(vW, n) * (.75 + .25 * abs(vM.y * 2. - 1.));
  else if (is < 8.5) { float r = length((vM - vec2(0., -.72)) * vec2(1., 1.25)); c = mix(vec3(.93, .28, .28), vec3(.16, .015, .03), smoothstep(.40, .44, r)); col = c * (shadeLight(vW, n) * .7 + .1); }
  else col = c * shadeLight(vW, n) + uKeyColor * pow(spec, 30.) * .4;
  if (uMood.x > 0. && vPart < 13.5) { float l = dot(col, vec3(.3, .5, .2)); col = mix(col, vec3(l) * vec3(1.05, .85, 1.35), uMood.x * .72); }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const captainWear = (own: WearUniforms) => new ShaderMaterial({ name: "captain", side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT });
