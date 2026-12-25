/**
 * How the card of the Pitch bends and folds. The same steps exist twice: in the shader for every point of the card, and here
 * for the few places where something sits on it (eyes, goal, arms). The numbers of the folds are those of art/cast/pitch.py.
 *
 * A pose of the card is ten numbers:
 *   left right low high   the four parts that fold behind him, in radians. PI lies flat on the back
 *   lean curl twist       he bends over his whole height (above 0 forward), across his width (above 0 the sides come forward), and like a wrung cloth
 *   earL earR             the two upper corners, folded like the corner of a page
 *   dent                  the middle gives way, and the paper gets waves
 */
export const CARD = ["left", "right", "low", "high", "lean", "curl", "twist", "earL", "earR", "dent"] as const;
export type CardPart = (typeof CARD)[number];
export const HIGH = 6, FOLD_X = 1.8, FOLD_LOW = 2.6, FOLD_HIGH = 5.3, EAR = 5.9;
/** Width of a fold in metres. */
const SOFT = 0.2;

export const PAPER = /* glsl */ `
uniform vec4 uFold, uBend, uEar, uLump;
/** Turns everything beyond s = 0 back around the fold. s runs away from the fold, z out of the paper. more: room for what is folded in there already. */
vec2 crease(float s, float z, float a, float more) {
  if (abs(a) < .002 || s <= -.1) return vec2(s, z);
  float w = ${SOFT.toFixed(2)}, k = clamp((s + .1) / w, 0., 1.) * a, r = w / a, beyond = max(s - .1, 0.);
  return vec2(-.1 + r * sin(k) + beyond * cos(k) + z * sin(k), -r * (1. - cos(k)) - beyond * sin(k) + z * cos(k) - more * k);
}
vec3 paperAt(vec3 p) {
  vec3 o = p;
  // A swallowed ball travels behind the paper. The paper has waves, and more of them the older he gets.
  p.z += uLump.z * exp(-dot(o.xy - uLump.xy, o.xy - uLump.xy) * 1.5);
  p.z += uEar.z * (sin(o.x * 2.3 + o.y * 1.1 + 1.) * sin(o.y * 1.9 - o.x * .7) * .5 + sin(o.x * 5.1 - o.y * 3.7) * .16) - uEar.w * exp(-(o.x * o.x * .16 + (o.y - 3.4) * (o.y - 3.4) * .3));
  for (int i = 0; i < 2; i++) {
    float side = i == 0 ? 1. : -1., a = i == 0 ? uEar.x : uEar.y; vec2 d = vec2(side * .62, .785), across = vec2(-d.y, d.x);
    float s = dot(p.xy, d) - ${EAR.toFixed(2)}; vec2 c = crease(s, p.z, -a, 0.); p = vec3((c.x + ${EAR.toFixed(2)}) * d + dot(p.xy, across) * across, c.y);
  }
  vec2 c = crease(-p.x - ${FOLD_X}, p.z, uFold.x, .035); if (p.x < 0.) { p.x = -c.x - ${FOLD_X}; p.z = c.y; }
  c = crease(p.x - ${FOLD_X}, p.z, uFold.y, .035 + .07 * uFold.x / 3.14); if (o.x > 0.) { p.x = c.x + ${FOLD_X}; p.z = c.y; }
  float stack = .035 + .15 * max(uFold.x, uFold.y) / 3.14;
  if (o.y < 3.9) { c = crease(${FOLD_LOW} - p.y, p.z, uFold.z, stack); p.y = ${FOLD_LOW} - c.x; p.z = c.y; }
  else { c = crease(p.y - ${FOLD_HIGH}, p.z, uFold.w, stack); p.y = c.x + ${FOLD_HIGH}; p.z = c.y; }
  if (abs(uBend.y) > .0005) { float r = 1. / uBend.y, t = p.x * uBend.y; p.x = (r - p.z) * sin(t); p.z = r - (r - p.z) * cos(t); }
  if (abs(uBend.x) > .0005) { float r = 1. / uBend.x, t = p.y * uBend.x; p.y = (r - p.z) * sin(t); p.z = r - (r - p.z) * cos(t); }
  float t = uBend.z * p.y; p.xz = mat2(cos(t), -sin(t), sin(t), cos(t)) * p.xz;
  return p;
}`;

const fold = [0, 0];
function crease(s: number, z: number, a: number, more: number): void {
  if (Math.abs(a) < 0.002 || s <= -0.1) { fold[0] = s; fold[1] = z; return; }
  const k = Math.min(1, Math.max(0, (s + 0.1) / SOFT)) * a, r = SOFT / a, beyond = Math.max(s - 0.1, 0);
  fold[0] = -0.1 + r * Math.sin(k) + beyond * Math.cos(k) + z * Math.sin(k); fold[1] = -r * (1 - Math.cos(k)) - beyond * Math.sin(k) + z * Math.cos(k) - more * k;
}
/** Where a point of the flat card lies in a pose. c: the numbers of CARD, waves: uEar.z, lump: x, y and height of the swallowed ball. */
export function paperAt(out: number[], ox: number, oy: number, oz: number, c: Float32Array, waves: number, lump: Float32Array): void {
  let x = ox, y = oy, z = oz + lump[2] * Math.exp(-((ox - lump[0]) ** 2 + (oy - lump[1]) ** 2) * 1.5);
  z += waves * (Math.sin(ox * 2.3 + oy * 1.1 + 1) * Math.sin(oy * 1.9 - ox * 0.7) * 0.5 + Math.sin(ox * 5.1 - oy * 3.7) * 0.16) - c[9] * Math.exp(-(ox * ox * 0.16 + (oy - 3.4) ** 2 * 0.3));
  for (let i = 0; i < 2; i++) { const dx = i ? -0.62 : 0.62, dy = 0.785, t = -x * dy + y * dx; crease(x * dx + y * dy - EAR, z, -c[7 + i], 0); x = (fold[0] + EAR) * dx - t * dy; y = (fold[0] + EAR) * dy + t * dx; z = fold[1]; }
  if (x < 0) { crease(-x - FOLD_X, z, c[0], 0.035); x = -fold[0] - FOLD_X; z = fold[1]; } if (ox > 0) { crease(x - FOLD_X, z, c[1], 0.035 + (0.07 * c[0]) / 3.14); x = fold[0] + FOLD_X; z = fold[1]; }
  const stack = 0.035 + (0.15 * Math.max(c[0], c[1])) / 3.14;
  if (oy < 3.9) { crease(FOLD_LOW - y, z, c[2], stack); y = FOLD_LOW - fold[0]; z = fold[1]; } else { crease(y - FOLD_HIGH, z, c[3], stack); y = fold[0] + FOLD_HIGH; z = fold[1]; }
  if (Math.abs(c[5]) > 0.0005) { const r = 1 / c[5], t = x * c[5]; x = (r - z) * Math.sin(t); z = r - (r - z) * Math.cos(t); }
  if (Math.abs(c[4]) > 0.0005) { const r = 1 / c[4], t = y * c[4]; y = (r - z) * Math.sin(t); z = r - (r - z) * Math.cos(t); }
  const t = c[6] * y, s = Math.sin(t), k = Math.cos(t); out[0] = k * x + s * z; out[1] = y; out[2] = -s * x + k * z;
}
