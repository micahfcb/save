/** The surface of slate, chalk, wood and sponge as one small picture that repeats. It is worked out while the world loads. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from "three";

const SIDE = 512;
/** Adds smooth noise that closes at the edges, `much` of it. `fx`, `fy`: bumps per picture. It goes row by row, because this runs while a world loads, also on slow tablets. */
function noise(to: Float64Array, fx: number, fy: number, seed: number, much: number, fold = false): void {
  let s = seed; const grid = new Float32Array(fx * fy), one = new Int32Array(SIDE), two = new Int32Array(SIDE), mix = new Float64Array(SIDE);
  for (let i = 0; i < grid.length; i++) { s = (s * 16807) % 2147483647; grid[i] = s / 2147483647; }
  for (let x = 0; x < SIDE; x++) { const u = x / SIDE * fx, i = Math.floor(u), a = u - i; one[x] = i % fx; two[x] = (i + 1) % fx; mix[x] = a * a * (3 - 2 * a); }
  for (let y = 0, o = 0; y < SIDE; y++) {
    const v = y / SIDE * fy, j = Math.floor(v), b = v - j, q = b * b * (3 - 2 * b), up = (j % fy) * fx, down = ((j + 1) % fy) * fx;
    for (let x = 0; x < SIDE; x++, o++) { const i = one[x], k = two[x], p = mix[x], h = (grid[up + i] * (1 - p) + grid[up + k] * p) * (1 - q) + (grid[down + i] * (1 - p) + grid[down + k] * p) * q; to[o] += (fold ? Math.abs(h - 0.5) : h) * much; }
  }
}
const BINS = 4096;
/** Spreads the values so that each one from 0 to 1 is equally common. Then a stroke pressed to 0.3 covers 30 % of the slate. */
function even(list: Float64Array): Float32Array {
  let low = Infinity, high = -Infinity; for (let i = 0; i < list.length; i++) { const v = list[i]; if (v < low) low = v; if (v > high) high = v; }
  const k = (BINS - 1) / (high - low), count = new Float64Array(BINS); for (let i = 0; i < list.length; i++) count[((list[i] - low) * k) | 0]++;
  let sum = 0; for (let i = 0; i < BINS; i++) { const n = count[i]; count[i] = (sum + n / 2) / list.length; sum += n; }
  const out = new Float32Array(list.length); for (let i = 0; i < out.length; i++) out[i] = count[((list[i] - low) * k) | 0]; return out;
}

/** r: the tooth of the slate, where chalk catches first. g: soft clouds and fine scratches. b: grain of wood along x. a: pores of a sponge. */
export function drawGrain(smooth: number): DataTexture {
  const all = SIDE * SIDE, tooth = new Float64Array(all), cloud = new Float64Array(all), wood = new Float64Array(all), pores = new Float64Array(all);
  noise(tooth, 170, 170, 11, 0.9); noise(tooth, 96, 128, 23, 0.8); noise(tooth, 40, 44, 37, 0.5); noise(tooth, 256, 256, 41, 0.7); noise(cloud, 4, 4, 5, 1); noise(cloud, 9, 9, 7, 0.6); noise(cloud, 23, 23, 9, 0.35);
  noise(wood, 3, 90, 13, 0.8); noise(wood, 6, 210, 17, 0.5); noise(wood, 2, 24, 19, 0.7); noise(pores, 38, 38, 29, 1, true); noise(pores, 80, 80, 31, 0.6, true); noise(pores, 17, 17, 43, 0.5, true);
  let s = 77; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, soft = even(cloud);
  // Scratches of years: long, thin, nearly straight.
  for (let k = 0; k < 90; k++) { let x = roll() * SIDE, y = roll() * SIDE, a = roll() * 6.28; const long = 40 + roll() * 220, deep = 0.06 + roll() * 0.16; for (let i = 0; i < long; i++) { a += (roll() - 0.5) * 0.02; x += Math.cos(a); y += Math.sin(a); const at = (((Math.floor(y) % SIDE) + SIDE) % SIDE) * SIDE + ((Math.floor(x) % SIDE) + SIDE) % SIDE; soft[at] = Math.min(1, soft[at] + deep); } }
  const data = new Uint8Array(all * 4), sheets = [even(tooth), soft, even(wood), even(pores)]; for (let i = 0; i < all; i++) for (let k = 0; k < 4; k++) data[i * 4 + k] = sheets[k][i] * 255;
  const out = new DataTexture(data, SIDE, SIDE, RGBAFormat); out.wrapS = out.wrapT = RepeatWrapping; out.magFilter = LinearFilter; out.minFilter = LinearMipmapLinearFilter; out.generateMipmaps = true; out.anisotropy = smooth; out.needsUpdate = true; return out;
}
/** Meters that the picture covers on slate. */
export const TOOTH = 2.6;

/** How chalk lies on slate. A drawing is painted on black: its brightness says how hard the chalk was pressed, its hue is the color of the chalk. Below `FILM` it is no stroke, but dust that a sponge left behind. */
export const CHALK = /* glsl */ `
#define FILM .30
/** rgb: color of the chalk, a: how much of the place it covers. raw: the drawing. tooth: height of the slate, evenly spread. far: 0 near, 1 where the grain is smaller than a pixel. */
vec4 chalkOn(vec3 raw, float tooth, float far) {
  float press = max(raw.r, max(raw.g, raw.b)); vec3 hue = raw / max(press, .02); hue *= hue;
  float film = min(press, FILM) / FILM, line = max(press - FILM, 0.) / (1. - FILM), soft = mix(.10, .62, far);
  float laid = smoothstep(-soft, soft, line * 1.16 - tooth - .02) * smoothstep(0., .04, line);
  return vec4(hue, max(film * film * .20 * (.55 + .9 * (1. - tooth)), laid * .96));
}`;
