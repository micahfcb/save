/**
 * The one material of the Glitter Palace: sequins, velvet, gold, mirrors, satin, tulle, spun sugar and glass.
 * Nothing here blinks. All that sparkles only mirrors a painted hall (`hallMirror`), softly, so it moves with the eye and never faster.
 * The shapes come from the potter's bench of Laca Land (songland/kiln.ts); only `kind` means something else here.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, ShaderMaterial, type Texture } from "three";
import { SHADE, look } from "../../kit.ts";
import { dye } from "../songland/kiln.ts";

/** satin: smooth cloth and paint. tiles: a mirror ball, `free` rows of tiles from pole to pole. bulb: a small lamp. eye, mouth and own: whoever brings his own lines. */
export const STUFF = { plain: 0, sequin: 1, velvet: 2, gold: 3, tiles: 4, mirror: 5, satin: 6, tulle: 7, floss: 8, glass: 9, bulb: 10, pearl: 11, eye: 12, mouth: 13, own: 14, skin: 15 } as const;
const SIDE = 256;
/** One tile. r: soft clouds. g: fine threads along y. b: veins of marble. a: small grain. */
export function glamSurface(smooth: number): DataTexture {
  const data = new Uint8Array(SIDE * SIDE * 4); let seed = 2207; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const grid = 64, noise = Array.from({ length: grid * grid }, roll);
  const cloud = (x: number, y: number, mx: number, my = mx) => { const u = x * mx, v = y * my, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), q = (a: number, b: number) => noise[(((b % my) + my) % my * 7 % grid) * grid + (((a % mx) + mx) % mx * 5 % grid)]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    const k = (y * SIDE + x) * 4, fx = x / SIDE, fy = y / SIDE, c = 0.6 * cloud(fx, fy, 3) + 0.4 * cloud(fx, fy, 8), w = 0.5 * cloud(fx, fy, 2) + 0.35 * cloud(fx, fy, 5) + 0.15 * cloud(fx, fy, 11);
    data[k] = 255 * c; data[k + 1] = 255 * (0.6 * cloud(fx, fy, 40, 3) + 0.4 * cloud(fx, fy, 60, 6)); data[k + 2] = 255 * Math.max(0, 1 - Math.abs(w - 0.5) * 16) ** 1.5; data[k + 3] = 255 * (0.5 * cloud(fx, fy, 32) + 0.5 * roll());
  }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = smooth; t.needsUpdate = true; return t;
}
export const vec = (hex: string) => `vec3(${dye(hex).map((v) => v.toFixed(4)).join(", ")})`;
/** What gold, glass and sequins see: a dark floor, a ring of gold arches with rows of bulbs, rose curtains, and a warm lamp above. No sharp edge anywhere, so nothing can flash. */
export const HALL = /* glsl */ `
vec3 hallMirror(vec3 d, float blur) {
  float h = d.y, a = atan(d.x, -d.z), soft = .06 + blur * .3;
  vec3 c = mix(vec3(.05, .012, .06), vec3(.62, .12, .32), smoothstep(-.12 - soft, .16 + soft, h)); c = mix(c, vec3(.16, .05, .22), smoothstep(.34 - soft * .5, .8, h));
  float arch = smoothstep(.45 - soft, .85 + soft * .5, .5 + .5 * cos(a * 8.)) * smoothstep(-.10 - soft, .04, h) * (1. - smoothstep(.26, .40 + soft, h));
  c += vec3(1.25, .74, .26) * arch * .9;
  float row = (h - .33) / (.035 + blur * .16); c += vec3(1.5, 1.05, .62) * exp(-row * row) * mix(smoothstep(.2, 1., .5 + .5 * cos(a * 40.)) * 1.6, .55, min(1., blur * 2.5));
  c += vec3(2.1, 1.62, 1.15) * smoothstep(.70 - soft, 1., h) + uKeyColor * pow(max(dot(d, uKey), 0.), mix(90., 8., blur)) * mix(1.8, .5, blur);
  return c;
}`;
const VERTEX = /* glsl */ `
#include <common>
${SHADE}
attribute vec4 aGlaze, aOver, aHow; varying vec3 vW, vN, vR, vM, vUp; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
void main() {
  vec3 p = position, n = normalize(normal); vR = position; vM = n; vGlaze = aGlaze; vOver = aOver.rgb; vHow = aHow.xyz; mat4 at = modelMatrix;
  #ifdef BONES
    at = at * uBone[int(aHow.x + .5)];
  #endif
  MAIN
  vec4 w = at * vec4(p, 1.); vW = w.xyz; vN = mat3(at) * n; vUp = mat3(at) * vec3(0., 1., 0.);
  gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${HALL}
uniform sampler2D uGlam; varying vec3 vW, vN, vR, vM, vUp; varying vec4 vGlaze; varying vec3 vOver; varying vec3 vHow; HEAD
/** Turns the normal by a height in meters. */
vec3 bump(vec3 n, float h) { vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); return normalize(abs(det) * n - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }
vec2 hash2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
/** Sequins like the scales of a fish: xy the middle of the uppermost one here, z how near its edge. */
vec3 scaleAt(vec2 q) {
  float row = floor(q.y * 2.);
  for (int k = 0; k < 3; k++) { float r = row + 1. - float(k), off = mod(r, 2.) * .5; vec2 c = vec2(floor(q.x - off + .5) + off, r * .5); float d = distance(q, c + vec2(0., .08)); if (q.y < c.y + .1 && d < .60) return vec3(c, d / .60); }
  vec2 c = vec2(floor(q.x + .5), row * .5); return vec3(c, 1.);
}
void main() {
  #ifdef SEE
    shadeSee(vW);
  #endif
  #ifdef NEAR
    shadeNear(vW);
  #endif
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), one = vGlaze.rgb * vGlaze.rgb, two = vOver * vOver, m = abs(vM), glow = vec3(0.); vec2 at = m.y > max(m.x, m.z) ? vR.xz : m.x > m.z ? vR.zy : vR.xy;
  vec4 s = texture2D(uGlam, at / TILE); float thin = vGlaze.a, wet = .3, tight = 22., metal = 0., inner = 0., sheen = 0., wrap = 0., blur = .3; int kind = int(vHow.y + .5); vec3 col = one;
  col *= .93 + .14 * s.r;
  if (kind == ${STUFF.sequin}) {
    vec2 q = at / GRAIN; float px = length(fwidth(q)), far = smoothstep(.22, .75, px); vec3 c = scaleAt(q); vec2 h = hash2(c.xy) - .5; h += .22 * vec2(sin(uTime * .9 + c.x * 2.1 + c.y), cos(uTime * .7 + c.y * 1.7));
    vec3 e = normalize(cross(vec3(.01, 1., .02), n)), f = cross(n, e), lean = normalize(n + (e * h.x + f * (h.y + .25)) * .62); float edge = smoothstep(.72, 1., c.z);
    col = mix(one, two, (.5 + h.x) * .28 * (1. - far) + .10 * far) * (1. - .42 * edge * (1. - far)); n = normalize(mix(lean, n, far)); metal = .62; blur = mix(.18, .9, far); wet = .5;
    #ifdef FOLDS
      col *= mix(.16, 1.12, smoothstep(.10, .92, dot(normalize(vN), v)));
    #endif
  }
  else if (kind == ${STUFF.velvet}) { sheen = 1.; wet = .02; col *= .80 + .35 * s.g; }
  else if (kind == ${STUFF.gold}) { metal = 1.; n = bump(n, s.r * .012); blur = .16 + .2 * s.a; }
  else if (kind == ${STUFF.tiles}) {
    float rows = vHow.z; vec3 up = normalize(vUp), l = normalize(vM); float lat = acos(clamp(l.y, -1., 1.)) / 3.14159 * rows, r = floor(lat), ring = max(3., floor(sin((r + .5) / rows * 3.14159) * rows * 2. + .5)), lon = (atan(l.x, l.z) / 6.28318 + .5) * ring, c = floor(lon);
    vec2 in1 = vec2(fract(lon), fract(lat)) - .5, h = hash2(vec2(c, r)) - .5; vec3 e = normalize(cross(up, n) + 1e-4), f = cross(n, e); float px = max(fwidth(lat), 1e-3), far = smoothstep(.25, .8, px), gap = smoothstep(.40 - min(px, .3), .47, max(abs(in1.x), abs(in1.y))) * (1. - far);
    vec3 flat1 = normalize(n - e * in1.x * 6.283 / ring * sin((r + .5) / rows * 3.14159) + f * in1.y * 3.14159 / rows + (e * h.x + f * h.y) * .16); n = normalize(mix(flat1, n, max(far, gap * .7)));
    col = mix(one, two, .15 + .45 * h.x) ; col = mix(col, one * .42, gap); metal = .72 * (1. - gap * .8); blur = mix(.05, .5, far); wet = .5;
  }
  else if (kind == ${STUFF.mirror}) { metal = 1.; blur = .10; }
  else if (kind == ${STUFF.satin}) { sheen = .35; wet = .55; tight = 12.; }
  else if (kind == ${STUFF.tulle}) { wrap = .6; col = mix(col, two, .35 * smoothstep(.4, .8, s.g)); wet = .06; }
  else if (kind == ${STUFF.floss}) { wrap = .75; float w = texture2D(uGlam, at.yx * vec2(1.5, .5) / TILE).g; col = mix(one, two, smoothstep(.35, .75, w) * .55); n = bump(n, w * .05); wet = .12; }
  else if (kind == ${STUFF.glass}) { inner = 1.; }
  else if (kind == ${STUFF.bulb}) { glow = vec3(2.4, 1.75, 1.05) * (.92 + .08 * sin(uTime * 1.1 + vHow.z)); col = vec3(.4, .3, .2); }
  else if (kind == ${STUFF.pearl}) { wet = .9; tight = 40.; wrap = .3; }
  SURFACE
  vec3 light = shadeLight(vW, n), r = reflect(-v, n); float away = 1. - max(dot(n, v), 0.), edgeOn = away * away * away, spark = pow(max(dot(r, uKey), 0.), tight);
  light = mix(light, uKeyColor * .42 + uFillUp * .8 + uFillDown * .4 + spotLight(vW, n), wrap);
  vec3 out3 = col * light + (hallMirror(r, .4) * (.05 + .35 * edgeOn) + uKeyColor * spark * .4) * wet;
  if (sheen > 0.) out3 = mix(out3, col * light * .72 + two * pow(away, 1.8) * (uFillUp + uKeyColor * .4) * .95, sheen);
  if (kind == ${STUFF.pearl}) out3 += (vec3(.9, .5, .6) * away * away + vec3(.3, .42, .5) * edgeOn) * .4;
  if (metal > 0.) out3 = mix(out3, col * hallMirror(r, blur) * 1.55 + col * light * .22 + col * edgeOn * .4, metal);
  if (inner > .5) { float thick = 1. - away; out3 = one * (light * .35 + (uKeyColor * .32 + uFillUp * .7) * (.4 + .5 * away)) + two * edgeOn * .7 + hallMirror(r, .06) * (.08 + .55 * edgeOn) + uKeyColor * smoothstep(.95, .985, dot(r, uKey)) * .9 + one * thick * .08; }
  out3 += thin * .16 * (kind == ${STUFF.gold} ? one * 2. : col); out3 += glow; LIT
  gl_FragColor = vec4(shadeFinish(out3, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type GlamHow = { name: string; bones?: number; see?: boolean; /** He fades away right before the lens. */ near?: boolean; uniforms?: Record<string, { value: unknown }>; head?: string; main?: string; /** In the fragment shader: `col`, `n`, `glow`, `kind`, `wet`, `tight`, `sheen`, `wrap`, `metal`, `inner`, `blur` can be changed. */ surface?: string; lit?: string; headF?: string; tile?: number; /** Cloth in deep folds: what turns away from the eye is dark. */ folds?: boolean; /** Width of a sequin in meters. */ grain?: number };
export function glam(surface: Texture, how: GlamHow): ShaderMaterial {
  const head = `${how.bones ? `uniform mat4 uBone[${how.bones}];` : ""} ${how.head ?? ""}`;
  return new ShaderMaterial({
    name: `glam ${how.name}`, defines: { ...(how.bones && { BONES: how.bones }), ...(how.see && { SEE: 1 }), ...(how.near && { NEAR: 1 }), ...(how.folds && { FOLDS: 1 }), TILE: (how.tile ?? 2).toFixed(2), GRAIN: (how.grain ?? 0.2).toFixed(3) }, uniforms: { ...look, uGlam: { value: surface }, ...how.uniforms },
    vertexShader: VERTEX.replace("HEAD", head).replace("MAIN", how.main ?? ""), fragmentShader: FRAGMENT.replace("HEAD", how.headF ?? "").replace("SURFACE", how.surface ?? "").replace("LIT", how.lit ?? ""),
  });
}
