/**
 * The materials of the studio: clay, wood, tin, iron, sugar and air. All effects are put together from these,
 * so they belong together, and a small speaker can play them: the body lies above 200 Hz.
 */
import { between, hiss, ring, tone, type Buf, type Rng } from "../render/dsp.ts";

/** A thumb or a body on clay: soft, short, with weight. `size` 1 is a fist. */
export function pat(o: Buf, r: Rng, at: number, size = 1, gain = 1) {
  const f = 430 / size ** 0.6;
  tone(o, { at, f: [[0, f], [0.07 * size, f * 0.46]], rise: 0.002, fall: 0.13 * size, gain: 0.8 * gain, drive: 2.2 });
  hiss(o, r, { at, f: [[0, 1300 / size ** 0.4], [0.08, 520]], q: 0.9, rise: 0.001, fall: 0.08 * size, gain: 1.1 * gain });
  hiss(o, r, { at, f: 2700, kind: "high", rise: 0.0005, fall: 0.012, gain: 0.32 * gain });
}
/** Clay that is pressed and sucks at the fingers: a run of small wet bubbles over a moving mouth of noise. */
export function squelch(o: Buf, r: Rng, at: number, len: number, lo = 260, hi = 1100, gain = 1) {
  const n = Math.round(6 + len * 55), up = r() < 0.5;
  for (let i = 0; i < n; i++) {
    const k = i / n, f = lo * (hi / lo) ** (0.75 * (up ? k : 1 - k) + 0.25 * r()), d = between(r, 0.012, 0.04);
    tone(o, { at: at + len * (k + r() / n), f: [[0, f], [d, f * between(r, 1.25, 1.9)]], rise: 0.0015, fall: d, gain: gain * 0.45 * between(r, 0.4, 1) * Math.sin(Math.PI * (0.12 + 0.8 * k)) });
  }
  hiss(o, r, { at, f: [[0, lo * 2.4], [len * 0.4, hi * 1.5], [len, lo * 1.8]], q: 3.2, amp: [[0, 0], [len * 0.2, 0.7 * gain], [len * 0.7, 0.45 * gain], [len, 0]] });
}
/** One round drop: clay that lands, or that comes loose. */
export function plop(o: Buf, r: Rng, at: number, f: number, gain = 1) {
  tone(o, { at, f: [[0, f], [0.055, f * 2.4]], rise: 0.002, fall: 0.1, gain: 0.9 * gain });
  hiss(o, r, { at, f: [[0, f * 4.5], [0.05, f * 2]], q: 1.1, rise: 0.001, fall: 0.05, gain: 0.45 * gain });
}
export function wood(o: Buf, r: Rng, at: number, f: number, gain = 1) {
  ring(o, f, [[1, 0.8, 0.13], [2.71, 0.45, 0.07], [5.3, 0.25, 0.035]], gain, at);
  hiss(o, r, { at, f: 2400, q: 0.8, rise: 0.0005, fall: 0.014, gain: 0.5 * gain });
}
/** The lid of a paint can. */
export function tin(o: Buf, r: Rng, at: number, f: number, gain = 1, long = 1) {
  ring(o, f, [[1, 0.6, 0.16 * long], [1.58, 0.7, 0.2 * long], [2.43, 0.6, 0.17 * long], [3.32, 0.45, 0.12 * long], [4.7, 0.3, 0.08 * long]], gain, at);
  hiss(o, r, { at, f: 3600, kind: "high", rise: 0.0005, fall: 0.02, gain: 0.35 * gain });
}
/** Thick bars and a heavy hinge. */
export function iron(o: Buf, r: Rng, at: number, f: number, gain = 1, long = 1) {
  ring(o, f, [[1, 0.6, 0.9 * long], [1.47, 0.6, 0.75 * long], [2.09, 0.7, 0.65 * long], [2.56, 0.5, 0.5 * long], [3.41, 0.5, 0.42 * long], [4.23, 0.4, 0.3 * long], [5.63, 0.3, 0.2 * long], [7.1, 0.2, 0.12 * long]], gain, at);
  hiss(o, r, { at, f: 3000, kind: "high", rise: 0.0005, fall: 0.03, gain: 0.5 * gain });
}
/** Air that something pulls along. `lo` to `hi` and back. */
export function whoosh(o: Buf, r: Rng, at: number, len: number, lo: number, hi: number, gain = 1, top = 0.45) {
  hiss(o, r, { at, f: [[0, lo], [len * top, hi], [len, lo * 1.2]], q: 1.3, amp: [[0, 0], [len * top * 0.5, 0.35 * gain], [len * top, gain], [len * 0.75, 0.3 * gain], [len, 0]] });
}
/** Sugar sprinkles that fall on clay. */
export function sprinkles(o: Buf, r: Rng, at: number, len: number, count: number, gain = 1) {
  for (let i = 0; i < count; i++) ring(o, between(r, 2300, 5600), [[1, 1, between(r, 0.02, 0.06)], [1.62, 0.4, 0.02]], gain * between(r, 0.12, 0.5) * (1 - (0.6 * i) / count), at + len * (i / count) ** 1.4 + r() * 0.012);
}
/** The metal tongue of a spring, or a ruler on a table: boi-oi-oing. */
export function boing(o: Buf, at: number, f: number, len: number, gain = 1) {
  const wob: [number, number][] = []; for (let i = 0; i <= 16; i++) { const t = (i / 16) * len; wob.push([t, f * (1 + 0.32 * (i % 2 ? 1 : -1) * Math.exp(-2.2 * (i / 16)))]); }
  tone(o, { at, f: wob, wave: "hollow", rise: 0.002, fall: len * 1.1, len, gain: 0.5 * gain });
  tone(o, { at, f: wob.map(([t, v]) => [t, v * 2] as const), rise: 0.002, fall: len * 0.7, len, gain: 0.55 * gain });
}
