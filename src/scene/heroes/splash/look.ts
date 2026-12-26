/** Glossy vinyl for a figure of the cast. Its reflections take the colors of the world where he is. */
import { STUFF } from "./shape.ts";

export const VHEAD = "varying float vStuff;", VMAIN = "vStuff = aPart.z;", FHEAD = "varying float vStuff;";
export const COLOR = /* glsl */ `int stuff = int(vStuff + .5); if (vEye.w > .5) stuff = 0; if (stuff == ${STUFF.vinyl}) gloss = .62; else if (stuff == ${STUFF.rubber}) gloss = .2;`;
export const END = /* glsl */ `if (stuff == ${STUFF.vinyl}) { float rim = pow(1. - max(dot(nn, v), 0.), 3.); col += skyMirror(reflect(-v, nn), .08) * (.05 + .45 * rim) + base * uKeyColor * (max(dot(-nn, uKey) + .25, 0.) * .28 + rim * .12) + uKeyColor * pow(max(dot(nn, normalize(uKey + v)), 0.), 160.) * 1.1; }`;
