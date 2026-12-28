/**
 * Where the book has colour already. A small map of the ground (`uMap`) keeps every place that somebody has coloured, and one great flood at a time runs over everything, also over the hills and the sky (`uFlood`).
 * All materials of this level ask `colored(place)`: 0 white paper, 1 colour. The world writes it, everybody else reads it.
 */
import { DataTexture, LinearFilter, RedFormat, UnsignedByteType, Vector3, Vector4 } from "three";

const N = 128, /** Half of the ground that the map covers, in metres. */ HALF = 26, /** So many metres does the soft edge in the map take. */ SOFT = 3.2;
/** No flood: the ring ends before it begins. */
const NONE = -99;

export const ink = {
  uMap: { value: null as DataTexture | null },
  /** x and y: where it began on the ground (x, z). z how wide each band of its edge is. w how far it has come, in metres. */
  uFlood: { value: new Vector4(0, 0, 1.15, NONE) },
  /** x how wet its edge is, 0 to 1: bands of all paints run there. y how many bands (his colours). z 1: everything is coloured, for portraits and the museum. */
  uWet: { value: new Vector3(0, 4, 0) },
};
export const FIELD = /* glsl */ `
uniform sampler2D uMap; uniform vec4 uFlood; uniform vec3 uWet;
float inkHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float inkNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(inkHash(i), inkHash(i + vec2(1., 0.)), f.x), mix(inkHash(i + vec2(0., 1.)), inkHash(i + vec2(1., 1.)), f.x), f.y); }
/** The edge of a colour is drawn by hand: it wobbles, and a pen leaves short strokes. */
float inkEdge(vec2 p) { return (inkNoise(p * .55) - .5) * 1.5 + (inkNoise(p * 1.9) - .5) * .7 + (inkNoise(vec2(p.x + p.y, (p.x - p.y) * .18) * 5.) - .5) * .5; }
/** Metres behind the edge of the flood, below 0 before it. It climbs up what stands there. */
float floodAt(vec3 p) { return uFlood.w - length(vec2(length(p.xz - uFlood.xy), p.y * .7)); }
/** x: how much colour is here, 0 or 1 with a drawn edge. y: metres behind the flood. */
vec2 colored(vec3 p) {
  if (uWet.z > .5) return vec2(1., 99.);
  float w = inkEdge(p.xz + p.y * .6), f = floodAt(p) + w, m = -9.;
  vec2 q = p.xz / ${(HALF * 2).toFixed(1)} + .5;
  if (q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) m = (texture2D(uMap, q).r - .5) * ${SOFT.toFixed(1)} * 2. + w * .7 - p.y * .12;
  float e = max(f, m), soft = max(fwidth(e), .02);
  return vec2(smoothstep(-soft, soft, e), f);
}
const vec3 INK = vec3(.028, .022, .05);
vec3 paintOf(float n) { return n < .5 ? vec3(1., .045, .075) : n < 1.5 ? vec3(1., .58, .006) : n < 2.5 ? vec3(.012, .25, 1.) : vec3(.028, .52, .07); }
/** The wet edge of the flood: a band of each of his paints, one behind the other. */
vec3 wet(vec3 c, float f, vec3 p) {
  if (uWet.x <= 0. || f < 0. || f > uWet.y * uFlood.z + 1.) return c;
  float k = f / uFlood.z, n = floor(k), line = smoothstep(.44, .5, abs(fract(k) - .5));
  vec3 band = n >= uWet.y ? c : paintOf(n) * (1. + .35 * smoothstep(.2, .9, fract(k))) + vec3(.5) * smoothstep(.12, .0, abs(fract(k) - .72)) * .7;
  return mix(c, mix(band, vec3(1.), line * .6), uWet.x * (n >= uWet.y ? 0. : 1.));
}
/** Strokes of a thick felt pen, side by side, a little darker where two of them meet. */
float strokes(vec2 p, float turn) {
  float c = cos(turn), s = sin(turn); vec2 q = vec2(c * p.x + s * p.y, c * p.y - s * p.x); q.y += .10 * sin(q.x * .8) + .05 * sin(q.x * 2.3);
  float row = q.y * 2.6, k = abs(fract(row) - .5) * 2., far = 1. - smoothstep(.25, .9, fwidth(row));
  return 1. - (.13 * smoothstep(.72, 1., k) + .08 * inkHash(vec2(floor(row), 3.)) ) * far;
}
`;

type Stamp = { x: number; z: number; r: number; t: number; dur: number };
export type Field = {
  /** Colour fills a round place within `dur` seconds. */
  stamp(x: number, z: number, r: number, dur?: number): void;
  /** The great flood: from here so far, in so many seconds. `colors`: how many bands run in front. */
  flood(x: number, z: number, r: number, dur: number, colors: number): void;
  /** As much colour as this, at once. For a fight that begins in the middle. */
  begin(r: number): void;
  frame(dt: number): void;
  bytes: number;
  dispose(): void;
};
export function createField(): Field {
  const data = new Uint8Array(N * N), map = new DataTexture(data, N, N, RedFormat, UnsignedByteType), list: Stamp[] = []; map.magFilter = map.minFilter = LinearFilter; map.needsUpdate = true;
  let flood: { r: number; t: number; dur: number } | null = null; const { uFlood: { value: at }, uWet: { value: wet } } = ink; ink.uMap.value = map; at.set(0, 0, 1.15, NONE); wet.set(0, 4, 0);
  const put = (x: number, z: number, r: number) => {
    const m = (v: number) => ((v + HALF) / (HALF * 2)) * N - 0.5, reach = r + SOFT, x0 = Math.max(0, Math.floor(m(x - reach))), x1 = Math.min(N - 1, Math.ceil(m(x + reach))), z0 = Math.max(0, Math.floor(m(z - reach))), z1 = Math.min(N - 1, Math.ceil(m(z + reach)));
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const px = ((i + 0.5) / N) * HALF * 2 - HALF, pz = ((j + 0.5) / N) * HALF * 2 - HALF, v = Math.max(0, Math.min(255, (0.5 + (r - Math.hypot(px - x, pz - z)) / (SOFT * 2)) * 255)), k = j * N + i; if (v > data[k]) data[k] = v; }
    map.needsUpdate = true;
  };
  return {
    bytes: N * N,
    stamp(x, z, r, dur = 0.3) { if (list.length < 24) list.push({ x, z, r, t: 0, dur }); else put(x, z, r); },
    flood(x, z, r, dur, colors) { if (flood && at.w < 60) put(at.x, at.y, at.w); at.set(x, z, r > 60 ? 4 : r > 20 ? 1.5 : 1.15, 0); flood = { r, t: 0, dur }; wet.set(1, colors, 0); },
    begin(r) { data.fill(0); list.length = 0; flood = null; at.set(0, 0, 1.15, NONE); wet.set(0, 4, 0); if (r > 0) put(0, 0, r); map.needsUpdate = true; },
    frame(dt) {
      for (let i = list.length - 1; i >= 0; i--) { const s = list[i]; s.t += dt; const k = Math.min(1, s.t / s.dur); put(s.x, s.z, s.r * (1 - (1 - k) ** 3)); if (k >= 1) list.splice(i, 1); }
      if (!flood) return;
      flood.t += dt; const k = Math.min(1, flood.t / flood.dur); at.w = flood.r * (k < 1 ? k * (0.55 + 0.45 * k) : 1) - 0.5; wet.x = Math.min(1, Math.max(0, (1 - k) * 4));
      // A small flood stays in the map, the last one stays as it is.
      if (k >= 1 && flood.r < 60) { put(at.x, at.y, at.w); at.w = NONE; flood = null; wet.x = 0; }
    },
    dispose() { map.dispose(); if (ink.uMap.value === map) { ink.uMap.value = null; at.w = NONE; } },
  };
}
