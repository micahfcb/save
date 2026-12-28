/** A bright morning in the playroom. The sun comes through a wide window on the left behind the camera, everything is clear and soft, and the shadows are blue and short. */
import type { V3 } from "../../../contract.ts";
import { NOISE } from "./wood.ts";

const long = Math.hypot(-0.52, 0.78, 0.36);
/** Toward the light. The painted shadows on the mat use it too. */
export const KEY: V3 = [-0.52 / long, 0.78 / long, 0.36 / long];
/** The mat ends here, in meters from the middle. Behind it is the wooden floor, up to FLOOR. */
export const RIM = 24.5, FLOOR = 70;
/** Behind the floor: wallpaper, clouds of painted wood that hang on strings, and three rows of block houses in the haze. */
export const MORNING = /* glsl */ `
${NOISE}
float cloudAt(vec2 p) { float d = min(min(length(p) - .30, length(p - vec2(.34, -.05)) - .22), min(length(p + vec2(.36, .06)) - .20, length(p - vec2(.12, .16)) - .24)); return max(d, -p.y - .20); }
vec3 morningAt(vec3 d) {
  float h = d.y / max(length(d.xz), .12), a = atan(d.x, -d.z); vec3 c = mix(vec3(.42, .64, .84), vec3(.17, .43, .80), smoothstep(.02, .60, h)); c = mix(c, vec3(.10, .27, .66), smoothstep(.5, 1.8, h));
  c *= 1. - .035 * smoothstep(.35, .65, abs(fract(a * 14.) - .5) * 2.);
  #ifndef PLAIN
  for (int k = 0; k < 2; k++) {
    float n = k == 0 ? 11. : 7., x = a / 6.2832 * n + float(k) * .37, id = floor(x), s = woodHash(vec2(mod(id, n), 5. + float(k))), swing = .03 * sin(uTime * (.4 + .3 * s) + s * 9.); vec2 at = vec2((fract(x) - .5 + swing) * 6.2832 / n * 3.2, (h - (k == 0 ? .52 : .86) - .16 * s) * 3.2) * (1.25 - .3 * float(k)); float e = cloudAt(at), px = fwidth(at.y) * 1.2;
    if (s > .30) { c = mix(c, vec3(.55, .60, .72), (1. - smoothstep(.004, .004 + px, abs(at.x))) * step(.0, at.y) * .55); c = mix(c, c * .86, (1. - smoothstep(-.02, .06, cloudAt(at + vec2(-.04, .06)))) * .8); vec3 paint = mix(vec3(.99, .98, .95), vec3(.86, .92, .98), smoothstep(.05, -.18, at.y)); paint *= .97 + .06 * woodNoise(at * vec2(5., 40.)); c = mix(c, paint, 1. - smoothstep(-px, px, e)); }
  }
  #endif
  vec3 air = vec3(.33, .53, .74);
  for (int k = 0; k < 3; k++) {
    float f = float(k), n = 62. - 12. * f, x = (a / 6.2832 + .5) * n + f * .4, id = mod(floor(x), n), s = woodHash(vec2(id, f * 9. + 2.)), t = woodHash(vec2(id, f * 5. + 7.)), q = fract(x) - .5, base = .105 - .045 * f, unit = 6.2832 / n, y = h - base, wide = .47, tall = .035 + .085 * t, yy = (y - tall) / unit, top = 0.;
    if (s < .34) top = step(0., yy) * step(yy, (wide - abs(q)) * .9); else if (s < .56) top = step(0., yy) * step(length(vec2(q, yy)), wide); else if (s < .74) top = step(0., yy) * step(yy, .34) * step(abs(abs(q) - .28), .18); else if (s < .88) top = step(0., yy) * step(yy, .9) * step(abs(q), .16);
    vec3 tone = t < .22 ? vec3(.30, .70, .64) : t < .42 ? vec3(.56, .45, .82) : t < .62 ? vec3(.90, .58, .72) : t < .82 ? vec3(.93, .78, .40) : vec3(.38, .62, .88), cap = s < .5 ? vec3(.30, .44, .82) : vec3(.45, .70, .40); float dim = .50 - .19 * f; tone = mix(tone * tone * .86, air, dim); cap = mix(cap * cap * .9, air, dim);
    float gate = step(.55, t) * step(length(vec2(q, max(y - tall * .15, 0.) / unit)), .24); tone *= .95 + .08 * woodNoise(vec2(q * 3. + s * 9., y * 160.)); tone = mix(tone, tone * .70, gate) * mix(1., .86, smoothstep(.40, .47, abs(q)));
    c = mix(c, tone, step(abs(q), wide) * step(y, tall)); c = mix(c, cap, top); c = mix(c, mix(vec3(.46, .33, .21), air, dim * .5), step(y, -.012));
  }
  return mix(c, vec3(.44, .29, .17), smoothstep(-.005, -.03, h));
}`;
