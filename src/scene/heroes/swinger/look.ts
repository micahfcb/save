/** Rope, chipped paint, rubber and sheet metal for a figure of the cast. The same autumn lies in it as in the boss, but the light comes from the world where he is. */
import { MAPLE_INK } from "../../worlds/playground/maple.ts";
import { ARM, LEG, STUFF } from "./shape.ts";

export const VHEAD = "varying vec4 vRest;", VMAIN = "vRest = vec4(position, aPart.z);";
export const FHEAD = /* glsl */ `varying vec4 vRest;
${MAPLE_INK}
float hash13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float cloudy(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + 1.), f.x), f.y), f.z); }
/** The strands: x how deep a place lies between two of them, y the hair of it. around: a whole number of strands. */
vec2 strands(vec2 q, float around, float along) { float a = atan(q.x, q.y) / 6.2832 * around + along, w = min(fwidth(a), fwidth(fract(a) + 0.) + 1e-4), far = smoothstep(.35, .9, w), k = abs(fract(a) - .5); return vec2(mix(1. - smoothstep(.24, .5, k) * .62, .78, far), mix(hash13(vec3(floor(a), floor(vRest.y * 60.), 3.)), .5, max(far, .3))); }`;
export const COLOR = /* glsl */ `int stuff = int(vRest.w + .5); if (vEye.w > .5) stuff = 0;
  if (stuff == ${STUFF.coil} || stuff == ${STUFF.arm} || stuff == ${STUFF.leg} || stuff == ${STUFF.tail}) {
    vec2 s = stuff == ${STUFF.coil} ? strands(vRest.xz, 26., vRest.y * 22.) : stuff == ${STUFF.arm} ? strands(vec2(abs(vRest.x) - ${(ARM[0] + 0.01).toFixed(3)}, vRest.z), 4., vRest.y * 17.) : stuff == ${STUFF.leg} ? strands(vec2(abs(vRest.x) - ${LEG[0].toFixed(3)}, vRest.z), 4., vRest.y * 17.) : vec2(1. - .5 * smoothstep(.22, .5, abs(fract(vRest.x * 13. + vRest.y * 7.) - .5)), .5);
    base *= s.x * (.82 + .36 * s.y); gloss = .06;
  } else if (stuff == ${STUFF.paint}) { float worn = cloudy(vRest.xyz * 9.) * .6 + cloudy(vRest.xyz * 26.) * .4, chip = smoothstep(.72, .74, worn) * (1. - smoothstep(.008, .03, length(fwidth(vRest.xyz)))); base = mix(base * (.93 + .14 * cloudy(vRest.xyz * 5.)), base * .5, chip); gloss = .35; }
  else if (stuff == ${STUFF.maple}) { base = pressedLeaf(vEye.xy*2.-1.,base); gloss = .09; }
  else if (stuff == ${STUFF.shell}) { gloss = 1.; }
  else if (stuff == ${STUFF.rubber}) gloss = .10; else if (stuff == ${STUFF.metal}) gloss = .75;`;
export const END = /* glsl */ `if(stuff == ${STUFF.shell}) {
    vec3 ref = reflect(-v,nn);
    col += skyMirror(ref,.04)*.11 + smoothstep(.8,.9,ref.y)*vec3(.65,.5,.37);
  }
  if (stuff == ${STUFF.metal}) col = base * (skyMirror(reflect(-v, nn), .22) * .85 + col * .6 + .12);`;
