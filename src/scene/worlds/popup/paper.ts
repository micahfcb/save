/**
 * The one paper of this world. A sheet is matte. Lamp light falls on one side and shines through to the other, warmer and in the
 * colour of the print. Fibres roughen the surface, and the cut edges are white (they are part of the shapes).
 *
 * All of it folds: `uOpen` stands the world up out of the flat book, and a stand on its tab folds by its own `aMove`.
 */
import { DoubleSide, ShaderMaterial, type IUniform, type Texture, type Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import type { CardMood } from "./mood.ts";

export type Shared = { uPrint: IUniform<Texture>; uFibre: IUniform<Texture>; /** 0 the book lies flat, 1 everything stands. */ uOpen: IUniform<number>; /** Seconds since the crowd began to jump. */ uCheer: IUniform<number>; /** How far each tall thing is in its slot, 0 to 1. */ uDown: IUniform<number[]>; /** The flag of the boss that a stand must not hide. */ uPoke: IUniform<Vector4> };
export type Kind = "world" | "near" | "stand" | "tab";

/** How far a thing is up, 0 to 1. It swings a little past its place. `late`: 0 the first, 1 the last. */
export const RISE = /* glsl */ `
uniform float uOpen, uCheer;
float rise(float late) { float t = clamp((uOpen - late * .42) / .58, 0., 1.), q = 1. - t; return 1. - q * q * (1. + .6 * t) * cos(t * 5.6); }`;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aLight, aFold;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall, vSnow, vCut;
#ifdef LATER
uniform vec2 uEdge;
#endif
${RISE}
#ifdef MOVING
attribute vec4 aMove;
#endif
#ifdef SINKS
attribute vec4 aSink; uniform vec4 uDown;
#endif
void main() {
  vec3 p = position, n = normal; vPrint = uv; vLight = aLight; vCall = 0.; vec3 a = abs(n); float move = aFold.w * 4.;
  vGrain = (a.y > a.x && a.y > a.z ? p.xz : a.x > a.z ? p.zy : p.xy) * .38;
  // Paper people: their strip slides to and fro behind the row in front, and jumps when somebody goes to jail. They move in held poses.
  #ifndef TAB
  if (move > 0.) {
    float beat = floor(uTime * 12.) / 12., turn = aLight.w * 6.283, glad = 0., wave;
    // The jump runs around the stadium in a wave that begins behind the jail.
    #ifdef MOVING
      wave = uCheer - .1 - aLight.w * .12;
    #else
      wave = uCheer - abs(atan(p.x, -p.z)) * .19 - aLight.w * .14;
    #endif
    wave = max(wave, 0.); glad = exp(-wave * 1.1) * step(.001, wave);
    p += vec3(n.z, 0., -n.x) * move * .10 * sin(beat * 1.7 + turn); p.y += move * (.05 + .05 * sin(beat * 2.3 + turn * 2.) + 1.25 * glad * abs(sin(wave * 6.5)));
  }
  #endif
  if (move < 0.) { float w = -move; p.xz += w * .055 * vec2(sin(uTime * .9 + p.x * .12 + aLight.w * 6.), cos(uTime * .7 + p.z * .12 + aLight.w * 6.)); p.y += w * .03 * sin(uTime * 1.1 + p.x * .3 + aLight.w * 6.); }
  #ifdef MOVING
    float k = aMove.x, open = rise(.35);
    #ifdef TAB
      // The strap stays, the tab slides. It curls up at its end, and more when Grab would pull it now.
      vCall = aMove.y * step(.01, move);
      if (move > .01) { p.z += .62 * k; float bend = smoothstep(-.9, 1.1, position.z); p.y += bend * bend * (.16 + .18 * aMove.y + .07 * sin(uTime * 2.4 + aMove.w * 1.7) + .10 * aMove.y * sin(uTime * 7.)); p.z += .10 * aMove.y * sin(uTime * 7.) + .05 * sin(uTime * 2.4 + aMove.w * 1.7); }
      p.y *= max(open, .15);
      vec4 at = instanceMatrix * vec4(p, 1.); vN = normalize(mat3(instanceMatrix) * n);
    #else
      float rest = clamp(1. - k, 0., 1.), up = (k + rest * (.035 + .02 * sin(uTime * 1.6 + aMove.w) + aMove.y * (.13 + .04 * sin(uTime * 9.)))) * open, s = sin(up * 1.5708), c = cos(up * 1.5708), h = p.y;
      // The zigzag wall gives way and springs back.
      float hit = exp(-aMove.z * 4.2) * cos(aMove.z * 26.) * (1. - smoothstep(1.2, 2.7, abs(p.x))) * smoothstep(.2, 1.1, h); p.z += hit * .42 * s; p.y += abs(hit) * .10;
      p = vec3(p.x, p.y * s + (1. - s) * (.006 + (position.z + .55) * .012), p.z - h * c);
      vLight.xy = mix(vec2(1.), vLight.xy, clamp(s, 0., 1.)); n = vec3(n.x, n.y * s + n.z * c, n.z * s - n.y * c);
      vec4 at = instanceMatrix * vec4(p, 1.); vN = normalize(mat3(instanceMatrix) * n);
    #endif
  #else
    vec4 at = vec4(p, 1.); vN = n;
    if (uOpen < 1.) {
      float up = rise(clamp(aFold.z, 0., 1.)), s = sin(up * 1.5708), c = cos(up * 1.5708), flat_ = 1. - clamp(s, 0., 1.); bool hangs = dot(aFold.xy, aFold.xy) < .1;
      if (hangs) at.y += (1. - up) * 26.; else { at.xz += aFold.xy * p.y * c; at.y = p.y * s + .03 * flat_; vN = normalize(mix(n, vec3(0., 1., 0.), flat_ * .8)); vLight.xy = mix(vLight.xy, vec2(1.), flat_); }
    }
  #endif
  #ifdef SINKS
    at.y -= 32. * dot(aSink, uDown * uDown * (3. - 2. * uDown));
  #endif
  #ifdef LATER
    vCut = step(distance(uv, uEdge), .004);
  #else
    vCut = 0.;
  #endif
  // Snow lies on what looks up when the world stands. A stand folds, so nothing stays on it.
  #ifdef MOVING
    vSnow = 0.;
  #else
    vSnow = smoothstep(.35, .8, normal.y);
  #endif
  vW = (modelMatrix * at).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;

const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uPrint, uFibre; uniform vec4 uPoke;
varying vec3 vW, vN; varying vec4 vLight; varying vec2 vPrint, vGrain; varying float vCall, vSnow, vCut;
#ifdef LATER
uniform vec3 uDye, uEdges, uTone; uniform float uSnow, uGlow, uDusk;
#endif
void main() {
  shadeSee(vW);
  #if defined(MOVING) && !defined(TAB)
    if (shadeHole(vW - cameraPosition, uPoke) < shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  #endif
  vec3 ink = texture2D(uPrint, vPrint).rgb; vec4 f = texture2D(uFibre, vGrain); float lamp = vLight.x, glow = 1., dark = 1.;
  #ifdef LATER
    // Other paper: cool prints take the dye of this page, pale ones less of it. Skin, red, gold and white stay.
    float deep = dot(ink, vec3(.25, .60, .15)), top = max(ink.g, ink.b), cool = clamp((top - ink.r) / max(top, .01) * 2.6 - .35, 0., 1.);
    ink = mix(mix(ink, deep * mix(uDye, vec3(1.), smoothstep(.25, .9, deep) * .55), cool) * uTone, vec3(.82, .88, .95), vSnow * uSnow); ink = mix(ink, uEdges, vCut * (1. - vSnow * uSnow));
    dark = mix(1., uDusk, smoothstep(17., 31., length(vW.xz))); lamp *= dark; glow = uGlow;
  #endif
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n;
  float near = 1. - smoothstep(12., 46., distance(vW, cameraPosition)); vec2 tilt = (f.rg * 2. - 1.) * near * .55; vec3 a = abs(n);
  n = normalize(n + (a.y > a.x && a.y > a.z ? vec3(tilt.x, 0., tilt.y) : a.x > a.z ? vec3(0., tilt.y, tilt.x) : vec3(tilt.x, tilt.y, 0.)));
  vec3 albedo = ink * (1. + (f.b - .5) * .34 * (.4 + .6 * near)) + (f.a - .5) * .035 * near;
  float side = dot(n, uKey), open = (.10 + .90 * vLight.y * (vLight.y * .35 + .65)) * mix(.55, 1., dark);
  float up = n.y * .5 + .5; vec3 front = normalize(vec3(.5, .55, .7) * mat3(viewMatrix));
  vec3 light = uKeyColor * max((side + .06) / 1.06, 0.) * lamp + mix(uFillDown, uFillUp, up) * open * mix(.78, 1., vLight.x) + uFront * max(dot(n, front) * .75 + .25, 0.) * (.35 + .65 * open);
  // Shade between two sheets is warm, because each throws the lamp back on the other.
  albedo *= mix(vec3(1., .90, .80), vec3(1.), open);
  vec3 col = albedo * light + sqrt(albedo) * albedo * uKeyColor * vec3(1.05, .92, .70) * max(-side + .04, 0.) * lamp * vLight.z * 1.5;
  // Light that strays through a thin sheet from all sides.
  col += albedo * uKeyColor * vLight.z * open * dark * .30;
  col += albedo * step(.87, vLight.z) * .45 * glow;
  // Far from the pitch the night colours the light too.
  col *= mix(vec3(.50, .56, 1.), vec3(1.), dark);
  float edge = 1. - abs(dot(n, view)); col += uFillUp * edge * edge * edge * .10 * open;
  col += (albedo * .5 + vec3(.30, .22, .06)) * vCall * (.45 + .45 * sin(uTime * 7.));
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function paper(shared: Shared, mood: (CardMood & { edge: [number, number] }) | undefined, kind: Kind = "world"): ShaderMaterial {
  return new ShaderMaterial({ name: `paper ${kind}`, side: DoubleSide, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...look, ...shared, ...(mood && { uDye: { value: mood.dye }, uEdge: { value: mood.edge }, uEdges: { value: mood.edges[kind === "stand" ? 1 : 0] }, uTone: { value: kind === "stand" ? mood.stand : [1, 1, 1] }, uSnow: { value: mood.snow }, uGlow: { value: mood.glow }, uDusk: { value: mood.dusk } }) }, defines: { ...(mood && { LATER: 1 }), ...((kind === "stand" || kind === "tab") && { MOVING: 1 }), ...(kind === "tab" && { TAB: 1 }), ...(kind === "near" && { SINKS: 1 }) } });
}
