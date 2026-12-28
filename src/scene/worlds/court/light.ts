/** Blue hour. The sun is about to go down behind the roofs at the back, so every edge that looks there burns, long shadows run toward the camera, and the shade is violet. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(-0.46, 0.5, -0.66);
/** Toward the sun. */
export const KEY: V3 = [-0.46 / long, 0.5 / long, -0.66 / long];
/** The sky from the roofs up, and what shines of it. `soft`: 0 a mirror, 1 dull. */
export const DUSK = /* glsl */ `
vec3 duskAt(vec3 d, float soft) {
  float y = d.y, s = max(dot(d, uKey), 0.); vec3 c = mix(vec3(.80, .28, .10), vec3(.57, .10, .20), smoothstep(-.02, .16, y)); c = mix(c, vec3(.17, .042, .28), smoothstep(.10, .42, y)); c = mix(c, vec3(.012, .013, .087), smoothstep(.34, .9, y));
  c = mix(c, vec3(.055, .026, .112), 1.-smoothstep(-.12,.04,y)); return c + vec3(1.5, .82, .30) * (pow(s, mix(60., 7., soft)) * mix(1.6, .45, soft));
}`;
