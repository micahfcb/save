/**
 * The players. Each instrument is one or a few notes with its room on it, and the music plays them at other heights.
 * That is a tenth of the work of finished songs, and the music can change at any beat.
 */
import { add, between, drive, filter, hiss, hz, level, loop, pluck, ring, room, samples, shape, tone, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";

export const note = (inst: string, midi: number, seconds: number, lufs: number, make: Recipe["make"], more: Partial<Recipe> = {}): Recipe => ({ name: `${inst}.${midi}`, note: midi, seconds, lufs, make, ...more });
/** Some players on one note, never quite together. */
export function section(o: Buf, r: Rng, midi: number, players: number, gain = 1) {
  for (let k = 0; k < players; k++) tone(o, { f: hz(midi) * 2 ** (between(r, -8, 8) / 1200), wave: "saw", vib: [between(r, 4.7, 6), 0.0035], phase: r(), rise: 0.004, hold: 99, gain: gain / players });
}

export const celesta = (m: number) => note("celesta", m, 1.25, -23, (o, r) => { // small steel bars over wood, struck with felt
  ring(o, hz(m), [[1, 0.8, 1.3], [1.002, 0.3, 1.1], [2, 0.1, 0.6], [4.02, 0.3, 0.32], [10.1, 0.05, 0.05]]); hiss(o, r, { f: 1300, q: 1, rise: 0.001, fall: 0.03, gain: 0.35 }); room(o, 0.22, 1, 5000, 1.2); });
const clarinet = (m: number) => note("clarinet", m, 1.7, -21, (o, r) => {
  const f = hz(m); tone(o, { f: [[0, f * 0.985], [0.05, f]], wave: "hollow", vib: [5, 0.0035], amp: [[0, 0], [0.045, 0.85], [0.16, 1], [0.9, 0.8], [1.6, 0]] });
  filter(o, "band", 1100, 0.8, 0.7, 0.9); filter(o, "low", [[0, f * 2.4 + 900], [0.12, f * 4 + 1500], [1.4, f * 2.6 + 900]], 0.8); hiss(o, r, { f: f * 2, q: 1.5, amp: [[0, 0], [0.02, 0.12], [0.1, 0.03], [1.3, 0]] }); room(o, 0.22, 1.1, 3800, 1.3); });
const pizz = (m: number) => note("pizz", m, 0.75, -22, (o, r) => { // the finger, the string, and the wood of the cello
  pluck(o, r, hz(m), 0.55, m < 55 ? 0.985 : 0.978, 1); level(o); filter(o, "band", 430, 1.1, 0.75, 0.8); hiss(o, r, { f: 900, q: 1, fall: 0.03, gain: 0.35 }); shape(o, { rise: 0.001, hold: 0.05, fall: 0.8 }); room(o, 0.2, 0.8, 3600, 1.2); });
const bass = (m: number) => note("bass", m, 0.8, -22, (o, r) => { // plucked, with overtones that a tablet can play
  pluck(o, r, hz(m), 0.5, 0.992, 1); level(o); tone(o, { f: hz(m), wave: "saw", rise: 0.003, fall: 0.6, gain: 0.35 }); drive(o, 2.6); filter(o, "band", 640, 0.8, 0.5, 1); shape(o, { rise: 0.001, hold: 0.08, fall: 0.9 }); hiss(o, r, { f: 1400, fall: 0.018, gain: 0.25 }); });
const strings = (name: string, notes: [number, number][]) => note(name, 60, 2.75, -25, (o, r) => {
  for (const [m, g] of notes) section(o, r, m, 2, g);
  hiss(o, r, { f: 2600, q: 0.6, rise: 0.001, hold: 9, gain: 0.02 }); filter(o, "low", 2300, 0.6); filter(o, "band", 900, 0.8, 0.7, 0.6); room(o, 0.35, 1.4, 3000, 1.5); return loop(o.subarray(samples(0.25)) as Buf, 2.2); }, { loop: true });
const spicc = (m: number) => note("spicc", m, 0.42, -23, (o, r) => { // a bow that jumps
  section(o, r, m, 3); filter(o, "low", [[0, 3800], [0.18, 1500]], 0.8); filter(o, "band", 1050, 1, 0.8, 0.5); hiss(o, r, { f: 2600, kind: "high", rise: 0.001, fall: 0.03, gain: 0.25 }); shape(o, { rise: 0.008, fall: 0.36 }); room(o, 0.2, 0.7, 3500, 1.2); });
export const horn = (m: number) => note("horn", m, 1.55, -20, (o, r) => { // it blooms: the harder the breath, the brighter the tone
  const f = hz(m); section(o, r, m, 2); drive(o, 1.5); filter(o, "low", [[0, 700 + f], [0.06, 3000 + f], [0.3, 2000 + f], [1.4, 1000 + f]], 0.8); filter(o, "band", 900, 0.9, 0.55, 1); hiss(o, r, { f: f * 2, q: 2, fall: 0.06, rise: 0.01, gain: 0.12 });
  shape(o, { amp: [[0, 0], [0.035, 1], [0.2, 0.8], [0.8, 0.75], [1.4, 0]] }); room(o, 0.25, 1.3, 3400, 1.4); });
const ocarina = (m: number) => note("ocarina", m, 1.4, -23, (o, r) => { // a flute of clay: the voice of the workshop
  const f = hz(m), vib = [5.4, 0.007] as const, amp = [[0, 0], [0.04, 0.8], [0.12, 1], [0.8, 0.85], [1.25, 0]] as const;
  tone(o, { f: [[0, f * 0.95], [0.05, f]], vib, amp }); tone(o, { f: [[0, f * 1.9], [0.05, f * 2]], vib, amp, gain: 0.1 }); tone(o, { f: f * 3, vib, amp, gain: 0.05 });
  hiss(o, r, { f, q: 6, amp: [[0, 0], [0.03, 0.5], [0.1, 0.22], [0.9, 0.16], [1.25, 0]] }); hiss(o, r, { f: 3200, q: 0.8, rise: 0.008, fall: 0.05, gain: 0.12 }); room(o, 0.2, 0.9, 4200, 1.2); });
const kalimba = (m: number) => note("kalimba", m, 0.95, -23, (o, r) => { // tongues of iron on a wooden box
  ring(o, hz(m), [[1, 1, 0.9], [2, 0.18, 0.4], [3, 0.2, 0.3], [5.4, 0.3, 0.16], [8.9, 0.1, 0.06]]); ring(o, 420, [[1, 0.35, 0.07], [2.3, 0.2, 0.04]]); hiss(o, r, { f: 2200, fall: 0.01, gain: 0.3 }); room(o, 0.16, 0.7, 4200); });
const bassoon = (m: number) => note("reed", m, 0.75, -21, (o, r) => { // the grumpy one, for crooks and bosses
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.04, f]], wave: "saw", rise: 0.012, hold: 0.22, fall: 0.5 }); tone(o, { f: f * 1.003, wave: "hollow", rise: 0.012, hold: 0.2, fall: 0.5, gain: 0.8 });
  const x = o.slice(); filter(o, "band", 480, 2, 0.15, 1); filter(x, "band", 1180, 3); add(o, x, 0.7); drive(o, 1.7); hiss(o, r, { f: 1300, q: 2, fall: 0.025, gain: 0.2 }); room(o, 0.16, 0.8, 3000, 1.1); });

/** The museum needs these first, and every world has them too. */
export const workshop: Recipe[] = [ocarina(74), ocarina(83), kalimba(64), kalimba(76), kalimba(88), pizz(50), pizz(62), pizz(74)];
/** The band of the painted town. */
export const paintingBand: Recipe[] = [
  bass(47), strings("padMaj", [[55, 0.8], [60, 1], [64, 0.7], [67, 0.6]]), strings("padMin", [[55, 0.8], [60, 1], [63, 0.7], [67, 0.6]]),
  spicc(57), spicc(69), horn(60), horn(70), horn(80), celesta(74), celesta(88), clarinet(62), clarinet(71), clarinet(80), bassoon(50), bassoon(66),
];
