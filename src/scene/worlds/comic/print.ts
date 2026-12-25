/**
 * How this world is printed: a few inks, dots, and black. The pictures (comic-page, comic-things) hold no colors but distances:
 * red is the black ink, green the second color, blue how dense the dots are, alpha quiet lines in a darker tone. So lines stay sharp near the eye, and one
 * picture serves every color. Drawn by art/world/ink.py.
 */
import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, RedFormat, RepeatWrapping, Vector3, type Texture } from "three";
import type { Tier } from "../../../contract.ts";
import { loadPicture } from "../../kit.ts";

/** The brightness that paper has in the picture. Clay in the light is brighter, so that people win over print. */
export const VIGNETTE = 0.2;
const TINT_DARK = [0.94, 0.98, 1.1], TINT_LIGHT = [1.04, 1, 0.95];
/** What the grade and the tone curve of shade.ts make of a color. Keep both alike. */
function seen(c: number[]): number[] {
  const l = c[0] * 0.25 + c[1] * 0.5 + c[2] * 0.25, k = Math.max(0, Math.min(1, l / 0.5)), t = k * k * (3 - 2 * k), g = c.map((v, i) => v * (TINT_DARK[i] + (TINT_LIGHT[i] - TINT_DARK[i]) * t)), top = Math.max(...g), curve = (x: number) => (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  return g.map((v) => Math.min(1, curve(v) * 0.6 + v * (curve(top) / Math.max(top, 1e-4)) * 0.4));
}
/** Ink that comes out of the grade and the tone curve as exactly this color. */
export function ink(hex: string): Vector3 {
  const goal = new Color(hex).toArray() as number[], c = [...goal];
  for (let n = 0; n < 60; n++) { const s = seen(c); for (let i = 0; i < 3; i++) c[i] = Math.max(0.0005, Math.min(8, c[i] * (0.4 + 0.6 * Math.max(goal[i], 0.0004) / Math.max(s[i], 1e-5)))); }
  return new Vector3(...c);
}
export const BLACK = "#15111f", PAPER = "#e9dfc8";
/** The inks of the things, in the order of art/world/comic.py. */
export const INKS = [PAPER, BLACK, "#e2402c", "#ffc928", "#f98a25", "#16a3a6", "#3b7fd6", "#5a48b8", "#df4f94", "#4bab50", "#aeb6c6", "#453a78", "#8f1f33"].map(ink);

/** Needs `SHADE` before it. */
export const PRINT = /* glsl */ `
/** Printed dots on a surface. p: place on it in metres. tone: 0 none, 1 full. The dots keep their place and their size on the
    surface. Where they get too small to be drawn cleanly they turn into their mean, so nothing flickers. */
float dots(vec2 p, float period, float tone) {
  vec2 q = mat2(.7986, .6018, -.6018, .7986) * p / period; float size = max(length(dFdx(q)), length(dFdy(q)));
  float edge = .5 - .25 * (cos(6.2832 * q.x) + cos(6.2832 * q.y)), wide = clamp(size * 1.1, .01, .5);
  return mix(smoothstep(-wide, wide, tone - edge), tone, smoothstep(.28, .6, size)) * smoothstep(.0, .06, tone);
}
/** Turns a distance in metres into a clean edge. */
float edgeOf(float d) { float w = max(fwidth(d) * .75, .002); return smoothstep(-w, w, d); }
`;

export type Prints = { page: Texture; things: Texture; paper: Texture; bytes: number };
export async function loadPrints(tier: Tier): Promise<Prints> {
  const small = tier === "low" ? "-s" : "", [page, things] = await Promise.all([loadPicture(`models/world/comic-page${small}.webp`, tier, false), loadPicture(`models/world/comic-things${small}.webp`, tier, false)]);
  const size = (t: Texture) => { const i = t.image as ImageBitmap; return i.width * i.height * 4 * 4 / 3; };
  return { page, things, paper: fibres(), bytes: size(page) + size(things) + 256 * 256 * 4 / 3 };
}
/** Cheap paper seen from near: short bent hairs in all directions. The tile repeats without a seam. */
function fibres(): Texture {
  const n = 256, a = new Float32Array(n * n), d = new Uint8Array(n * n); let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 1500; i++) { let x = r() * n, y = r() * n, t = r() * 6.28; const bend = (r() - 0.5) * 0.12, power = (r() - 0.45) * 0.5; for (let k = 0; k < 14 + r() * 26; k++) { a[(Math.floor(y) & 255) * n + (Math.floor(x) & 255)] += power; x += Math.cos(t); y += Math.sin(t); t += bend; } }
  for (let i = 0; i < n * n; i++) d[i] = Math.max(0, Math.min(255, 128 + a[i] * 90 + (r() - 0.5) * 26));
  const t = new DataTexture(d, n, n, RedFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.colorSpace = NoColorSpace; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
