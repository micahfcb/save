/**
 * The one material of the felt land: matted wool with visible fibers, knitting, wound yarn, blanket stitches, and a little wood and glass.
 * Two pictures: one small tile of fibers, and on the ground the picture of the quilt (ground.ts). Stitches are computed, so they stay sharp.
 */
import { DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, Vector2, Vector4, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { dice, noise } from "../painting/plan.ts";

/** Short soft hairs in all directions. r and g tilt the surface, b makes hairs lighter and gaps darker, a is soft patches. */
export function makeFibers(smooth: number): DataTexture {
  const n = 512, r = dice(11), high = new Float32Array(n * n), out = new Uint8Array(n * n * 4), M = n - 1;
  for (let i = 0; i < 11000; i++) {
    let x = r() * n, y = r() * n, a = r() * 6.283, bend = (r() - 0.5) * 0.10; const long = 14 + r() * 30, power = 0.2 + r() * 0.4, thick = r() < 0.3;
    for (let j = 0; j < long; j++) { const p = power * Math.sin((j + 0.5) / long * Math.PI), k = ((y | 0) & M) * n + ((x | 0) & M); high[k] = high[k] * 0.72 + p; if (thick) { const q = ((y | 0) & M) * n + (((x | 0) + 1) & M); high[q] = high[q] * 0.8 + p * 0.7; } x += Math.cos(a); y += Math.sin(a); a += bend; if (r() < 0.04) bend = (r() - 0.5) * 0.14; }
  }
  // Once blurred, so that a hair is a soft thing and not a scratch.
  const raw = high.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let sum = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) sum += raw[((y + b) & M) * n + ((x + a) & M)] * (a ? 1 : 2) * (b ? 1 : 2); high[y * n + x] = sum / 16; }
  const at = (x: number, y: number) => high[(y & M) * n + (x & M)], tile = (x: number, y: number, f: number, s: number) => { const u = x / n, v = y / n, g = (a: number, b: number) => noise(a * f + s, b * f + s * 1.7); return (g(u, v) * (1 - u) + g(u - 1, v) * u) * (1 - v) + (g(u, v - 1) * (1 - u) + g(u - 1, v - 1) * u) * v; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, byte = (v: number) => Math.max(0, Math.min(255, v * 255)); out[i] = byte(0.5 + (at(x - 1, y) - at(x + 1, y)) * 0.42); out[i + 1] = byte(0.5 + (at(x, y - 1) - at(x, y + 1)) * 0.42); out[i + 2] = byte(at(x, y) * 0.72); out[i + 3] = byte(tile(x, y, 4, 20) * 0.6 + tile(x, y, 11, 50) * 0.4);
  }
  const t = new DataTexture(out, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}

const VERTEX = /* glsl */ `${SHADE}
varying vec3 vW, vN; varying vec2 vMeter;
#ifdef GROUND
void main() { vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = vec3(0., 1., 0.); vMeter = q.xz; gl_Position = projectionMatrix * viewMatrix * q; }
#else
// Two things that were hit: place on the ground, how far they reach, and how strongly they swing now. Then which way.
uniform vec4 uBump[2]; uniform vec2 uBumpWay[2];
// The holes that tremble before the sock comes up, one or two: place, how far it reaches, how strongly.
uniform vec4 uShake[2];
// Tall things that must vanish: place, how far they reach, and how much is gone (away.ts).
uniform vec4 uGone[TALL]; varying float vGone;
attribute vec2 aMeter, aKind; attribute vec4 aTint; varying vec4 vTint; varying vec2 vKind;
// A pepper that counts now. 0: like all cloth. 0.5: the hero could kick it, so it never opens for what is behind it. 1: it flies, see below.
varying float vStar;
void main() {
  mat4 at = modelMatrix;
  #ifdef USE_INSTANCING
  at = at * instanceMatrix;
  #endif
  vec4 q = at * vec4(position, 1.);
  // A stuffed thing gives way, gets lower and wider, and wobbles back.
  for (int i = 0; i < 2; i++) { vec2 v = q.xz - uBump[i].xy; float k = uBump[i].w * (1. - smoothstep(uBump[i].z, uBump[i].z + .3, length(v))); q.xz += v * k * .30 + uBumpWay[i] * k * q.y * .55; q.y *= 1. - k * .42; }
  for (int i = 0; i < 2; i++) if (uShake[i].w > 0.) { vec2 v = q.xz - uShake[i].xy; float r = length(v), k = uShake[i].w * (1. - smoothstep(uShake[i].z, uShake[i].z + .25, r)), beat = uTime * 34. + atan(v.y, v.x) * 7.; q.xz += v / max(r, .01) * k * .06 * sin(beat); q.y += k * .13 * (.6 + sin(beat + 1.6)) * step(0., q.y); }
  vGone = 0.; for (int i = 0; i < TALL; i++) if (distance(q.xz, uGone[i].xy) < uGone[i].z) vGone = uGone[i].w;
  vStar = 0.;
  #ifdef USE_INSTANCING_COLOR
  vStar = instanceColor.z; if (vStar > .4) vGone = 0.;
  #endif
  if (vGone > .99) { gl_Position = vec4(2., 2., 2., 1.); return; }
  vW = q.xyz; vN = normalize(mat3(at) * normal); vMeter = aMeter; vTint = aTint; vKind = aKind;
  #ifdef USE_INSTANCING_COLOR
  // A pepper is green while it grows. x: how ripe, y: how much it calls the player.
  if (aKind.y > 2.5) { vTint.rgb = mix(vec3(.13, .42, .16), aTint.rgb, instanceColor.x) * (1. + instanceColor.y * .6); vKind.y = 0.; }
  #endif
 gl_Position = projectionMatrix * viewMatrix * q;
  // Nothing covers a flying pepper: it keeps its place in the picture, but counts as nearer to the eye than it is.
  if (vStar > .9) { vec4 near = projectionMatrix * viewMatrix * vec4(mix(q.xyz, cameraPosition, .45), 1.); gl_Position.z = near.z / near.w * gl_Position.w; }
}
#endif`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
uniform sampler2D uFibers; varying vec3 vW, vN; varying vec2 vMeter;
#ifdef GROUND
uniform sampler2D uQuilt;
#else
varying vec4 vTint; varying vec2 vKind; varying float vGone, vStar;
#endif
const vec3 CREAM = vec3(.88, .78, .60), INK = vec3(.10, .20, .22);
/** Tilts a normal by a height in meters, without a second look into a picture. */
vec3 raised(vec3 n, float h) { vec3 x = dFdx(vW), y = dFdy(vW), a = cross(y, n), b = cross(n, x); float k = dot(x, a); return normalize(abs(k) * n - sign(k) * (dFdx(h) * a + dFdy(h) * b)); }
/** One stitch of knitting is a V of two fat strands. x: how high, y: how far apart the hairs of the strand are. */
float knit(vec2 q) { float x = fract(q.x) - .5, y = fract(q.y - abs(x) * 1.15) - .5, a = y * 1.9, b = (abs(x) - .25) * 3.9; return sqrt(max(1. - a * a - b * b, 0.)); }
/** A short thread that lies on the cloth. d: distance from its middle line, w: half its width, past: how far past its end, below 0 inside. */
float thread(float d, float w, float past, float px) { return (1. - smoothstep(w - px, w + px, abs(d))) * (1. - smoothstep(0., w + px, past)); }
void main() {
  #ifdef GROUND
  float is = 0., extra = 0.; vec2 at = vMeter;
  #else
  // Holes and leaves are too low to hide anybody.
  if (vW.y > .6 && vStar < .4) shadeSee(vW);
  if (vGone > shadeGrain(gl_FragCoord.xy) * .98 + .01) discard;
  float is = vKind.x, extra = vKind.y;
  // On a strand, a stitch or a hem the fibers follow the thing itself, so they need a scale in meters.
  vec2 at = is < .5 ? vMeter : is < 1.5 ? vMeter * .22 : is < 2.5 ? vMeter * vec2(1., .16) : is < 3.5 ? vMeter * .3 : vMeter;
  #endif
  vec3 n = normalize(vN), view = normalize(cameraPosition - vW), base; float wide = length(fwidth(vW)), near = 1. - smoothstep(.05, .22, wide), gloss = 0., h = 0., gap = 1.;
  vec4 f = texture2D(uFibers, at * .46);
  #ifdef RICH
  vec4 soft = texture2D(uFibers, at * .11 + .37);
  #else
  vec4 soft = f;
  #endif
  #ifdef GROUND
  vec4 quilt = texture2D(uQuilt, vMeter / GROUND + .5); base = quilt.rgb; float open = quilt.a;
  // The quilt is stuffed: every patch is a pillow, and a running stitch holds it beside the seam.
  vec2 cell = vMeter / PATCH + vec2(.5, 0.), side = abs(fract(cell) - .5) * PATCH, edge = PATCH * .5 - side; float px = max(length(fwidth(vMeter)) * .6, .004), e = min(edge.x, edge.y), along = edge.x < edge.y ? vMeter.y : vMeter.x;
  float puff = smoothstep(0., .8, edge.x) * smoothstep(0., .8, edge.y), seam = 1. - smoothstep(.02, .02 + px + .05, e); h = puff * .11;
  float dash = abs(fract(along / .42) - .5) * .42 - .13, sewn = thread(e - .27, .032, dash, px) * (1. - smoothstep(.06, .20, px)); base = mix(base, CREAM * 1.05, sewn * .85); h += sewn * .035; gap = (1. - .42 * seam) * (.93 + .07 * puff);
  #else
  vec4 tint = vTint; float open = tint.a; base = tint.rgb; vec2 w2 = fwidth(vMeter); float px = max(w2.x, w2.y);
  if (is > .5 && is < 1.5) {
    float close = 1. - smoothstep(.22, .6, px), k = knit(vMeter); if (extra > .5) base = mix(base, CREAM, step(.5, fract(floor(vMeter.y - abs(fract(vMeter.x) - .5) * 1.15) / 7.)) * step(.72, fract(floor(vMeter.y - abs(fract(vMeter.x) - .5) * 1.15) / 7.)));
    h = k * .10 * close * min(wide * 14., 1.); gap = mix(.80, .42 + .62 * k, close); f.b = mix(f.b, .5 + .3 * sin((vMeter.y + abs(fract(vMeter.x) - .5)) * 26.), .35 * close);
  } else if (is > 1.5 && is < 2.5) {
    float y = fract(vMeter.y) - .5, close = 1. - smoothstep(.25, .7, w2.y), k = sqrt(max(1. - y * y * 3.8, 0.)), twist = sin((vMeter.x * 5. + y * 1.2) * 6.283); h = (k * .05 + twist * .006) * close; gap = mix(.78, (.36 + .68 * k) * (.94 + .06 * twist), close);
  } else if (is > 2.5 && is < 3.5) {
    // The blanket stitch: a thread along the edge, and one leg into the cloth at every step.
    float leg = abs(fract(vMeter.x) - .5), y = vMeter.y, s = max(thread(leg, .10, max(y - .80, -y), px), thread(y - .06, .10, 0., px)) * (1. - smoothstep(.35, .9, px));
    base = mix(base, extra > .5 && extra < 1.5 ? INK : CREAM, s); h = s * .03 + smoothstep(0., 1., y) * .02; gap = 1. - .28 * (1. - s) * (1. - smoothstep(.10, .26, leg)) * step(y, .9); f.b = mix(f.b, .55, s * .6);
  } else if (is > 3.5 && is < 4.5) {
    float grain = sin(vMeter.y * 38. + soft.a * 9. + sin(vMeter.x * 1.3) * 1.5); base *= .92 + .10 * grain + .12 * (soft.a - .5); gloss = .18;
  } else if (is > 4.5 && is < 5.5) { base *= .84 + .34 * soft.a + .10 * f.b; gloss = .45; }
  else if (is > 5.5) { float y = fract(vMeter.y) - .5; h = sqrt(max(1. - y * y * 3.6, 0.)) * .03; gap = .72 + .30 * (1. - y * y * 4.); gloss = .22; }
  #endif
  float wool = step(is, 3.5);
  // Fibers: pale hairs on top, dark gaps between them, and uneven dye.
  base *= mix(1., (.62 + .80 * f.b) * (.82 + .36 * soft.a) * (.88 + .26 * soft.b), wool * mix(.5, 1., near));
  base += (dot(base, vec3(.3, .4, .3)) * .7 + .05) * vec3(1., .92, .80) * smoothstep(.45, .95, f.b) * wool * near * .5;
  vec3 tx = dFdx(vW), ty = dFdy(vW); vec2 mx = dFdx(at), my = dFdy(at); vec3 T = normalize(tx * my.y - ty * mx.y + 1e-6), B = normalize(ty * mx.x - tx * my.x + 1e-6);
  n = raised(n, h); n = normalize(n + (T * (f.r - .5) + B * (f.g - .5)) * 2.2 * near * wool);
  float ndv = max(dot(n, view), 0.); vec3 light = shadeLight(vW, n);
  #ifdef GROUND
  // The baked shade takes the sun away and leaves the sky.
  light -= uKeyColor * max((dot(n, uKey) + .18) / 1.18, 0.) * (1. - open); open = .60 + .40 * open;
  #endif
  vec3 col = base * light * open * gap;
  #ifndef GROUND
  // The sewn sun and the clouds shine by themselves.
  if (extra > 1.5) col = base * vec3(1.05, 1., .92) * gap;
  #endif
  // Loose fibers stand out from every edge and catch the sun from behind. This is what makes it wool and not paint.
  float edge2 = pow(1. - max(dot(normalize(vN), view), 0.), 2.4), back = .35 + .65 * max(dot(-view, uKey), 0.);
  col += (base * .65 + .12) * (uFillUp * .5 + uKeyColor * back) * edge2 * wool * (.35 + 1.0 * f.b) * open * FUZZ;
  #ifndef GROUND
  // A light edge around a flying pepper, so that it stands out from the red tongue and the pale yarn.
  if (vStar > .9) col = mix(col * 1.15, vec3(1.25, 1.08, .80), smoothstep(.52, .70, 1. - abs(dot(normalize(vN), view))));
  #endif
  if (gloss > 0.) { vec3 r = reflect(-view, n); col += (skyMirror(r, .35) * (.05 + .5 * pow(1. - ndv, 4.))) * gloss * open; }
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export const wool = (fibers: Texture, defines: Record<string, string> = {}, quilt?: Texture) => new ShaderMaterial({ name: "wool", vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, defines: { FUZZ: "1.", ...defines }, uniforms: { ...look, uFibers: { value: fibers }, uBump: { value: [new Vector4(), new Vector4()] }, uBumpWay: { value: [new Vector2(), new Vector2()] }, uShake: { value: [new Vector4(), new Vector4()] }, uGone: { value: [] as Vector4[] }, ...(quilt ? { uQuilt: { value: quilt } } : {}) } });
