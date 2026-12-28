/** Sunburst lacquer, chrome, enamel and satin for the touring costume. */
import { AIRBRUSH } from "../../worlds/stage/finish.ts";
import { STUFF } from "./shape.ts";

export const VHEAD = "varying vec4 vRest;", VMAIN = "vRest = vec4(position, aPart.z);";
export const FHEAD = `varying vec4 vRest;\n${AIRBRUSH}`;
export const COLOR = /* glsl */ `
  int stuff = int(vRest.w + .5);
  if (vEye.w > .5) stuff = 0;
  if (stuff == ${STUFF.burst}) {
    gloss = .61;
    base = tourBurst((vRest.xy - vec2(0., .73)) * vec2(2.8, 2.4));
    if (vRest.z < 0.) base *= vec3(.62, .38, .59);
    base = mix(base, vec3(.72, .42, .40), smoothstep(.10, .30, 1. - abs(vRest.z) / .175) * .13);
  } else if (stuff == ${STUFF.chrome}) gloss = .8;
  else if (stuff == ${STUFF.leather}) gloss = .32;
  else if (stuff == ${STUFF.hair}) gloss = .22;
  else if (stuff == ${STUFF.enamel}) gloss = .64;
  else if (stuff == ${STUFF.satin}) {
    float ink = smoothstep(.36, .96, vRest.y);
    base = mix(vec3(.13, .036, .20), base * vec3(.7, 1., 1.48), ink);
    gloss = .24;
  } else if (stuff == ${STUFF.cloth}) {
    float a = atan(vRest.x, -vRest.z) * 5., w = fwidth(a) * .7 + 1e-4;
    float gap = 1. - smoothstep(.05, .05 + w, abs(fract(a) - .5));
    float high = smoothstep(.385, .395, vRest.y);
    float black = (1. - smoothstep(.27, .27 + w, abs(fract(a) - .5))) * high;
    base = mix(base, vec3(.045, .035, .075), max(gap * .7, black));
  }`;
export const END = /* glsl */ `
  if (stuff == ${STUFF.burst} || stuff == ${STUFF.enamel}) {
    col += skyMirror(reflect(-v, nn), .13) * (.08 + .42 * pow(1. - max(dot(nn, v), 0.), 4.));
  } else if (stuff == ${STUFF.chrome}) {
    col = base * (skyMirror(reflect(-v, nn), .15) * 1.1 + col * .35 + .12);
  } else if (stuff == ${STUFF.hair} || stuff == ${STUFF.satin}) {
    float band = pow(max(1. - abs(dot(nn, normalize(uKey + v)) - .82) * 5., 0.), 2.);
    col += (base + .10) * band * .5;
  }`;
