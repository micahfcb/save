import { PRINT } from "../../worlds/racetrack/print.ts";
/** Metal-flake paint, chrome, rubber and checks for a figure of the cast. The same evening lies in it as in the boss, but the colors come from the world where he is. */
import { STUFF } from "./shape.ts";

export const VHEAD = "varying vec4 vRest;", VMAIN = "vRest = vec4(position, aPart.z);";
export const FHEAD = /* glsl */ `${PRINT} varying vec4 vRest;
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }`;
export const COLOR = /* glsl */ `int stuff = int(vRest.w + .5); if (vEye.w > .5) stuff = 0;
  if (stuff == ${STUFF.flake}) { gloss = .5; base *= .82; } else if (stuff == ${STUFF.chrome}) gloss = .8; else if (stuff == ${STUFF.rubber}) gloss = .10;
  else if (stuff == ${STUFF.check}) { vec2 q = vec2(atan(vRest.x, -vRest.z) * 5.2, vRest.y * 16.), w = fwidth(q) * .7 + 1e-4, a = clamp((abs(fract(q - .5) - .5) - .25) / w + .5, 0., 1.); base = mix(vec3(.05, .04, .07), base, mix(abs(a.x - a.y), .5, clamp(max(w.x, w.y) - .6, 0., 1.))); }`;
export const END = /* glsl */ `if (stuff == ${STUFF.flake}) {
    // Small flakes flash when he turns, and a clear coat lies over them.
    float g = hash13(floor(vRest.xyz * 110.)), h = hash13(floor(vRest.xyz * 110.) + 7.), close = 1. - smoothstep(.004, .016, length(fwidth(vRest.xyz))); vec3 tilt = normalize(nn + (vec3(g, h, fract(g * 7.7)) - .5) * .9);
    col += (base * 2. + .2) * pow(max(dot(reflect(-v, tilt), normalize(uKey + vec3(0., .25, 0.))), 0.), 14.) * close * .32; col += skyMirror(reflect(-v, nn), .12) * (.04 + .5 * pow(1. - max(dot(nn, v), 0.), 4.));
  } else if (stuff == ${STUFF.chrome}) col = base * (skyMirror(reflect(-v, nn), .15) * 1.1 + col * .35);
  if (vEye.w < .5) col = rally(col, base, nn, v, vRest.xyz * 1.8, float(stuff == ${STUFF.chrome} || stuff == ${STUFF.flake}));`;
