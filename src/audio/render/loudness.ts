/** Loudness as an ear hears it (ITU-R BS.1770), at any sample rate. */
export function heard(x: Float32Array, rate: number): Float32Array {
  const out = x.slice(), run = (b0: number, b1: number, b2: number, a1: number, a2: number) => {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < out.length; i++) { const v = out[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = v; y2 = y1; y1 = y; out[i] = y; }
  };
  let k = Math.tan((Math.PI * 1681.974450955533) / rate), q = 0.7071752369554196, a0 = 1 + k / q + k * k;
  const vh = 10 ** (3.999843853973347 / 20), vb = vh ** 0.4996667741545416;
  run((vh + (vb * k) / q + k * k) / a0, (2 * (k * k - vh)) / a0, (vh - (vb * k) / q + k * k) / a0, (2 * (k * k - 1)) / a0, (1 - k / q + k * k) / a0);
  k = Math.tan((Math.PI * 38.13547087602444) / rate); q = 0.5003270373238773; a0 = 1 + k / q + k * k;
  run(1, -2, 1, (2 * (k * k - 1)) / a0, (1 - k / q + k * k) / a0);
  return out;
}
const lufs = (power: number) => -0.691 + 10 * Math.log10(power + 1e-12);
/** The loudest 0.4 s. Short sounds count as if silence followed them. */
export function momentary(x: Float32Array, rate: number): number {
  const y = heard(x, rate), w = Math.round(0.4 * rate);
  let sum = 0, best = 0;
  for (let i = 0; i < y.length; i++) { sum += y[i] * y[i]; if (i >= w) sum -= y[i - w] * y[i - w]; if (sum > best) best = sum; }
  return lufs(best / w);
}
/** Loudness of a whole recording, with the gates of the standard. */
export function integrated(x: Float32Array, rate: number): number {
  const y = heard(x, rate), w = Math.round(0.4 * rate), step = Math.round(0.1 * rate), z: number[] = [];
  for (let s = 0; s + w <= y.length; s += step) { let p = 0; for (let i = s; i < s + w; i++) p += y[i] * y[i]; z.push(p / w); }
  const mean = (a: number[]) => a.reduce((p, v) => p + v, 0) / Math.max(1, a.length), loud = z.filter((p) => lufs(p) > -70), gate = lufs(mean(loud)) - 10;
  return lufs(mean(loud.filter((p) => lufs(p) > gate)));
}
/** The highest value, also between the samples (four times finer), in dB. */
export function truePeak(x: Float32Array): number {
  const taps = 12, h = [0, 1, 2, 3].map((p) => Array.from({ length: 2 * taps }, (_, i) => { const t = i - taps + 1 - p / 4; return (t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t)) * (0.5 + 0.5 * Math.cos((Math.PI * t) / taps)); }));
  let m = 0;
  for (let i = taps; i < x.length - taps; i++) { if (Math.abs(x[i]) < m * 0.6) continue; for (const c of h) { let v = 0; for (let k = 0; k < c.length; k++) v += x[i - taps + 1 + k] * c[k]; if (Math.abs(v) > m) m = Math.abs(v); } }
  return 20 * Math.log10(m + 1e-9);
}
