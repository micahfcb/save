/**
 * The one material of the playground: steel under many coats of paint that has chipped off at the edges, bare steel, twisted rope, rubber, old wood, leaves with the sun behind them.
 * It needs no picture, everything is computed. The kinds are the numbers below, and forge.ts (race track) builds the shapes.
 * `uPart`: places of the moving parts, by the number that each corner carries. `uLit`: how much a part shines by itself.
 */
import { MAPLE_INK } from "./maple.ts";
import { Matrix4, ShaderMaterial } from "three";
import { SHADE, look } from "../../kit.ts";

/** What a face is made of. */
export const PAINT = 0, STEEL = 1, ROPE = 2, RUBBER = 3, WOOD = 4, LEAF = 5, GLOW = 6, EYE = 7, FRAY = 8;

/** What a shiny thing sees: a pale autumn sky with bright clouds, and warm trees all around. soft: 0 a mirror, 1 a dull one. */
export const PARK = /* glsl */ `
vec3 parkSky(vec3 d) { float up = max(d.y, 0.), sun = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-4), normalize(vec3(uKey.x, 0., uKey.z))), 0.); return mix(mix(vec3(.96, .86, .68), vec3(1.25, .98, .62), sun * sun), vec3(.26, .50, .78), smoothstep(.0, .55, up)); }
vec3 parkMirror(vec3 r, float soft) {
  float s = .03 + soft * .4; vec3 ground = mix(vec3(.16, .22, .20), vec3(.36, .24, .10), smoothstep(-.35, .05, r.y)), c = mix(ground, parkSky(vec3(r.x, max(r.y, 0.), r.z)), smoothstep(-s + .08, s + .08, r.y));
  float puff = sin(r.x * 5. + r.z * 2.) * sin(r.z * 4. - r.x + 1.); c += vec3(.55, .52, .46) * smoothstep(.25 - s, .7 + s, puff) * smoothstep(.2, .5, r.y) * (1. - soft * .6);
  return c + uKeyColor * mix(2.6, .42, soft) * pow(max(dot(r, uKey), 0.), mix(220., 8., soft));
}`;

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
  #else
  // The wind: aStuff.z says how much a corner gives way.
  if (aStuff.z > .01) { float a = uTime * 1.7 + p.x * .35 + p.z * .22, gust = .55 + .45 * sin(uTime * .43 + p.x * .06); p.x -= aStuff.z * gust * (.34 + .20 * sin(a)); p.z += aStuff.z * gust * .16 * cos(a * 1.3); p += normal * aStuff.z * .07 * sin(a * 3.1 + p.y * 3.); }
  #endif
  vec4 q = at * vec4(p, 1.); vL = position;
  #ifdef SWING
  for (int i = 0; i < SWING; i++) { vec2 d = q.xz - uSwing[i].xy; float k = uSwing[i].z * (1. - smoothstep(1.9, 2.5, length(d))) * smoothstep(0., 1.3, q.y); q.x += normal.x * k * .28; q.z += normal.z * k * .28; q.y += k * .16; }
  #endif
  vW = q.xyz; vN = normalize(mat3(at) * n); vStuff = aStuff; vUv = uv; gl_Position = projectionMatrix * viewMatrix * q;
}`;
/** Color and light of one place. Boss and hero use it too. */
export const YARD = /* glsl */ `
${MAPLE_INK}
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + 1.), f.x), f.y), f.z); }
/** The strands of a rope: they run slanted round it, and each one is a small roll of its own. size: its girth. */
vec3 strands(vec2 uv, float size, out float deep, out float hair) {
  float a = uv.x / size * 1.9 + uv.y / size * 1.0, w = fwidth(a), k = fract(a) - .5, far = smoothstep(.35, .9, w); deep = mix(1. - smoothstep(.26, .5, abs(k)) * .72, .72, far); hair = mix(hash13(vec3(floor(a), floor(uv.x / size * 9.), floor(fract(a) * 6.))), .5, smoothstep(.08, .3, w)); return vec3(k * 1.5 * (1. - far), 0., 0.);
}
vec3 yard(vec3 base, float kind, vec3 n, vec3 view, vec3 at, vec2 uv, float size, float open, float lit, vec3 place) {
  float ndv = max(dot(n, view), 0.), rim = pow(1. - ndv, 4.), fine = length(fwidth(place)); vec3 col;
  if (kind < .5) { // Paint over paint. Where hands and feet were, the steel shows, with a dark edge around it.
    float worn = cloudy(place * 2.7) * .62 + cloudy(place * 8.3) * .38, soft = clamp(fine * 3., .006, .2), chip = smoothstep(.715 - soft, .715 + soft, worn), edge = smoothstep(.675 - soft, .69 + soft, worn) * (1. - chip); vec3 r = reflect(-view, n), light = shadeLight(at, n);
    float drips = cloudy(place * vec3(1.6, .5, 1.6) + 9.); base *= .90 + .20 * drips; base = mix(base, base * .42 + vec3(.05, .02, .0), edge); base = mix(base, vec3(.30, .20, .145), chip);
    col = base * light * open + base * uFillUp * .05 + parkMirror(r, mix(.14, .75, chip)) * (mix(.045, .10, chip) + .50 * rim * (1. - chip)) * open;
  } else if (kind < 1.5) { vec3 r = reflect(-view, n); col = base * (parkMirror(r, .34) * .85 + shadeLight(at, n) * .30) * open; }
  else if (kind < 2.5) { // Rope.
    float deep, hair; vec3 s = strands(uv, size, deep, hair); vec3 side = normalize(cross(n, abs(n.y) > .9 ? vec3(1., 0., 0.) : vec3(0., 1., 0.))); n = normalize(n + side * s.x * .75); // Interlacing: follow alternating wefts through the valleys of the twist.
    vec2 weave = vec2(uv.x*1.9,uv.y)/size;
    float alt = sin(3.14159*(weave.x-weave.y)) * sin(3.14159*(weave.x+weave.y));
    deep *= 1.+.36*alt*(1.-smoothstep(.38,.86,length(fwidth(weave))));
    vec3 light = shadeLight(at, n); col = base * (.76 + .39 * hair) * light * deep * open + base * rim * uKeyColor * .22 * open + base * base * uFillUp * .16;
  } else if (kind < 3.5) { // Rubber: gray dust on it, and a wide dull shine.
    float crimp = abs(fract(uv.x*4.9+abs(uv.y-.5)*3.2)-.5);
    base *= .62+.38*smoothstep(.07,.15,crimp);
    float dust = cloudy(place * 5.) * .5 + cloudy(place * 21.) * .5; base = mix(base, base + vec3(.050, .044, .036), dust * smoothstep(-.2, .9, n.y)); vec3 r = reflect(-view, n); col = base * shadeLight(at, n) * open + parkMirror(r, .95) * (.040 + .22 * rim) * open;
  } else if (kind < 4.5) { // Old boards: the grain runs along uv.x.
    float ring = cloudy(vec3(uv.x * .9, uv.y * 13., place.y * 3. + 4.)), line = cloudy(vec3(uv.x * 2.5, uv.y * 46., 2.)), close = 1. - smoothstep(.01, .05, fine); base *= .70 + .46 * ring; base *= 1. - .32 * smoothstep(.55, .8, line) * close; vec3 r = reflect(-view, n); col = base * shadeLight(at, n) * open + parkMirror(r, .9) * (.02 + .16 * rim) * open;
  } else if (kind < 5.5) { // Leaves: many small ones with the sun in them. The edge of a crown is torn.
    vec3 q = place * 5.6 + vec3(at.x * .4, 0., 0.); float a = cloudy(q), b = cloudy(q * 2.4 + 5.), c = a * .5 + b * .5, broad = cloudy(place * 1.1); if (ndv < .55 * c * smoothstep(.0, .06, .09 - fine)) discard; vec3 m = normalize(n + (vec3(a, b, cloudy(q * 1.7 + 11.)) - .5) * 1.7); float back = pow(max(dot(-view, uKey) * .5 + .5, 0.), 2.); vec3 light = shadeLight(at, m); float deep = smoothstep(.22, .74, c) * .75 + .25 * smoothstep(-.7, .6, n.y);
    base = mix(base * vec3(.80, .62, .55), base * vec3(1.16, 1.12, .86), deep) * (.80 + .40 * broad); col = base * light * mix(.62, 1.05, deep) * open + base * uKeyColor * (.16 + .30 * back) * deep * open;
  } else if (kind < 6.5) col = base * (shadeLight(at, n) * .45 + .22 + lit * 3.2);
  else if (kind < 7.5) { vec3 r = reflect(-view, n); col = base * (shadeLight(at, n) * .72 + .24) * open + parkMirror(r, .03) * (.06 + .5 * rim); }
  else if (kind < 8.5) { // The frayed end of a rope: loose fibres.
    float hair = hash13(vec3(floor(uv.x * 60. / max(size, .1)), floor(uv.y * 3.), 3.)); col = base * shadeLight(at, n) * (.58 + .7 * hair) * open + base * rim * uKeyColor * .3;
  }
  else if (kind < 9.5) {
    vec3 pulp = pressedLeaf(uv*2.-1.,base);
    float distanceFade = smoothstep(20.,45.,length(at.xz));
    vec3 paper = mix(pulp, base, .54*distanceFade);
    col = paper * (.42 + .61*shadeLight(at,n)) * open;
    col = mix(col,vec3(.46,.255,.177),distanceFade*.47);
  } else {
    vec3 r = reflect(-view,n);
    float fibre = sin(place.x*97. + 1.3*sin(place.y*35.+place.z*12.));
    vec3 varnish = parkMirror(r,.035);
    float gleam = smoothstep(.8,.89,r.y) * smoothstep(-.45,-.38,r.x) * (1.-smoothstep(.27,.4,r.x));
    col = base * (.95+.08*fibre) * (shadeLight(at,n)+.16) * open
        + varnish*(.11+.4*rim) + vec3(.83,.74,.52)*gleam;
  }
  return col + base * lit * .5;
}`;
const FRAGMENT = /* glsl */ `
#define SHADE_FRAGMENT
${SHADE}
${PARK}
${YARD}
varying vec3 vW, vN, vC, vL; varying vec4 vStuff; varying vec2 vUv; varying float vLit;
void main() {
  #ifdef FIGURE
  shadeNear(vW);
  #elif !defined(FAR)
  shadeSee(vW);
  #endif
  vec3 view = normalize(cameraPosition - vW), n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 col = yard(vC, vStuff.x, n, view, vW, vUv, vStuff.w, vStuff.y, vLit, vL);
  gl_FragColor = vec4(shadeFinish(col, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export type YardOptions = { parts?: number; swing?: number; /** Nothing of it can stand before the camera. */ far?: boolean; double?: boolean; /** A boss or a hero: he fades only right before the lens. */ figure?: boolean };
export function yardStuff({ parts = 0, swing = 0, far = false, double = false, figure = false }: YardOptions = {}): ShaderMaterial {
  const defines: Record<string, string> = {}; if (parts) defines.PARTS = `${parts}`; if (swing) defines.SWING = `${swing}`; if (far) defines.FAR = "1"; if (figure) defines.FIGURE = "1";
  return new ShaderMaterial({ name: "playground", vertexShader: VERTEX, fragmentShader: FRAGMENT, vertexColors: true, side: double ? 2 : 0, defines, uniforms: { ...look, ...(parts && { uPart: { value: Array.from({ length: parts }, () => new Matrix4()) }, uLit: { value: Array.from({ length: parts }, () => 0) } }), ...(swing && { uSwing: { value: [] } }) } });
}
