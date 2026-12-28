/** What paper and tissue look like. One small picture of wrinkles, drawn once, and everything else is worked out in the shader. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from "three";

const SIDE = 256;
/** rg: how a sheet leans where it was crumpled once. b: fibers. a: the wrinkles themselves, bright on their edge. It repeats without a seam. */
export function drawWrinkles(even: number): DataTexture {
  let s = 71; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const at = Array.from({ length: 46 }, () => [roll() * SIDE, roll() * SIDE, (roll() - 0.5) * 1.7, (roll() - 0.5) * 1.7]), data = new Uint8Array(SIDE * SIDE * 4), grain = new Float32Array(SIDE * SIDE);
  // Fibers: short strokes in all directions.
  for (let i = 0; i < 1500; i++) { let x = roll() * SIDE, y = roll() * SIDE; const a = roll() * 6.3, c = Math.cos(a), n = Math.sin(a), k = roll() - 0.45, l = 5 + roll() * 12; for (let j = 0; j < l; j++) { grain[((y | 0) & 255) * SIDE + ((x | 0) & 255)] += k * 0.5; x += c; y += n; } }
  for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
    let a = 1e9, b = 1e9, n = 0; for (let i = 0; i < at.length; i++) { let dx = Math.abs(x - at[i][0]), dy = Math.abs(y - at[i][1]); if (dx > 128) dx = SIDE - dx; if (dy > 128) dy = SIDE - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; n = i; } else if (d < b) b = d; }
    const edge = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 5), o = (y * SIDE + x) * 4; data[o] = 128 + at[n][2] * 70; data[o + 1] = 128 + at[n][3] * 70; data[o + 2] = Math.max(0, Math.min(255, 128 + grain[y * SIDE + x] * 70)); data[o + 3] = edge * edge * 255;
  }
  const t = new DataTexture(data, SIDE, SIDE, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = even; t.needsUpdate = true; return t;
}
/** `sheet`: a color becomes paper: fibers, and light that comes through from behind. `strips`: stripes with an edge as wide as a pixel. */
export const PAPER = /* glsl */ `
uniform sampler2D uWrinkles;
float paperHash(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 437.55); }
float strips(float x, float w) { float f = abs(fract(x) - .5), e = max(fwidth(x), .001) * .8; return smoothstep(w * .5 - e, w * .5 + e, f); }
vec3 sheet(vec3 c, vec3 p, vec3 n, float grain) { float back = max(-dot(n, uKey), 0.); return c * (.94 + .12 * grain) * (shadeLight(p, n) + uKeyColor * back * .30); }`;
