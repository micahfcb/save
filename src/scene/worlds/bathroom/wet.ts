/** One material for everything in the bathroom. All of it is wet or shines: porcelain, brass, rubber, soap, foam, paper, tiles, and the water that turns in the drains. */
import { DoubleSide, ShaderMaterial, Vector4 } from "three";
import type { Solid, V3 } from "../../../contract.ts";
import { SHADE, look } from "../../kit.ts";
import { BATH } from "./light.ts";

/**
 * What a surface is made of. RUBBER and SOAP with `extra` n is number n of the bouncy things. WATER, LEVEL, CHAIN, HANDLE and KNOT belong to drain `extra` - 1.
 * WALL: tiles, places in meters. CLOTH: a stripe runs along y. PANE: the window itself.
 */
export const GLAZE = 0, BRASS = 1, RUBBER = 2, SOAP = 3, FOAM = 4, PAPER = 5, WALL = 6, WATER = 7, PANE = 8, LEVEL = 9, CHAIN = 10, HANDLE = 11, KNOT = 12, CLOTH = 13;

/** Colour and shine of glazed, brass, rubber and foam things. The boss is made of the same. */
export const SHINE = /* glsl */ `
float fres(vec3 n, vec3 v) { float e = 1. - max(dot(n, v), 0.); e *= e; return e * e; }
/** Small bubbles in foam: x how deep between them, yz how they lean. */
vec3 bubbles(vec2 m) { vec2 q = m * 5.5; q += .35 * sin(q.yx * 1.7); vec2 f = fract(q) - .5, h = fract(q * .53 + .31) - .5; float a = dot(f, f) * 2., b = dot(h, h) * 2.; return vec3(max(a, b * .7), f * .8 + h * .5); }
vec3 glazed(vec3 p, vec3 n, vec3 v, vec3 albedo, float gloss) { return albedo * shadeLight(p, n) + bathAt(p, reflect(-v, n), .12) * (.05 + .55 * fres(n, v)) * gloss + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 140.) * 1.6 * gloss; }
vec3 brassy(vec3 p, vec3 n, vec3 v, vec3 tint) { vec3 d = reflect(-v, n), r = bathAt(p, d, .3); float band = .30 + .70 * smoothstep(-.35, .55, d.y + .25 * d.x); return tint * tint * vec3(1.05, 1.12, 1.) * (r * 1.05 * band + shadeLight(p, n) * .36) + uKeyColor * tint * pow(max(dot(n, normalize(uKey + v)), 0.), 60.) * 1.4; }
vec3 rubbery(vec3 p, vec3 n, vec3 v, vec3 albedo) { float thin = pow(max(dot(-v, uKey), 0.), 2.) * .25; return albedo * (shadeLight(p, n) + uKeyColor * thin) + bathAt(p, reflect(-v, n), .55) * (.045 + .30 * fres(n, v)) + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 42.) * .55; }
vec3 foamy(vec3 p, vec3 n, vec3 v, vec2 m, float near) { vec3 b = bubbles(m); vec3 q = normalize(n + vec3(b.y, .2 * b.z, b.z) * .55 * near); float l = dot(shadeLight(p, q), vec3(.34)); vec3 tone = mix(vec3(.60, .74, .86), vec3(1.0, .985, .97), smoothstep(.25, 1.05, l)); return tone * (.40 + .50 * l) * (1. - .12 * smoothstep(.5, 1., b.x) * near) + vec3(.9, .75, 1.) * pow(max(dot(q, normalize(uKey + v)), 0.), 24.) * .16; }
`;

const VERTEX = /* glsl */ `
#define DRAINS 2
attribute vec2 aMeter, aKind; attribute vec4 aTint; uniform vec4 uSwing[SWINGS], uDrain[DRAINS], uTank[DRAINS], uAnchor[DRAINS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  vW = position; vN = normal; float is = aKind.x, k = aKind.y;
  // uSwing: see createSwing in ../mosaic/stuff.ts. A duck gets flat and wide, and swings back.
  if (is > 1.5 && is < 3.5 && k > .5) { vec4 s = uSwing[int(k) - 1]; vW.y *= 1. - .24 * s.z; vW.xz = s.xy + (vW.xz - s.xy) * (1. + .16 * s.z * smoothstep(0., s.w, position.y)); }
  if (is > 6.5 && is < 7.5) {
    // The funnel gets deeper while the water runs off, and shallow when a plug sits in it. uDrain: middle, how fast it runs (-1 still, 0 turns, 1 runs off), angle.
    vec4 d = uDrain[int(k) - 1]; vec2 at = position.xz - d.xy; float r = length(at) / 3., deep = mix(.42, 1.15, clamp(d.z + 1., 0., 2.) * .5) * step(-.9, d.z) + .1;
    float a = atan(at.y, at.x), hole = 1. - smoothstep(.12, .42, r); vW.y = -.12 - deep * (1. - r) * (1. - r) * .9 - hole * hole * 1.7 * step(-.5, d.z) + .05 * sin(a * 3. - d.w * 3. + r * 9.) * (1. - r);
    float slope = deep * 1.8 * (1. - r) / 3. + (1. - smoothstep(.2, .45, r)) * .8; vN = normalize(vec3(-at.x / max(r * 3., .01) * slope, 1., -at.y / max(r * 3., .01) * slope));
  }
  if (is > 9.5 && is < 12.5) {
    // The chain hangs from uAnchor and swings. uTank: how full, how bright it calls, angle of the swing, 1 with a knot in it. uAnchor.w: how far it is pulled.
    vec4 t = uTank[int(k) - 1], a = uAnchor[int(k) - 1]; float down = a.y - position.y; vec3 off = position - a.xyz;
    if (is > 11.5) vW = a.xyz + vec3(off.x, off.y, off.z) * t.w; else { off.y *= mix(1., .58, t.w); off.y -= a.w * .55 * smoothstep(0., 1., down); vW = a.xyz + off; vW.x += sin(t.z) * down + t.w * .12 * sin(down * 5.); vW.z += cos(t.z * 1.7 + 1.) * .12 * down * abs(sin(t.z)) * 1.; }
    if (is > 10.5 && is < 11.5) { vec3 mid = vec3(a.x, a.y - down, a.z); vW += normal * .10 * t.y; }
  }
  vM = aMeter; vTint = aTint; vKind = aKind;
  #ifdef MIRROR
    // The picture of all this in the wet floor.
    gl_Position = projectionMatrix * viewMatrix * vec4(vW.x, is > 6.5 && is < 7.5 ? -90. : -vW.y, vW.z, 1.);
  #else
    gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
  #endif
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
// The thick pipes stand near the drains, where the hero has to be: they go earlier than other things before the eye.
#define SHADE_NEAR 3., 5.4
#define DRAINS 2
${SHADE}
${BATH}
${SHINE}
uniform vec4 uDrain[DRAINS], uTank[DRAINS]; varying vec3 vW, vN; varying vec2 vM, vKind; varying vec4 vTint;
void main() {
  #ifdef MIRROR
    if (vW.y < 0.) discard;
  #else
    shadeSee(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), col; float is = vKind.x + .5, away = distance(vW, cameraPosition), near = 1. - smoothstep(14., 40., away); if (dot(n, v) < 0.) n = -n;
  if (is < 1.) col = glazed(vW, n, v, vTint.rgb, 1.);
  else if (is < 2.) col = brassy(vW, n, v, vTint.rgb);
  else if (is < 3.) col = rubbery(vW, n, v, vTint.rgb);
  else if (is < 4.) {
    // Soap: light goes a little way into it, and its edges glow.
    float e = fres(n, v), wave = .5 + .5 * sin(vM.x * 3. + sin(vM.y * 2.4) * 1.6); col = vTint.rgb * (.92 + .14 * wave) * (shadeLight(vW, n) * .82 + uKeyColor * .20) + vTint.rgb * uKeyColor * e * .5 + bathAt(vW, reflect(-v, n), .4) * (.05 + .4 * e);
  } else if (is < 5.) col = foamy(vW, n, v, vM, near) * vTint.rgb;
  else if (is < 6.) { float dots = smoothstep(.36, .5, length(fract(vM * 2.2) - .5)); col = vTint.rgb * (shadeLight(vW, normalize(n)) * (.90 + .10 * dots * near) + uKeyColor * .10); }
  else if (is < 7.) {
    // Tiles on the wall, not quite even, with steam before them toward the ceiling.
    vec2 q = vM / 2.4, id = floor(q), f = abs(fract(q) - .5), w = fwidth(q) + 1e-4; float r = fract(sin(dot(id, vec2(12.7, 78.2))) * 437.5), joint = max(smoothstep(.482 - w.x, .488 + w.x, f.x), smoothstep(.482 - w.y, .488 + w.y, f.y)); joint = mix(joint, .06, clamp(max(w.x, w.y) * 1.6, 0., 1.));
    vec2 lean = (vec2(r, fract(r * 7.7)) - .5) * .05 + pow(f * 2., vec2(8.)) * sign(fract(q) - .5) * .28; vec3 side = normalize(cross(vec3(0., 1., .001), n)), m = normalize(n + side * lean.x + vec3(0., 1., 0.) * lean.y);
    col = mix(vTint.rgb * (.93 + .12 * r) * shadeLight(vW, m) + bathAt(vW, reflect(-v, m), .3) * (.10 + .5 * fres(m, v)), vec3(.62, .68, .68) * shadeLight(vW, n) * .8, joint);
  } else if (is < 8.) {
    // The water turns. Foam is drawn out in long arms toward the middle.
    vec4 d = uDrain[int(vKind.y) - 1]; vec2 at = vW.xz - d.xy; float r = length(at), a = atan(at.y, at.x), arm = a * 3. + log(max(r, .2)) * 5.5 + d.w * 3., thin = a * 7. + log(max(r, .2)) * 11. + d.w * 5.;
    float foam = smoothstep(.45, .98, sin(arm) * .5 + .5 + .22 * sin(thin)) * (.35 + .65 * smoothstep(.5, 2.6, r)), edge = smoothstep(2.55, 2.95, r + .12 * sin(a * 9. + d.w)); foam = max(foam * .85, edge); foam *= mix(.35, 1., step(-.5, d.z));
    vec3 deep = mix(vec3(.004, .035, .06), vec3(.05, .42, .50), smoothstep(.5, 2.4, r)); vec3 m = normalize(n + vec3(cos(arm), 0., sin(arm)) * .16); vec3 water = deep * (shadeLight(vW, m) + .15) + bathAt(vW, reflect(-v, m), .15) * (.06 + .6 * fres(m, v));
    col = mix(water, vec3(.90, .96, .98) * (shadeLight(vW, vec3(0., 1., 0.)) * .72 + .1), foam); col *= smoothstep(.35, 1.0, r) * .9 + .1;
  } else if (is < 9.) {
    // Steamed glass, and the green of a garden behind it.
    vec2 q = vM * 2. - 1.; float leaf = smoothstep(.1, .55, .5 + .5 * sin(q.x * 7. + 2. * sin(q.y * 3.)) - q.y * .75 - .35), sun = exp(-3. * dot(q - vec2(-.35, .35), q - vec2(-.35, .35))); col = mix(mix(vec3(1.25, .98, .72), vec3(.70, .98, 1.18), smoothstep(-.4, .9, q.y)), vec3(.35, .62, .30), leaf * .55) + vec3(1.5, 1.1, .6) * sun; gl_FragColor = vec4(shadeGrade(col), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  } else if (is < 10.) { vec4 t = uTank[int(vKind.y) - 1]; float line = t.x + .03 * sin(vM.x * 14. + uTime * 3.); col = mix(vec3(.10, .13, .16), vec3(.12, .62, .86) * (1.1 + .3 * sin(vM.y * 20. - uTime * 2.) * t.x), 1. - smoothstep(line - .02, line + .02, vM.y)) * (.55 + shadeLight(vW, n) * .5) + bathAt(vW, reflect(-v, n), .2) * .12; }
  else if (is < 11.) { vec4 t = uTank[int(vKind.y) - 1]; col = brassy(vW, n, v, vTint.rgb) * (1. + t.y * (.6 + .4 * sin(uTime * 7.))); }
  else if (is < 12.) { vec4 t = uTank[int(vKind.y) - 1]; col = glazed(vW, n, v, mix(vTint.rgb, vec3(.42, .42, .44), .7 * step(t.x, .98) + .75 * t.w), 1.) + vTint.rgb * t.y * (.45 + .35 * sin(uTime * 7.)); }
  else if (is < 13.) col = brassy(vW, n, v, vTint.rgb);
  else { float s = smoothstep(.46, .5, abs(fract(vM.x / 2.2) - .5) * 2. * .5 + .25); col = mix(vTint.rgb, vec3(.90, .86, .80), s) * (shadeLight(vW, n) + uKeyColor * .12); }
  gl_FragColor = vec4(shadeFinish(col * vTint.a, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type WetUniforms = { uDrain: { value: Vector4[] }; uTank: { value: Vector4[] }; uAnchor: { value: Vector4[] } };
/** `mirror`: draws everything upside down below the floor, for the floor to show it. */
export const wet = (bouncy: readonly Solid[], own: WetUniforms, mirror = false) => new ShaderMaterial({ name: mirror ? "bathroom mirrored" : "bathroom", defines: { SWINGS: Math.max(1, bouncy.length), ...(mirror && { MIRROR: "" }) }, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, uniforms: { ...look, ...own, uSwing: { value: bouncy.length ? bouncy.map((s) => new Vector4(s.pos[0], s.pos[2], 0, s.h)) : [new Vector4()] } } });
export type { V3 };
