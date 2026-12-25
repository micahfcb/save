/** Folded paper on a figure of the cast: flat facets, fibers, worn pale lines along folds and cut edges, and the sun through thin sheets. */
import { KIND } from "./shape.ts";

/** Also for the paper roll of his power. */
export const FIBER = /* glsl */ `
float hash31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float soft31(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(hash31(i), hash31(i + e.yxx), f.x), mix(hash31(i + e.xyx), hash31(i + e.yyx), f.x), f.y), mix(mix(hash31(i + e.xxy), hash31(i + e.yxy), f.x), mix(hash31(i + e.xyy), hash31(i + e.yyy), f.x), f.y), f.z); }
/** A line along an edge, never thinner than a pixel, but then paler. */
float fold_(float d, float wide, float px) { float w = max(wide, px * .75); return (1. - smoothstep(w - px * .5, w + px * .6, d)) * min(1., .30 + .70 * wide / w); }`;
export const VHEAD = "attribute vec3 aFar; varying vec3 vFar; varying vec4 vSheet;", VMAIN = "vFar = aFar; vSheet = vec4(position, aPart.z); gloss = aBones.w / 255.;", FHEAD = "varying vec3 vFar; varying vec4 vSheet;" + FIBER;
export const COLOR = /* glsl */ `
  if (vEye.w < .5) {
    float cloud = soft31(vSheet.xyz * 11.), fiber = soft31(vSheet.xyz * vec3(75., 21., 48.)), ink = step(1.5, vSheet.w); base *= (.84 + .16 * cloud + .20 * fiber) * mix(1., 1.02, ink);
    vec3 px = max(fwidth(vFar), 1e-5); float d = min(vFar.x, min(vFar.y, vFar.z)), w_ = d == vFar.x ? px.x : d == vFar.y ? px.y : px.z, crease = fold_(d, .0055, w_) * (1. - ink), dip = exp(-d * 45.) * (1. - ink);
    base = mix(base * (1. - .22 * dip), mix(base, vec3(.90, .84, .70), .62) * 1.05, crease * (.55 + .45 * cloud));
  }`;
export const END = /* glsl */ `
  if (vSheet.w > .5 && vSheet.w < 1.5) col += pow(base, vec3(.75)) * uKeyColor * (max(dot(-nn, uKey), 0.) * .85 + .10);`;
