/** Paper Land at dawn: a harp in a box of card, a reed that is rolled out of paper, dew on little bells, and a brush made of leaves. Its dragon is in dragon.ts. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, shape, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, wood } from "./clay.ts";
import { note } from "./orchestra.ts";
import { flutter } from "./popup.ts";

/** A thumbnail runs along a fold, and the paper stays. */
export function fold(o: Buf, r: Rng, at: number, size = 1, gain = 1) {
  hiss(o, r, { at, f: [[0, 1500 / size], [0.055, 3300 / size]], q: 1.3, amp: [[0, 0], [0.045, 0.7 * gain], [0.06, 0]] });
  hiss(o, r, { at: at + 0.058, f: 1900 / size, q: 0.8, rise: 0.0005, fall: 0.035 * size, gain: 1.2 * gain }); ring(o, 610 / size, [[1, 0.6, 0.04], [2.2, 0.4, 0.02]], gain, at + 0.058);
}
/** A big stiff sheet that is pulled through the air: fwap, and it shivers a little. */
export function flapping(o: Buf, r: Rng, at: number, size = 1, gain = 1) {
  hiss(o, r, { at, f: [[0, 520 / size], [0.07, 1250 / size], [0.24, 480 / size]], q: 0.9, amp: [[0, 0], [0.05, gain], [0.12, 0.5 * gain], [0.26 * size, 0]] }); pat(o, r, at + 0.045, 1.1 * size, 0.7 * gain); flutter(o, r, at + 0.07, 0.17 * size, 6, 2100 / size, 1300 / size, 0.55 * gain);
}
/** A party blower: a reed of paper, nasal and never quite in tune. */
export function blower(o: Buf, r: Rng, at: number, len: number, from: number, to: number, gain = 1, shake = 0.012) {
  const f = [[0, from * 0.8], [0.035, from], [len * 0.85, to], [len, to * 0.82]] as const, amp = [[0, 0], [0.018, gain], [len * 0.8, 0.85 * gain], [len, 0]] as const;
  tone(o, { at, f, wave: "saw", vib: [27, shake], amp, gain: 0.6 }); tone(o, { at, f: f.map(([t, v]) => [t, v * 1.5] as const), wave: "hollow", vib: [27, shake], amp, gain: 0.35 }); hiss(o, r, { at, f: from * 3.2, q: 1.4, amp, gain: 0.35 });
}

const harp = (m: number) => note("harp", m, 1.3, -21.5, (o, r) => { // strings of silk on a box of card: a round start, a dry end
  const f = hz(m); pluck(o, r, f, 0.5, 0.991); level(o); ring(o, f, [[1, 0.4, 0.8], [2, 0.3, 0.4], [3, 0.12, 0.2]]); ring(o, 330, [[1, 0.16, 0.07]]); filter(o, "band", 700, 0.8, 0.7, 0.6); hiss(o, r, { f: 2300, q: 1, rise: 0.0005, fall: 0.012, gain: 0.2 }); shape(o, { rise: 0.001, hold: 0.15, fall: 1.1 }); room(o, 0.2, 1.1, 4600, 1.4); });
export const reedpipe = (m: number) => note("reedpipe", m, 1.6, -21.5, (o, r) => { // soft, a little sad and a little funny: an oboe that somebody has rolled out of a letter
  const f = hz(m), amp = [[0, 0], [0.05, 0.75], [0.25, 1], [1, 0.8], [1.35, 0]] as const, vib = [5.2, 0.007] as const; tone(o, { f: [[0, f * 0.97], [0.06, f]], wave: "saw", amp, vib, gain: 0.6 }); tone(o, { f: f * 2, amp, vib, gain: 0.5 });
  filter(o, "band", [[0, 900], [0.2, 1350], [1.3, 1000]], 1.3, 0.45, 0.9); filter(o, "low", 2300 + f, 0.7); hiss(o, r, { f: 2600, q: 1, amp, gain: 0.05 }); room(o, 0.24, 1.2, 4200, 1.5); });
export const dewbell = (m: number) => note("dewbell", m, 1.7, -23.5, (o, r) => { // a drop falls on a very small bell
  const f = hz(m); ring(o, f, [[1, 1, 1.5], [1.004, 0.3, 1.2], [2.51, 0.22, 0.4], [4.8, 0.14, 0.12]]); tone(o, { f: [[0, f * 0.5], [0.03, f * 0.8]], rise: 0.001, fall: 0.04, gain: 0.25 }); hiss(o, r, { f: 5600, q: 1, rise: 0.0005, fall: 0.008, gain: 0.25 }); room(o, 0.24, 1.3, 5600, 1.5); });
const mist = (m: number) => note("mist", m, 2.4, -26, (o, r) => { // air that hums through a paper lantern
  const f = hz(m), amp = [[0, 0], [0.3, 0.7], [0.8, 1], [1.6, 0.8], [2.2, 0]] as const; for (const [n, g] of [[0.997, 0.6], [1.003, 0.6], [2.002, 0.35], [3, 0.12]] as const) tone(o, { f: f * n, amp, gain: g, vib: [4, 0.004] }); hiss(o, r, { f: f * 2, q: 4, amp, gain: 0.28 }); room(o, 0.3, 1.4, 4600, 1.6); });
const scroll = (m: number) => note("scroll", m, 1.2, -20, (o, r) => { // a long horn of pasteboard on the mountain. It speaks late, and proudly
  const f = hz(m); for (const d of [0.998, 1.002]) tone(o, { f: [[0, f * d * 0.94], [0.07, f * d]], wave: "hollow", vib: [4.6, 0.004], amp: [[0, 0], [0.045, 0.85], [0.18, 1], [0.7, 0.75], [1, 0]], gain: 0.5 }); tone(o, { f: f * 2, amp: [[0, 0], [0.06, 0.6], [0.7, 0.45], [1, 0]], gain: 0.7 });
  drive(o, m < 56 ? 3.2 : 1.5); filter(o, "low", [[0, 700 + f], [0.12, 1700 + 1.5 * f], [1, 800 + f]], 0.8); filter(o, "band", 760, 0.8, m < 56 ? 0.25 : 1, m < 56 ? 1.2 : 0); hiss(o, r, { f: 1100, q: 1.2, rise: 0.01, fall: 0.08, gain: 0.25 }); room(o, 0.24, 1.2, 3600, 1.5); });
const deepbox = (m: number) => note("deepbox", m, 1.1, -20.5, (o, r) => { // one thick string over a big empty box
  const f = hz(m); pluck(o, r, f, 0.35, 0.99); level(o); tone(o, { f: [[0, f * 1.02], [0.05, f]], rise: 0.003, fall: 0.8, gain: 0.7 }); ring(o, f, [[2, 0.5, 0.6], [3, 0.6, 0.45], [4, 0.6, 0.35], [6, 0.25, 0.2]]); drive(o, 2.2); filter(o, "band", 660, 0.7, 0.25, 1); pat(o, r, 0, 0.6, 0.15); shape(o, { rise: 0.001, hold: 0.12, fall: 0.95 }); });

export const origamiSounds: Recipe[] = [
  harp(60), harp(72), harp(84), reedpipe(72), reedpipe(84), dewbell(80), dewbell(93), mist(64), mist(76), scroll(50), scroll(62), scroll(74), scroll(86), deepbox(44), deepbox(54),
  { name: "crease", seconds: 0.18, lufs: -25, takes: 3, make(o, r, n) { fold(o, r, 0, [1, 0.85, 1.15][n]); drive(o, 1.6); walls(o, 0.2); } }, // one fold
  { name: "leafbrush", seconds: 0.24, lufs: -28, takes: 2, make(o, r, n) { flutter(o, r, 0, n ? 0.08 : 0.15, n ? 5 : 9, 2100, 3100); drive(o, 1.3); } },
  { name: "fingertap", seconds: 0.2, lufs: -24, takes: 2, make(o, r, n) { pat(o, r, 0, 0.55, 0.9); wood(o, r, 0, n ? 410 : 330, 0.5); drive(o, 1.7); walls(o, 0.15); } }, // a finger on a hat box
  { name: "dawn", seconds: 8.6, lufs: -39, loop: true, make(o, r) { // a wind that turns pages, two paper birds that pass, one drop
    hiss(o, r, { f: [[0, 360], [2.6, 640], [5.5, 420], [8, 370]], q: 0.9, amp: [[0, 0.5], [2.6, 0.9], [5.5, 0.45], [8.6, 0.5]] }); hiss(o, r, { f: 3900, q: 0.8, amp: [[0, 0.05], [2.8, 0.16], [5, 0.04], [8.6, 0.05]] });
    for (const [t, n, g] of [[1.2, 7, 0.4], [5.6, 9, 0.5]] as const) for (let i = 0; i < n; i++) hiss(o, r, { at: t + i * 0.17, f: [[0, 700], [0.07, 1500]], q: 1.2, amp: [[0, 0], [0.04, g * Math.sin((Math.PI * (i + 1)) / (n + 1))], [0.09, 0]] });
    for (const [t, f] of [[3.9, 2350], [7.4, 2790]] as const) ring(o, f, [[1, 0.35, 0.5], [2.5, 0.1, 0.2]], 1, t); return loop(o, 8.2); } },
  { name: "spring.bounce", seconds: 0.9, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 1.1); flutter(o, r, 0, 0.1, 9, 2600, 900, 0.9); boing(o, 0.02, 250 + 20 * n, 0.65, 1); flutter(o, r, 0.13, 0.42, 17, 900, 3000, 0.7); drive(o, 1.7); walls(o, 0.16); } }, // the pleats are squeezed, and off they go
];
