/** One material for everything in the street: brick, painted steel, rubber, wood, wire, glass that burns in the last sun, walls with spray paint, and bulbs. */
import { type Texture, DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DUSK } from "./light.ts";

/**
 * What a surface is made of. PAINT and RUBBER with `extra` n belong to number n of the bouncy things. BRICK, STONE, WOOD, WIRE: places in meters. PANE: one window, `extra` 1 lit from inside.
 * MURAL: 0 to 1 over the whole picture, `extra` says which. SPEAKER: 0 to 1, it beats. BULB shines. SHEET: washing in the wind. GRID: the holes of a plastic crate.
 */
export const PAINT = 0, BRICK = 1, RUBBER = 2, STEEL = 3, WOOD = 4, WIRE = 5, PANE = 6, MURAL = 7, SPEAKER = 8, BULB = 9, STONE = 10, SHEET = 11, GRID = 12, LEAF = 13, BANNER = 14;

export const STREET = /* glsl */ `
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
float cloud(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(roll(i), roll(i + vec2(1., 0.)), f.x), mix(roll(i + vec2(0., 1.)), roll(i + 1.), f.x), f.y); }
float fres(vec3 n, vec3 v) { float e = 1. - max(dot(n, v), 0.); e *= e; return e * e; }
/** Paint on steel: a soft shine, and the low sun on every edge. */
vec3 painted(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss) { float e = 1. - max(dot(n, v), 0.); return albedo * shadeLight(p, n) + duskAt(reflect(-v, n), .5) * (.05 + .5 * fres(n, v)) * gloss + uKeyColor * (pow(max(dot(n, normalize(uKey + v)), 0.), 70.) * .9 * gloss + .30 * e * e * e * clamp(dot(n, uKey) + .55, 0., 1.)) ; }
vec3 rubbered(vec3 p, vec3 n, vec3 v, vec3 albedo) { return albedo * shadeLight(p, n) + duskAt(reflect(-v, n), 1.) * (.03 + .26 * fres(n, v)) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 22.) * .22; }
`;
const VERTEX = /* glsl */ `
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS]; uniform float uTime, uBeat; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; float is = aKind.x, k = aKind.y;
  // uSwing: see createSwing in ../mosaic/stuff.ts. What is bouncy gets flat and wide, and swings back.
  if ((is < .5 || (is > 1.5 && is < 2.5) || (is > 11.5 && is < 12.5)) && k > .5) { vec4 s = uSwing[int(k) - 1]; vW.y *= 1. - .24 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  if (is > 10.5 && is < 11.5) { float w = (1. - aMeter.y) * sin(uTime * 1.7 + position.x * .7 + position.z * .5) * .35; vW.z += w; vW.x += w * .4; vN = normalize(normal + vec3(cos(uTime * 1.7 + position.x * .7) * .25, 0., 0.)); }
  if (is > 7.5 && is < 8.5) vW += normal * uBeat * .10 * (1. - aMeter.x);
  vM = aMeter; vTint = aTint; vKind = aKind; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
#define SHADE_NEAR 1.4, 3.4
${SHADE}
${DUSK}
${STREET}
uniform float uBeat; uniform sampler2D uTags; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
/** Courses of brick with light joints: colour and how the face leans. */
vec4 brick(vec2 m, vec3 tint, float away) { vec2 q = m / vec2(1.05, .42); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), f = fract(q), w = fwidth(q) + 1e-4; float r = roll(id + 3.), j = max(1. - smoothstep(.0, .035 + w.x, min(f.x, 1. - f.x) - .012), 1. - smoothstep(.0, .08 + w.y, min(f.y, 1. - f.y) - .03)); j *= 1. - smoothstep(.18, .5, w.y); return vec4(mix(tint * (.74 + .5 * r * r + .1 * cloud(m * .7)), vec3(.095,.046,.145), j * .6), r); }
void main() {
  float is = vKind.x + .5, away = distance(vW, cameraPosition);
  if (is > 5. && is < 6.) {
    // Wire: a net of diamonds. Far away it is only a haze of grains.
    vec2 q = vec2(vM.x + vM.y, vM.x - vM.y) / .62; float w = max(fwidth(q.x), fwidth(q.y)), thin = .075; vec2 f = abs(fract(q) - .5); float net = max(smoothstep(.5 - thin - w, .5 - thin + w * .3, f.x), smoothstep(.5 - thin - w, .5 - thin + w * .3, f.y)); net = mix(net, .27, smoothstep(.22, .6, w)); if (net < .12 + .76 * shadeGrain(gl_FragCoord.xy)) discard;
  }
  shadeSee(vW);
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; if (dot(n, v) < 0.) n = -n;
  if (is < 1.) { float chip = smoothstep(.70, .74, cloud(vM * 3.1 + vTint.rg * 9.)) * .55; col = painted(vW, n, v, mix(vTint.rgb, vTint.rgb * .45 + vec3(.05, .03, .04), chip), 1. - chip); }
  else if (is < 2.) { vec4 b = brick(vM, vTint.rgb, away); vec3 side = normalize(cross(vec3(0., 1., .001), n)); col = b.rgb * shadeLight(vW, normalize(n + side * (b.w - .5) * .10)) * (.82 + .18 * smoothstep(0., 5., vW.y)); }
  else if (is < 3.) { float tread = .5 + .5 * sin(vM.x * 9.); col = rubbered(vW, n, v, vTint.rgb * (.86 + .2 * tread)); }
  else if (is < 4.) { vec3 r = duskAt(reflect(-v, n), .4); col = vTint.rgb * (r * .75 + shadeLight(vW, n) * .42) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 50.) * .8; }
  else if (is < 5.) { float g = cloud(vec2(vM.x * .8, vM.y * 9.)), line = smoothstep(.44, .49, abs(fract(vM.y / .5) - .5)); col = vTint.rgb * (.72 + .45 * g) * (1. - .6 * line) * shadeLight(vW, n) + uKeyColor * vTint.rgb * fres(n, v) * .5; }
  else if (is < 6.) col = vTint.rgb * (shadeLight(vW, n) * .55 + duskAt(-v, 1.) * .42);
  else if (is < 7.) {
    // The glass burns where it sees the sun. Some rooms have their lamp on already.
    vec2 q = vM; float bars = max(1. - smoothstep(.03, .05, abs(q.x - .5)), 1. - smoothstep(.02, .035, abs(q.y - .52))), frame = 1. - smoothstep(.0, .02, min(min(q.x, 1. - q.x), min(q.y, 1. - q.y)) - .05); vec3 r = reflect(-v, n); float id = roll(floor(vW.xy * .21) + floor(vW.z * .1)); vec3 room = vKind.y > .5 ? mix(vec3(1.5, .82, .30), vec3(.95, .40, .16), q.y) * (.75 + .25 * step(.3, abs(q.x - .5) * 2.)) : vec3(.045, .05, .12) + duskAt(vec3(r.x, abs(r.y) * .7 + .05, r.z), .2) * (.10 + .16 * id) + vec3(.5, .26, .16) * step(abs(q.x + q.y - 1.1), .12) * .30;
    col = mix(room, vTint.rgb * shadeLight(vW, n), max(bars, frame));
  }
  else if (is < 8.) {
    vec4 tag = texture2D(uTags,vec2(vKind.y-1.+vM.x,4.-vM.y)*.25);
    if (tag.a<.36) discard;
    vec4 wall = brick(vM*vec2(12.,11.),vTint.rgb,away);
    col = mix(wall.rgb,tag.rgb,.82) * (.34+.38*shadeLight(vW,n)) * (.72+.32*wall.a);
  }
  else if (is < 9.) { float r = vM.x; vec3 c = mix(vec3(.05, .05, .07), vec3(.16, .15, .19), smoothstep(.2, .95, r)); c = mix(c, vTint.rgb, smoothstep(.90, .93, r)); c = mix(c, vec3(.75, .72, .70), 1. - smoothstep(.24, .27, r)); c *= .8 + .2 * sin(r * 60.) * step(.3, r) * step(r, .88); col = rubbered(vW, n, v, c) + vTint.rgb * uBeat * .35 * smoothstep(.86, .95, r); }
  else if (is < 10.) col = vTint.rgb * (1.7 + .5 * sin(uTime * 1.3 + vW.x * 3.));
  else if (is < 11.) { float g = cloud(vM * 2.) * .5 + cloud(vM * 7.) * .5; col = vTint.rgb * (.80 + .34 * g) * shadeLight(vW, n) * (.84 + .16 * smoothstep(0., 3., vW.y)); }
  else if (is < 12.) { float s = step(.5, fract(vM.x * 3.)); vec3 c = mix(vTint.rgb, vKind.y > .5 ? vec3(.92, .88, .82) : vTint.rgb, s); float through = max(dot(-v, uKey), 0.); col = c * (shadeLight(vW, n) + uKeyColor * (.18 + .5 * through * through)); }
  else if (is < 13.) { vec2 q = vM * 4., f = abs(fract(q) - .5); float hole = 1. - smoothstep(.0, .06, max(f.x, f.y) - .32); if (min(min(vM.x, 1. - vM.x), min(vM.y, 1. - vM.y)) < .12) hole = 0.; col = mix(painted(vW, n, v, vTint.rgb, .8), vTint.rgb * .10, hole); }
  else if (is < 14.) { float g = cloud(vM * 5.); col = vTint.rgb * (.6 + .7 * g) * (shadeLight(vW, n) + uKeyColor * .22); }
  else {
    vec4 tag = texture2D(uTags,vec2(vM.x,(vKind.y + .98 - .96*vM.y)/4.));
    if (tag.a < .42) discard;
    float tint = .26 + .065 * sin(vM.y*3.14) + .08 * smoothstep(.2,.6, vM.y);
    col = (tag.rgb + vec3(.012,.006,.03)) * (tint+.11*shadeLight(vW,n)) * (.79 + .26 * roll(floor(vM*vec2(384.,96.))));
  }
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const street = (bouncy: readonly Solid[], tags: Texture) => new ShaderMaterial({ name: "street", defines: { SWINGS: Math.max(1, bouncy.length) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uTags: { value: tags }, uBeat: { value: 0 }, uSwing: { value: bouncy.length ? bouncy.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
