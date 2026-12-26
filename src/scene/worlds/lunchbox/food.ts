/**
 * The one material of the lunch box: food. Bread with holes, crispy crumbs, wet fruit, broccoli, jelly with light in it, soft baking cups, and brushed steel that mirrors the napkin and the trees.
 * The shapes come from the potter's bench of Laca Land (songland/kiln.ts); only `kind` means something else here.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { dye } from "../songland/kiln.ts";
import { CHECK } from "./light.ts";

/** crispy: breading, `over` is its light side. wet: fruit and vegetables. knobs: broccoli. eye, hole, rim and shell belong to the cups and to the boss, who bring their own lines. */
export const STUFF = { plain: 0, bread: 1, crust: 2, wet: 3, crispy: 4, steel: 5, knobs: 6, jelly: 7, cloth: 8, eye: 9, hole: 10, rim: 11, shell: 12, mouth: 13, dots: 14, skin: 15 } as const;
const SIDE = 256;
/** One tile. r: how high the crumbs of a crust lie, g: holes of bread, b: strokes of a brush on steel, a: soft clouds. */
export function foodSurface(smooth: number): DataTexture {
  const data = new Uint8Array(SIDE * SIDE * 4); let seed = 4711; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const cells = (many: number) => { const at = Array.from({ length: many * many }, () => [roll(), roll(), 0.45 + 0.55 * roll()]); return (fx: number, fy: number) => { const u = fx * many, v = fy * many, i = Math.floor(u), j = Math.floor(v); let h = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = at[((j + b + many) % many) * many + ((i + a + many) % many)], d = Math.hypot(i + a + p[0] - u, j + b + p[1] - v); h = Math.max(h, p[2] * Math.sqrt(Math.max(0, 1 - (d / 0.72) ** 2))); } return h; }; };
  const big = cells(11), small = cells(26), grid = 32, noise = Array.from({ length: grid * grid }, roll), pores = Array.from({ length: 120 }, () => [roll() * SIDE, roll() * SIDE, 1.2 + 4.2 * roll() ** 3, 0.6 + 0.8 * roll()]);
  const cloud = (x: number, y: number, mx: number, my = mx) => { const u = x * mx, v = y * my, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), q = (a: number, b: number) => noise[((b % my) * 7 % grid) * grid + ((a % mx) * 5 % grid)]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const k = (y * SIDE + x) * 4, fx = x / SIDE, fy = y / SIDE; data[k] = 255 * Math.min(1, 0.62 * big(fx, fy) + 0.38 * small(fx, fy)); data[k + 2] = 255 * (0.6 * cloud(fx, fy, 2, 32) + 0.4 * cloud(fx, fy, 4, 16)); data[k + 3] = 255 * (0.65 * cloud(fx, fy, 3) + 0.35 * cloud(fx, fy, 9));
  }
  for (const [px, py, r, long] of pores) for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) { const k = (((Math.round(py) + b + SIDE) % SIDE) * SIDE + ((Math.round(px) + a + SIDE) % SIDE)) * 4 + 1; data[k] = Math.max(data[k], 255 * Math.max(0, Math.min(1, r - Math.hypot(a, b * long) + 0.6))); }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}
export const vec = (hex: string) => `vec3(${dye(hex).map((v) => v.toFixed(4)).join(", ")})`;
/** The colors of the napkin at a place. The floor paints with it, and the steel mirrors it. */
export const NAPKIN = /* glsl */ `
vec3 napkinAt(vec2 p, float soft) {
  vec2 q = abs(fract(p / ${(CHECK * 2).toFixed(2)}) - .5) * 2., w = vec2(soft) + .004, on = smoothstep(.5 - w, .5 + w, q); float both = on.x + on.y;
  return mix(mix(${vec("#f7f1e2")}, ${vec("#8fb9e0")}, min(both, 1.)), ${vec("#4a82c0")}, max(both - 1., 0.));
}`;
const VERTEX = /* glsl */ `
#include <common>
${SHADE}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n;
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NAPKIN}
uniform sampler2D uFood; varying vec3 vW, vN, vR, vM; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
/** Turns the normal by a height in meters. */
vec3 bump(vec3 n, float h) { vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  #ifdef NEAR
    shadeNear(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uFood, at / TILE); float far = distance(cameraPosition, vW), near = 1. - smoothstep(10., 30., far), thin = vGlaze.a, wet = .35, tight = 18., metal = 0., inner = 0.; int kind = int(vHow.y + .5); vec3 col = one;
  col *= .90 + .2 * s.a;
  if (kind == ${STUFF.bread}) { col = mix(col, two, .35 * s.a) * (1. - .42 * s.g * near) * (.94 + .1 * s.r); n = bump(n, -s.g * .035 * near); wet = .08; }
  else if (kind == ${STUFF.crust}) { float up = clamp(n.y * .8 + .3 + (s.a - .5) * .5, 0., 1.); col = mix(two, one, up); n = bump(n, s.a * .03); wet = .55; tight = 26.; }
  else if (kind == ${STUFF.wet}) { wet = 1.; tight = 70.; }
  else if (kind == ${STUFF.crispy} || kind == ${STUFF.shell}) { float h = s.r; col = mix(one * vec3(.86, .70, .55), mix(one, two, smoothstep(.45, 1., h) * .55), smoothstep(.05, .5, h)); col = mix(col, one * vec3(.84, .62, .40), smoothstep(.60, .85, s.a) * .45); n = bump(n, h * .055 * mix(.3, 1., near)); wet = .45; tight = 14.; }
  else if (kind == ${STUFF.knobs}) { float h = texture2D(uFood, at / (TILE * .8)).r; col = mix(one * .42, mix(one, two, smoothstep(.6, 1., h) * .6), smoothstep(.1, .7, h)); n = bump(n, h * .10); wet = .15; }
  else if (kind == ${STUFF.cloth}) { float w = sin((at.x + at.y) * 90.) * near; col *= 1. + .06 * w; wet = .05; }
  else if (kind == ${STUFF.jelly}) { inner = 1.; wet = 1.6; tight = 90.; }
  else if (kind == ${STUFF.steel}) { metal = 1.; }
  else if (kind == ${STUFF.skin}) { col *= 1. - .10 * smoothstep(.55, .9, texture2D(uFood, at / (TILE * .5)).r); n = bump(n, texture2D(uFood, at / (TILE * .45)).r * .018); wet = .4; }
  SURFACE
  col = mix(col, col * 1.12 + .05, thin * .6);
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, spark = pow(max(dot(r, uKey), 0.), tight);
  vec3 out3 = col * light + (skyMirror(r, .35) * (.03 + .30 * edgeOn) + uKeyColor * spark * .45) * wet;
  if (inner > .5) { float thick = 1. - away; vec3 through = uKeyColor * (.30 + .5 * pow(max(dot(-v, uKey) * .5 + .5, 0.), 2.)) + uFillUp; out3 = one * (light * .45 + through * (.35 + .5 * away)) + two * edgeOn * .45 + (skyMirror(r, .1) * (.06 + .5 * edgeOn) + uKeyColor * smoothstep(.965, .98, dot(r, uKey)) * .8); }
  if (metal > .5) {
    // Brushed steel: the light runs across the strokes in broad bands, and the napkin, the trees and the sky lie in it, all of them gray.
    float line = texture2D(uFood, at * vec2(.6, 2.6) / TILE).b, brush = (line - .5) * .8; vec3 q = normalize(r + vec3(brush * .10, brush * .22, 0.)); float h = q.y, turn = atan(q.x, q.z);
    vec3 up = mix(vec3(.62, .68, .74), vec3(.20, .27, .36), smoothstep(.1, .8, h)) + vec3(.55, .54, .50) * smoothstep(.55, 1., sin(turn * 5. + 1.) * .5 + .5) * .8, low = vec3(.26, .26, .27);
    if (h < -.02) { vec2 hit = vW.xz + q.xz * min((vW.y + .2) / -h, 60.); low = mix(vec3(.30, .30, .31), napkinAt(hit, .14) * .85, smoothstep(50., 16., length(hit)) * .75); }
    vec3 mirror = mix(low, up, smoothstep(-.05, .05, h)); mirror = mix(mirror, vec3(.13, .22, .12), smoothstep(.02, .06, h) * smoothstep(.30 + .07 * sin(turn * 9.), .20, h) * .75);
    out3 = one * mirror * (.72 + .30 * line) * vec3(.93, .97, 1.) + one * light * .08 + uKeyColor * pow(max(dot(q, uKey), 0.), 26.) * .7 + vec3(.5, .52, .55) * edgeOn * .35;
  }
  out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type FoodHow = { name: string; bones?: number; see?: boolean; /** He fades away right before the lens. */ near?: boolean; uniforms?: Record<string, { value: unknown }>; head?: string; main?: string; /** In the fragment shader: `col`, `n`, `glow`, `kind`, `wet`, `tight`, `inner`, `metal` can be changed. */ surface?: string; lit?: string; headF?: string; tile?: number };
export function food(surface: Texture, how: FoodHow): ShaderMaterial {
  const head = `${how.bones ? `uniform mat4 uBone[${how.bones}];` : ""} ${how.head ?? ""}`;
  return new ShaderMaterial({
    name: `food ${how.name}`, defines: { ...(how.bones && { BONES: how.bones }), ...(how.see && { SEE: 1 }), ...(how.near && { NEAR: 1 }), TILE: (how.tile ?? 2).toFixed(2) }, uniforms: { ...look, uFood: { value: surface }, ...how.uniforms },
    vertexShader: VERTEX.replace("HEAD", head).replace("MAIN", how.main ?? ""), fragmentShader: FRAGMENT.replace("HEAD", how.headF ?? "").replace("SURFACE", how.surface ?? "").replace("LIT", how.lit ?? ""),
  });
}
