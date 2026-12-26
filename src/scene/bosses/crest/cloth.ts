/**
 * What King Stripes is made of, and how he disappears. Before a banner his body shows exactly what hangs behind it, from where the camera stands, a little bent as through thick glass.
 * Where nothing striped is behind him there is nothing of him at all, only his feet. When the banner rolls up, he is there again from below.
 */
import { DoubleSide, Matrix4, ShaderMaterial, Vector4, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { CLOTH as BANNER, WEAVE, n1 } from "../../worlds/tapestry/weave.ts";
import { BONES } from "./shape.ts";

/** uPupil: both pupils. uEye: upper lid (1 open), slant, size of the pupil, swirl. uMood: turned (0 to 1), cracked, time in steps, 1 when the feathers of his head look out. uVeil: how much of him is gone, lower edge of the cloth behind him, eyes that look out (0 to 1), how much the stripes bend. uAt: middle of that cloth (x, z), its number, 1 while it rolls up. uWay: its front (x, z), and along it (x, z). */
export const crestUniforms = () => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uPupil: { value: new Vector4() }, uEye: { value: new Vector4(1, 0, 0.42, 0) }, uMood: { value: new Vector4() }, uVeil: { value: new Vector4(0, 0.5, 0, 0) }, uAt: { value: new Vector4(0, 0, 0, 0) }, uWay: { value: new Vector4(0, 1, 1, 0) } });
export type CrestUniforms = ReturnType<typeof crestUniforms>;

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform mat4 uBone[${BONES}]; varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
void main() { mat4 b = uBone[int(aKind.y + .5)]; mat3 r = mat3(b); vec3 p = (b * vec4(position, 1.)).xyz, n = r * (normal / vec3(dot(r[0], r[0]) + 1e-6, dot(r[1], r[1]) + 1e-6, dot(r[2], r[2]) + 1e-6)); vRest = position; vTint = aTint; vM = aMeter; vIs = aKind.x; vPart = aKind.y; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; vN = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${WEAVE}
uniform vec4 uPupil, uEye, uMood, uVeil, uAt, uWay; varying vec3 vW, vN, vRest; varying vec4 vTint; varying vec2 vM; varying float vIs, vPart;
float crestHash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.55); }
void main() {
  shadeNear(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vTint.rgb; if (dot(n, v) < 0.) n = -n; float ndv = max(dot(n, v), 0.), edge = 1. - ndv, is = floor(vIs + .5), px = length(fwidth(vM)); vec3 h = normalize(uKey + v), out_ = vec3(0.); bool gone = false;
  bool feet = is > 5.5 && is < 6.5 || vPart > 12.5 && vPart < 14.5, eyes = is > 3.5 && is < 4.5; float veil = feet || uMood.w > .5 && vPart > 6.5 && vPart < 9.5 ? 0. : uVeil.x;
  if (veil > 0. && crestHash(floor(vRest.xy * 11.) + floor(vRest.z * 7.)) < veil + .001) {
    // The way of this look goes on to the cloth behind him.
    vec3 F = vec3(uWay.x, 0., uWay.y), S = vec3(uWay.z, 0., uWay.w), C = vec3(uAt.x, 0., uAt.y); float d = dot(v, F), t = d > .02 ? dot(vW - C, F) / d : -1.; vec3 H = vW - v * t; float x = dot(H - C, S), y = H.y;
    gone = t > 0. && abs(x) < ${n1(BANNER.half)} && y > uVeil.y && y < ${n1(BANNER.top)};
    if (eyes && uVeil.z > .02) gone = false;
    else if (!gone) { if (uAt.w < .5 || t <= 0. || y > uVeil.y || abs(x) > ${n1(BANNER.half)}) discard; }
    else {
      float wave = sin(vRest.y * 9. - uMood.z * 5.) * .5 + .5, bend = uVeil.w * (.35 + .65 * edge) ; x += dot(n, S) * bend * (.8 + .4 * wave); y += n.y * bend * .5; x = clamp(x, ${n1(-BANNER.half + 0.01)}, ${n1(BANNER.half - 0.01)});
      vec3 c = bannerAt(H, F, S, x, y, uAt.z, v); c += GOLD * uKeyColor * uVeil.w * smoothstep(.72, .98, edge) * .55; gl_FragColor = vec4(shadeFinish(c, H), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
  }
  if (is < 1.5 || is > 6.5) {
    vec2 m = vM; float far = weaveFar(m); vec4 t = weaveAt(m); vec2 q = stitchAt(m, px); vec3 dye = is < .5 ? stripesAt(q, .015 + min(.4, px * 1.6)) : col; vec3 k = n;
    if (is < 1.5) { vec3 a = normalize(cross(vec3(.001, 1., .002), n)), b = cross(n, a); k = normalize(n + (a * (t.g - .5) + b * (t.b - .5)) * .8 * (1. - far)); } else { far = 1.; if (uMood.y > .5) { vec2 c = vM - vec2(.5, .42); float z = abs(c.x - .035 * sign(sin(c.y * 46.)) * (.5 + abs(sin(c.y * 17.)))) - .014; if (z < 0. && abs(c.y) < .26) dye = vec3(.95, .97, 1.); } }
    out_ = clothAt(dye, t, far) * shadeLight(vW, k) + dye * uRimColor * edge * edge * .45 + uKeyColor * dye * pow(max(dot(k, h), 0.), 16.) * .10;
  } else if (is < 2.5) out_ = goldAt(col, vW, n, v, vM.y);
  else if (is < 3.5) out_ = col * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, h), 0.), 40.) * .55 + skyMirror(reflect(-v, n), .7) * (.02 + .22 * edge * edge * edge);
  else if (is < 4.5) {
    bool right = vPart > 3.5; vec3 d = normalize(vRest); vec2 g = right ? uPupil.zw : uPupil.xy; vec3 to = normalize(vec3(g, 1.)); float a = acos(clamp(dot(d, to), -1., 1.)), w = max(fwidth(a), .01), s = uEye.z; vec3 c = vec3(.95, .93, .88), lit = vec3(0.);
    float iris = 1. - smoothstep(s + .17 - w, s + .17 + w, a), pupil = 1. - smoothstep(s - w, s + w, a);
    if (uEye.w > .5) { float r = acos(clamp(d.z, -1., 1.)), q = atan(d.y, d.x) * (right ? -1. : 1.) + r * 6.5 - uMood.z * 5.; pupil = smoothstep(-.12, .12, sin(q)) * (1. - smoothstep(1.02, 1.08, r)); c = mix(c, vec3(.03, .07, .32), pupil); }
    else { c = mix(c, vec3(.02, .38, .42), iris); c = mix(c, vec3(.006), pupil); vec3 o = normalize(vec3(g + vec2(-.16, .22) * (s / .42), 1.)); lit += vec3(.95) * (1. - smoothstep(s * .28, s * .28 + .03, acos(clamp(dot(d, o), -1., 1.)))) * pupil; }
    float lidAt = -1.05 + 2.1 * uEye.x + uEye.y * d.x * (right ? -1. : 1.), over = d.y - lidAt, lw = max(fwidth(d.y), .01), lid = smoothstep(-lw, lw, over); c = mix(c, veil > .5 ? stripesAt(vec2(vW.x + vW.z, vW.y), .1) : vec3(.030, .10, .56), lid); c = mix(c, vec3(.62, .36, .05), lid * (1. - smoothstep(.07, .07 + lw * 2., over)));
    out_ = c * (shadeLight(vW, n) * .72 + .16) + lit * (1. - lid) + uKeyColor * pow(max(dot(n, h), 0.), 60.) * .4;
    // Eyes that look out of a banner open like two buttonholes.
    if (veil > .5 && uVeil.z < .98 && abs(d.y) > uVeil.z) discard;
  } else if (is < 5.5) {
    // A feather: fine lines from the quill to its edge.
    float line = vM.y * 60. + abs(vM.x) * 9., s = .5 + .5 * sin(line * 2.), stay = 1. - smoothstep(.4, 1.4, fwidth(line)); vec3 c = col * mix(.95, .72 + .36 * s, stay); out_ = c * (shadeLight(vW, n) + uKeyColor * .22 * pow(1. - abs(dot(n, v)), 2.)) + c * uKeyColor * pow(max(dot(n, h), 0.), 12.) * .25;
  } else { float s = .5 + .5 * sin(vRest.z * 34. + vRest.y * 30.); out_ = col * (.90 + .10 * s) * shadeLight(vW, n) + uKeyColor * pow(max(dot(n, h), 0.), 26.) * .32 + col * uRimColor * edge * edge * .4; }
  // Whoever plays for the others loses his colors.
  if (uMood.x > 0. && (vPart < 14.5 || vPart > 15.5 && vPart < 19.5)) { float l = dot(out_, vec3(.3, .5, .2)); out_ = mix(out_, vec3(l) * vec3(1.05, .85, 1.35), uMood.x * .72); }
  gl_FragColor = vec4(shadeFinish(out_, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const crestCloth = (own: CrestUniforms, weave: Texture) => new ShaderMaterial({ name: "king stripes", side: DoubleSide, uniforms: { ...look, ...own, uWeave: { value: weave } }, vertexShader: VERTEX, fragmentShader: FRAGMENT });
