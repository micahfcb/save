/** The Chalk Board: a music room at recess. Recorder, melodica and wooden bars, hands that clap, and chalk on slate. Its vacuum is in vacuum.ts. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, shape, tone, walls, type Buf, type Path, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, sprinkles, wood } from "./clay.ts";
import { note } from "./orchestra.ts";

/** Chalk on slate: it sticks and slips many times in a second, so the dust comes in grains. Never the squeak that nobody can stand. */
export function scrape(o: Buf, r: Rng, at: number, len: number, from: number, to: number, gain = 1) {
  const n = Math.max(3, Math.round(len * 46)), amp: [number, number][] = [[0, 0]];
  for (let i = 1; i < n; i++) amp.push([(len * i) / n, gain * (i % 2 ? between(r, 0.65, 1) : between(r, 0.25, 0.5)) * Math.min(1, (5 * i) / n, (5 * (n - i)) / n + 0.2)]);
  amp.push([len, 0]); const f = (k: number): Path => [[0, from * k], [len, to * k]];
  hiss(o, r, { at, f: f(1), q: 1.6, amp }); hiss(o, r, { at, f: f(0.36), q: 1.4, amp, gain: 0.8 }); hiss(o, r, { at, f: f(1.9), q: 0.9, amp, gain: 0.3 });
}
/** The chalk touches the board. */
export const tock = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { ring(o, f, [[1, 0.8, 0.035], [2.4, 0.5, 0.02], [0.45, 0.5, 0.05]], gain, at); hiss(o, r, { at, f: 2600, q: 0.9, rise: 0.0005, fall: 0.016, gain: 0.7 * gain }); };
/** A cloud of chalk. */
export const dust = (o: Buf, r: Rng, at: number, len: number, gain = 1) => hiss(o, r, { at, f: [[0, 2100], [len, 700]], q: 0.7, rise: 0.004, fall: len, gain });

const recorder = (m: number) => note("recorder", m, 1.25, -21, (o, r) => { // a wooden school flute: a tongue at the start, a little too much air, and almost no vibrato
  const f = hz(m), amp = [[0, 0], [0.018, 0.95], [0.08, 0.85], [0.75, 0.8], [1.05, 0]] as const; tone(o, { f: [[0, f * 0.975], [0.03, f]], wave: "hollow", amp, vib: [4.6, 0.003] }); tone(o, { f: f * 2.001, amp, gain: 0.2 }); filter(o, "low", 2600 + 1.4 * f, 0.7);
  hiss(o, r, { f: f * 2, q: 3, amp: [[0, 0], [0.01, 0.55], [0.05, 0.14], [0.8, 0.12], [1.05, 0]] }); hiss(o, r, { f: 3600, q: 1, rise: 0.001, fall: 0.02, gain: 0.25 }); room(o, 0.17, 0.8, 4600, 1.2); });
export const melodica = (m: number) => note("melodica", m, 1.2, -21, (o, r) => { // reeds that are blown through a hose
  const f = hz(m), amp = [[0, 0], [0.03, 0.8], [0.12, 0.95], [0.7, 0.8], [0.98, 0]] as const; tone(o, { f: f * 0.998, wave: "saw", amp, gain: 0.6 }); tone(o, { f: f * 1.003, wave: "hollow", phase: 0.3, amp, gain: 0.6 }); tone(o, { f: f * 2, amp, gain: 0.25 });
  filter(o, "low", [[0, 900 + f], [0.1, 2100 + 1.5 * f], [0.9, 1200 + f]], 0.8); filter(o, "band", 1000, 0.9, 0.55, 0.7); hiss(o, r, { f: 1500, q: 1, amp, gain: 0.05 }); room(o, 0.14, 0.7, 3800); });
const xylo = (m: number) => note("xylo", m, 0.7, -21.5, (o, r) => { // rosewood on two cords. The third octave above is what makes it wood
  const f = hz(m); ring(o, f, [[1, 1, 0.42], [3, m < 70 ? 0.7 : 0.42, m < 70 ? 0.2 : 0.14], [m < 70 ? 2 : 6.1, m < 70 ? 0.7 : 0.12, m < 70 ? 0.24 : 0.1]]); ring(o, 640, [[1, 0.25, 0.04]]); hiss(o, r, { f: 2900, q: 0.8, rise: 0.0005, fall: 0.012, gain: 0.45 }); room(o, 0.13, 0.6, 4600); });
export const chime = (m: number) => note("chime", m, 1.3, -23, (o, r) => { // metal bars on felt, for the good moments
  ring(o, hz(m), [[1, 1, 1.2], [1.002, 0.3, 1], [2.75, 0.25, 0.35], [5.3, 0.14, 0.1]]); wood(o, r, 0, 1500, 0.14); room(o, 0.17, 0.9, 5400, 1.2); });
const rubber = (m: number) => note("rubber", m, 0.8, -21, (o, r) => { // a rubber band over an open drawer: it bends down into its note
  const f = hz(m); pluck(o, r, f, 0.5, 0.984); level(o); tone(o, { f: [[0, f * 1.09], [0.07, f]], wave: "saw", rise: 0.002, fall: 0.5, gain: 0.6 }); ring(o, f, [[3, 0.5, 0.3], [4, 0.45, 0.25]]); drive(o, 2.6); filter(o, "band", 640, 0.8, 0.35, 1.1); wood(o, r, 0, 390, 0.2); shape(o, { rise: 0.001, hold: 0.08, fall: 0.85 }); });

export const chalkSounds: Recipe[] = [
  recorder(74), recorder(86), melodica(50), melodica(62), melodica(74), melodica(86), xylo(62), xylo(74), xylo(86), chime(80), chime(93), rubber(45), rubber(55),
  { name: "patty", seconds: 0.2, lufs: -24, takes: 3, make(o, r, n) { for (const t of [0, 0.009]) hiss(o, r, { at: t, f: 1250 + 130 * n, q: 1.3, rise: 0.0006, fall: 0.07, gain: t ? 0.7 : 1 }); pat(o, r, 0, 0.4, 0.4); walls(o, 0.24); } }, // two friends, a clapping game
  { name: "rasp", seconds: 0.3, lufs: -26, takes: 2, make(o, r, n) { scrape(o, r, 0, n ? 0.09 : 0.2, n ? 2700 : 1900, n ? 2300 : 3100, 1); } }, // chalk sideways over the lines for the notes
  { name: "desk", seconds: 0.3, lufs: -22.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 0.9); wood(o, r, 0, 245 + 20 * n, 0.8); drive(o, 1.6); walls(o, 0.14); } }, // a fist on a school desk
  { name: "tick", seconds: 0.1, lufs: -27, takes: 3, make(o, r, n) { tock(o, r, 0, [1150, 1420, 980][n], 1); drive(o, 2); } },
  // The air: a big clock, a window that is open a little, somebody who writes far away, and a rope that children jump over in the yard.
  { name: "class", seconds: 8.4, lufs: -39, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 380], [4, 560], [8, 390]], q: 0.8, rise: 0.001, hold: 9, gain: 0.22 }); for (let t = 0.02; t < 8.3; t += 1) wood(o, r, t, Math.round(t) % 2 ? 900 : 1100, 0.22);
    for (const [t, l, a, b] of [[1.3, 0.22, 2300, 2900], [1.62, 0.12, 2900, 2500], [1.86, 0.3, 2300, 3000], [5.4, 0.14, 2700, 2300], [5.62, 0.26, 2200, 3000]] as const) scrape(o, r, t, l, a, b, 0.35);
    for (let i = 0; i < 5; i++) hiss(o, r, { at: 2.7 + i * 0.46, f: [[0, 520], [0.1, 820], [0.2, 500]], q: 1.4, amp: [[0, 0], [0.09, 0.5], [0.2, 0]] }); return loop(o, 8); } },
  { name: "chalk.line", seconds: 1.15, lufs: -31, loop: true, make(o, r) { for (let i = 0; i < 4; i++) scrape(o, r, i * 0.25 + 0.005, 0.25, i % 2 ? 2300 : 1900, i % 2 ? 1900 : 2300, 0.9); return loop(o, 1); } }, // the line that the hero draws
  { name: "duster.bounce", seconds: 0.8, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); boing(o, 0.012, 310 + 25 * n, 0.5, 0.9); dust(o, r, 0, 0.42, 1); tock(o, r, 0.002, 520, 0.5); drive(o, 1.7); walls(o, 0.16); } }, // foff! A cloud of all the lessons of a week
  { name: "duck.steps", seconds: 0.86, lufs: -29, loop: true, make(o, r) { for (let i = 0; i < 4; i++) { const t = 0.01 + i * 0.19; pat(o, r, t, 0.3, 0.7); tone(o, { at: t + 0.02, f: [[0, i % 2 ? 620 : 540], [0.05, i % 2 ? 760 : 660]], wave: "hollow", rise: 0.006, fall: 0.05, gain: 0.3 }); } return loop(o, 0.76); } }, // like ducklings, one behind the other
  { name: "duck.swirl", seconds: 0.85, lufs: -19, make(o, r) { for (let i = 0; i < 3; i++) scrape(o, r, i * 0.13, 0.13, 1500 + 450 * i, 2100 + 500 * i, 0.8); tone(o, { f: [[0, 420], [0.42, 1150]], wave: "hollow", vib: [9, 0.1], amp: [[0, 0], [0.06, 0.5], [0.4, 0.6], [0.46, 0]] }); pat(o, r, 0.43, 0.9, 1); sprinkles(o, r, 0.43, 0.3, 9, 0.7); walls(o, 0.14); } }, // round the peg, round the peg, bump
];
