/**
 * Laid by hand: the rows, joints and gaps of the mosaic, worked out for every pixel. There is no picture of tiles, so nothing repeats.
 * A stone knows its middle, and takes one colour from the plan there.
 */
export const TILES = /* glsl */ `
#define ROW .22
#define LEN .27
struct Stone { vec2 mid; vec2 off; vec2 size; vec2 along; float id; float row; };
float roll(vec2 q) { q = fract(q * vec2(.1031, .1130)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.x * 7.13); }
/** One stone of a row. u: place along the row in stones, n: how many until the row is closed, long: length of one in meters. Gives the place in the stone (x), half its length (y), its middle in stones (z), its number (w). */
vec4 stoneIn(float row, float u, float n, float across) {
  u += (roll(vec2(row, 7.)) - .5) * across * .35; float j = floor(u), f = u - j;
  float a = (roll(vec2(row, mod(j, n))) - .5) * .68, b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68;
  if (f < a) { j -= 1.; b = 1. + a; f += 1.; a = (roll(vec2(row, mod(j, n))) - .5) * .68; }
  else if (f > b) { j += 1.; a = b - 1.; f -= 1.; b = 1. + (roll(vec2(row, mod(j + 1., n))) - .5) * .68; }
  float mid = (a + b) * .5; return vec4(f - mid, (b - a) * .5, j + mid, roll(vec2(row * 1.7 + 3., mod(j, n) + .5)));
}
/** Rows in rings around c. They waver, as a hand lays them. */
Stone ringStone(vec2 p, vec2 c, float seed) {
  vec2 d = p - c; float r = length(d), a = atan(d.y, d.x), waver = (sin(a * 5. + seed) * .10 + sin(a * 13. + seed * 2.) * .045) * smoothstep(.5, 3., r);
  float v = max(r + waver, 0.) / ROW, k = floor(v), y = v - k - .5, mid = (k + .5) * ROW, n = max(floor(6.28319 * mid / LEN + .5), 4.), one = 6.28319 * mid / n;
  vec4 s = stoneIn(k + seed * 31., (a / 6.28319 + .5) * n, n, y); float turn = (s.z / n - .5) * 6.28319; vec2 out2 = vec2(cos(turn), sin(turn));
  return Stone(c + out2 * (mid - waver), vec2(s.x * one, y * ROW), vec2(s.y * one, ROW * .5), vec2(-d.y, d.x) / max(r, 1e-3), s.w, roll(vec2(k, seed * 9.1 + 2.)));
}
/** Straight rows, for walls and columns. m in meters. */
Stone wallStone(vec2 m, float seed) {
  float v = m.y / ROW + sin(m.x * 1.7 + seed) * .12, k = floor(v), y = v - k - .5; vec4 s = stoneIn(k + seed * 17., m.x / LEN, 4096., y);
  return Stone(vec2(s.z * LEN, (k + .5) * ROW), vec2(s.x * LEN, y * ROW), vec2(s.y * LEN, ROW * .5), vec2(1., 0.), s.w, roll(vec2(k, seed + 2.)));
}
/** How much of the pixel is stone and not joint. px: size of the pixel along the stone and across it. */
float stoneCover(Stone s, vec2 px) {
  vec2 gap = vec2(.014 + .016 * s.id, .013 + .018 * fract(s.id * 7.3)), half2 = s.size - gap, q = abs(s.off) - half2 + .022;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .022; vec2 c = clamp((half2 - abs(s.off)) / px + .5, 0., 1.);
  float near = 1. - smoothstep(-.5, .5, d / max(min(px.x, px.y), 1e-4)), mean = (half2.x / s.size.x) * (half2.y / s.size.y);
  return mix(min(near, c.x * c.y), mean, smoothstep(.35, 1., max(px.x / LEN, px.y / ROW)));
}
/** How a stone leans, and its round shoulders. x along the row, y across it. */
vec2 stoneLean(Stone s) { vec2 e = s.off / s.size; return (vec2(fract(s.id * 13.7), fract(s.id * 29.3)) - .5) * .26 + e * e * e * .85; }
/** Streaks in the glass of one stone, each its own way. */
float streaks(Stone s) { float a = s.id * 40.; vec2 d = vec2(cos(a), sin(a)); float x = dot(s.off, d) * 46. + sin(dot(s.off, d.yx) * 23. + a) * 1.2; return sin(x) * .5 + sin(x * 2.3 + a) * .3; }
`;

/** Light that the waves far above gather into a slow net. About 0 to 2, mean near 0.4. */
export const WATER = /* glsl */ `
float waterNet(vec2 p) {
  vec2 q = p * 1.25; float t = uTime * .5;
  q += .55 * sin(q.yx * 1.3 + vec2(t, t * 1.3)); q += .32 * sin(q.yx * 2.6 - vec2(t * .8, t)); float a = 1. - min(abs(sin(q.x) + sin(q.y + 1.)) * .85, 1.);
  a *= a; return a * a * a * 1.9 + a * .18;
}`;
