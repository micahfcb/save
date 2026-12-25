/** The Glass Sea: a floor of mosaic under bright water. Marimbas, bows and flasks of glass, shells, and drops. Its goalie is in octopus.ts. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, squelch } from "./clay.ts";
import { note } from "./orchestra.ts";

/** One round bubble that rises: a sine that slides up and is gone. */
export const bubble = (o: Buf, at: number, f: number, gain = 1) => tone(o, { at, f: [[0, f], [0.06, f * 1.7]], rise: 0.004, fall: 0.08, gain });
/** A small piece of colored glass that meets another. */
export const clink = (o: Buf, r: Rng, at: number, f: number, gain = 1, long = 1) => { ring(o, f, [[1, 0.8, 0.22 * long], [1.51, 0.3, 0.12 * long], [2.63, 0.45, 0.1 * long]], gain, at); hiss(o, r, { at, f: 5200, q: 0.9, rise: 0.0005, fall: 0.01, gain: 0.4 * gain }); };

const mallet = (m: number) => note("mallet", m, 1, -20.5, (o, r) => { // bars of thick glass, struck with cork: a round "tok" and a bright, short bloom
  const f = hz(m); ring(o, f, [[1, 1, 0.95], [1.003, 0.25, 0.8], [2, m < 68 ? 0.6 : 0.12, 0.8], [3.02, 0.35, 0.3], [5.95, 0.22, 0.09]]); ring(o, 760, [[1, 0.4, 0.05]]); hiss(o, r, { f: 3600, q: 0.8, rise: 0.0005, fall: 0.012, gain: 0.4 }); room(o, 0.14, 0.7, 5200, 1.1); });
export const prism = (m: number) => note("prism", m, 1.4, -22.5, (o, r) => { // thin glasses on threads: high, and they beat a little
  const f = hz(m); ring(o, f, [[1, 0.9, 1.3], [1.0035, 0.4, 1.1], [2.32, 0.22, 0.4], [4.25, 0.16, 0.15]]); hiss(o, r, { f: 6000, q: 1, rise: 0.0005, fall: 0.008, gain: 0.35 }); room(o, 0.18, 0.9, 5600, 1.2); });
const bowed = (m: number) => note("bowed", m, 2.3, -26, (o, r) => { // a bow along the rim of a glass plate: it speaks late, and shimmers
  const f = hz(m), amp = [[0, 0], [0.16, 0.6], [0.5, 1], [1.5, 0.8], [2.1, 0]] as const;
  for (const [n, g] of [[1, 1], [1.004, 0.5], [2.003, 0.35], [3.01, 0.22], [5.02, 0.06]] as const) tone(o, { f: f * n, amp, gain: g }); hiss(o, r, { f: f * 2, q: 5, amp, gain: 0.12 }); room(o, 0.3, 1.2, 5200, 1.5); });
const flask = (m: number) => note("flask", m, 1.4, -20.5, (o, r) => { // somebody blows over a small bottle. Clear, with a puff at the start
  const f = hz(m), amp = [[0, 0], [0.025, 0.9], [0.1, 1], [0.8, 0.8], [1.2, 0]] as const, vib = [5, 0.006] as const;
  tone(o, { f: [[0, f * 0.97], [0.04, f]], amp, vib }); tone(o, { f: f * 2, amp, vib, gain: 0.16 }); tone(o, { f: f * 3, amp, vib, gain: 0.12 });
  hiss(o, r, { f, q: 5, amp: [[0, 0], [0.012, 1], [0.07, 0.3], [0.9, 0.18], [1.2, 0]] }); hiss(o, r, { f: 3000, q: 0.8, rise: 0.003, fall: 0.05, gain: 0.25 }); room(o, 0.16, 0.8, 5200); });
export const conch = (m: number) => note("conch", m, 1.05, -19.5, (o, r) => { // a horn that the sea has made: it opens like a mouth
  const f = hz(m); for (const d of [0.998, 1.002]) tone(o, { f: [[0, f * d * 0.95], [0.05, f * d]], wave: "saw", vib: [5, 0.004], amp: [[0, 0], [0.03, 0.9], [0.12, 1], [0.55, 0.75], [0.9, 0]], gain: 0.5 });
  filter(o, "low", [[0, 500 + f], [0.08, 1900 + 2 * f], [0.9, 700 + f]], 0.9); filter(o, "band", 780, 0.9, 0.6, 0.8); hiss(o, r, { f: f * 2, q: 2, rise: 0.008, fall: 0.06, gain: 0.2 }); room(o, 0.18, 0.8, 3800, 1.2); });
const tide = (m: number) => note("tide", m, 1.3, -20.5, (o, r) => { // the deep one, soft and round. Its overtones are what a tablet can play
  const f = hz(m); tone(o, { f: [[0, f * 1.03], [0.05, f]], rise: 0.012, hold: 0.1, fall: 1.1, drive: 2.2 }); ring(o, f, [[3, 0.55, 0.6], [4, 0.75, 0.5], [6, 0.35, 0.25]], 1.15); drive(o, 2); filter(o, "band", 700, 0.7, 0.14, 1); hiss(o, r, { f: 700, q: 1, rise: 0.004, fall: 0.05, gain: 0.25 }); walls(o, 0.1); });

export const mosaicSounds: Recipe[] = [
  mallet(62), mallet(74), mallet(86), prism(80), prism(94), bowed(66), bowed(78), flask(74), flask(86), conch(50), conch(62), conch(74), conch(86), tide(45), tide(55),
  { name: "drip", seconds: 0.3, lufs: -26, takes: 3, make(o, r, n) { bubble(o, 0, [820, 1040, 690][n]); hiss(o, r, { f: 3400, q: 1.2, rise: 0.0005, fall: 0.015, gain: 0.35 }); walls(o, 0.3); } },
  { name: "tile", seconds: 0.14, lufs: -26, takes: 3, make(o, r, n) { clink(o, r, 0, 1450 + 190 * n, 1, 0.35); } }, // a stone of the mosaic, set down
  { name: "surf", seconds: 0.34, lufs: -28, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 2600], [0.12, 4600 + 500 * n], [0.3, 3000]], q: 0.7, amp: [[0, 0], [0.07, 0.35], [0.13, 1], [0.3, 0]] }); } }, // a little wave runs up, and back. Off the beat
  // The air: water that breathes far below, strings of bubbles, and now and then a piece of glass that the current turns. All of it is thin between 1 and 3 kHz, where voices are.
  { name: "sea", seconds: 7.6, lufs: -39, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 330], [3.5, 520], [7, 340]], q: 0.8, amp: [[0, 0.35], [3.5, 0.8], [7, 0.35], [7.6, 0.4]] });
    for (const [t, f, n] of [[0.5, 480, 5], [2.3, 700, 3], [3.6, 420, 6], [5.4, 620, 4]] as const) for (let i = 0; i < n; i++) bubble(o, t + i * 0.085 + 0.03 * r(), f * (1 + 0.09 * i), 0.55);
    for (const [t, f] of [[1.5, 3900], [4.6, 4600], [6.2, 3500]] as const) ring(o, f, [[1, 0.3, 0.5], [1.5, 0.12, 0.3]], 1, t); return loop(o, 7); } },
  { name: "sponge", seconds: 0.85, lufs: -17, takes: 2, make(o, r, n) { squelch(o, r, 0, 0.13, 380, 1500, 0.8); plop(o, r, 0, 430 + 40 * n, 1.4); boing(o, 0.05, 360 + 30 * n, 0.5, 0.9); for (let i = 0; i < 7; i++) bubble(o, 0.12 + i * 0.07, between(r, 700, 1300) * (1 + 0.06 * i), 0.5 - 0.05 * i); pat(o, r, 0, 0.9, 0.8); drive(o, 1.6); walls(o, 0.16); } }, // it drinks him up, and spits him out with bubbles
];
