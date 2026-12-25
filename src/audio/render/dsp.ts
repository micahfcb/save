/**
 * The workbench for all sounds. Each function adds one layer into an array of samples.
 * It runs while the game loads, on slow tablets too. So loops are plain, sines come from a table,
 * and levels and pitches are worked out every BLOCK samples, with straight lines between.
 */
import { SR } from "./rate.ts";
export { SR };
export type Buf = Float32Array<ArrayBuffer>;
export type Rng = () => number;
/** A fixed value, or points [seconds, value]. Pitches glide by equal ratios, levels by equal steps. */
export type Path = number | readonly (readonly [number, number])[];

const BLOCK = 32, TABLE = 8192, NOISES = 65536;
const SINE = Float32Array.from({ length: TABLE }, (_, i) => Math.sin((i / TABLE) * 2 * Math.PI));
export const dice = (seed: number): Rng => {
  let a = Math.imul(seed + 1, 0x9e3779b1) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
const NOISE = (() => { const r = dice(77), o = new Float32Array(NOISES); for (let i = 0; i < NOISES; i++) o[i] = r() * 2 - 1; return o; })();

export const samples = (s: number) => Math.round(s * SR);
export const buf = (s: number): Buf => new Float32Array(samples(s));
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
export const between = (r: Rng, a: number, b: number) => a + (b - a) * r();
export const soft = (x: number) => (x > 3 ? 1 : x < -3 ? -1 : (x * (27 + x * x)) / (27 + 9 * x * x)); // close to tanh, and cheap

function read(p: Path, t: number, even: boolean): number {
  if (typeof p === "number") return p;
  if (t <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (t < p[i][0]) {
    const [t0, a] = p[i - 1], [t1, b] = p[i], k = (t - t0) / (t1 - t0);
    return even && a > 0 && b > 0 ? a * (b / a) ** k : a + (b - a) * k;
  }
  return p[p.length - 1][1];
}
/** Reads a path block by block. Inside a segment that is one multiplication or addition, because a power for each block costs a tablet too much. */
function follow(p: Path, even: boolean): (t: number) => number {
  if (typeof p === "number") return () => p;
  let i = 0, until = -1, v = 0, times = 1, plus = 0;
  return (t) => {
    if (t < until) return (v = v * times + plus);
    while (i < p.length && t >= p[i][0]) i++;
    v = read(p, t, even); times = 1; plus = 0; until = Infinity;
    if (i === 0) until = p[0][0];
    else if (i < p.length) { const [t0, a] = p[i - 1], [t1, b] = p[i], k = BLOCK / SR / (t1 - t0); until = t1; if (even && a > 0 && b > 0) times = (b / a) ** k; else plus = (b - a) * k; }
    return v;
  };
}

/** How a layer begins and ends. `fall` is the time to a thousandth. With `amp` the points say it all. */
export type Shape = { at?: number; rise?: number; hold?: number; fall?: number; amp?: Path; len?: number; gain?: number };
const lengthOf = (e: Shape) => e.len ?? (typeof e.amp === "object" ? e.amp[e.amp.length - 1][0] : (e.rise ?? 0.001) + (e.hold ?? 0) + (e.fall ?? 0.2));
function levels(e: Shape): (t: number) => number {
  const g = e.gain ?? 1;
  if (e.amp !== undefined) { const at = follow(e.amp, false); return (t) => g * at(t); }
  const rise = e.rise ?? 0.001, hold = e.hold ?? 0, fall = e.fall ?? 0.2, step = Math.exp((-6.9 * BLOCK) / SR / fall);
  let v = -1;
  return (t) => (t < rise ? (g * t) / rise : t < rise + hold ? g : (v = v < 0 ? g * Math.exp((-6.9 * (t - rise - hold)) / fall) : v * step));
}

export type Tone = Shape & { f: Path; wave?: "sine" | "saw" | "hollow"; /** Times per second, and depth as a part of the pitch. */ vib?: readonly [number, number]; /** Soft distortion: overtones that a small speaker can play. */ drive?: number; phase?: number };
/** One wave. "hollow" is the reed of a clarinet: odd overtones only. */
export function tone(o: Buf, e: Tone) {
  const from = samples(e.at ?? 0), n = Math.min(samples(lengthOf(e)), o.length - from), drive = e.drive ?? 0, wave = e.wave ?? "sine", vib = e.vib;
  const height = follow(e.f, true), loud = levels(e);
  let p = e.phase ?? 0, a = loud(0), f = height(0) / SR;
  for (let b = 0; b < n; b += BLOCK) {
    const end = Math.min(n, b + BLOCK), t = end / SR, a1 = loud(t), da = (a1 - a) / BLOCK;
    let f1 = height(t) / SR;
    if (vib) f1 *= 1 + vib[1] * SINE[Math.floor(vib[0] * t * TABLE) & (TABLE - 1)];
    const df = (f1 - f) / BLOCK;
    for (let i = b; i < end; i++) {
      let v: number;
      if (wave === "sine") v = SINE[(p * TABLE) & (TABLE - 1)];
      else {
        v = 2 * p - 1;
        if (p < f) { const x = p / f; v -= x + x - x * x - 1; } else if (p > 1 - f) { const x = (p - 1) / f; v -= x * x + x + x + 1; }
        if (wave === "hollow") { let q = p + 0.5; if (q >= 1) q -= 1; let w = 2 * q - 1; if (q < f) { const x = q / f; w -= x + x - x * x - 1; } else if (q > 1 - f) { const x = (q - 1) / f; w -= x * x + x + x + 1; } v = (v - w) * 0.5; }
      }
      if (drive) v = soft(v * drive);
      o[from + i] += v * a;
      p += f; if (p >= 1) p -= 1;
      f += df; a += da;
    }
    a = a1; f = f1;
  }
}

export type Hiss = Shape & { f: Path; q?: number; kind?: "band" | "low" | "high" };
/** Noise through one filter that may move. */
export function hiss(o: Buf, r: Rng, e: Hiss) {
  const from = samples(e.at ?? 0), n = Math.min(samples(lengthOf(e)), o.length - from), k = 1 / (e.q ?? 0.8), kind = e.kind ?? "band", height = follow(e.f, true), loud = levels(e);
  let s = Math.floor(r() * NOISES), a = 0, x1 = 0, x2 = 0;
  for (let b = 0; b < n; b += BLOCK) {
    const end = Math.min(n, b + BLOCK), t = end / SR, a1 = loud(t), da = (a1 - a) / BLOCK;
    const g = Math.tan(Math.PI * Math.min(0.45, height(t) / SR)), c = 1 / (1 + g * (g + k));
    for (let i = b; i < end; i++) {
      const x = NOISE[s]; s = (s + 1) & (NOISES - 1);
      const v3 = x - x2, v1 = c * x1 + g * c * v3, v2 = x2 + g * v1;
      x1 = 2 * v1 - x1; x2 = 2 * v2 - x2;
      o[from + i] += (kind === "band" ? v1 * k : kind === "low" ? v2 : x - k * v1 - v2) * a;
      a += da;
    }
    a = a1;
  }
}

/** A struck body: partials [ratio, level, seconds to silence]. */
export function ring(o: Buf, f: number, parts: readonly (readonly [number, number, number])[], gain = 1, at = 0) {
  const from = samples(at);
  for (const [ratio, level, decay] of parts) {
    const w = (2 * Math.PI * f * ratio) / SR;
    if (w > 2.8) continue;
    const d = Math.exp(-6.9 / (decay * SR)), c = 2 * Math.cos(w) * d, dd = d * d, n = Math.min(o.length, from + samples(decay * 1.1));
    let y1 = 0, y2 = (-Math.sin(w) / d) * level * gain;
    for (let i = from; i < n; i++) { const y = c * y1 - dd * y2; y2 = y1; y1 = y; o[i] += y; }
  }
}

/** Changes `o`: a second-order filter over the whole sound. */
export function filter(o: Buf, kind: "band" | "low" | "high", f: Path, q = 0.707, dry = 0, wet = 1): Buf {
  const k = 1 / q, height = follow(f, true); let x1 = 0, x2 = 0;
  for (let b = 0; b < o.length; b += BLOCK) {
    const end = Math.min(o.length, b + BLOCK), g = Math.tan(Math.PI * Math.min(0.45, height(b / SR) / SR)), c = 1 / (1 + g * (g + k));
    for (let i = b; i < end; i++) {
      const x = o[i], v3 = x - x2, v1 = c * x1 + g * c * v3, v2 = x2 + g * v1;
      x1 = 2 * v1 - x1; x2 = 2 * v2 - x2;
      o[i] = x * dry + (kind === "band" ? v1 * k : kind === "low" ? v2 : x - k * v1 - v2) * wet;
    }
  }
  return o;
}
export function shape(o: Buf, e: Shape): Buf {
  const loud = levels(e); let a = loud(0);
  for (let b = 0; b < o.length; b += BLOCK) { const a1 = loud((b + BLOCK) / SR), da = (a1 - a) / BLOCK; for (let i = b; i < Math.min(o.length, b + BLOCK); i++) { o[i] *= a; a += da; } a = a1; }
  return o;
}
export function peak(o: ArrayLike<number>): number { let p = 0; for (let i = 0; i < o.length; i++) { const v = o[i] < 0 ? -o[i] : o[i]; if (v > p) p = v; } return p; }
export function level(o: Buf, to = 1): Buf { const g = to / (peak(o) || 1); for (let i = 0; i < o.length; i++) o[i] *= g; return o; }
/** Fuller and rougher, with a full level at the end. */
export function drive(o: Buf, d: number): Buf { level(o, d); const g = 1 / soft(d); for (let i = 0; i < o.length; i++) o[i] = soft(o[i]) * g; return o; }
export function add(o: Buf, x: Buf, gain = 1, at = 0) { const s = samples(at); for (let i = 0, n = Math.min(x.length, o.length - s); i < n; i++) o[i + s] += x[i] * gain; }

/** A small room, baked in: four crossed delay lines that lose their highs. Its tail needs space at the end of `o`. */
export function room(o: Buf, wet: number, decay: number, dark = 3500, size = 1): Buf {
  const lens = [751, 997, 1223, 1499].map((n) => Math.round(n * size)), l = lens.map((n) => new Float32Array(n)), g = lens.map((n) => 10 ** ((-3 * n) / SR / decay));
  const [l0, l1, l2, l3] = l, [g0, g1, g2, g3] = g, [n0, n1, n2, n3] = lens, c = Math.exp((-2 * Math.PI * dark) / SR), d = 1 - c;
  const ap = new Float32Array(203); let k0 = 0, k1 = 0, k2 = 0, k3 = 0, k = 0, p0 = 0, p1 = 0, p2 = 0, p3 = 0, hp = 0, last = 0;
  for (let i = 0; i < o.length; i++) {
    const w = ap[k], u = o[i] + w * 0.6, x = w - u * 0.6; ap[k] = u; if (++k === 203) k = 0;
    p0 = l0[k0] * d + p0 * c; p1 = l1[k1] * d + p1 * c; p2 = l2[k2] * d + p2 * c; p3 = l3[k3] * d + p3 * c;
    const y0 = p0 * g0, y1 = p1 * g1, y2 = p2 * g2, y3 = p3 * g3, h = (y0 + y1 + y2 + y3) * 0.5;
    l0[k0] = x + y0 - h; l1[k1] = x + y1 - h; l2[k2] = x + y2 - h; l3[k3] = x + y3 - h;
    if (++k0 === n0) k0 = 0; if (++k1 === n1) k1 = 0; if (++k2 === n2) k2 = 0; if (++k3 === n3) k3 = 0;
    const out = y0 - y1 + y2 - y3; hp = 0.98 * (hp + out - last); last = out;
    o[i] += hp * wet;
  }
  return o;
}
/** Two walls close by. A sixth of the work of a room, for the many voices. */
export function walls(o: Buf, wet: number) {
  const a = samples(0.0137), b = samples(0.0291);
  for (let i = o.length - 1; i >= b; i--) o[i] += (o[i - a] - 0.7 * o[i - b]) * wet;
}
/** Cuts `seconds` out of a longer sound, so that its end runs into its start. */
export function loop(o: Buf, seconds: number): Buf {
  const n = samples(seconds), m = o.length - n, x = o.slice(0, n);
  for (let i = 0; i < m; i++) { const k = (i / m) * (Math.PI / 2); x[i] = o[i] * Math.sin(k) + o[n + i] * Math.cos(k); }
  return x;
}

// ------------------------------------------------------------ throats

/** The three resonances of a mouth, in Hz, for an adult. `size` moves them: 1.4 is small and cute, 0.7 a big lump. */
const VOWELS = { a: [820, 1250, 2700], e: [500, 1900, 2600], i: [310, 2250, 3000], o: [480, 880, 2500], u: [330, 760, 2300], m: [250, 1000, 2200] } as const;
export type Vowel = keyof typeof VOWELS;
export type Say = { at?: number; f: Path; amp: Path; /** The mouth glides through these. */ say: readonly (readonly [number, Vowel])[]; size?: number; breath?: number; /** 0 clean, 1 a growl. */ rough?: number; vib?: readonly [number, number]; gain?: number };
export function voice(o: Buf, r: Rng, e: Say) {
  const from = samples(e.at ?? 0), n = Math.min(samples(lengthOf(e)), o.length - from), size = e.size ?? 1, breath = e.breath ?? 0.12, rough = e.rough ?? 0, vib = e.vib ?? [5.5, 0.012], g = e.gain ?? 1;
  const [m1, m2, m3] = [0, 1, 2].map((k) => follow(e.say.map(([t, v]) => [t, VOWELS[v][k] * size] as const), true)), height = follow(e.f, true), loud = follow(e.amp, false), kq = [1 / 6, 1 / 8, 1 / 9];
  let p = 0, a = 0, lp = 0, s = Math.floor(r() * NOISES), a1 = 0, b1 = 0, a2 = 0, b2 = 0, a3 = 0, b3 = 0, shake = 0, f = height(0) / SR;
  for (let b = 0; b < n; b += BLOCK) {
    const end = Math.min(n, b + BLOCK), t = end / SR, am = loud(t) * g, da = (am - a) / BLOCK;
    shake += (r() * 2 - 1 - shake) * 0.35;
    const pitch = height(t), f1 = (pitch * (1 + vib[1] * SINE[Math.floor(vib[0] * t * TABLE) & (TABLE - 1)] + shake * (0.012 + 0.12 * rough))) / SR, df = (f1 - f) / BLOCK;
    const cut = 1 - Math.exp((-2 * Math.PI * (1500 + pitch * 1.6)) / SR), growl = 1 - rough * 0.45 * (1 + SINE[Math.floor(31 * t * TABLE) & (TABLE - 1)]);
    const g1 = Math.tan((Math.PI * Math.min(0.45 * SR, m1(t))) / SR), g2 = Math.tan((Math.PI * Math.min(0.45 * SR, m2(t))) / SR), g3 = Math.tan((Math.PI * Math.min(0.45 * SR, m3(t))) / SR);
    const c1 = 1 / (1 + g1 * (g1 + kq[0])), c2 = 1 / (1 + g2 * (g2 + kq[1])), c3 = 1 / (1 + g3 * (g3 + kq[2]));
    for (let i = b; i < end; i++) {
      let v = 2 * p - 1;
      if (p < f) { const x = p / f; v -= x + x - x * x - 1; } else if (p > 1 - f) { const x = (p - 1) / f; v -= x * x + x + x + 1; }
      lp += (v * growl - lp) * cut;
      const x = lp + NOISE[s] * breath; s = (s + 1) & (NOISES - 1);
      let w = x - b1, u = c1 * a1 + g1 * c1 * w, y = b1 + g1 * u; a1 = 2 * u - a1; b1 = 2 * y - b1; let out = u * kq[0];
      w = x - b2; u = c2 * a2 + g2 * c2 * w; y = b2 + g2 * u; a2 = 2 * u - a2; b2 = 2 * y - b2; out += u * kq[1] * 0.8;
      w = x - b3; u = c3 * a3 + g3 * c3 * w; y = b3 + g3 * u; a3 = 2 * u - a3; b3 = 2 * y - b3; out += u * kq[2] * 0.5;
      o[from + i] += out * a;
      p += f; if (p >= 1) p -= 1;
      f += df; a += da;
    }
    a = am; f = f1;
  }
}

/** A plucked string: a burst of noise runs round and loses its highs. `bright` 0 to 1, `ringing` near 1 lasts. */
export function pluck(o: Buf, r: Rng, f: number, bright: number, ringing: number, gain = 1, at = 0) {
  const d = SR / f - 0.5, n = Math.floor(d), frac = d - n, line = new Float32Array(n + 1), from = samples(at);
  let lp = 0, prev = 0, i = 0, sum = 0;
  for (let k = 0; k <= n; k++) { lp += (r() * 2 - 1 - lp) * bright; line[k] = lp; sum += lp; }
  for (let k = 0; k <= n; k++) line[k] -= sum / (n + 1);
  for (let k = from; k < o.length; k++) {
    const j = i === n ? 0 : i + 1, v = line[i] + (line[j] - line[i]) * frac;
    o[k] += v * gain; line[i] = (v + prev) * 0.5 * ringing; prev = v; i = j;
  }
}
