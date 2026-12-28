/**
 * The one material of the Big Bang: each piece is still made as in the picture that it comes from. Oil paint in thick strokes, comic print with dots, folded paper, painted tin, felt with stitches, mosaic, chalk board, wax crayon, glass,
 * rubber, and the broken rock below them, with light in its cracks. GALAXY is the Big Bang and his seeds: a shell setting around a clear crystal with a small universe in it.
 * `uPart`: places of the moving parts, by the number that each corner carries. `uLit`: how much a part shines by itself. The shapes come from forge.ts of the race track.
 */
import { Matrix4, ShaderMaterial, Vector4 } from "three";
import { SHADE, look } from "../../kit.ts";
import { SPACE, space } from "./space.ts";

/** What a face is made of. */
export const OIL = 0, COMIC = 1, PAPER = 2, TIN = 3, FELT = 4, TILE = 5, CHALK = 6, WAX = 7, GLASS = 8, RUBBER = 9, ROCK = 10, GLOW = 11, EYE = 12, VOID = 13, FLAME = 14, SATIN = 15, NACRE = 16, PANE = 17, BRASS = 18, GALAXY = 19, CAPE_GLASS = 20;

const VERTEX = /* glsl */ `${SHADE}
attribute vec4 aStuff; varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
#ifdef PARTS
uniform mat4 uPart[PARTS]; uniform float uLit[PARTS];
#endif
#ifdef SWING
uniform vec4 uSwing[SWING];
#endif
void main() {
  mat4 at = modelMatrix; vec3 p = position, n = normal; vC = color; vLit = 0.;
  #ifdef PARTS
  int no = int(aStuff.z + .5); at = at * uPart[no]; vLit = uLit[no];
  #endif
  vec4 q = at * vec4(p, 1.); vL = p;
  #ifdef SWING
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Color and light of one place. World, boss and frame of the pictures use it. */
export const MATTER = /* glsl */ `
/** Points of light in glass, in cells. */
float sparks(vec3 p, float few) { vec3 i = floor(p), f = fract(p) - .5; float h = hash13(i); vec3 o = (vec3(h, fract(h * 13.7), fract(h * 71.3)) - .5) * .6; return step(few, fract(h * 7.31)) * (1. - smoothstep(.03, .20, length(f - o))); }
vec3 matter(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)), close = 1. - smoothstep(.012, .05, fine); vec3 col, r = reflect(-view, n);
  if (kind < .5) { // Oil paint: short thick strokes that follow each other, each with its own tone and a bright ridge.
    vec2 q = uv * vec2(5.5, 11.); q.x += .5 * floor(q.y) + .35 * sin(q.y * .9); float h = hash12(floor(q)), ridge = fract(q.y); vec2 f = fract(q); base *= .74 + .52 * h; base = mix(base, base.gbr, (h - .5) * .16); n = normalize(n + vec3(0., (ridge - .5) * .7 * close, 0.)); col = base * shadeLight(at, n) * open * mix(1., .72 + .4 * smoothstep(.0, .25, ridge), close) + uKeyColor * .10 * pow(max(dot(normalize(uKey + view), n), 0.), 18.);
  } else if (kind < 1.5) { // Comic print: flat color, and dots where the shade is.
    float light = dot(n, uKey) * .5 + .5; vec2 q = mat2(.707, .707, -.707, .707) * uv / max(size, .05) ; float d = length(fract(q) - .5), w = fwidth(q.x) + .01, dots = 1. - smoothstep(.42 - light * .42 - w, .42 - light * .42 + w, d); dots = mix(dots, .3, smoothstep(.3, .8, w)); vec3 lights = shadeLight(at, vec3(0., 1., 0.)); col = mix(base, base * vec3(.42, .30, .52), dots) * lights * .92; col *= smoothstep(.10, .20, ndv + .02);
  } else if (kind < 2.5) { // Paper: matte, with fibers and a soft light through it.
    float fiber = cloudy(place * vec3(31., 9., 31.)); base *= .95 + .10 * fiber * close; col = base * (shadeLight(at, n) * .92 + uKeyColor * .07) * open;
  } else if (kind < 3.5) { // Tin: printed varnish, a hard shine, scratches at the edges.
    float worn = cloudy(place * 6.) * .6 + cloudy(place * 19.) * .4, bare = smoothstep(.70, .74, worn) * close; base = mix(base, vec3(.62, .60, .58), bare); col = base * shadeLight(at, n) * open * .82 + spaceAt(r, uBorn, 0.) * mix(.22, .42, bare) * open * (.6 + rim) + uKeyColor * 1.1 * pow(max(dot(r, uKey), 0.), 90.);
  } else if (kind < 4.5) { // Felt: wool that catches the light at its edge.
    float hair = cloudy(place * 26.) * .6 + cloudy(place * 61.) * .4; base *= .74 + .5 * mix(.5, hair, close); col = base * shadeLight(at, normalize(n + (hair - .5) * .5 * close)) * open + base * (uFillUp + uKeyColor * .4) * pow(1. - ndv, 2.) * .55;
  } else if (kind < 5.5) { // Mosaic: small glass tiles in cement, each a little askew.
    vec2 q = uv / max(size, .05), cell = floor(q), f = abs(fract(q) - .5); float h = hash12(cell), w = max(fwidth(q.x), fwidth(q.y)), gap = smoothstep(.40 - w, .44 + w, max(f.x, f.y)); vec3 m = normalize(n + (vec3(h, fract(h * 9.), fract(h * 31.)) - .5) * .34); base *= .72 + .56 * h; col = base * shadeLight(at, m) * open + spaceAt(reflect(-view, m), uBorn, 0.) * .16 + uKeyColor * .8 * pow(max(dot(reflect(-view, m), uKey), 0.), 40.); col = mix(col, vec3(.50, .46, .44) * shadeLight(at, n) * open * .8, gap * (1. - smoothstep(.3, .7, w)));
  } else if (kind < 6.5) { // Chalk on slate.
    float dust = cloudy(place * 3.1) * .6 + cloudy(place * 17.) * .4; base = mix(base * .82, base + .10, dust * dust); col = base * shadeLight(at, n) * open;
  } else if (kind < 7.5) { // Wax: soft, a little see-through, with strokes.
    float stroke = cloudy(place * vec3(4., 30., 4.)); base *= .84 + .28 * stroke; col = base * (shadeLight(at, n) * .86 + .12) * open + uKeyColor * .16 * pow(max(dot(normalize(uKey + view), n), 0.), 22.) + base * rim * .4;
  } else if (kind < 8.5) col = base * shadeLight(at, n) * .16 + spaceAt(r, uBorn, 0.) * (.20 + .75 * rim) + uKeyColor * 1.6 * pow(max(dot(r, uKey), 0.), 220.) + base * lit;
  else if (kind < 9.5) col = base * shadeLight(at, n) * open + spaceAt(r, uBorn, 0.) * (.035 + .20 * rim);
  else if (kind < 10.5) { // The rock of a broken world. In its cracks it still glows from the bang.
    float a = cloudy(place * 1.7), b = cloudy(place * 5.3), crack = 1. - smoothstep(.0, .055, abs(a * .7 + b * .3 - .5)); base *= .66 + .6 * b; col = base * shadeLight(at, normalize(n + (vec3(a, b, a) - .5) * .5)) * open + vec3(1.4, .62, .24) * crack * (.35 + .55 * smoothstep(.02, .3, uBorn));
  } else if (kind < 11.5) col = base * (shadeLight(at, n) * .40 + .30 + lit * 2.6);
  else if (kind < 12.5) col = base * (shadeLight(at, n) * .62 + .34) * open + uKeyColor * .8 * pow(max(dot(r, uKey), 0.), 120.) + uFillUp * rim * .3;
  else if (kind < 13.5 || (kind > 18.5 && kind < 19.5)) { // Glass with a universe in it. The deeper layers move against the skin when one walks around it.
    vec3 q = place * size - view * .32, z = place * size - view * .75; float swirl = atan(q.z, q.x) + length(q.xz) * 2.6 - uTime * .22; float c0 = cloudy(q * 2.1 + vec3(0., uTime * .05, 0.)), c1 = cloudy(q * 4.7 + vec3(sin(swirl), 0., cos(swirl)) * .8 + 5.), gas = smoothstep(.42, .86, c0 * .6 + c1 * .5);
    vec3 far = mix(vec3(.030, .016, .13), vec3(.16, .035, .26), smoothstep(-.6, .8, place.y)), hot = mix(vec3(.95, .18, .46), vec3(1.25, .66, .24), smoothstep(.55, .85, c1)), cold = vec3(.12, .46, 1.05); col = far * (.8 + .4 * shadeLight(at, n)) + mix(cold, hot, smoothstep(-.35, .45, q.x + (c1 - .5))) * gas * .95;
    col += vec3(1., .94, .86) * (sparks(z * 7., .72) * .9 + sparks(z * 12. + 3., .80) * .6) * (1. - smoothstep(.02, .10, fine)); col += base * (.25 + lit) * pow(1. - ndv, 2.2) * 1.5; col += (spaceAt(r, uBorn, 0.) * .10 + uKeyColor * 1.3 * pow(max(dot(r, uKey), 0.), 130.) + uKeyColor * .22 * pow(max(dot(r, normalize(uKey + vec3(.4, .1, .2))), 0.), 12.)) * (.35 + ndv * .65);
    if (kind > 18.5) {
      // A setting of individually cut pieces surrounds the clear crystal at the front.
      vec3 shell = normalize(place);
      float az = atan(shell.y, shell.x), slope = shell.z + .055 * sin(az * 3.);
      float seam = 1. - smoothstep(.010, .035, abs(slope - .48));
      float sector = az * 1.59 + .5, facet = floor(sector);
      float spokes = 1. - smoothstep(.015, .059, abs(fract(sector) - .5));
      float nacre = 1. - smoothstep(.10, .44, slope);
      vec3 inlay = mix(vec3(.15, .11, .26), vec3(.46, .58, .72), hash12(vec2(facet, 2.)));
      inlay += pearl(slope * 1.2 + facet * .145 - ndv * .40) * (.24 + .17 * rim);
      float strata = .5 + .5 * sin((shell.z + .07 * cos(az * 3.6)) * 88.);
      col = mix(col, inlay * (.90 + strata * .13) * (shadeLight(at, n) * .56 + .21), nacre * .90);
      col = mix(col, vec3(.51, .27, .078) * (.60 + .29 * shadeLight(at, n)), seam * .85 + spokes * nacre * .62 * (1. - seam));
    }

  } else if (kind < 14.5) { // Flames of the bang: soft like clay, and brightest at their roots.
    float tip = clamp(uv.y, 0., 1.), flick = cloudy(place * 3. - vec3(0., uTime * .9, 0.)); col = base * (shadeLight(at, n) * .52 + .42 + lit) + vec3(1.2, .55, .16) * (1. - tip) * .16 + base * flick * .22 + vec3(1., .8, .5) * rim * .25;
  } else if (kind < 15.5) col = base * shadeLight(at, n) * open + base * pow(ndv, 6.) * uKeyColor * .22 + spaceAt(r, uBorn, 0.) * .10 * (.4 + rim);
  else if (kind < 16.5) {
    float layer = place.y * .95 + place.x * .35 + .17 * sin(place.z * 9.);
    float stripe = .5 + .5 * sin(layer * 49. + .9 * sin(place.x * 7. + place.z * 3.));
    vec3 tint = pearl(ndv * .54 + layer * .65);
    col = (base * (.74 + .14 * stripe) + tint * (.15 + .25 * rim)) * (shadeLight(at, n) * .72 + .18) + uKeyColor * .42 * pow(max(dot(r, uKey), 0.), 35.);
  } else if (kind < 17.5) {
    float glass = .5 + .5 * sin(uv.y * 16. + uv.x * 3.5);
    vec3 film = pearl(.24 + ndv * .42 + (place.x + place.z) * .31);
    col = base * (.27 + shadeLight(at, n) * .69 + lit * .52) * (.92 + .11 * glass);
    col += film * (.014 + rim * .17) * (.5 + base) + uKeyColor * .45 * pow(max(dot(r, uKey), 0.), 49.);
  } else if (kind < 18.5) {
    col = base * (shadeLight(at, n) * .74 + .21) + uKeyColor * .52 * pow(max(dot(r, uKey), 0.), 41.);
  } else {
    // Broad stained-glass seams on the cape make its fold readable from behind.
    vec2 p = place.xy * vec2(5., 4.);
    vec2 g = vec2(p.x + p.y, p.x - p.y * .7);
    float edge = min(abs(fract(g.x) - .5), abs(fract(g.y) - .5));
    float aa = clamp(length(fwidth(g)) * .5, .015, .20);
    float seam = (1. - smoothstep(.028, .044 + aa, edge)) * (1. - smoothstep(.10, .26, aa));
    float tile = hash12(floor(g + .5));
    vec3 film = mix(base, pearl(ndv * .43 + tile * .45) * .40, .25);
    col = mix(film * (.76 + .37 * tile), vec3(.72, .43, .14), seam * .68) * (shadeLight(at, n) * .74 + .17);
  }
  return col + base * lit * (kind > 10.5 && kind < 11.5 ? .3 : .45);
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${SPACE}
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
  // Turned: the colors run out of him. Cracked: a pale zigzag over ball and cape.
  float gray = dot(col, vec3(.3, .55, .15)); col = mix(col, vec3(.42, .30, .62) * (gray * 1.1 + .05), uBad.x * (abs(vStuff.x - 12.) < .5 ? .15 : .78));
  if (uBad.y > .5 && (abs(vStuff.x - 19.) < .5 || abs(vStuff.x - 20.) < .5 || abs(vStuff.x - 15.) < .5) && abs(vL.y) < .62 && abs(vL.z) > .3) { float zig = abs(vL.x - (vL.z < 0. ? .02 : .42) - .16 * (abs(fract(vL.y * 2.1) - .5) * 4. - 1.)); col = mix(col, vec3(.10, .03, .12), 1. - smoothstep(.085, .10, zig)); col = mix(col, vec3(1., .95, .82) * shadeLight(vW, n), 1. - smoothstep(.045, .06, zig)); }
  #endif
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type StuffOptions = { parts?: number; swing?: number; /** Nothing of it can stand before the camera. */ far?: boolean; /** The boss: he fades only right before the lens. */ figure?: boolean; /** The hero: `uBad` x is how far he is turned, y 1 when he has a crack. */ hero?: boolean };
export function stuff({ parts = 0, swing = 0, far = false, figure = false, hero = false }: StuffOptions = {}): ShaderMaterial {
  const defines: Record<string, string> = {}; if (parts) defines.PARTS = `${parts}`; if (swing) defines.SWING = `${swing}`; if (far) defines.FAR = "1"; if (figure) defines.FIGURE = "1"; if (hero) defines.HERO = "1";
  return new ShaderMaterial({ name: "bang", vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, defines, uniforms: { ...look, ...space, ...(hero && { uBad: { value: new Vector4() } }), ...(parts && { uPart: { value: Array.from({ length: parts }, () => new Matrix4()) }, uLit: { value: Array.from({ length: parts }, () => 0) } }), ...(swing && { uSwing: { value: [] as Vector4[] } }) } });
}
