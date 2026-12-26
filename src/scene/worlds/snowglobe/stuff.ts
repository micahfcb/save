/** One material for everything in the globe: resin that is painted by hand and glazed, glitter snow, gold leaf, needles, glass balls, wrapping paper, and lights. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { ROOM } from "./room.ts";

/**
 * What a surface is made of. RESIN: snow lies on everything that looks up, unless `extra` is 1. LIGHT: `extra` is its place in the twinkling, below 0 it burns steadily. NEEDLES: the place on the cloth is across and along the branch.
 * DRUM: the bouncy things, `extra` is their number. PAPER: `extra` is the pattern.
 */
export const RESIN = 0, SNOW = 1, GOLD = 2, LIGHT = 3, NEEDLES = 4, BALL = 5, DRUM = 6, PAPER = 7;

/** The patterns of the wrapping paper: 0 plain, 1 stripes, 2 dots, 3 stars, 4 check. Shared with the presents of the boss. */
export const WRAP = /* glsl */ `
vec3 wrapAt(vec3 base, vec2 m, float kind, float w) {
  vec3 pale = mix(base, vec3(.93, .90, .80), .88); if (kind < .5) return base;
  if (kind < 1.5) { float s = abs(fract((m.x + m.y) * 1.5) - .5); return mix(base, pale, 1. - smoothstep(.12 - w, .12 + w, s)); }
  if (kind < 2.5) { vec2 q = m * 2.2; q.x += step(1., mod(q.y, 2.)) * .5; return mix(base, pale, 1. - smoothstep(.24 - w * 1.6, .24 + w * 1.6, length(fract(q) - .5))); }
  if (kind < 3.5) { vec2 q = m * 1.7; q.x += step(1., mod(q.y, 2.)) * .5; q = fract(q) - .5; float a = atan(q.x, q.y), r = length(q), k = .5 + .5 * cos(a * 5.); return mix(base, vec3(.95, .74, .26), 1. - smoothstep(-w * 1.6, w * 1.6, r - mix(.13, .31, k * k))); }
  vec2 q = abs(fract(m * 1.35) - .5); float a = smoothstep(.25 - w, .25 + w, q.x), b = smoothstep(.25 - w, .25 + w, q.y); return mix(base, pale, (a + b) * .42);
}`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; vM = aMeter; vTint = aTint; vKind = aKind;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A drum gets flat and wide, and springs back.
  if (abs(aKind.x - 6.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .3 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
/** Glitter: a few of many flakes flash, others when the eye moves. */
export const GLITTER = /* glsl */ `
float hash1(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float glitter(vec2 m, vec3 v, float far) { vec2 i = floor(m), f = fract(m) - .5; float h = hash1(i), seen = fract(h * 31. + dot(v, vec3(3.1, 5.3, 4.1)) * 2.2); return smoothstep(.965, 1., seen) * (1. - smoothstep(.10, .34, length(f + vec2(h - .5, fract(h * 7.) - .5) * .4))) * (1. - far); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${ROOM}
${WRAP}
${GLITTER}
uniform sampler2D uGrain; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, gloss = .5, tight = 40., open = vTint.a;
  vec3 a = abs(n); vec2 m = (a.y > a.x && a.y > a.z ? vW.xz : a.x > a.z ? vW.zy : vW.xy) / 1.9; vec4 g = texture2D(uGrain, m); float far = smoothstep(.25, 1.1, length(fwidth(m)) * 130.), edge = 1. - max(dot(n, v), 0.); edge *= edge; edge *= edge;
  float snow = 0.;
  if (is < .5) {
    // Resin: strokes of the brush, thinner paint on the edges, and a glaze over it.
    albedo *= .84 + .30 * g.g; n = normalize(n + (g.rgb - .5) * .10 * (1. - far)); extra = roomAt(reflect(-v, n), .8) * (.05 + .45 * edge); if (vKind.y < .5) snow = smoothstep(.52, .70, n.y + (g.r - .5) * .35);
  } else if (is < 1.5) snow = 1.;
  else if (is < 2.5) { albedo *= .30; vec3 r = reflect(-v, normalize(n + (g.rgb - .5) * .16)); extra = vTint.rgb * (roomAt(r, .7) * 1.5 + uKeyColor * .5 * smoothstep(.1, .95, dot(r, uKey)) + uFillUp * .35) * (.78 + .4 * g.g); gloss = 1.2; tight = 26.; }
  else if (is < 3.5) { float on = vKind.y < -.5 ? 1. : .62 + .38 * sin(uTime * 1.7 + vKind.y * 2.4); albedo *= .4; extra = vTint.rgb * (vKind.y < -.5 ? 1.5 : 2.6) * on; }
  else if (is < 4.5) {
    // Needles: rows of strokes that run out from the middle of the branch, lighter at the tips, and snow along its back.
    float across = abs(vM.x), row = fract((vM.y * 1.1 + across * .9) * 4.2 + g.g * .5), fine = mix(row, .5, far * .8); albedo *= .50 + .85 * fine * (.55 + .6 * across); albedo += vec3(.05, .07, .01) * smoothstep(.6, 1., across); n = normalize(n + vec3(0., (fine - .5) * .7, 0.) + (g.rgb - .5) * .3); gloss = .18; tight = 12.;
    snow = vKind.y > .5 ? 0. : smoothstep(.30, .62, n.y * .55 + g.r * .55 + (across - .55) * .35) * .92;
    // Below a branch it is dark, and the lights of the tree shine through.
    float under = (1. - smoothstep(-.4, .05, vN.y * sign(dot(vN, v)))) * (vKind.y > .5 ? 0. : 1.); albedo *= mix(vec3(1.), vec3(.30, .62, .42), under); extra += vec3(.10, .055, .012) * under * smoothstep(.55, 1., fine);
  } else if (is < 5.5) { vec3 r = reflect(-v, n); albedo *= .35; extra = vTint.rgb * roomAt(r, .12) * 1.4 + roomAt(r, .25) * (.12 + .8 * edge) + vTint.rgb * uKeyColor * .22; gloss = 3.; tight = 160.; }
  else if (is < 6.5) { albedo *= .9 + .18 * g.g; extra = roomAt(reflect(-v, n), .7) * (.05 + .5 * edge); }
  else { float w = clamp(length(fwidth(vM)) * 1.6, .004, .3); albedo = mix(wrapAt(vTint.rgb, vM, vKind.y, w), vTint.rgb, smoothstep(.2, .3, w)) * (.92 + .14 * g.g); n = normalize(n + (g.rgb - .5) * .08); gloss = .7; tight = 22.; extra = roomAt(reflect(-v, n), .7) * (.03 + .4 * edge); }
  if (snow > 0.) { vec3 white = vec3(.80, .85, .93) * (.90 + .16 * g.b); albedo = mix(albedo, white, snow); extra = mix(extra, uKeyColor * 3. * glitter(m * 90., v, far) + vec3(.03, .05, .09), snow); gloss = mix(gloss, .10, snow); tight = mix(tight, 8., snow); n = normalize(mix(n, n + (g.rgb - .5) * .25, snow)); }
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, drums: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, drums.length) }, name: "painted resin", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uSwing: { value: drums.length ? drums.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4(0, 0, 0, 1)] } } });
