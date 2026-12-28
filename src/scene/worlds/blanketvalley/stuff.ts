/** The one material of everything that stands in Blanket Valley, and of its ground. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { BUTTON, CLOTH, CORD, COTTON, EGG, FLEECE, LAMP, POUF, PUFF, ROLL } from "./fleece.ts";

const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; vM = aMeter; vTint = aTint; vKind = aKind;
  // uSwing: middle of a pouf (x, z), how much it is pressed now, its height. See createSwing in ../mosaic/stuff.ts.
  if (aKind.x > ${POUF - 0.5}) { vec4 s = uSwing[int(aKind.y + .5)]; vW.y *= 1. - .30 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .20 * s.z * smoothstep(0., s.w * .6, position.y)); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uCurls; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
${CLOTH}
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, soft = 1., gloss = 0.; vec4 c = curls(vM);
  if (is < .5 || is > ${POUF - 0.5}) { albedo = fleece(albedo, c, n, .55); extra = albedo * .06 * vKind.y * step(is, .5); }
  else if (is < ${COTTON + 0.5}) { albedo = cotton(albedo, vM, vKind.y, c); soft = .5; gloss = .10; }
  else if (is < ${BUTTON + 0.5}) { vec2 q = vec2(abs(vM.x), vM.y); float hole = length(q - vec2(.17, 0.)) - .085, px = fwidth(vM.x) + fwidth(vM.y); float dip = 1. - smoothstep(.0, .10, hole); albedo *= 1. - .3 * dip; albedo = mix(albedo, vec3(.10, .06, .09), 1. - smoothstep(-px, px, hole)); extra = albedo * .14; gloss = 1.3; soft = .3; }
  else if (is < ${CORD + 0.5}) { float s = abs(fract(vM.x * 5. + vM.y) - .5) * 2.; albedo *= mix(.55, 1.12, s); soft = .8; }
  else if (is < ${PUFF + 0.5}) { albedo *= .88 + .2 * c.w; n = leanOn(n, c.xy * .25); extra = albedo * (.18 + vKind.y); }
  else if (is < ${EGG + 0.5}) { vec2 q = vM * vec2(7., 6.); q.x += .5 * step(1., mod(q.y, 2.)); float d = length((fract(q) - .5) * vec2(1., .9)) - .23 - .10 * fract(sin(dot(floor(q), vec2(12.9, 78.2))) * 437.); albedo = mix(albedo, albedo * vec3(.45, .50, .75), 1. - smoothstep(-.04, .04, d)); n = leanOn(n, c.xy * .2); soft = .7; }
  else if (is < ${ROLL + 0.5}) { float s = fract(vM.y * 4.2 - vM.x), dark = 1. - smoothstep(.0, .16, min(s, 1. - s)); vec4 c2 = curls(vec2(vM.x * 3., vM.y * 1.2)); albedo = fleece(mix(albedo, vec3(.86, .80, .70), smoothstep(.5, .56, s) * .75), c2, n, .4) * (1. - .55 * dark); }
  else { extra = albedo * vKind.y; soft = 0.; }
  vec3 col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 40.) * .3) * vTint.a + soft * sheen(albedo, n, v, vW) * vTint.a;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
/** The poufs: where they stand and how high they are, in the order of the layout. */
export const poufsOf = (solids: readonly Solid[]) => solids.filter((s) => s.look === "pouf");
export const stuff = (curls: Texture, poufs: readonly Solid[]) => new ShaderMaterial({ name: "blankets", defines: { SWINGS: Math.max(1, poufs.length) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uCurls: { value: curls }, uSwing: { value: poufs.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) } } });

/** Meters from one star button of the ground to the next. */
const TUFT = 5.2;
/** The ground: one large blanket, tufted with star buttons. It is flat, only the light on it swells. Around the open place runs a rolled hem with stitches. */
export const ground = (curls: Texture, edge: number, fine: boolean) => new ShaderMaterial({ name: "ground", uniforms: { ...look, uCurls: { value: curls } }, vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }", fragmentShader: /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uCurls; varying vec3 vW;
${CLOTH}
/** How high the blanket swells between its buttons: 0 in the creases, 1 in the middle of a cushion. */
float swell(vec2 p) { vec2 q = vec2(p.x + p.y, p.x - p.y) * ${(Math.PI / TUFT).toFixed(4)}; return sqrt(abs(sin(q.x) * sin(q.y)) + .003); }
void main() {
  vec2 p = vW.xz; float far = length(p), px = length(fwidth(p)); vec3 n = vec3(0., 1., 0.), v = normalize(cameraPosition - vW), extra = vec3(0.); vec4 c = curls(p + vec2(0., .06) * sin(p.x * .6));
  const float e = .12; float h = swell(p); vec2 g = vec2(swell(p + vec2(e, 0.)) - swell(p - vec2(e, 0.)), swell(p + vec2(0., e)) - swell(p - vec2(0., e))) / (2. * e); n = normalize(vec3(-g.x * .62, 1., -g.y * .62));
  vec3 cream = vec3(.80, .60, .42), rose = vec3(.72, .47, .40); vec3 dyed = mix(cream, rose, smoothstep(.35, .75, c.w) * .35 + .25 * smoothstep(9., 20., far)); dyed *= mix(.66, 1.04, smoothstep(.02, .62, h));
  vec3 col = fleece(dyed, c, n, ${fine ? ".50" : ".42"}); float gloss = 0., soft = 1.;
  // The hem: a thick roll of the blue blanket, with cream stitches across.
  float r = far - ${edge.toFixed(1)}, hem = 1. - smoothstep(.62, .62 + px, abs(r)); if (hem > 0.) { vec2 out_ = p / far; float k = r / .62; vec3 m = normalize(vec3(out_.x * k, sqrt(max(1. - k * k, .05)), out_.y * k)); vec3 blue = fleece(vec3(.20, .34, .62), c, m, .4); float a = atan(p.y, p.x) * ${Math.round(6.283 * 21 / 1.1)}. / 6.28319, s = 1. - smoothstep(.10, .10 + px, abs(fract(a) - .5) * 1.1); blue = mix(blue, vec3(.90, .84, .72), s * step(abs(k), .8)); n = normalize(mix(n, m, hem)); col = mix(col, blue, hem); }
  col *= 1. - .45 * smoothstep(1.1, .55, abs(r)) * (1. - hem);
  // The star buttons sit where the creases meet.
  vec2 q = vec2(p.x + p.y, p.x - p.y) / ${TUFT.toFixed(2)}, i = floor(q + .5); vec2 b = vec2(i.x + i.y, i.x - i.y) * ${(TUFT / 2).toFixed(2)}; if (length(b) < ${(edge - 1.5).toFixed(1)}) {
    vec2 at = p - b; float t = fract(sin(dot(i, vec2(12.9, 78.2))) * 437.) * 6.28; at = mat2(cos(t), sin(t), -sin(t), cos(t)) * at; float d = starAt(at, .40), on = 1. - smoothstep(-px, px, d); col *= 1. - .55 * (1. - smoothstep(0., .30, starAt(at - vec2(.03, .05), .40))) * (1. - on);
    if (on > 0.) { vec3 gold = mix(vec3(.96, .74, .26), vec3(.98, .88, .62), step(.5, fract(t * 3.1))); float hole = length(vec2(abs(at.x), at.y) - vec2(.085, 0.)) - .04; gold = mix(gold, vec3(.16, .09, .10), 1. - smoothstep(-px, px, hole)); gold *= .82 + .18 * smoothstep(-.02, -.09, d); col = mix(col, gold, on); extra += gold * .10 * on; n = normalize(mix(n, vec3(0., 1., 0.) + vec3(at.x, 0., at.y) * smoothstep(-.09, 0., d) * 2., on)); gloss = on; soft = 1. - on; } }
  col = col * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 30.) * .3 + soft * sheen(col, n, v, vW) * .6;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
