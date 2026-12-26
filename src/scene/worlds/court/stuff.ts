/** One material for everything in the street: brick, painted steel, rubber, wood, wire, glass that burns in the last sun, walls with spray paint, and bulbs. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { DUSK } from "./light.ts";

/**
 * What a surface is made of. PAINT and RUBBER with `extra` n belong to number n of the bouncy things. BRICK, STONE, WOOD, WIRE: places in meters. PANE: one window, `extra` 1 lit from inside.
 * MURAL: 0 to 1 over the whole picture, `extra` says which. SPEAKER: 0 to 1, it beats. BULB shines. SHEET: washing in the wind. GRID: the holes of a plastic crate.
 */
export const PAINT = 0, BRICK = 1, RUBBER = 2, STEEL = 3, WOOD = 4, WIRE = 5, PANE = 6, MURAL = 7, SPEAKER = 8, BULB = 9, STONE = 10, SHEET = 11, GRID = 12, LEAF = 13;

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
uniform float uBeat; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
/** Spray paint: an edge that is a little soft, with grains around it. */
float spray(float d, vec2 m, float px) { return 1. - smoothstep(-.012 - px, .016 + px, d + (roll(floor(m * 240.)) - .5) * .022); }
float star(vec2 q, float r) { float a = atan(q.x, q.y), k = 6.28319 / 5., t = abs(mod(a, k) - k * .5); return length(q) * (cos(t) + sin(t) * .55) - r * .62; }
vec3 mural(vec2 q, float n, vec3 wall) {
  float px = length(fwidth(q)); vec3 c = wall;
  if (n < 1.5) {
    // A sleepy sun rises out of three waves.
    vec2 s = q - vec2(.5, .42); float a = atan(s.x, s.y), r = length(s * vec2(1., .82)); c = mix(vec3(.16, .13, .42), vec3(.62, .22, .52), q.y + .08 * sin(q.x * 5.));
    c = mix(c, vec3(1., .70, .16), spray(r - .38 - .035 * sign(sin(a * 12.)), q, px)); c = mix(c, vec3(.98, .48, .34), spray(r - .27, q, px)); c = mix(c, vec3(1., .80, .32), spray(r - .245, q, px));
    vec2 e = vec2(abs(s.x) - .095, s.y - .05); c = mix(c, vec3(.10, .07, .16), spray(abs(length(e * vec2(1., 1.6)) - .05) - .010 + step(0., e.y) * .1, q, px)); c = mix(c, vec3(.10, .07, .16), spray(abs(length((s - vec2(0., -.045)) * vec2(1., 1.2)) - .055) - .010 + step(-.045, s.y) * .1, q, px)); c = mix(c, vec3(.95, .34, .38), spray(length(vec2(abs(s.x) - .165, s.y + .02)) - .03, q, px));
    for (int i = 0; i < 3; i++) { float f = float(i), y = .34 - f * .10 + .035 * sin(q.x * (11. + f * 2.) + f * 1.8); c = mix(c, i == 0 ? vec3(.10, .62, .62) : i == 1 ? vec3(.14, .36, .70) : vec3(.18, .16, .46), spray(q.y - y, q, px)); c = mix(c, vec3(.94, .92, .84), spray(abs(q.y - y) - .008, q, px)); }
  } else if (n < 2.5) {
    // A ball that bounces over the whole wall, and stars.
    c = mix(vec3(.10, .52, .56), vec3(.20, .24, .56), smoothstep(.1, .9, q.x)); c = mix(c, vec3(.96, .78, .24), spray(q.y - .16 - .03 * sin(q.x * 9.), q, px)); float w = q.x * 3. + .15, y = .20 + .62 * abs(sin(w * 1.5708)) * (1.05 - q.x * .45); float dash = step(.35, fract(q.x * 21.)); c = mix(c, vec3(.96, .93, .86), spray(abs(q.y - y) - .012, q, px) * dash);
    vec2 b = (q - vec2(.74, .47)) * vec2(1.35, 1.); float r = length(b); c = mix(c, vec3(.96, .92, .84), spray(r - .235, q, px)); vec3 ball = vec3(.93, .42, .62); ball = mix(ball, vec3(.12, .08, .20), max(max(spray(abs(b.x + b.y * .3) - .010, q, px), spray(abs(b.y - b.x * .3) - .010, q, px)), max(spray(abs(length(b - vec2(.27, .1)) - .2) - .010, q, px), spray(abs(length(b + vec2(.27, .1)) - .2) - .010, q, px)))); c = mix(c, ball, spray(r - .215, q, px));
    for (int i = 0; i < 6; i++) { float f = float(i); vec2 at = vec2(.10 + .145 * f + .03 * sin(f * 9.), .84 - .12 * fract(f * .618)); c = mix(c, vec3(.98, .84, .36), spray(star((q - at) * vec2(1.35, 1.), .055 + .02 * fract(f * .37)), q, px)); }
  } else {
    // A cat with sunglasses, as large as a house.
    vec2 s = (q - vec2(.5, .40)) * vec2(1., 1.25); c = mix(vec3(.96, .62, .28), vec3(.90, .30, .46), step(0., sin((q.x + q.y) * 26.)) * .55 + .2 * q.y); float ear = max(abs(abs(s.x) - .23) - .5 * (.50 - s.y), .26 - s.y); float cat = min(length(s * vec2(.92, 1.)) - .34, ear);
    c = mix(c, vec3(.97, .93, .86), spray(cat - .022, q, px)); c = mix(c, vec3(.24, .16, .42), spray(cat, q, px)); vec2 g = vec2(abs(s.x) - .145, s.y - .06); float glass = length(max(abs(g) - vec2(.075, .045), 0.)) - .04; c = mix(c, vec3(.06, .05, .12), spray(min(glass, max(abs(s.x) - .06, abs(s.y - .08) - .014)), q, px)); c = mix(c, vec3(.35, .85, .85), spray(max(glass + .02, abs(g.x + g.y * .8 - .02) - .018), q, px));
    c = mix(c, vec3(.96, .50, .58), spray(length((s - vec2(0., -.075)) * vec2(1., 1.5)) - .034, q, px)); c = mix(c, vec3(.97, .93, .86), spray(abs(length(vec2(abs(s.x) - .055, s.y + .115)) - .055) - .009 + step(-.115, s.y) * .1, q, px)); float wh = abs(s.y + .07 + (abs(s.x) - .2) * .25 * 1.) - .006; c = mix(c, vec3(.97, .93, .86), spray(max(wh, abs(abs(s.x) - .33) - .09), q, px));
  }
  // Drips below the picture, and what the weather has rubbed off.
  return mix(c, wall, .30 * smoothstep(.55, .75, cloud(q * vec2(9., 7.))) + .8 * (1. - smoothstep(.0, .03, min(min(q.x, 1. - q.x), min(q.y, 1. - q.y)) + .012 * (cloud(q * 40.) - .5))));
}
/** Courses of brick with light joints: colour and how the face leans. */
vec4 brick(vec2 m, vec3 tint, float away) { vec2 q = m / vec2(1.05, .42); q.x += .5 * mod(floor(q.y), 2.); vec2 id = floor(q), f = fract(q), w = fwidth(q) + 1e-4; float r = roll(id + 3.), j = max(1. - smoothstep(.0, .035 + w.x, min(f.x, 1. - f.x) - .012), 1. - smoothstep(.0, .08 + w.y, min(f.y, 1. - f.y) - .03)); j *= 1. - smoothstep(.18, .5, w.y); return vec4(mix(tint * (.74 + .5 * r * r + .1 * cloud(m * .7)), vec3(.42, .36, .36), j * .75), r); }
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
  else if (is < 8.) { vec3 wall = vTint.rgb; col = mural(vM, vKind.y, wall) * (shadeLight(vW, n) * .95 + .06); }
  else if (is < 9.) { float r = vM.x; vec3 c = mix(vec3(.05, .05, .07), vec3(.16, .15, .19), smoothstep(.2, .95, r)); c = mix(c, vTint.rgb, smoothstep(.90, .93, r)); c = mix(c, vec3(.75, .72, .70), 1. - smoothstep(.24, .27, r)); c *= .8 + .2 * sin(r * 60.) * step(.3, r) * step(r, .88); col = rubbered(vW, n, v, c) + vTint.rgb * uBeat * .35 * smoothstep(.86, .95, r); }
  else if (is < 10.) col = vTint.rgb * (1.7 + .5 * sin(uTime * 1.3 + vW.x * 3.));
  else if (is < 11.) { float g = cloud(vM * 2.) * .5 + cloud(vM * 7.) * .5; col = vTint.rgb * (.80 + .34 * g) * shadeLight(vW, n) * (.84 + .16 * smoothstep(0., 3., vW.y)); }
  else if (is < 12.) { float s = step(.5, fract(vM.x * 3.)); vec3 c = mix(vTint.rgb, vKind.y > .5 ? vec3(.92, .88, .82) : vTint.rgb, s); float through = max(dot(-v, uKey), 0.); col = c * (shadeLight(vW, n) + uKeyColor * (.18 + .5 * through * through)); }
  else if (is < 13.) { vec2 q = vM * 4., f = abs(fract(q) - .5); float hole = 1. - smoothstep(.0, .06, max(f.x, f.y) - .32); if (min(min(vM.x, 1. - vM.x), min(vM.y, 1. - vM.y)) < .12) hole = 0.; col = mix(painted(vW, n, v, vTint.rgb, .8), vTint.rgb * .10, hole); }
  else { float g = cloud(vM * 5.); col = vTint.rgb * (.6 + .7 * g) * (shadeLight(vW, n) + uKeyColor * .22); }
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const street = (bouncy: readonly Solid[]) => new ShaderMaterial({ name: "street", defines: { SWINGS: Math.max(1, bouncy.length) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, uBeat: { value: 0 }, uSwing: { value: bouncy.length ? bouncy.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
