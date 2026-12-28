/** Night over a city of neon. The one cool lamp stands behind the jail on the left, pink light comes up from the streets, and everything is wet. */
import type { V3 } from "../../../contract.ts";
import { dye } from "../felt/shape.ts";

const long = Math.hypot(-0.52, 0.72, -0.46);
export const KEY: V3 = [-0.52 / long, 0.72 / long, -0.46 / long];
/** The roof ends here, in meters from the middle. Behind it the city begins. */
export const ROOF = 27.5;
/** Colors of the glass tubes. Nothing on this roof is red or orange, because these are the colors of a danger. */
export const CYAN = dye("#28e4ff"), VIOLET = dye("#8a5bff"), PINK = dye("#ff4fc4"), MINT = dye("#3dffb0"), WHITE = dye("#e8f2ff"), LEMON = dye("#ffe26a");

/** The sky and the far town in the direction d. blur: 0 as seen, 1 in wet things. */
export const CITY = /* glsl */ `
float cityHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float cityNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(cityHash(i), cityHash(i + vec2(1., 0.)), f.x), mix(cityHash(i + vec2(0., 1.)), cityHash(i + 1.), f.x), f.y); }
/** Light that lies over the roofs: pink on the left, cyan on the right. */
vec3 cityGlow(vec3 d) { float side = d.x / max(length(d.xz), .2) * .5 + .5; return mix(vec3(.62, .13, .55), vec3(.09, .42, .72), smoothstep(.15, .85, side)); }
vec3 cityAt(vec3 d, float blur) {
  float flat_ = max(length(d.xz), .15), h = d.y / flat_, a = atan(d.x, -d.z); vec3 glow = cityGlow(d);
  vec3 c = mix(vec3(.048, .018, .137), vec3(.030, .032, .135), smoothstep(.25, 1.5, h)) + glow * .35 * exp(-max(h, 0.) * 3.4);
  #ifndef PLAIN
  // Low clouds, lit from below.
  vec2 q = d.xz / (max(d.y, .0) + .34); float cloud = cityNoise(q * 2.1 + uTime * .012) * .6 + cityNoise(q * 5.3 - uTime * .018) * .4;
  c += (glow * .19 + vec3(.03, .015, .055)) * smoothstep(.42, .85, cloud) * smoothstep(-.02, .22, h) * (1. - blur);
  #endif
  // Two rows of far houses with lights.
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 46. : 30., x = (a / 6.2832 + .5) * n, id = floor(x), high = (k == 0 ? .13 : .06) + (k == 0 ? .30 : .20) * cityHash(vec2(id, float(k) * 7. + 1.)), in_ = 1. - smoothstep(high - .004 - blur * .1, high + .004 + blur * .1, h);
    vec3 wall = mix(vec3(.085, .05, .20), vec3(.05, .035, .13), float(k)) + glow * .22 * (1. - smoothstep(-.1, .32, h));
    vec2 cell = vec2(x * 9., h * 95.), at = fract(cell) - .5; float on = step(.62, cityHash(floor(cell) + float(k) * 31.)) * step(abs(at.x), .30) * step(abs(at.y), .27) * step(.06, fract(x)) * step(fract(x), .94), t = cityHash(floor(cell) + 5.);
    wall += (t > .72 ? vec3(.10, .55, .75) : t > .5 ? vec3(.62, .18, .55) : vec3(.80, .52, .22)) * mix(on * .85, .10, max(blur, smoothstep(.3, 1., fwidth(cell.y))));
    c = mix(c, wall, in_);
  }
  // Below the roof there are streets: a bright haze.
  return mix(c, glow * .55 + vec3(.05, .03, .11), 1. - smoothstep(-.5, -.03, h));
}`;
