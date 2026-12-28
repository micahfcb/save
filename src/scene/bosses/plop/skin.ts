/** His material: glossy chocolate cream that wobbles, eyes with lids, a mouth that is drawn on his snout, and the wet things of the bathroom. */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { BATH } from "../../worlds/bathroom/light.ts";
import { fired } from "../../worlds/bathroom/porcelain.ts";
import { SHINE } from "../../worlds/bathroom/wet.ts";
import { BONES, MOUTH } from "./shape.ts";

export const plopUniforms = () => ({
  /** One matrix for each bone, in the world. */
  uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) },
  /** How high and how wide he is, how far his tip leans to the side and to the front. */
  uBody: { value: new Vector4(1, 1, 0, 0) },
  /** Twist of the swirl, how much it wobbles, where the wobble is, how fresh he is: 1 clean, 0 as he comes, -1 dull like the turned ones. */
  uJelly: { value: new Vector4() },
  /** Where he looks (2), size of the pupils, 1 when he is dizzy. */
  uGaze: { value: new Vector4(0, 0, 0.5, 0) },
  /** Upper lid, how it slants, lower lid, time. */
  uLid: { value: new Vector4(0.2, 0, 0, 0) },
  /** How far the mouth is open, how much it smiles, how wide it is, how much the crown calls. */
  uMouth: { value: new Vector4(0, 0.5, 0.8, 0) },
});
export type PlopUniforms = ReturnType<typeof plopUniforms>;
/** The same as in the shader: where a place on his body is now. */
export function bent(x: number, y: number, z: number, u: PlopUniforms, out: number[]): number[] {
  const b = u.uBody.value, h = y / 2.6, a = u.uJelly.value.x * h, c = Math.cos(a), s = Math.sin(a), qx = x * b.y, qz = z * b.y; out[0] = qx * c + qz * s + b.z * h * h; out[1] = y * b.x - (b.z * b.z + b.w * b.w) * h * h * 0.22; out[2] = qz * c - qx * s + b.w * h * h; return out;
}
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; uniform vec4 uBody, uJelly; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vec3 p = position, n = normal; int k = int(aKind.y + .5);
  if (k == 0) {
    float h = p.y / 2.6, a = uJelly.x * h, c = cos(a), s = sin(a), swell = 1. + uJelly.y * sin(p.y * 4.6 - uJelly.z); vec2 q = p.xz * uBody.y * swell;
    p = vec3(q.x * c + q.y * s + uBody.z * h * h, p.y * uBody.x - dot(uBody.zw, uBody.zw) * h * h * .22, q.y * c - q.x * s + uBody.w * h * h);
    n = vec3(n.x * c + n.z * s, n.y, n.z * c - n.x * s) / vec3(uBody.y, uBody.x, uBody.y); n = normalize(n - vec3(0., dot(n.xz, uBody.zw) * h * .5, 0.));
  }
  vW = (uBone[k] * vec4(p, 1.)).xyz; vN = mat3(uBone[k]) * n; vM = aMeter; vTint = aTint; vKind = aKind;
  #ifdef MIRROR
    gl_Position = projectionMatrix * viewMatrix * vec4(vW.x, -vW.y, vW.z, 1.);
  #else
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
  #endif
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${BATH}
${SHINE}
uniform vec4 uJelly, uGaze, uLid, uMouth; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
/** Cream with a clear coat: warm where light goes through its edge. */
vec3 cream(vec3 p, vec3 n, vec3 v, vec3 albedo) {
  float e = 1. - max(dot(n, v), 0.); vec3 l = shadeLight(p, n); vec3 c = albedo * l + vec3(1., .42, .16) * albedo * uKeyColor * e * e * .9;
  c += bathAt(p, reflect(-v, n), .16) * (.045 + .5 * e * e * e * e) * .9; float shine = max(dot(n, normalize(uKey + v)), 0.); vec3 up = normalize(vec3(-.35, .75, .56)); c += uKeyColor * pow(shine, 90.) * 1.7 + vec3(1., .97, .92) * smoothstep(.974, .991, dot(n, normalize(up + v))) * .43; return c;
}
void main() {
  #ifdef MIRROR
    if (vW.y < .0) discard;
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; float is = vKind.x + .5; if (dot(n, v) < 0.) n = -n; vec3 brown = mix(vTint.rgb, vTint.rgb * vec3(1.35, 1.5, 1.7) + vec3(.03, .012, .008), max(uJelly.w, 0.)); float bad = max(-uJelly.w, 0.); brown = mix(brown, vec3(.13, .115, .17), bad * .72);
  if (is < 1.) { float streak = .5 + .5 * sin(vM.y * 7. + sin(vM.x * .5) * 1.4); col = cream(vW, n, v, brown * (.772 + .366 * streak * streak) * mix(.55,1., smoothstep(-.91,-.32,vM.y))); }
  else if (is < 2.) {
    col = cream(vW, n, v, brown * 1.08);
    // The mouth.
    vec2 m = (vM - vec2(${MOUTH.x.toFixed(2)}, ${MOUTH.y.toFixed(2)})) / vec2(${MOUTH.w.toFixed(2)}, ${MOUTH.h.toFixed(2)}); float w = uMouth.z, x = m.x / w, arch = sqrt(max(0., 1. - x * x)), y = m.y - uMouth.y * (x * x - .35) * .75, open = uMouth.x, high = .09 * (.4 + .6 * arch) + open * .42 * arch, down = .09 * (.4 + .6 * arch) + open * 1.05 * arch, px = fwidth(y) + .01, in1 = smoothstep(-px, px, high - y) * smoothstep(-px, px, y + down) * (1. - smoothstep(.98, 1.03, abs(x))) * step(0., n.z * 0. + 1.);
    if (vW.y > -9. && in1 > 0.) { vec3 inside = vec3(.10, .012, .016); float l = dot(shadeLight(vW, n), vec3(.33)); inside = mix(inside, vec3(.86, .22, .26) * l, smoothstep(-px, px, .55 - length(vec2(x * 1.25, (y + down * .98) / max(.2, open * .85)))) * step(.12, open));
      float teeth = smoothstep(-px, px, y - (high - .30 * min(1., open * 2.4))) * step(.16, open) * smoothstep(.02, .06, abs(fract(x * 2.2 + .5) - .5) + .0) * (1. - smoothstep(.74, .8, abs(x))); vec3 tooth = x > .22 && x < .68 ? vec3(1., .70, .20) : vec3(.98, .95, .88); inside = mix(inside, tooth * (l * .8 + .1), teeth); col = mix(col, inside, in1); }
    // Rosy cheeks.
    float cheek = 1. - smoothstep(.06, .15, length((vec2(abs(vM.x), vM.y) - vec2(.56, 1.27)) * vec2(1., .9))); col = mix(col, vec3(.95, .30, .30) * shadeLight(vW, n), cheek * .55);
  } else if (is < 3.) {
    vec2 d = vM; float side = vKind.y < 1.5 ? -1. : 1., l = dot(shadeLight(vW, n), vec3(.33)); vec2 at = d - uGaze.xy * .42; float r = length(at) / uGaze.z; col = vec3(.97, .96, .93) * (l * .82 + .12);
    float px = fwidth(r) + .01; vec3 iris = mix(vec3(.02, .015, .03), vec3(.16, .07, .30), smoothstep(.55, 1., r)); if (abs(d.x) < 1.5) { col = mix(col, iris * (.6 + l * .5), 1. - smoothstep(1. - px, 1. + px, r)); vec2 g = at - vec2(-.13, .16); col = mix(col, vec3(1.15), 1. - smoothstep(.11, .15, length(g))); col = mix(col, vec3(.9), 1. - smoothstep(.04, .07, length(at - vec2(.12, -.13)))); }
    if (uGaze.w > .5 && abs(d.x) < 1.5) { float a = atan(d.y, d.x * 1.0), q = length(d), sp = sin(a * side + q * 15. - uLid.w * 6.); col = mix(vec3(.97, .96, .93) * (l * .82 + .12), vec3(.10, .05, .18), smoothstep(-.15, .15, sp) * (1. - smoothstep(.86, .92, q))); }
    col += bathAt(vW, reflect(-v, n), .1) * .10; float top = 1. - 2. * uLid.x + uLid.y * side * d.x * .5, low = -1. + 2. * uLid.z + .35 * uLid.z * (1. - d.x * d.x); float lid = max(smoothstep(-.02, .02, d.y - top), smoothstep(-.02, .02, low - d.y)); float edge = min(abs(d.y - top), abs(low - d.y)); vec3 skin = cream(vW, n, v, vec3(.26, .075, .02) * mix(1., 1.6, max(uJelly.w, 0.))); col = mix(col, mix(vec3(.05, .015, .01), skin, smoothstep(.04, .07, edge)), lid);
  } else if (is < 4.) { col = brassy(vW, n, v, vTint.rgb); if (vKind.y > 5.5 && vKind.y < 6.5) col += vec3(1., .62, .12) * uMouth.w * (.55 + .45 * sin(uTime * 8.)); }
  else if (is < 5.) col = rubbery(vW, n, v, vTint.rgb);
  else if (is < 6.) { float dots = length(fract(vM * vec2(9., 5.) + vec2(0., .5)) - .5); float rough = fract(sin(dot(floor(vM * 60.), vec2(12.98, 78.2))) * 43758.5); col = mix(vTint.rgb, vec3(.12, .11, .17), bad * .75) * (shadeLight(vW, n) * (.92 + .12 * rough) + uKeyColor * pow(1. - max(dot(n, v), 0.), 3.) * .35); }
  else if (is < 7.) col = foamy(vW, n, v, vM, .5);
  else if (is < 8.) col = vTint.rgb * (shadeLight(vW, n) * (.86 + .1 * sin(vM.y * 22.)) + uKeyColor * .06);
  else if (is < 9.) col = porcelain(vW, n, v, mix(milk, cobalt, smoothstep(.4, .5, sin(vM.x * 16. + vM.y * 2.094395))));
  else if (is < 10.) col = glazed(vW, n, v, vTint.rgb, 1.4) + vTint.rgb * .22;
  else {
    vec3 slip = underglaze(vec2(vM.x, vKind.y > 11.5 ? 1.-vM.y : vM.y), 0.);
    if (vM.y > 1.06) slip = milk;
    col = porcelain(vW, n, v, mix(slip, vec3(.16,.15,.24), bad*.4));
  }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const plopSkin = (own: PlopUniforms, mirror = false) => fired(new ShaderMaterial({ name: mirror ? "plop mirrored" : "plop", defines: mirror ? { MIRROR: "" } : {}, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, ...own } }));
