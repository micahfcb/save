/** Wax on paper. Drawings are painted on white: how far a place is from white says how hard the crayon was pressed there. */
export const WAX = /* glsl */ `
/** Meters that the picture of the grain covers on paper. */
#define TOOTH 1.9
/** rgb: linear color of the wax, a: how much of the paper it covers. raw: the drawing. tooth: how deep the paper is here, evenly spread. far: 0 near, 1 where the grain is smaller than a pixel. */
vec4 waxOn(vec3 raw, float tooth, float far) {
  float press = 1. - min(raw.r, min(raw.g, raw.b)); if (press < .02) return vec4(1., 1., 1., 0.);
  // Full color sits on the high places of the paper, and the deep ones stay white. Far away both mix to what was painted.
  vec3 full = 1. - (1. - raw) / press * .94, hue = mix(full, raw, .12 + .35 * press); hue *= hue;
  float soft = mix(.09, .55, far); return vec4(hue, smoothstep(-soft, soft, press * 1.22 - tooth - .03) * smoothstep(.02, .10, press) * .98);
}`;
