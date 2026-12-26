/** The shader of Tick Tock: enamel, brass, a dial that shows how awake he is, eyes with one lid each, and a bubble. */
import { Color, DoubleSide, type IUniform, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { TOWER } from "../../worlds/clockwork/stuff.ts";
import { BONES, DRUM, STUFF } from "./shape.ts";

export type ClockUniforms = { uBone: IUniform<Matrix4[]>; /** Upper lid left and right (-1 shut, above 1 wide open), the lower lids, the size of the pupils. */ uLid: IUniform<Vector4>; /** x, y where he looks, z slant of the lids, w 1 for spirals. */ uGaze: IUniform<Vector4>; /** x 0 asleep (mint) to 1 awake (red hot), y how open the mouth is, z tongue, w a turn for the spirals. */ uMood: IUniform<Vector4>; uCoat: IUniform<Color>; /** The hero: x turned by the bad guys, y the crack on his back. */ uBad: IUniform<Vector4> };
export const uniformsOf = (coat: string): ClockUniforms => ({ uBone: { value: Array.from({ length: BONES }, () => new Matrix4()) }, uLid: { value: new Vector4(1, 1, 1, 0.4) }, uGaze: { value: new Vector4() }, uMood: { value: new Vector4() }, uCoat: { value: new Color(coat) }, uBad: { value: new Vector4() } });
/** Raspberry for him. The little ones of the waves are violet. */
export const COAT = { boss: "#d81f4a", small: "#7b4fe0" };
const is = (n: number) => `abs(vPart - ${n}.) < .5`;
const VERTEX = /* glsl */ `
attribute vec2 aPart; uniform mat4 uBone[${BONES}]; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() { vPart = aPart.y; vBone = aPart.x; vUv = uv; vC = color; vP = position; mat4 b = uBone[int(aPart.x + .5)]; vec3 s = vec3(dot(b[0].xyz, b[0].xyz), dot(b[1].xyz, b[1].xyz), dot(b[2].xyz, b[2].xyz)); vN = mat3(modelMatrix) * (mat3(b) * (normal / max(s, vec3(1e-5)))); vec4 w = modelMatrix * (b * vec4(position, 1.)); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${TOWER}
uniform vec4 uLid, uGaze, uMood, uBad; uniform vec3 uCoat; varying vec3 vW, vN, vP, vC; varying vec2 vUv; varying float vPart, vBone;
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col = vC, add = vec3(0.); if (dot(n, v) < 0.) n = -n; float edge = 1. - max(dot(n, v), 0.), gloss = .3, tight = 30.;
  if (${is(STUFF.coat)}) {
    // Enamel: smooth and deep, with a thin line of gold.
    float line = 1. - smoothstep(.014, .026, abs(vP.z + .02)); col = mix(uCoat, vec3(.95, .62, .16), line); col = mix(col, vec3(dot(col, vec3(.4))) * vec3(.9, .85, 1.1), uBad.x * .75); col = col * (shadeLight(vW, n) * .92 + .06) + towerAt(reflect(-v, n)) * (.04 + .55 * pow(edge, 3.)) + uCoat * uRimColor * pow(edge, 2.) * .30; gloss = .9; tight = 60.;
  } else if (${is(STUFF.face)}) {
    float r = length(vP.xy) / ${(DRUM.r - 0.12).toFixed(2)}, a = atan(vP.x, vP.y), px = fwidth(r) + .004; vec3 mood = uMood.x < .5 ? mix(vec3(.62, .96, .80), vec3(1., .86, .50), uMood.x * 2.) : mix(vec3(1., .86, .50), vec3(1., .36, .22), uMood.x * 2. - 1.);
    float five = abs(fract(a * 1.90986 + .5) - .5) / 1.90986 * r, one = abs(fract(a * 9.5493 + .5) - .5) / 9.5493 * r, big = (1. - smoothstep(.028, .028 + px, five)) * step(.80, r) * step(r, .95), fine = (1. - smoothstep(.008, .008 + px, one)) * step(.89, r) * step(r, .95);
    col = mix(vC, mood, .22 + .22 * abs(uMood.x - .5) + .60 * smoothstep(.35, 1., r)); vec2 cheek = vec2(abs(vP.x) - .62, vP.y + .16); col = mix(col, vec3(1., .42, .42), .55 * exp(-dot(cheek, cheek) * 40.)); col = mix(col, vec3(.075, .09, .22), max(big, fine)); col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .5);
    col = col * (shadeLight(vW, n) * .80 + .26 + .22 * uMood.x); gloss = .25; tight = 40.; add += towerAt(reflect(-v, n)) * .05;
  } else if (${is(STUFF.eye)}) {
    vec2 g = vP.xy - uGaze.xy * .38; float left = step(vBone, 1.5), up = mix(uLid.y, uLid.x, left) + uGaze.z * vP.x * (left > .5 ? -1. : 1.), lid = vP.y > up || vP.y < -uLid.z ? 1. : 0., r = length(g), brim = 1. - smoothstep(.03, .07, abs(vP.y - up)); col = vec3(1., .985, .95);
    if (uGaze.w > .5) { float s = sin(atan(g.y, g.x) + r * 15. - uMood.w * 6.); col = mix(col, vec3(.10, .34, .52), smoothstep(-.1, .1, s) * step(r, .92)); }
    else { float p = uLid.w; col = mix(col, vec3(.10, .55, .60), 1. - smoothstep(p * 1.32 - .03, p * 1.32 + .03, r)); col = mix(col, vec3(.015, .02, .06), 1. - smoothstep(p - .03, p + .03, r)); add = vec3(1.4) * ((1. - smoothstep(.10, .15, length(g - vec2(-.16, .20) * (p / .5)))) + .6 * (1. - smoothstep(.05, .09, length(g - vec2(.16, -.14))))); }
    if (vP.z < 0.) add = vec3(0.); if (lid > .5) { col = mix(uCoat * 1.05 + .03, vec3(.02, .02, .05), brim); add = vec3(0.); } if (lid > .5) col = mix(col, vec3(.03, .025, .05), uBad.x);
    col = col * (shadeLight(vW, n) * .82 + .18) + add; gloss = lid > .5 ? .35 : .8; tight = 70.;
  } else if (${is(STUFF.brass)}) { vec3 m = towerAt(reflect(-v, n)); col = vC * mix(vec3(1.), vec3(.62, .60, .66), uBad.x); col = col * (shadeLight(vW, n) * .40 + .04) + col * m * (1.15 + .8 * pow(edge, 3.)) + vC * uFront * .30 * pow(max(dot(n, normalize(v + vec3(0., .5, 0.))), 0.), 9.); gloss = 1.; tight = 46.; }
  else if (${is(STUFF.hand)}) { col = col * (shadeLight(vW, n) + .05) + vec3(.16, .24, .52) * pow(edge, 2.) * .9; gloss = .9; tight = 50.; }
  else if (${is(STUFF.bubble)}) { float sheen = pow(edge, 2.2); if (sheen * .8 + .46 < shadeGrain(gl_FragCoord.xy)) discard; col = mix(vec3(.30, .92, .72), vec3(1., .98, 1.), sheen) * (.55 + .5 * shadeLight(vW, n)); gloss = 2.; tight = 60.; }
  else if (${is(STUFF.mouth)}) { vec2 q = vP.xy; float teeth = step(.52, q.y) * step(.25, uMood.y), tongue = 1. - smoothstep(.62, .66, length((q - vec2(0., -.95)) * vec2(1., 1.1))); col = mix(vC * .8, vec3(1., .36, .42), tongue); col = mix(col, vec3(1., .97, .90), teeth); col *= shadeLight(vW, n) * .8 + .2; gloss = .15; }
  else if (${is(STUFF.cap)}) { float s = smoothstep(-.12, .12, sin(vUv.y * 34.)); col = mix(vec3(.16, .32, .78), vC, s); col = col * (shadeLight(vW, n) + .06) + col * uRimColor * pow(edge, 2.) * .35; gloss = .05; }
  else if (${is(STUFF.cape)}) {
    // The cape of the team: a golden hem and a star, and the crack after the first hit.
    vec2 q = vec2((vUv.x - .5) * 2.0, .46 - vUv.y) * vec2(1., 2.0), z = q + vec2(0., .50); col *= .80 + .26 * sin((vUv.x - .5) * 19. - 1.) * smoothstep(.1, .9, vUv.y); float a = atan(z.x, z.y), s = length(z) / (.74 + .26 * cos(a * 5.)), hem = smoothstep(.93, .94, vUv.y) + step(vUv.x, .035) + step(.965, vUv.x); col = mix(col, vec3(1., .72, .16), clamp(hem, 0., 1.)); col = mix(col, vec3(1., .74, .14) * (1.1 - .3 * s), 1. - smoothstep(.36, .375, s)); col = mix(col, col * vec3(.5, .42, .6), uBad.x);
    float way = -.44 - (q.y - .10) * .10 + .15 * (abs(fract(q.y * 2.1) - .5) * 4. - 1.), off = abs(q.x + way * -1.), inside = step(-.70, q.y) * step(q.y, .60), wide = .055 * (1. - smoothstep(.2, .66, abs(q.y + .07))) + .012; col = mix(col, vec3(.10, .01, .05), uBad.y * inside * (1. - smoothstep(wide + .035, wide + .05, off))); col = mix(col, vec3(1.3, 1.2, 1.05), uBad.y * inside * (1. - smoothstep(wide - .01, wide + .01, off)));
    col = col * (shadeLight(vW, n) + .08) + vC * vec3(1.3, 1.1, 1.5) * pow(edge, 2.5) * .5; gloss = .08; tight = 12.; }
  else { col = mix(col, vec3(dot(col, vec3(.33))), uBad.x * .5); col = col * (shadeLight(vW, n) + .05) + uRimColor * pow(edge, 4.) * .25; }
  col += gloss * uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), tight) * .8;
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const clay = (own: ClockUniforms) => new ShaderMaterial({ name: "enamel and brass", side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true });
/** The noise of his bells: arcs of pale light that run outward from both sides. uAt: middle and size, uRing: how loud, and the time. */
export type Waves = { uAt: IUniform<Vector4>; uRing: IUniform<Vector4> };
export const waves = (own: Waves) => new ShaderMaterial({ name: "noise of the bells", transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...look, ...own }, vertexShader: "uniform vec4 uAt; varying vec2 vQ; varying vec3 vW; void main() { vQ = position.xy; vec4 c = viewMatrix * vec4(uAt.xyz, 1.); c.xy += position.xy * uAt.w; vec4 w = vec4(uAt.xyz, 1.); vW = w.xyz; gl_Position = projectionMatrix * c; }", fragmentShader: `
#define SHADE_FRAGMENT
${SHADE}
uniform vec4 uRing; varying vec2 vQ; varying vec3 vW;
void main() { float r = length(vQ), a = atan(abs(vQ.x), vQ.y), run = fract(r * 3.2 - uRing.y * 2.2), side = smoothstep(.25, .42, a) * (1. - smoothstep(1.10, 1.30, a)), arc = smoothstep(.0, .10, run) * (1. - smoothstep(.30, .42, run)); float k = arc * side * smoothstep(.42, .50, r) * (1. - smoothstep(.72, 1., r)) * uRing.x; if (k < .01) discard; gl_FragColor = shadeBlend(vec4(mix(vec3(1.5, 1.3, .8), vec3(1.6, .85, .35), r) * k, k), vW);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`, premultipliedAlpha: true });
