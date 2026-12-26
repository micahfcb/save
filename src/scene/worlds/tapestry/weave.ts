/**
 * How the woven castle is made. Every surface is tapestry: rows of short stitches, like grains of rice, each row half a stitch beside the one below.
 * A drawing on it goes in steps from stitch to stitch. `WEAVE` is shared by all materials of this world, and by King Stripes, who can only disappear before a banner when both are computed in the same way.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from "three";
import type { V3 } from "../../../contract.ts";
import { BANNER } from "../../../worlds/tapestry.ts";

export const n1 = (v: number) => v.toFixed(3);
const long = Math.hypot(-0.52, 0.66, 0.54);
/** A golden afternoon: the sun stands high at the left, before the figures. */
export const KEY: V3 = [-0.52 / long, 0.66 / long, 0.54 / long];
/** One stitch in meters, and how many stitches and rows the picture of the weave has. */
export const STITCH = { w: 0.125, h: 0.0625, across: 16, rows: 32 };
/** The cloth of a banner: from its upper edge down to the fringe, in meters. */
export const CLOTH = { top: BANNER.top, half: BANNER.half, long: BANNER.top - BANNER.low };

/** r: height, g and b: how the stitch leans, a: its own shade. It repeats. */
export function drawWeave(even: number): DataTexture {
  const side = 256, w = side / STITCH.across, h = side / STITCH.rows, data = new Uint8Array(side * side * 4); let s = 77; const roll = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const shade = Array.from({ length: STITCH.across * STITCH.rows }, () => roll());
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const row = Math.floor(y / h), off = row % 2 ? w / 2 : 0, col = Math.floor((x + off) / w), u = ((x + off) / w - col) * 2 - 1, v = (y / h - row) * 2 - 1, i = (y * side + x) * 4;
    // A grain: high in the middle, deep where four of them meet. Fine fibers run along it.
    const d = Math.min(1, Math.abs(u) ** 3.2 + Math.abs(v) ** 2.4), high = Math.sqrt(1 - d), fiber = Math.sin((v + u * 0.35) * 9 + shade[row * STITCH.across + (col % STITCH.across)] * 6) * 0.06;
    data[i] = 255 * Math.min(1, high * 0.94 + 0.06 + fiber); data[i + 1] = 128 + 110 * u * Math.abs(u); data[i + 2] = 128 + 110 * v; data[i + 3] = 255 * shade[row * STITCH.across + (col % STITCH.across)];
  }
  const t = new DataTexture(data, side, side, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = even; t.needsUpdate = true; return t;
}

export const WEAVE = /* glsl */ `
const vec3 ROYAL = vec3(.030, .092, .500), IVORY = vec3(.900, .850, .710), GOLD = vec3(.860, .500, .070), NIGHT = vec3(.012, .030, .180);
uniform sampler2D uWeave;
const vec2 GRAIN = vec2(${n1(STITCH.w)}, ${n1(STITCH.h)});
vec4 weaveAt(vec2 m) { return texture2D(uWeave, m / vec2(${n1(STITCH.w * STITCH.across)}, ${n1(STITCH.h * STITCH.rows)})); }
/** The middle of the stitch at this place, so that a drawing goes in steps. From far away the place itself. */
vec2 stitchAt(vec2 m, float px) { float row = floor(m.y / GRAIN.y), off = mod(row, 2.) * .5; vec2 q = vec2((floor(m.x / GRAIN.x + off) + .5 - off) * GRAIN.x, (row + .5) * GRAIN.y); return mix(q, m, smoothstep(.35, .9, px / GRAIN.y)); }
/** 0 near to 1 far: there the single stitch is not to be seen. */
float weaveFar(vec2 m) { return smoothstep(.45, 1.5, length(fwidth(m)) / GRAIN.y); }
/** Color of a cloth with this dye. t is what weaveAt gave. */
vec3 clothAt(vec3 dye, vec4 t, float far) { return dye * mix((.42 + .66 * t.r) * (.82 + .36 * t.a), .94, far); }
/** Wavy blue and white stripes with a gold thread between them. x across, y up, in meters. */
vec3 stripesAt(vec2 m, float soft) {
  float s = (m.x + .055 * sin(m.y * 2.3 + .6)) / .5, f = abs(fract(s * .5 + .25) - .5) * 2.; vec3 c = mix(IVORY, ROYAL, smoothstep(.5 - soft, .5 + soft, f)); return mix(c, GOLD, 1. - smoothstep(.045, .045 + soft, abs(f - .5)));
}
/** How far the cloth of a banner swings out, by the place on it and by its number. */
float foldAt(float x, float y, float who) { float low = 1. - y / ${n1(BANNER.top)}; return (.055 + .075 * low) * sin(x * 2.7 + who * 1.9 + uTime * 1.15 + y * .55) + .05 * low * sin(uTime * .8 + who * 2.6); }
/** The front of a banner in the light. H: the place in the world, F: out of the front, S: along it, x and y: the place on the cloth. */
vec3 bannerAt(vec3 H, vec3 F, vec3 S, float x, float y, float who, vec3 v) {
  vec2 m = vec2(x, y); float px = length(fwidth(m)), far = weaveFar(m); vec4 t = weaveAt(m); vec2 q = stitchAt(m, px); float soft = .015 + min(.4, px * 1.6);
  vec3 dye = stripesAt(q, soft); float side = abs(q.x);
  // Its border: gold, and a line of blue.
  dye = mix(dye, GOLD, smoothstep(${n1(BANNER.half - 0.16)} - px, ${n1(BANNER.half - 0.16)} + px, side)); dye = mix(dye, NIGHT, smoothstep(${n1(BANNER.half - 0.05)} - px, ${n1(BANNER.half - 0.05)} + px, side));
  float up = ${n1(BANNER.top - 0.34)}; dye = mix(dye, GOLD, smoothstep(up - px, up + px, q.y)); dye = mix(dye, ROYAL, smoothstep(up + .10 - px, up + .10 + px, q.y) * step(.5, fract(q.x * 2.)));
  float e = .05, slope = (foldAt(x + e, y, who) - foldAt(x - e, y, who)) / (2. * e); vec3 n = normalize(F - S * slope + (S * (t.g - .5) + vec3(0., 1., 0.) * (t.b - .5)) * .9 * (1. - far));
  vec3 c = clothAt(dye, t, far) * shadeLight(H, n), h = normalize(uKey + v); float shine = pow(max(dot(n, h), 0.), 18.); return c + GOLD * uKeyColor * shine * .30 * step(dye.b, .2) * step(.4, dye.r);
}
/** Gold thread: smooth lines side by side that shine by turns. */
vec3 goldAt(vec3 dye, vec3 p, vec3 n, vec3 v, float line) { vec3 h = normalize(uKey + v); float s = .5 + .5 * sin(line * 6.283), k = pow(max(dot(n, h), 0.), 14.), edge = 1. - max(dot(n, v), 0.); return dye * shadeLight(p, n) * (.58 + .42 * s) + dye * uKeyColor * (k * .9 + .22 * edge * edge) * (.4 + .6 * s); }
`;
