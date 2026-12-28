/** Shared stitch profiles for the Snow Bowl textiles. Coordinates are in stitch units. */
export const WOOL = /* glsl */ `
float yarn(float dist, float width, float aa) {
  return 1. - smoothstep(width - aa, width + aa, abs(dist));
}
float stockinette(vec2 p) {
  vec2 aa = fwidth(p);
  vec2 cell = fract(p) - .5;
  float braid = abs(cell.x) - (.14 + .38 * abs(cell.y + .08));
  float loop = yarn(braid, .085, max(.025, aa.x * .48));
  return (loop - .46) * (1. - smoothstep(.24, .85, max(aa.x, aa.y)));
}
float cable(vec2 p) {
  vec2 aa = fwidth(p);
  float phase = p.y * 6.2832;
  float c = cos(phase), s = sin(phase);
  float a = yarn(p.x - .46 * s, .23, max(.02, aa.x * .5));
  float b = yarn(p.x + .46 * s, .23, max(.02, aa.x * .5));
  float crossing = mix(b * (.65 + .22 * c), a * (.65 - .22 * c), step(c, 0.));
  return max(max(a * (.64 - .23 * c), b * (.64 + .23 * c)), crossing);
}
float stitchDash(vec2 p) {
  vec2 aa = max(fwidth(p) * .6, vec2(.02));
  float seam = yarn(p.x, .21, aa.x);
  float dash = yarn(fract(p.y) - .5, .32, aa.y);
  return seam * mix(dash, .64, smoothstep(.35, .85, aa.y));
}
float woolSegment(vec2 p, vec2 a, vec2 b) {
  vec2 t = b - a;
  return length(p - a - t * clamp(dot(p - a, t) / dot(t, t), 0., 1.));
}
float felt25(vec2 p) {
  vec2 q = vec2(p.x - sign(p.x) * .46, p.y);
  float d = min(woolSegment(q, vec2(-.25, .53), vec2(.25, .53)),
                woolSegment(q, vec2(-.25, -.53), vec2(.25, -.53)));
  if (p.x < 0.) {
    d = min(d, woolSegment(q, vec2(.25, .53), vec2(.25, .19)));
    d = min(d, woolSegment(q, vec2(.25, .19), vec2(-.25, -.18)));
    d = min(d, woolSegment(q, vec2(-.25, -.18), vec2(-.25, -.53)));
  } else {
    d = min(d, woolSegment(q, vec2(-.25, .53), vec2(-.25, .03)));
    d = min(d, woolSegment(q, vec2(-.25, .03), vec2(.25, .03)));
    d = min(d, woolSegment(q, vec2(.25, .03), vec2(.25, -.53)));
  }
  return d;
}
`;
