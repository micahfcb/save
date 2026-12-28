/**
 * The one material of the bunk rocket: what is in a child's bed at night. Honey wood with rings, woven cotton with a print, knitted wool, cardboard with its waves, paper lamps that glow from inside, toy plastic, brass,
 * stickers that shine in the dark, soft skin, fleece, and the real night behind the round window.
 * `uPart`: places of the moving parts, by the number that each corner carries. `uLit`: how much a part shines by itself. `uCape`: x how far the blanket flies, y the time of its waves.
 */
import { Color, Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";

/** What a face is made of. */
export const WOOD = 0, COTTON = 1, KNIT = 2, CARD = 3, LAMP = 4, PLASTIC = 5, METAL = 6, GLOW = 7, SKIN = 8, EYE = 9, FLEECE = 10, NIGHT = 11, PLAID = 12;

export const NOISE = /* glsl */ `
float hash12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
/** A star with five round points: below 0 inside. */
float star5(vec2 p, float r) { float a = atan(p.x, p.y), k = cos(a * 5.) * .5 + .5; return length(p) - r * (.52 + .48 * k * k); }
/** The real sky: dark blue, a few stars, and the moon. p: meters from the middle of the window. */
vec3 nightSky(vec2 p) {
  vec3 c = mix(vec3(.060, .085, .30), vec3(.012, .020, .115), smoothstep(-6., 6., p.y)); vec2 i = floor(p * 1.15), f = fract(p * 1.15) - .5; float h = hash12(i), tw = .75 + .25 * sin(uTime * (1. + h * 2.) + h * 40.);
  c += vec3(.9, .95, 1.1) * step(.52, h) * (1. - smoothstep(.02, .085, length(f - (vec2(fract(h * 17.), fract(h * 53.)) - .5) * .7))) * tw; vec2 m = p - vec2(2.5, 2.4); float d = length(m); c += vec3(.24, .25, .34) * exp(-max(d - 1.7, 0.) * .85);
  float sea = cloudy(vec3(m * 1.3, 3.)) * .6 + cloudy(vec3(m * 3.1, 8.)) * .4; return mix(c, vec3(1.15, 1.10, .92) * (.78 + .34 * smoothstep(.35, .62, sea)), 1. - smoothstep(1.66, 1.72, d));
}`;
const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef CAPE
uniform vec4 uCape;
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.; vL = p;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #ifdef CAPE
  if (no == CAPE) { float k = clamp(-p.y, 0., 1.2); p.z -= k * k * uCape.x * .85 + k * .055 * sin(uCape.y * 3.2 + p.x * 5. + k * 4.) * (.4 + uCape.x); p.y += k * k * uCape.x * .34; n = normalize(n + vec3(0., -uCape.x * k * sign(n.z) * .6, 0.)); }
  #endif
  #endif
  #ifdef SAILS
  if (aStuff.z > .5) p += n * (.35 * sin(uTime * .9 + p.x * .35 + p.y * .4) + .12 * sin(uTime * 1.7 + p.y)) * uv.x;
  #endif
  vec4 q = at * vec4(p, 1.);
  #ifdef SWING
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Color and light of one place. */
export const MATTER = /* glsl */ `
vec3 matter(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)), close = 1. - smoothstep(.012, .06, fine); vec3 r = reflect(-view, n), warm = spotLight(at, n), col;
  if (kind < .5) { // Honey wood: long rings, soft varnish.
    float wave = cloudy(vec3(uv.x * .5, uv.y * 2.2, size * 9.)) * 2.4, ring = abs(fract(uv.y * 2.6 + wave) - .5) * 2.; base *= .80 + .26 * ring + .10 * (cloudy(vec3(uv * vec2(3., 40.), 1.)) - .5) * close; col = base * shadeLight(at, n) * open + (uKeyColor * .22 + warm * .16) * pow(max(dot(normalize(uKey + view), n), 0.), 26.) + skyMirror(r, .8) * rim * .10;
  } else if (kind < 1.5) { // Cotton: threads, and small stars in print where size is above 0.
    vec2 q = uv * 26.; float thread = (sin(q.x * 6.28) * sin(q.y * 6.28)) * .5 + .5; base *= mix(1., .90 + .2 * thread, close); if (size > .01) { vec2 c = uv / size; c.x += .5 * mod(floor(c.y), 2.); vec2 f = fract(c) - .5; float d = star5(f, .24), w = fwidth(c.x); base = mix(base, vec3(.94, .86, .68), (1. - smoothstep(-w, w, d)) * .85 * (1. - smoothstep(.25, .6, w))); }
    col = base * (shadeLight(at, n) + max(dot(-n, uKey), 0.) * uKeyColor * .22) * open + base * pow(1. - ndv, 2.) * uFillUp * .5;
  } else if (kind < 2.5) { // Knitting: rows of little v.
    vec2 q = uv * vec2(9., 7.); q.x += .0; vec2 f = fract(q); float v = abs(fract(f.y + abs(f.x - .5) * .9) - .5) * 2., gap = smoothstep(.0, .16, f.x) * smoothstep(1., .84, f.x), knit = mix(.72, (.62 + .5 * v) * (.72 + .28 * gap), 1. - smoothstep(.12, .45, fwidth(q.x) + fwidth(q.y))); col = base * 1.22 * knit * shadeLight(at, n) * open + base * pow(1. - ndv, 2.) * (uFillUp + warm) * .5;
  } else if (kind < 3.5) { // Cardboard: brown, matte, waves at the cut.
    float fiber = cloudy(place * vec3(14., 4., 14.)); base *= .90 + .18 * fiber * close; col = base * shadeLight(at, n) * open;
  } else if (kind < 4.5) { // Paper lamp: light from inside, darker at the edge, thin ribs of wire.
    float ribs = abs(fract(uv.y * 3.4) - .5) * 2., seam = 1. - smoothstep(.0, .10, 1. - ribs), blot = cloudy(place * 1.8) * .6 + cloudy(place * 5.) * .4; base *= .72 + .56 * smoothstep(.35, .65, blot); col = base * shadeLight(at, n) * .34 + base * (.42 + lit) * (.55 + .75 * pow(ndv, 1.3)) * (1. - .30 * seam); col = mix(col, vec3(dot(col, vec3(.33))) * vec3(1.15, 1.05, .85), .12);
  } else if (kind < 5.5) col = base * (shadeLight(at, n) * .92 + lit) * open + (uKeyColor * .75 + warm * .4) * pow(max(dot(normalize(uKey + view), n), 0.), 70.) + skyMirror(r, .5) * (.05 + .35 * rim);
  else if (kind < 6.5) col = base * (shadeLight(at, n) * .45 + lit) * open + base * (skyMirror(r, .35) * .9 + warm * .7) + uKeyColor * .6 * pow(max(dot(r, uKey), 0.), 50.);
  else if (kind < 7.5) col = base * (shadeLight(at, n) * .35 + .42 + lit * 1.8);
  else if (kind < 8.5) { float thin = pow(1. - ndv, 2.); col = base * (shadeLight(at, n) + .08) * open + base * vec3(.8, 1.1, 1.) * thin * .30 + uKeyColor * .22 * pow(max(dot(normalize(uKey + view), n), 0.), 24.); }
  else if (kind < 9.5) col = base * (shadeLight(at, n) * .60 + .36) + uKeyColor * .9 * pow(max(dot(r, uKey), 0.), 120.);
  else if (kind < 10.5) { // Fleece: short curls that catch the light at the edge.
    float curl = cloudy(place * 17.) * .6 + cloudy(place * 41.) * .4; base *= .80 + .40 * mix(.5, curl, close); col = base * shadeLight(at, normalize(n + (curl - .5) * .6 * close)) * open + base * (uFillUp + uKeyColor * .5 + warm * .4) * pow(1. - ndv, 2.) * .55;
  } else if (kind < 11.5) col = nightSky(uv);
  else { // Plaid: the blanket of the captain.
    vec2 q = uv / size, f = abs(fract(q) - .5); float a = smoothstep(.30, .33, f.x), b = smoothstep(.30, .33, f.y), thin = (1. - smoothstep(.02, .035, abs(f.x - .12))) + (1. - smoothstep(.02, .035, abs(f.y - .12))); vec3 dark = base * vec3(.52, .34, .52), light = vec3(.98, .84, .60); base = mix(mix(base, dark, a * .75), mix(dark, base * .45, a), b * .75); base = mix(base, light, min(thin, 1.) * .55); float curl = cloudy(place * 30.); base *= .86 + .28 * mix(.5, curl, close); col = base * (shadeLight(at, n) + .06) * open + base * pow(1. - ndv, 2.) * (uFillUp + warm) * .6;
  }
  return col + base * lit * (kind > 6.5 && kind < 7.5 || kind > 3.5 && kind < 4.5 ? 0. : .35);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${NOISE}
${MATTER}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef HERO
uniform vec4 uBad;
#endif
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  if (vW.y > .45) shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = matter(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  #ifdef HERO
  // Turned: the colors run out of him. Cracked: a pale zigzag over pajamas and blanket.
  float gray = dot(col, vec3(.3, .55, .15)); col = mix(col, vec3(.42, .30, .62) * (gray * 1.1 + .05), uBad.x * (abs(vStuff.x - 9.) < .5 ? .15 : .78));
  if (uBad.y > .5 && (abs(vStuff.x - 1.) < .5 || abs(vStuff.x - 12.) < .5) && abs(vL.z) > .16) { float zig = abs(vL.x - .06 - .10 * (abs(fract(vL.y * 3.1) - .5) * 4. - 1.)); col = mix(col, vec3(.10, .03, .12), 1. - smoothstep(.05, .062, zig)); col = mix(col, vec3(1., .95, .82) * shadeLight(vW, n), 1. - smoothstep(.026, .036, zig)); }
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type StuffOptions = { parts?: number; swing?: number; /** The part that is a blanket and flies. */ cape?: number; /** Sheets that wave: every corner with part 1. */ sails?: boolean; /** Nothing of it can stand before the camera. */ far?: boolean; /** The boss: he fades only right before the lens. */ figure?: boolean; /** The hero: `uBad` x is how far he is turned, y 1 when he has a crack. */ hero?: boolean };
export function stuff({ parts = 0, swing = 0, cape = -1, sails = false, far = false, figure = false, hero = false }: StuffOptions = {}): ShaderMaterial {
  const defines: Record<string, string> = {}; if (parts) defines.PARTS = `${parts}`; if (swing) defines.SWING = `${swing}`; if (cape >= 0) defines.CAPE = `${cape}`; if (sails) defines.SAILS = "1"; if (far) defines.FAR = "1"; if (figure) defines.FIGURE = "1"; if (hero) defines.HERO = "1";
  return new ShaderMaterial({ name: "bunkship", vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, defines, uniforms: { ...look, ...(hero && { uBad: { value: new Vector4() } }), ...(cape >= 0 && { uCape: { value: new Vector4() } }), ...(parts && { uPart: { value: Array.from({ length: parts }, () => new Matrix4()) }, uLit: { value: Array.from({ length: parts }, () => 0) } }), ...(swing && { uSwing: { value: [] as Vector4[] } }) } });
}
/** The glass of a helmet: nearly nothing in the middle, a bright edge, and two soft windows of light. */
export function glass(): ShaderMaterial {
  return new ShaderMaterial({ name: "bunkship glass", transparent: true, depthWrite: false, premultipliedAlpha: true, uniforms: { ...look, uTint: { value: new Color(0.62, 0.86, 1) } }, vertexShader: `${SHADE}\nvarying vec3 vW, vN, vL; void main() { vL = normal; vec4 q = modelMatrix * vec4(position, 1.); vW = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }`, fragmentShader: `#define SHADE_FRAGMENT
    ${SHADE}
    uniform vec3 uTint; varying vec3 vW, vN, vL;
    void main() { shadeNear(vW); vec3 view = normalize(cameraPosition - vW), n = normalize(vN), r = reflect(-view, n); float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 2.6);
      vec2 w = vL.xy - vec2(-.40, .52); float pane = (1. - smoothstep(.15, .20, length(w * vec2(1., .72)))) * step(0., vL.z), small = (1. - smoothstep(.05, .08, length(vL.xy - vec2(-.60, .16)))) * step(0., vL.z);
      vec3 c = uTint * rim * .62 + skyMirror(r, .5) * rim * .55 + vec3(1.) * (pane * .34 + small * .30) + uKeyColor * .8 * pow(max(dot(r, uKey), 0.), 60.) + spotLight(vW, n) * rim * .35; gl_FragColor = shadeBlend(vec4(c, .04 + rim * .34 + pane * .14), vW);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
}
