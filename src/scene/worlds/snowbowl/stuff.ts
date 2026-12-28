/** A shared material for the stadium textiles, fans, lights, and score board. */
import { DoubleSide, ShaderMaterial, Vector4, type Texture } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { WOOL } from "./wool.ts";

/**
 * What a surface is made of. ENAMEL: `extra` 1 keeps the snow off. LAMP: `extra` how bright. FAN: a marshmallow with a face, its place on the cloth is the angle from its front and the height, `extra` its beat.
 * HAT: the wool on his head, moves with him. DRUM: the bouncy things, `extra` is their number. SCORE: a ball on the board, lit when `extra` is under uScore. DIP: glossy and soft.
 */
export const ENAMEL = 0, DOUGH = 1, SALT = 2, LAMP = 3, FAN = 4, HAT = 5, DRUM = 6, SCORE = 7, DIP = 8, SWEATER = 9, BINDING = 10, APPLIQUE = 11, POMPOM = 12;
/** Snow glitters: a few of many flakes flash, others when the eye moves. */
export const GLITTER = /* glsl */ `
float glitter(vec3 p, vec3 v, float size) { vec3 q = p * size, i = floor(q); vec3 h = fract(sin(vec3(dot(i, vec3(12.9, 78.2, 37.7)), dot(i, vec3(39.3, 11.1, 83.1)), dot(i, vec3(73.1, 52.2, 9.1)))) * 43758.5); float d = length(fract(q) - .5 - (h - .5) * .4); return step(.90, h.x) * (1. - smoothstep(.10, .34, d)) * pow(max(sin(dot(v, vec3(9., 7., 8.)) * 2. + h.y * 40.), 0.), 6.); }`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform float uTime, uCheer; uniform vec4 uSwing[SWINGS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; vM = aMeter; vTint = aTint; vKind = aKind;
  // The crowd sways, and jumps when somebody scores. uSwing: see createSwing in ../mosaic/stuff.ts.
  if ((aKind.x > 3.5 && aKind.x < 5.5) || abs(aKind.x - 12.) < .5) { float t = uTime * (1.6 + uCheer * 7.) + aKind.y; vW.y += abs(sin(t)) * (.03 + .62 * uCheer); vW.xz += vec2(vW.z, -vW.x) * .0022 * sin(uTime * 1.3 + aKind.y); }
  if (abs(aKind.x - 6.) < .5 && aKind.y > .5) { vec4 s = uSwing[int(aKind.y) - 1]; vW.y *= 1. - .3 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z); }
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${GLITTER}
${WOOL}
uniform sampler2D uGrain; uniform float uCheer, uScore; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  shadeSee(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW), albedo = vTint.rgb, extra = vec3(0.); if (dot(n, v) < 0.) n = -n; float is = vKind.x, gloss = .5, tight = 30., open = vTint.a;
  vec3 a = abs(n); vec4 g = texture2D(uGrain, (a.y > a.x && a.y > a.z ? vW.xz : a.x > a.z ? vW.zy : vW.xy) / 1.9); float edge = 1. - max(dot(n, v), 0.); edge *= edge; float snow = smoothstep(.55, .80, n.y + (g.r - .5) * .5);
  if (is < .5) { albedo *= .88 + .22 * g.g; snow *= 1. - step(.5, vKind.y); }
  else if (is < 1.5) {
    // Baked: brown where the oven was hot, pale in the cracks.
    float bake = smoothstep(-.6, .7, n.y + (g.b - .5) * .8); albedo = mix(albedo * vec3(1.35, 1.25, 1.1), albedo * vec3(.72, .60, .50), bake) * (.74 + .5 * g.g); n = normalize(n + (g.rgb - .5) * .5); gloss = .55; tight = 14.; extra = albedo * vec3(.10, .06, .03); snow *= .8; }
  else if (is < 2.5) { albedo *= .92 + .16 * g.g; extra = vec3(.10, .11, .14); gloss = 1.2; tight = 60.; snow = 0.; }
  else if (is < 3.5) { albedo *= .3; extra = vTint.rgb * 2.6 * vKind.y; gloss = 0.; open = 1.; snow = 0.; }
  else if (is < 4.5) {
    // Two eyes and a mouth that opens when they cheer. All of them look at the field.
    vec2 q = vec2(abs(vM.x) - .30, vM.y - .47); float px = fwidth(vM.y) + .004; albedo *= .95 + .08 * g.g; extra = albedo * vec3(.11, .11, .15); gloss = .10; tight = 8.; snow = 0.;
    if (abs(vM.x) < 1.2) { float eye = 1. - smoothstep(.065 - px, .065 + px, length(q)), mouth = 1. - smoothstep(0., px * 2., length(vec2(vM.x * .75, (vM.y - .28) / (.45 + .9 * uCheer))) - .10); mouth *= 1. - smoothstep(.30, .30 + px, vM.y + .10 * (1. - uCheer)); float cheek = 1. - smoothstep(.02, .12, length(vec2(abs(vM.x) - .52, vM.y - .34))); albedo = mix(albedo, vec3(.95, .42, .45), cheek * .5); albedo = mix(albedo, vec3(.035, .02, .05), max(eye, mouth)); extra *= 1. - max(eye, mouth); } }
  else if (is < 5.5) {
    float row = yarn(fract(vM.y * 2.5) - .55, .19, .04);
    albedo = mix(albedo, vec3(.91, .82, .66), row * .81);
    albedo *= 1. + .68 * stockinette(vM * vec2(14., 11.));
    extra = albedo * .11; gloss = .04; tight = 6.; snow = 0.;
  }
  else if (is < 6.5) {
    float band = smoothstep(.025, .055, abs(fract(vM.y * .92 + .06) - .5) - .36);
    float stitch = stitchDash(vec2((abs(fract(vM.y * .92 + .06) - .5) - .32) * 16., vM.x * 19.));
    albedo = mix(albedo, vec3(.92, .87, .72), max(band, stitch * .64)) * (1. + .55 * stockinette(vM * vec2(20., 8.)));
    snow *= .25; gloss = .15;
  }
  else if (is < 7.5) {
    float on = step(vKind.y + .5, uScore), beat = .8 + .35 * uCheer * sin(uTime * 14. + vKind.y * 2.);
    albedo *= .12;
    extra = mix(vec3(.030, .028, .05), vTint.rgb * 2.1 * beat, on) * (.94 + .22 * stockinette(vM * vec2(20., 13.)));
    gloss = .12; open = 1.; snow = 0.;
  }
  else if (is < 8.5) { albedo *= .85 + .35 * g.r; n = normalize(n + (g.rgb - .5) * .35); extra = albedo * .12; gloss = 1.1; tight = 40.; snow = 0.; }
  else if (is < 9.5) {
    vec2 p = vM;
    float edgeFold = yarn(p.y - .065, .05, .028);
    float stripe = yarn(p.y - .22, .068, .029) + yarn(p.y - .79, .069, .029);
    float diamond = (1. - smoothstep(.55, .68, abs(fract(p.x * .47) - .5) * 1.9 + abs(p.y - .5) * 3.4));
    albedo = mix(albedo, vec3(.83, .70, .49), clamp(stripe * .65 + diamond * .70, 0., 1.));
    albedo *= 1. + .63 * stockinette(vec2(p.x * 4.8, p.y * 10.)) - .33 * edgeFold;
    extra = albedo * .24; gloss = .08; tight = 8.; snow = 0.;
  }
  else if (is < 10.5) {
    float fade = 1. - smoothstep(.22, .80, fwidth(vM.y));
    float braid = cos(vM.y * 2.0944 + vM.x * 11.);
    albedo *= .91 + .24 * braid * fade;
    gloss = .09; tight = 8.; extra = albedo * .16; snow = 0.;
  }
  else if (is < 11.5) {
    float seal = length(vM * vec2(.87, 1.08));
    float loop = yarn(seal - .61, .045, .032);
    float ink = 1. - smoothstep(.085, .14, felt25(vM * 1.55));
    albedo = mix(albedo, vec3(.97, .79, .46), max(loop, ink));
    albedo *= 1. + .49 * stockinette(vM * vec2(9., 7.));
    gloss = .10; tight = 9.; extra = albedo * .32; snow = 0.;
  }
  else { albedo *= .75 + .49 * g.g; gloss = .05; tight = 8.; extra = albedo * (.22 + .28 * edge); snow = 0.; }
  albedo = mix(albedo, vec3(.52, .60, .80), snow); gloss = mix(gloss, .12, snow); n = normalize(mix(n, vec3(0., 1., 0.), snow * .35)); if (snow > .01) extra = mix(extra, vec3(.9, .97, 1.2) * glitter(vW, v, 9.) * .8, snow);
  vec3 halfway = normalize(uKey + v), col = (albedo * shadeLight(vW, n) * mix(1., .50, smoothstep(23., 30., length(vW.xz))) + extra + gloss * uKeyColor * pow(max(dot(n, halfway), 0.), tight) * .34) * open + uRimColor * edge * edge * .30 * clamp(dot(n, uKey) + .5, 0., 1.);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const stuff = (grain: Texture, drums: readonly Solid[]) => new ShaderMaterial({ defines: { SWINGS: Math.max(1, drums.length) }, name: "knitted stadium", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uGrain: { value: grain }, uCheer: { value: 0 }, uScore: { value: 0 }, uSwing: { value: drums.length ? drums.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4(0, 0, 0, 1)] } } });
