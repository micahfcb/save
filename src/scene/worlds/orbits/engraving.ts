/** Fine cuts in the brass and enamel. Widths are in the surface's own units. */
export const ENGRAVING = /* glsl */ `
float groove(float d, float wide, float px) { return 1. - smoothstep(wide, wide + px, abs(d)); }
float graduation(float angle, float count, float r, float width, float px) {
  float q = (fract(angle * count / 6.283185 + .5) - .5) * r * 6.283185 / count;
  return groove(q, width, px);
}
`;
