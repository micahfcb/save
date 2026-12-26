/** The hottest hour of the summer. The sun stands high behind the jail, so the water glitters toward the camera, and light shines through everything that is blown up. */
import type { V3 } from "../../../contract.ts";

const long = Math.hypot(0.44, 0.7, 0.6);
/** Toward the sun. */
export const KEY: V3 = [-0.44 / long, 0.7 / long, -0.6 / long];

/** What wet and shiny things see: turquoise water below, a pale edge, a deep blue sky and the sun. `soft`: 0 a mirror, 1 a dull one. */
export const DAY = /* glsl */ `
vec3 daySky(vec3 d) {
  float up = max(d.y, 0.), near = max(dot(d, uKey), 0.);
  vec3 c = mix(vec3(.46, .82, 1.02), vec3(.10, .46, 1.0), smoothstep(.0, .38, up)); c = mix(c, vec3(.03, .20, .78), smoothstep(.32, 1., up));
  return c + vec3(1.0, .86, .55) * (pow(near, 9.) * .20 + pow(near, 40.) * .5);
}
vec3 dayMirror(vec3 r, float soft) {
  float s = .04 + soft * .5; vec3 c = mix(vec3(.02, .30, .38), vec3(.10, .62, .70), smoothstep(-1., 0., r.y)); c = mix(c, daySky(vec3(r.x, max(r.y, 0.), r.z)), smoothstep(-s, s, r.y));
  // A white cloud, and the sun.
  float puff = smoothstep(.30 - s, .52, r.y) * (1. - smoothstep(.62, .80 + s, r.y)) * smoothstep(-.35 - s, .35, r.x * .8 + r.z * .5); c += vec3(.55, .58, .60) * puff * mix(1., .4, soft);
  return c + uKeyColor * mix(3.4, .45, soft) * pow(max(dot(r, uKey), 0.), mix(300., 9., soft));
}`;
