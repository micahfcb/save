/** Chalk on a figure of the cast: dark board inside, forms rubbed in strokes, and a thick white line around everything. So he reads on dark and on light worlds. */
import { STUFF } from "./shape.ts";

/** Also for the wind of his power. d: place on the drawing in metres, pixel: size of a pixel there. */
export const CHALK = /* glsl */ `
float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float soft21(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y); }
/** The pores of the board, never finer than two pixels, so that nothing flickers. */
float pores(vec2 q, float pixel) { float s = max(.012, pixel * 1.9); return soft21(q / s) * .62 + soft21(q / (s * 2.7) + 7.) * .38; }
/** Strokes of the hand, each with its own pressure. */
float strokes(vec2 d, float turn, float many) { float y = d.y * many, lane = y + (soft21(vec2(d.x * 3. + turn * 3.7, y * .21)) - .5) * 1.8, no = floor(lane), mid = 1. - abs(fract(lane) - .5) * 2., push = hash21(vec2(no, turn)) * .45 + soft21(vec2(d.x * 6. + no * 5.3, no)) * .55; return clamp(smoothstep(0., .62, mid) * (.42 + .85 * push), 0., 1.); }`;
export const VHEAD = "varying vec4 vRest; varying float vBad;", VMAIN = "vRest = vec4(position, aPart.z); vBad = mod(floor(look2.w / 2.), 2.); if (abs(aPart.z - 6.) > .5) gloss = .05;";
export const COLOR = /* glsl */ `float line_ = 0.;
  if (vRest.w < 7.5 && vEye.w < .5) {
    int stuff = int(vRest.w + .5); vec3 r = vRest.xyz, board = mix(vec3(.020, .036, .034), vec3(.045, .028, .075), vBad), white = vec3(.93, .91, .84), ink = vTint; float pixel = length(fwidth(r)) * .7, ndv0 = abs(dot(nn, v)), turn = floor(uTime * 3.);
    vec2 d = vec2(r.x * .62 + r.y * .72 + r.z * .3, r.y * .66 - r.x * .60 + r.z * .45); float g = pores(vec2(d.x * 1.3 + r.z, d.y), pixel), many = clamp(.20 / max(pixel, .002), 8., 17.), streak = strokes(d, turn, many), tooth = g * .45 + streak * .55, cover = .55, edge = min(.12 + pixel * 8., .25);
    if (stuff == ${STUFF.bag}) { float a = atan(r.x, r.z), s = abs(fract(a * 1.273 + .5) - .5) * 2., w = min(fwidth(s), .4), stripe = abs(a) > 3. ? 1. : smoothstep(.42 - w, .42 + w, s); ink = mix(white, vTint, stripe); cover = mix(.24, .90, stripe); float seam = abs(s - .42); line_ = max(line_, (1. - smoothstep(.05, .05 + w, seam)) * .9); }
    else if (stuff == ${STUFF.jaw}) cover = .42 + .25 * nn.y;
    else if (stuff == ${STUFF.wheel}) cover = .22;
    else if (stuff == ${STUFF.hose}) { float s = abs(fract(r.y * 14.) - .5) * 2., w = min(fwidth(r.y * 14.) * 2., .5); ink = white; cover = mix(.04, 1., smoothstep(.5 - w, .5 + w, s)); }
    else if (stuff == ${STUFF.cord}) { float s = step(.5, fract(r.y * 7.)); ink = mix(vTint, white, s); cover = .95; }
    else if (stuff == ${STUFF.cloth}) cover = .62;
    else if (stuff == ${STUFF.solid}) { cover = 1.15; board = ink * .55; }
    float on = smoothstep(1. - cover - edge, 1. - cover + edge, tooth * .86 + .07); base = mix(board, ink, on) + ink * (1. - on) * cover * .10 * soft21(d * 9.);
    // The outline: where the form turns away from the eye.
    if (stuff != ${STUFF.solid} && stuff != ${STUFF.cloth}) { float wide = stuff == ${STUFF.hose} || stuff == ${STUFF.cord} ? .52 : .40, w = .10 + fwidth(ndv0); line_ = max(line_, 1. - smoothstep(wide - w, wide + w * .4, ndv0 + (g - .5) * .18)); }
    base = mix(base, white, line_ * smoothstep(.10, .34, g + .16)); base = mix(base, mix(base, vec3(.11, .075, .22), .55), vBad * line_); gloss = .04;
  }`;
/** Chalk is flat: the light changes it only a little. */
export const END = /* glsl */ `if (vEye.w < .5) { vec3 flat_ = uKeyColor * (.40 + .40 * max(dot(nn, uKey), 0.)) + mix(uFillDown, uFillUp, nn.y * .5 + .5) * .75 + uFront * .35 + vWarm * .4; col = mix(col, base * flat_, .82) + base * glow; }`;
