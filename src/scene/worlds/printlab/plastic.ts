/** Printed plastic: thin layers that lie on each other, a soft gloss, and what one sees of a print that is not finished yet. The place, the professor and his hero share it. */
import type { V3 } from "../../../contract.ts";
import { dye } from "../felt/shape.ts";

/** The light of the workshop: a cool lamp high up on the left. */
const long = Math.hypot(-0.5, 0.78, -0.3);
export const KEY: V3 = [-0.5 / long, 0.78 / long, -0.3 / long];
/** The plate ends here, in meters from the middle. */
export const RIM = 27.5;
/** Blue, yellow, pink: the colors of the spools (sim/spools.ts). They are far apart for every eye, and each has its own sign too: a ring, a star, a triangle. */
export const SPOOLS = ["#2f7df2", "#f2c22e", "#ee4fa6"] as const;
export const COLORS = SPOOLS.map(dye);

export const NOISE = /* glsl */ `
float labHash(vec2 p) { vec3 q = fract(p.xyx * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float labNoise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(labHash(i), labHash(i + vec2(1., 0.)), f.x), mix(labHash(i + vec2(0., 1.)), labHash(i + 1.), f.x), f.y); }`;

export const PLASTIC = /* glsl */ `
${NOISE}
/** Round layers of this height. Bends the normal, and gives how much light the groove between two layers lets out. From far away nothing is left of it. */
float layersOn(inout vec3 n, float y, float high) {
  float a = y / high, far = 1. - smoothstep(.22, .55, fwidth(a)), side = 1. - abs(n.y); n = normalize(n + vec3(0., sin(a * 6.2832) * .50 * far * side, 0.)); return 1. - (.5 - .5 * cos(a * 6.2832 + 3.1416)) * .34 * far * side;
}
/** Light on plastic: it glows a little from inside, and shines. */
vec3 plasticLight(vec3 c, vec3 w, vec3 n, vec3 v, float gloss) {
  float face = max(dot(n, v), 0.), edge = pow(1. - face, 3.); vec3 mirror = skyMirror(reflect(-v, n), .55);
  return c * (shadeLight(w, n) * .86 + .10) + mirror * (.03 + .22 * edge) * gloss + uKeyColor * pow(max(dot(n, normalize(uKey + v)), 0.), 36.) * .35 * gloss;
}
/**
 * The inside of a print that is cut off at this height, as seen from above: walls in the color of the plastic and a honeycomb between them. w: a point on the back of its far wall.
 * The eye looks through the open top, so the place on the cut lies where the way to that point crosses it.
 */
vec3 insideAt(vec3 w, float top, vec3 c, float cell) {
  vec3 d = w - cameraPosition; float k = clamp((top - cameraPosition.y) / min(d.y, -1e-3), 0., 1.); vec2 q = (cameraPosition + d * k).xz / cell; vec2 s = vec2(1., 1.7320508), a = mod(q, s) - s * .5, b = mod(q - s * .5, s) - s * .5, g = dot(a, a) < dot(b, b) ? a : b; g = abs(g); float hex = max(dot(g, normalize(s)), g.x), px = max(fwidth(q.x), 1e-3) * 1.5;
  return c * mix(.36, 1.05, smoothstep(.40 - px, .44, hex) * (1. - smoothstep(.5, 1.6, px)) + .45 * smoothstep(.5, 1.6, px));
}
/** The sign of a color, in a field from -1 to 1: 1 on it. 0 a ring, 1 a star, 2 a triangle. */
float signAt(vec2 p, float kind) {
  float d; if (kind < .5) d = abs(length(p) - .52) - .22; else if (kind < 1.5) { float a = atan(p.x, p.y), k = 1.2566, b = mod(a + k * .5, k) - k * .5; d = length(p) * cos(b) - .80 * mix(.50, 1., 1. - smoothstep(0., .62, abs(b))) * cos(b); } else { vec2 q = vec2(abs(p.x), p.y); d = max(q.x * .866 + q.y * .5, -q.y) - .42; }
  float px = fwidth(d); return 1. - smoothstep(-px, px, d);
}`;
