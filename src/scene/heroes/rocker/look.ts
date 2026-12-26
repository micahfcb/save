/** Sunburst lacquer, chrome, leather, hair and piano keys for a figure of the cast. The light comes from the world where he is. */
import { STUFF } from "./shape.ts";

export const VHEAD = "varying vec4 vRest;", VMAIN = "vRest = vec4(position, aPart.z);", FHEAD = "varying vec4 vRest;";
export const COLOR = /* glsl */ `int stuff = int(vRest.w + .5); if (vEye.w > .5) stuff = 0;
  if (stuff == ${STUFF.burst}) { gloss = .5; vec2 q = vRest.xy - vec2(0., .74); float d = length(q * vec2(1.25, 1.) * vec2(1. + .35 * smoothstep(0., .4, q.y), 1.)), grain = .5 + .5 * sin(vRest.x * 95. + sin(vRest.y * 11.) * 2.); base = mix(base * vec3(1.02, 1.05, .9), base * vec3(.42, .10, .10), smoothstep(.26, .53, d)); base *= mix(.95, .88 + .2 * grain, 1. - smoothstep(.006, .02, length(fwidth(vRest.xyz)))); if (vRest.z < 0.) base *= vec3(.62, .42, .5); }
  else if (stuff == ${STUFF.chrome}) gloss = .8; else if (stuff == ${STUFF.leather}) gloss = .32; else if (stuff == ${STUFF.hair}) gloss = .22;
  else if (stuff == ${STUFF.cloth}) { float a = atan(vRest.x, -vRest.z) * 5., w = fwidth(a) * .7 + 1e-4, gap = 1. - smoothstep(.05, .05 + w, abs(fract(a) - .5)), high = smoothstep(.385, .395, vRest.y), black = (1. - smoothstep(.27, .27 + w, abs(fract(a) - .5))) * high; base = mix(base, vec3(.045, .035, .075), max(gap * .7, black)); }`;
export const END = /* glsl */ `if (stuff == ${STUFF.burst}) col += skyMirror(reflect(-v, nn), .10) * (.05 + .5 * pow(1. - max(dot(nn, v), 0.), 4.));
  else if (stuff == ${STUFF.chrome}) col = base * (skyMirror(reflect(-v, nn), .15) * 1.1 + col * .35);
  else if (stuff == ${STUFF.hair}) { float band = pow(max(1. - abs(dot(nn, normalize(uKey + v)) - .82) * 5., 0.), 2.); col += (base + .10) * band * .5; }`;
