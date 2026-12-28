/** Fire, wax, brass, lacquer and smoke in one material, and the face that is painted on the flame, or on the smoke when he is out. */
import { Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../kit.ts";
import { HALL_GLSL } from "../worlds/firehouse/hall.ts";
import { SURFACE } from "../worlds/firehouse/stuff.ts";
import { BONE, FACE, STUFF, WICK } from "./figure.ts";

/** Where the middle of the face is, in the flame and in the smoke. */
const HIGH = { flame: FACE - WICK, smoke: 0.44 };
export const blazeUniforms = () => ({
  uBone: { value: Array.from({ length: BONE.count }, () => new Matrix4()) },
  /** How far the upper and the lower lid are shut, slant of the brows (1 angry, -1 sorry), size of the pupil. */
  uEye: { value: new Vector4(0, 0, 0, 0.5) },
  /** Where he looks, then how the cape swings, then a clock of his own. */
  uGaze: { value: new Vector4() },
  /** Half its width, smile (1) or not (-1), how far open, teeth. */
  uMouth: { value: new Vector4(0.2, 0.6, 0.05, 1) },
  /** Dizzy, how wet, how angry (the fire gets white and quick), 1: the second flame, which is more yellow. */
  uFire: { value: new Vector4() },
  /** The way of the flame: it bends back when he runs. x and z in his own directions, then 0, 0. */
  uBend: { value: new Vector4() },
  /** For the hero: turned, cracked. */
  uBad: { value: new Vector4() },
});
export type BlazeUniforms = ReturnType<typeof blazeUniforms>;

export function blazeMaterial(own: BlazeUniforms, hero: boolean): ShaderMaterial {
  return new ShaderMaterial({ name: hero ? "Little Blaze, hero" : "Little Blaze", side: 2, defines: { ...(hero && { HERO: 1 }) }, uniforms: { ...look, ...own }, vertexShader: `${SHADE}
uniform mat4 uBone[${BONE.count}]; uniform vec4 uGaze, uFire, uBend; attribute vec4 aTint; attribute vec2 aKind, aMeter; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
void main() {
  vC = aTint.rgb; vKind = aKind.y; vM = aMeter; vP = position; vec3 s = position, nn = normal; mat4 m = uBone[int(aKind.x + .5)];
  // A flame is never still: waves run up in it, and they are larger near its tip. Its face stays calm.
  if (vKind > ${STUFF.flame - 0.5} && vKind < ${STUFF.flame + 0.5}) { float h = clamp(s.y / 1.86, 0., 1.), k = h * h, q = uTime * (6.5 + 3. * uFire.z); s.x += (sin(q - h * 7.) * .16 + sin(q * 1.7 - h * 11.) * .05) * k + uBend.x * k; s.z += cos(q * .8 - h * 6.) * .10 * k + uBend.y * k; s.y += sin(q * 1.3) * .10 * k * h; s.xz *= 1. + .035 * sin(q * 1.9 + h * 9. + aMeter.x * 12.57) * smoothstep(.05, .3, h); }
  else if (vKind > ${STUFF.arm - 0.5} && vKind < ${STUFF.arm + 0.5}) s.xz *= 1. + .07 * sin(uTime * 12. + s.y * 14.);
  else if (vKind > ${STUFF.smoke - 0.5} && vKind < ${STUFF.smoke + 0.5}) s *= 1. + .035 * sin(uTime * 2.4 + s.x * 5. + s.y * 4.);
  else if (vKind > ${STUFF.cape - 0.5} && vKind < ${STUFF.cape + 0.5}) { float d = aMeter.y; s.z -= d * uGaze.z * .35 + sin(d * 5. - uGaze.w * 2.2 + aMeter.x * 3.) * .07 * d * (.4 + uGaze.z); s.y += d * uGaze.z * .10; }
  vec4 w = modelMatrix * vec4((m * vec4(s, 1.)).xyz, 1.); vW = w.xyz; vN = mat3(modelMatrix) * (mat3(m) * nn); gl_Position = projectionMatrix * viewMatrix * w;
}`, fragmentShader: `#define SHADE_FRAGMENT
${SHADE}
${HALL_GLSL}
${SURFACE}
uniform vec4 uEye, uGaze, uMouth, uFire, uBad; varying vec3 vW, vN, vC, vP; varying vec2 vM; varying float vKind;
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; return length(p) * cos(b) - r * mix(.52, 1., 1. - smoothstep(0., .62, abs(b))) * cos(b); }
/** The face. p: from its middle, x to his left. skin: the color of a lid. */
vec3 faceOn(vec3 c, vec2 p, vec3 skin) {
  float px = fwidth(p.y) * 1.2; vec3 ink = vec3(.055, .012, .02);
  // The mouth.
  { vec2 m = vec2(p.x, p.y + .21); float wide = uMouth.x, k = clamp(m.x / wide, -1., 1.), arch = uMouth.y * (k * k - .35) * wide * .42, top = m.y - arch, open = uMouth.z * sqrt(max(0., 1. - k * k)), in_ = max(max(top, -open - top), abs(m.x) - wide), rim = max(max(top - .024, -open - .024 - top), abs(m.x) - wide - .02); vec3 deep = mix(vec3(.30, .015, .02), vec3(.95, .22, .20), 1. - smoothstep(0., .05, length(vec2(m.x * .6, top + open)) - uMouth.z * .55)); float band = (1. - smoothstep(-px, px, abs(top + .03) - .03)) * uMouth.w * step(.06, uMouth.z); c = mix(c, ink, 1. - smoothstep(-px, px, rim)); c = mix(c, mix(deep, vec3(1.0, .97, .90), band), 1. - smoothstep(-px, px, in_)); }
  // Two large eyes that touch each other nearly.
  float side = sign(p.x); vec2 e = vec2(abs(p.x) - .165, p.y - .06), r = vec2(.150, .195); float eye = length(e / r) - 1., pe = fwidth(eye) * 1.2; vec3 ball = vec3(1.12, 1.10, 1.04) * (.86 + .14 * smoothstep(-.2, .1, e.y));
  if (uFire.x > .5) { float q = length(e / r), t = atan(e.y, e.x * side), arm = abs(fract(q * 1.8 - t / 6.2832 * side - uTime * .8) - .5); ball = mix(ball, ink, (1. - smoothstep(.13, .20, arm)) * step(q, .95)); }
  else { vec2 l = vec2(p.x - side * .165 + side * .028, p.y - .06) - uGaze.xy * vec2(.075, .085); float size = .165 * uEye.w * 1.25; vec3 iris = mix(vec3(.10, .32, .85), vec3(.55, .10, .60), uBad.x); ball = mix(ball, iris * .35, 1. - smoothstep(-px, px, length(l) - size)); ball = mix(ball, iris * 1.1, 1. - smoothstep(-px, px, length(l) - size * .84)); ball = mix(ball, ink, 1. - smoothstep(-px, px, length(l) - size * .56)); ball = mix(ball, vec3(1.6), 1. - smoothstep(-px, px, length(l - vec2(-.035, .05)) - .028)); }
  // The lid comes down from outside to inside when he is angry, and the other way when he is sorry.
  float cut = e.y - (1. - 2. * uEye.x) * r.y - e.x * uEye.z * .9, low = -e.y - (1. - 2. * uEye.y) * r.y; ball = mix(ball, mix(skin, ink, 1. - smoothstep(.016, .022, cut)), smoothstep(-px, px, cut) * step(.005, uEye.x)); ball = mix(ball, skin, smoothstep(-px, px, low) * step(.005, uEye.y));
  c = mix(c, ink, (1. - smoothstep(-pe, pe, eye - .13)) * .9); c = mix(c, ball, 1. - smoothstep(-pe, pe, eye));
  // Thick brows of soot.
  vec2 b = vec2(e.x, e.y - .245 + .10 * uEye.x * step(0., uEye.z)); b.y -= b.x * uEye.z * 1.05; float brow = length(vec2(max(abs(b.x) - .10, 0.), b.y + b.x * b.x * 2.)) - .036; return mix(c, ink, 1. - smoothstep(-px, px, brow));
}
void main() {
  shadeNear(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), c = vC; if (dot(n, v) < 0.) n = -n; float face = max(dot(n, v), 0.), wet = uFire.y;
  if (vKind < ${STUFF.wax + 0.5}) { // Wax lets the light of the flame through near its top.
    float hot = smoothstep(.15, .74, vP.y) * (1. - wet); c = c * (shadeLight(vW, n) * .8 + .12) + vec3(.95, .42, .10) * hot * hot * .55 + pow(max(dot(n, normalize(uKey + v)), 0.), 40.) * .35;
    #ifdef HERO
    vec2 b = vec2(vP.x, vP.y - .42); float zig = abs(b.x + .07 * (abs(fract(b.y * 4.6) - .5) * 4. - 1.)) - .032 * (1. - smoothstep(0., .28, abs(b.y))); c = mix(c, vec3(.03, .02, .05), uBad.y * step(vP.z, -.2) * (1. - smoothstep(-.004, .010, zig)) * step(abs(b.y), .28));
    #endif
  }
  else if (vKind < ${STUFF.brass + 0.5}) c = metal(c, vW, n, v) + vec3(.55, .22, .05) * (1. - wet) * .25 * smoothstep(.2, 1., n.y);
  else if (vKind < ${STUFF.lacquer + 0.5}) c = lacquer(c, vW, n, v);
  else if (vKind < ${STUFF.arm + 0.5}) {
    // Fire: white and yellow where it is thick, orange at its edge, red at its tip, blue at the wick.
    float arm = step(${STUFF.arm - 0.5}, vKind), h = arm > .5 ? .34 : vM.y, run = hallNoise(vec2(vM.x * 12., vM.y * 5. - uTime * (2.6 + 1.6 * uFire.z))) * .6 + hallNoise(vec2(vM.x * 23. + 3., vM.y * 9. - uTime * 4.4)) * .4, core = clamp(pow(face, 1.25) * 1.10 - h * .55 + (run - .5) * mix(.55, .2, 1. - smoothstep(.15, .6, h)) + .12 * uFire.z, 0., 1.);
    vec3 red = vec3(1.10, .13, .02), orange = vec3(1.50, .47, .045), yellow = vec3(1.62, 1.05, .22), pale = vec3(1.60, 1.36, .72); if (uFire.w > .5) { red = vec3(1.25, .34, .03); orange = vec3(1.45, .74, .06); yellow = vec3(1.55, 1.24, .34); } red = mix(red, vec3(.20, .02, .38), uBad.x); orange = mix(orange, vec3(.42, .06, .62), uBad.x); yellow = mix(yellow, vec3(.72, .30, .92), uBad.x); pale = mix(pale, vec3(.95, .60, 1.1), uBad.x);
    c = mix(red, orange, smoothstep(.0, .34, core)); c = mix(c, yellow, smoothstep(.30, .66, core)); c = mix(c, pale, smoothstep(.70, .98, core) * .75); if (arm < .5) c = mix(c, vec3(.10, .30, 1.25), (1. - smoothstep(.03, .16, vM.y + (run - .5) * .08)) * .85);
    // Water makes him dull, and grey comes up from below.
    c = mix(c, vec3(.30, .33, .46) * (.6 + .5 * core), wet * (1. - .35 * h)); c *= 1. - .35 * wet;
    if (arm < .5 && vP.z > .12) { vec2 p = vec2(vP.x, vP.y - ${HIGH.flame.toFixed(3)}); c = faceOn(c, p, mix(orange, vec3(.40, .42, .55), wet) * .92); float blush = 1. - smoothstep(.05, .11, length(vec2(abs(p.x) - .37, p.y + .14) * vec2(.9, 1.))); c = mix(c, vec3(1.35, .32, .16), blush * .5 * (1. - uBad.x)); }
  }
  else if (vKind < ${STUFF.smoke + 0.5}) { float s = hallNoise(vP.xy * 5. + vec2(vP.z * 4., -uTime * .5)); c = mix(vec3(.30, .36, .50), vec3(.60, .67, .82), s * .6 + .4 * n.y) * (shadeLight(vW, n) * .72 + .30) + pow(1. - face, 2.) * vec3(.35, .42, .58) * .6; if (vP.z > .15) c = faceOn(c, vec2(vP.x, vP.y - ${HIGH.smoke.toFixed(3)}) * 1.05, vec3(.36, .42, .56)); }
  else if (vKind < ${STUFF.cape + 0.5}) { vec2 s = vM - vec2(0., .46); float px = fwidth(s.y), d = starAt(vec2(s.x, -s.y), .19); vec3 dark = vec3(.035, .05, .16); c = mix(c, vec3(.30, .30, .42), uBad.x * .7); c = mix(c, dark, 1. - smoothstep(-px, px, length(s) - .26)); c = mix(c, vec3(1.0, .72, .12) * mix(1., .4, uBad.x), 1. - smoothstep(-px, px, d)); c = c * shadeLight(vW, n) + c * .12; }
  else c = c * shadeLight(vW, n);
  #ifdef HERO
  // Whoever plays for the bad guys has a dark band over his eyes, and his things lose their color.
  if (vKind < ${STUFF.lacquer + 0.5}) c = mix(c, vec3(.17, .14, .27) * (.4 + dot(c, vec3(.5))), uBad.x * .8);
  if (vKind > ${STUFF.flame - 0.5} && vKind < ${STUFF.flame + 0.5}) { float band = abs(vP.y - ${(HIGH.flame + 0.06).toFixed(3)}) - .22, eye = min(length((vec2(abs(vP.x) - .165, vP.y - ${(HIGH.flame + 0.06).toFixed(3)})) / vec2(.150, .195)), 9.); c = mix(c, vec3(.045, .025, .08), uBad.x * (1. - smoothstep(-.01, .01, band)) * smoothstep(1.02, 1.08, eye > 1.05 || vP.z < .12 ? 2. : 0.)); }
  #endif
  gl_FragColor = vec4(shadeFinish(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
}
