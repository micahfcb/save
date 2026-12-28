/** Evening in the kitchen. Paper lanterns above give a warm light from the left and the front, and the blue of the evening comes through the windows. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.42, 0.78, 0.46);
/** Toward the light. */
export const KEY: V3 = [-0.42 / long, 0.78 / long, 0.46 / long];
/** What shines in lacquer, brass and china: lanterns above, blue windows around, the green floor below. `soft`: 0 a mirror, 1 dull. */
export const KITCHEN = /* glsl */ `
vec3 kitchenAt(vec3 d, float soft) {
  vec3 c = mix(vec3(.10, .17, .15), vec3(.24, .12, .09), smoothstep(-.12, .10, d.y)); float win = smoothstep(.04, .14, d.y) * (1. - smoothstep(.34, .50, d.y)), a = atan(d.x, d.z);
  c = mix(c, vec3(.24, .42, .74), win * mix(smoothstep(-.2, .2, sin(a * 7.)), .55, soft) * .8); c = mix(c, vec3(.34, .15, .09), smoothstep(.42, .75, d.y));
  float lamp = smoothstep(.55, .95, sin(a * 5. + 1.)) * smoothstep(.42, .55, d.y) * (1. - smoothstep(.66, .80, d.y)); c += vec3(1.9, 1.05, .42) * mix(lamp, .16, soft);
  float s = max(dot(d, uKey), 0.); return c + vec3(1.6, 1.12, .62) * pow(s, mix(70., 7., soft)) * mix(1.5, .4, soft);
}`;
