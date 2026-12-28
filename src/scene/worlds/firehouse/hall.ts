/**
 * The hall of the fire station: ten walls round the floor. Every second one is a tall open door, and through it comes the evening. Everything that shines mirrors this hall, so its shape is written once, here.
 */
import type { V3 } from "../../../contract.ts";

/** The evening sun, low behind a door on the left. */
const long = Math.hypot(-0.62, 0.6, -0.42);
export const KEY: V3 = [-0.62 / long, 0.6 / long, -0.42 / long];
/** Middle of the walls, height of the ceiling, in meters. */
export const HALL = { r: 31, high: 15.5 };
/** Half as wide, straight so high, and then a round arch. */
const DOOR = { half: 5.4, straight: 6.6 };

export const HALL_GLSL = /* glsl */ `
float hallHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float hallNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hallHash(i), hallHash(i + vec2(1., 0.)), f.x), mix(hallHash(i + vec2(0., 1.)), hallHash(i + 1.), f.x), f.y); }
/** Which wall lies in this direction (x), and how far beside its middle in meters (y). Odd walls are doors. */
vec2 bayAt(vec2 p) { float a = atan(p.x, -p.y) / .62831853, k = floor(a + .5); return vec2(mod(k + 10., 10.), (a - k) * .62831853 * ${HALL.r.toFixed(1)}); }
/** Below 0 inside the opening of a door, in meters. */
float archAt(float u, float y) { return y < ${DOOR.straight.toFixed(1)} ? abs(u) - ${DOOR.half.toFixed(1)} : length(vec2(u, y - ${DOOR.straight.toFixed(1)})) - ${DOOR.half.toFixed(1)}; }
/** The evening outside: apricot below, rose, and violet above, with the sun in it. */
vec3 duskAt(vec3 d) {
  float h = max(d.y, 0.); vec3 c = mix(vec3(1.50, .70, .30), vec3(1.05, .38, .42), smoothstep(.0, .22, h)); c = mix(c, vec3(.30, .20, .55), smoothstep(.16, .62, h));
  vec2 s = normalize(uKey.xz), f = d.xz / max(length(d.xz), .01); float near = max(dot(s, f), 0.); c *= .62 + .75 * near * near; c += vec3(1.2, .62, .22) * exp(-(1. - near) * 26. - abs(h - .16) * 9.); return c;
}
/** What a mirror at p sees in direction d: doors, dark walls, lamps under the ceiling. Soft and without small things. */
vec3 hallAt(vec3 p, vec3 d) {
  vec2 q = p.xz; float b = dot(q, d.xz), dd = max(dot(d.xz, d.xz), 1e-3), k = (-b + sqrt(max(b * b - dd * (dot(q, q) - ${(HALL.r * HALL.r).toFixed(1)}), 0.))) / dd, y = p.y + d.y * k;
  vec2 bay = bayAt(q + d.xz * k); float open = mod(bay.x, 2.) > .5 ? 1. - smoothstep(-.5, .5, archAt(bay.y, max(y, 0.))) : 0.;
  vec3 wall = mix(vec3(.34, .15, .12), vec3(.12, .07, .10), smoothstep(0., 11., y)); wall = mix(wall, vec3(.62, .52, .46), .5 * smoothstep(8.6, 9.2, abs(bay.y))); vec3 c = mix(wall, duskAt(normalize(vec3(d.x, max(d.y, 0.) * .8, d.z))), open);
  if (y > ${HALL.high.toFixed(1)}) { vec2 f = p.xz + d.xz * (${HALL.high.toFixed(1)} - p.y) / max(d.y, .02), g = mod(f, 9.) - 4.5; c = vec3(.10, .07, .09) + vec3(1.6, 1.15, .70) * (1. - smoothstep(.9, 1.7, length(g))); }
  return y < 0. ? vec3(.16, .15, .17) : c;
}`;
