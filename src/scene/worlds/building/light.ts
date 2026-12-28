/** Evening over a sand table. The sun stands low behind the jail on the left, the sky is lavender, and everything throws a long soft shadow. */
import type { V3 } from "../../../contract.ts";
import { dye } from "../felt/shape.ts";

const long = Math.hypot(-0.62, 0.62, -0.42);
export const KEY: V3 = [-0.62 / long, 0.62 / long, -0.42 / long];
/** The table ends here, in meters from the middle: a rim of painted beams. */
export const RIM = 27.5;
/** Paint of the toys. Nothing here is red or orange, because these are the colors of a danger. */
export const TEAL = dye("#2fae9f"), PLUM = dye("#6c4fa8"), CREAM = dye("#f3e6c8"), SKY = dye("#5f9fd6"), LEAF = dye("#7fb35a"), MUSTARD = dye("#e3b84a"), ROSE = dye("#d98aa6"), INK = dye("#3a3350"), MINT = dye("#5df0c0"), STEEL = dye("#a9b4cc"), RAW = dye("#d8a870"), DARKWOOD = dye("#9c6d48"), SAND = dye("#e6c592");

export const NOISE = /* glsl */ `
float siteHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float siteNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(siteHash(i), siteHash(i + vec2(1., 0.)), f.x), mix(siteHash(i + vec2(0., 1.)), siteHash(i + 1.), f.x), f.y); }`;
export const EVENING = /* glsl */ `
${NOISE}
vec3 eveningAt(vec3 d) {
  float flat_ = max(length(d.xz), .12), h = d.y / flat_, a = atan(d.x, -d.z); float sun = max(dot(d, normalize(vec3(-.62, .20, -.76))), 0.);
  vec3 c = mix(vec3(1., .682, .39), vec3(.307, .593, .79), smoothstep(.0, .30, h)); c = mix(c, vec3(.099, .356, .67), smoothstep(.18, .75, h)); c = mix(c, vec3(.06, .09, .33), smoothstep(.7, 2.6, h));
  c += vec3(1.0, .52, .18) * (pow(sun, 6.) * .26 + pow(sun, 40.) * .5); c = mix(c, vec3(1.9, 1.55, .98), smoothstep(.9945, .9955, sun));
  // A single, ragged cloud silhouette with the offset shadow of the cutout.
  float cx=fract(a*2.546+.041)-.5;
  float cy=h-.422-.059*sin(floor(a*2.546+.041)*1.76);
  float arc=max(.177-2.6*cx*cx,max(.056-2.4*pow(abs(cx-.198),2.),.085-2.*pow(abs(cx+.191),2.)));
  arc+=.005*sin(cx*84.);
  float cloud=max(cy-arc,-.054-cy);
  c=mix(c,vec3(.316,.309,.473),1.-smoothstep(.006,.01,cloud));
  c=mix(c,vec3(1.17,.937,.716),1.-smoothstep(-.012,-.009,cloud));
  c*=.957+.063*siteNoise(vec2(a*41.,h*87.));
  // Two rows of dunes with toy houses and cranes on them, cut out of the haze.
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 52. : 34., x = (a / 6.2832 + .5) * n, id = floor(x), s = siteHash(vec2(id, float(k) * 9. + 2.)), hill = (k == 0 ? .12 : .035) + .05 * sin(a * (k == 0 ? 5. : 7.) + float(k) * 2.) + .02 * sin(a * 17.), at = fract(x) - .5;
    float house = step(abs(at), .36) * (s > .45 ? .05 + .13 * s : 0.), crane = s < .16 ? max(step(abs(at), .035) * .34, step(abs(at - .12), .40) * step(.30, h - hill + .02) * .345) : 0., high = hill + max(house, crane), in_ = 1. - smoothstep(high - .004, high + .004, h);
    vec3 wall = mix(vec3(.236, .281, .442), vec3(.175, .192, .313), float(k)); wall *= .9 + .25 * s * step(hill, h); vec2 cell = vec2(x * 7., h * 42.); wall += vec3(.62, .40, .14) * step(.66, siteHash(floor(cell) + 3.)) * step(abs(fract(cell.x) - .5), .26) * step(abs(fract(cell.y) - .5), .28) * step(hill + .01, h) * (1. - smoothstep(.35, 1., fwidth(cell.y))) * .8;
    c = mix(c, wall, in_);
  }
  return mix(c, vec3(.46, .27, .28), 1. - smoothstep(-.35, -.01, h));
}`;
