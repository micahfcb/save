/** Larry's winged lightning bolt and the painted finish of his touring costume. */
import { ShapeUtils, Vector2 } from "three";

export const FLASH = [
  [[-0.31, 0.13], [-0.44, -0.07], [-0.86, 0.08], [-1, 0.34]],
  [[0.32, 0.22], [1, 0.42], [0.87, 0.12], [0.48, -0.06], [0.21, -0.14]],
  [[0.25, 0.61], [-0.1, 0.55], [-0.39, -0.09], [-0.04, -0.04], [-0.21, -0.62], [0.40, 0.15], [0.04, 0.08]],
] as const;

export const flashFaces = FLASH.map((line) => ShapeUtils.triangulateShape(line.map(([x, y]) => new Vector2(x, y)), []));

export const TINTS = { gold: "#ffbb66", pearl: "#fff0d6", indigo: "#272240", violet: "#523881", rose: "#e56ca5", mint: "#6fcad2" };

export const AIRBRUSH = /* glsl */ `
vec3 tourBurst(vec2 p) {
  float d = length(p * vec2(.97, .82));
  vec3 center = mix(vec3(1., .64, .28), vec3(.84, .23, .13), smoothstep(.16, .73, d));
  vec3 edge = mix(vec3(.42, .052, .19), vec3(.10, .020, .12), smoothstep(.83, 1.27, d));
  vec3 c = mix(center, edge, smoothstep(.51, .94, d));
  float spray = exp(-length((p - vec2(-.38, .40)) * vec2(2.5, .95)) * 2.2);
  return c + vec3(.23, .13, .21) * spray;
}

vec3 prismLens(vec2 p, vec3 r) {
  float slant = p.y + .44 * p.x;
  float light = smoothstep(-.2, .48, slant + .14 * r.y);
  vec3 ink = mix(vec3(.027, .020, .13), vec3(.07, .41, .51), light);
  float stripe = exp(-pow((slant - .31 + .11 * r.x) * 5., 2.));
  float edge = exp(-pow((slant - .48) * 11., 2.));
  return ink + stripe * mix(vec3(.50, .19, .43), vec3(.16, .32, .42), smoothstep(-.5, .7, p.x)) + edge * vec3(.29, .30, .33);
}
`;
