/**
 * The stuff of Blanket Valley: thick fleece with curls, cotton, cord, star buttons. The world, Tricky Tops, the hero and the pillows use the same picture of the curls and the same light on them.
 * Nothing is downloaded: the curls are computed once.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4, RepeatWrapping, RGBAFormat } from "three";
import type { V3 } from "../../../contract.ts";
import { Sewing, dye, type P2, type Style } from "../felt/shape.ts";

/** Red and green: how the curls lean. Blue: how high they are. Alpha: soft large clouds, so that no two places are alike. It repeats. */
export function drawFleece(size: 128 | 256 | 512): DataTexture {
  const n = size, cells = 22, data = new Uint8Array(n * n * 4), high = new Float32Array(n * n), dots: number[] = []; let seed = 77; const roll = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, wrap = (i: number, m: number) => ((i % m) + m) % m;
  for (let i = 0; i < cells * cells; i++) dots.push(roll(), roll(), 0.65 + 0.35 * roll());
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    // Curls are round clumps. The place is bent a little first, so that they do not look like cells.
    const u = (x / n) * Math.PI * 2, v = (y / n) * Math.PI * 2, px = (x / n) * cells + 0.35 * Math.sin(v * 5 + 2 * Math.sin(u * 3)), py = (y / n) * cells + 0.35 * Math.sin(u * 5 + 2 * Math.cos(v * 4)), cx = Math.floor(px), cy = Math.floor(py); let top = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const k = (wrap(cy + j, cells) * cells + wrap(cx + i, cells)) * 3, dx = cx + i + dots[k] - px, dy = cy + j + dots[k + 1] - py, d = Math.hypot(dx, dy), h = Math.max(0, 1 - (d / 0.95) ** 2) * dots[k + 2];
      // A small swirl in every curl.
      top = Math.max(top, h * (0.86 + 0.14 * Math.sin(d * 13 + Math.atan2(dy, dx) * 2)));
    }
    high[y * n + x] = top;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const at = (i: number, j: number) => high[wrap(y + j, n) * n + wrap(x + i, n)], k = (y * n + x) * 4, s = n / 256 * 330, u = (x / n) * Math.PI * 2, v = (y / n) * Math.PI * 2, cloud = 0.5 + 0.2 * Math.sin(u + 1.4 * Math.sin(v)) + 0.17 * Math.sin(v * 2 + 1.7 * Math.sin(u * 2)) + 0.1 * Math.sin(u * 3 + v * 2);
    data[k] = Math.max(0, Math.min(255, 128 + (at(-1, 0) - at(1, 0)) * s)); data[k + 1] = Math.max(0, Math.min(255, 128 + (at(0, -1) - at(0, 1)) * s)); data[k + 2] = at(0, 0) * 255; data[k + 3] = Math.max(0, Math.min(1, cloud)) * 255;
  }
  const t = new DataTexture(data, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
/** Meters that one picture of the curls covers. */
export const CURLS = 1.5;

/**
 * What a surface is made of. Its place on the cloth (`aMeter`) is in meters, if nothing else is said.
 * FLEECE: `extra` 1 is a rolled hem that shines a little. COTTON: `extra` 1 stripes, 2 dots. BUTTON: a star button, its place is told from its middle, -1 to 1. CORD: twisted yarn, x along it. PUFF: loose cotton.
 * EGG: spots. ROLL: the end of a rolled blanket, its place is the angle in turns and the radius. LAMP: shines, `extra` how bright. POUF: fleece that swings, `extra` is its number.
 */
export const FLEECE = 0, COTTON = 1, BUTTON = 2, CORD = 3, PUFF = 4, EGG = 5, ROLL = 6, LAMP = 7, POUF = 8;
/** Colors and light of the cloth. Needs `SHADE` and `uniform sampler2D uCurls`. `cloth` changes n, and gives the color. `sheen`: light that hangs in the hairs at the edge of a soft thing. */
export const CLOTH = /* glsl */ `
vec3 leanOn(vec3 n, vec2 s) { vec3 t = normalize(cross(vec3(.02, 1., .013), n)), u = cross(n, t); return normalize(n + t * s.x + u * s.y); }
/** One look at the curls: the leaning in xy, the height in z, the clouds in w. */
vec4 curls(vec2 m) { vec4 c = texture2D(uCurls, m / ${CURLS.toFixed(2)}); return vec4((c.xy - .5) * 2., c.z, c.w); }
vec3 fleece(vec3 dyed, vec4 c, inout vec3 n, float thick) { n = leanOn(n, c.xy * thick); return dyed * mix(.52, 1.16, smoothstep(.05, .85, c.z)) * (.86 + .28 * c.w); }
vec3 sheen(vec3 color, vec3 n, vec3 v, vec3 p) { float e = 1. - max(dot(n, v), 0.); e *= e; return (color * .75 + .10) * e * (.35 * uFillUp + .55 * uRimColor * clamp(dot(n, uKey) * .6 + .55, 0., 1.)); }
/** Woven cotton: fine threads near by, stripes or dots. */
vec3 cotton(vec3 dyed, vec2 m, float kind, vec4 c) {
  vec2 w = fwidth(m); float far = 1. - smoothstep(.006, .02, max(w.x, w.y)); vec3 a = dyed * (.93 + .12 * c.w) * (1. - .10 * far * (.5 + .5 * sin(m.x * 260.)) - .10 * far * (.5 + .5 * sin(m.y * 260.)));
  if (kind > 1.5) { vec2 q = fract(m * 3.4 + vec2(0., .5 * step(1., mod(m.x * 3.4, 2.)))) - .5; float px = max(w.x, w.y) * 3.4; a = mix(a, vec3(.93, .88, .78), 1. - smoothstep(.20 - px, .20 + px, length(q))); }
  else if (kind > .5) { float x = abs(fract(m.x * 2.6) - .5), px = w.x * 2.6; a = mix(a, vec3(.93, .88, .78), smoothstep(.24 - px, .24 + px, x)); float thin = 1. - smoothstep(.02, .02 + px, abs(x - .17)); a = mix(a, vec3(.93, .88, .78), thin * .8); }
  return a;
}
/** A star with round points. Below 0 is inside. */
float starAt(vec2 p, float r) { float a = atan(p.x, p.y), k = 6.28319 / 5.; a = abs(mod(a + k * .5, k) - k * .5); vec2 q = length(p) * vec2(cos(a), sin(a)); return dot(q - vec2(r, 0.), normalize(vec2(.62, 1.))) - .02; }`;

export const id = () => new Matrix4();
export const put = (x: number, y: number, z: number, turn = 0, lean = 0, roll = 0) => new Matrix4().makeRotationY(turn).multiply(new Matrix4().makeRotationX(lean)).multiply(new Matrix4().makeRotationZ(roll)).setPosition(x, y, z);
export const of = (is: number, color: string | readonly number[], extra = 0): Style => ({ is, dye: typeof color === "string" ? dye(color) : color, extra });
/** A soft ball out of six pieces of cloth, so that the curls are nowhere pulled long. `at` moves a point of the ball of size 1. */
export function ball(on: Sewing, n: number, style: Style, r: V3, at: V3 = [0, 0, 0], change?: (p: V3) => V3): void {
  const big = (r[0] + r[1] + r[2]) / 3;
  for (let f = 0; f < 6; f++) {
    const a = f >> 1, s = f % 2 ? -1 : 1, b = (a + 1) % 3, c = (a + 2) % 3;
    on.surface(n, n, (u, v) => {
      const x = Math.tan((u - 0.5) * Math.PI / 2), y = Math.tan((v - 0.5) * Math.PI / 2), d = Math.hypot(1, x, y), p: V3 = [0, 0, 0]; p[a] = s / d; p[b] = x / d; p[c] = y / d;
      const q = change ? change(p) : p; return { p: [q[0] * r[0] + at[0], q[1] * r[1] + at[1], q[2] * r[2] + at[2]], m: [(u - 0.5) * big * 1.57 + f * 0.37, (v - 0.5) * big * 1.57 + f * 0.61] };
    }, style, at);
  }
}
/** A stuffed pillow, flat on y. `w`, `d`: half its sides. Its corners stick out like ears. */
export function pillow(on: Sewing, n: number, style: Style, w: number, d: number, h: number): void {
  for (const f of [1, -1]) on.surface(n, n, (u, v) => {
    const x = u * 2 - 1, z = v * 2 - 1, ear = 1 - 0.13 * (1 - x * x) * z * z, ear2 = 1 - 0.13 * (1 - z * z) * x * x, fat = Math.sqrt(Math.max(0, (1 - x ** 4) * (1 - z ** 4)));
    return { p: [x * w * ear2, f * h * fat * (1 + 0.05 * Math.sin(x * 5 + z * 3)), z * d * ear], m: [x * w, z * d] };
  }, style);
}
/** The seam around it. */
export function piping(on: Sewing, n: number, style: Style, w: number, d: number, r: number): void {
  const line: V3[] = [], side = (k: number) => (k / n) * 2 - 1; for (let s = 0; s < 4; s++) for (let i = 0; i < n; i++) { const x = side(i), e = 1 - 0.13 * (1 - x * x); line.push(s === 0 ? [x * w, 0, -d * e] : s === 1 ? [w * e, 0, x * d] : s === 2 ? [-x * w, 0, d * e] : [-w * e, 0, -x * d]); }
  on.tube(line, r, 5, style, true);
}
/** A star button, flat on y, with a thick round edge. */
export function button(on: Sewing, at: Matrix4, r: number, style: Style, fine: boolean): void {
  const n = fine ? 30 : 20, edge = (a: number) => { const k = Math.PI * 2 / 5, q = Math.abs(((a + k / 2) % k + k) % k - k / 2) / (k / 2); return 1 - 0.40 * (1 - (1 - q) ** 1.5); };
  on.place(at, false).surface(n, fine ? 4 : 3, (u, v) => { const a = u * Math.PI * 2, e = edge(a), q = Math.min(1, v * 1.15), y = v < 0.87 ? 0.34 + 0.05 * q : 0; return { p: [Math.sin(a) * e * r * q, y * r, Math.cos(a) * e * r * q], m: [Math.sin(a) * e * q, Math.cos(a) * e * q] }; }, style, [0, -r, 0]);
}
export type Line = readonly P2[];
