/** The toy town in a cardboard box: a wind-up orchestra of steel combs, tin horns and a tin drum, and walls of card. Its robot is in robot.ts. */
import { between, drive, filter, hiss, hz, loop, ring, room, shape, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "./clay.ts";
import { note } from "./orchestra.ts";
import { flutter } from "./popup.ts";

export const musicbox = (m: number) => note("musicbox", m, 1.1, -23, (o, r) => { // a tooth of a steel comb, plucked by a pin, on a thin lid
  const f = hz(m); ring(o, f, [[1, 1, 0.95], [1.004, 0.4, 0.8], [2.01, 0.14, 0.4], [6.27, 0.34, 0.1], [9.1, 0.12, 0.04]]); ring(o, 830, [[1, 0.22, 0.05], [1.9, 0.14, 0.03]]); hiss(o, r, { f: 4600, q: 1.2, rise: 0.0005, fall: 0.012, gain: 0.5 }); room(o, 0.13, 0.6, 5200); });
const toypiano = (m: number) => note("toypiano", m, 0.75, -22, (o, r) => { // short rods, hard little hammers, and one hears the keys
  const f = hz(m); ring(o, f, [[1, 1, 0.6], [2, 0.3, 0.3], [3.02, 0.55, 0.22], [5.93, 0.35, 0.09]]); wood(o, r, 0, 760, 0.45); drive(o, 1.5); walls(o, 0.16); });
export const tinhorn = (m: number) => note("tinhorn", m, 0.85, -20.5, (o, r) => { // stamped out of sheet metal: all nose, no chest
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.025, f]], wave: "saw", vib: [7, 0.006], rise: 0.005, hold: 9 }); tone(o, { f: f * 2.004, wave: "saw", rise: 0.005, hold: 9, gain: 0.35 }); drive(o, 2.2);
  filter(o, "band", [[0, 1100], [0.05, 2300], [0.4, 1900]], 1.3, 0.3, 1); filter(o, "low", 5200, 0.7); hiss(o, r, { f: 2600, q: 1.5, rise: 0.002, fall: 0.03, gain: 0.2 }); shape(o, { amp: [[0, 0], [0.014, 1], [0.1, 0.72], [0.5, 0.62], [0.68, 0]] }); room(o, 0.12, 0.5, 4600); });
const oompah = (m: number) => note("oompah", m, 0.6, -20.5, (o, r) => { // the biggest horn of the toy band, as big as a thumb
  const f = hz(m); tone(o, { f: [[0, f * 0.9], [0.035, f]], wave: "hollow", rise: 0.008, hold: 0.14, fall: 0.36 }); tone(o, { f, wave: "saw", rise: 0.008, hold: 0.1, fall: 0.3, gain: 0.5 }); drive(o, 3); filter(o, "band", 880, 0.9, 0.3, 1.2); hiss(o, r, { f: 900, q: 1.4, rise: 0.004, fall: 0.04, gain: 0.35 }); walls(o, 0.14); });
const pipes = (m: number) => note("pipes", m, 1.35, -22.5, (o, r) => { // the organ of a merry-go-round: wooden pipes on a bellows that trembles
  const f = hz(m), amp = [[0, 0], [0.03, 0.9], [0.12, 0.8], [0.85, 0.9], [1.12, 0]] as const, vib = [6.4, 0.006] as const; tone(o, { f, wave: "hollow", amp, vib, gain: 0.7 }); tone(o, { f: f * 2.003, amp, vib, gain: 0.35 }); tone(o, { f: f * 3.997, amp, vib, gain: 0.12 });
  hiss(o, r, { f: f * 3, q: 2, rise: 0.004, fall: 0.05, gain: 0.35 }); filter(o, "low", 3800, 0.7); room(o, 0.13, 0.6, 4200); });

/** The teeth of a toothed wheel under a spring. `gaps` in seconds from the first to the last. */
export function ratchet(o: Buf, r: Rng, at: number, len: number, gaps: readonly [number, number], f: readonly [number, number], gain = 1) {
  for (let t = 0; t < len; ) { const k = t / len, h = f[0] * (f[1] / f[0]) ** k; ring(o, h * between(r, 0.96, 1.04), [[1, 0.6, 0.03], [1.62, 0.5, 0.02], [2.9, 0.35, 0.012]], gain * between(r, 0.75, 1), at + t); hiss(o, r, { at: at + t, f: 2600, q: 1, rise: 0.0005, fall: 0.012, gain: 0.5 * gain }); t += gaps[0] * (gaps[1] / gaps[0]) ** k; }
}
export const tinSounds: Recipe[] = [
  musicbox(78), musicbox(92), toypiano(64), toypiano(78), tinhorn(62), tinhorn(74), tinhorn(86), oompah(45), oompah(57), pipes(62), pipes(74), pipes(85),
  { name: "tindrum", seconds: 0.2, lufs: -23, takes: 3, make(o, r, n) { ring(o, 410 + 12 * n, [[1, 0.8, 0.09], [1.59, 0.5, 0.06], [2.3, 0.3, 0.04]]); hiss(o, r, { f: 3600, q: 0.7, rise: 0.0005, fall: 0.09, gain: 0.7 }); drive(o, 1.4); } }, // a child's drum: skin like paper, snares like a rattle
  { name: "cog", seconds: 0.07, lufs: -27, takes: 2, make(o, r, n) { ring(o, n ? 1050 : 1420, [[1, 0.8, 0.035], [2.7, 0.4, 0.015]]); hiss(o, r, { f: 3000, q: 1, rise: 0.0005, fall: 0.012, gain: 0.5 }); } }, // tick, tock
  { name: "zing", seconds: 0.5, lufs: -25, make(o, r) { ring(o, 1830, [[1, 0.4, 0.4], [1.48, 0.4, 0.35], [2.13, 0.35, 0.3], [2.9, 0.3, 0.2]]); hiss(o, r, { f: 5200, kind: "high", rise: 0.0005, fall: 0.3, gain: 0.8 }); } }, // two bottle caps
  { name: "wind", seconds: 0.55, lufs: -23, takes: 2, make(o, r, n) { ratchet(o, r, 0, 0.42, [0.055, 0.075], [900 + 60 * n, 1150 + 60 * n]); tone(o, { f: [[0, 300], [0.42, 380]], wave: "hollow", amp: [[0, 0], [0.1, 0.12], [0.4, 0.16], [0.46, 0]] }); walls(o, 0.2); } }, // somebody turns the key
  { name: "town", seconds: 4.5, lufs: -38, loop: true, make(o, r) { // a box full of small clocks that do not agree
    for (const [gap, f, g] of [[0.25, 1300, 0.7], [0.4, 900, 0.8], [0.571, 1900, 0.4]] as const) for (let t = 0.05; t < 4.45; t += gap) ring(o, f * between(r, 0.98, 1.02), [[1, 0.6, 0.03], [2.6, 0.3, 0.015]], g * between(r, 0.6, 1), t + r() * 0.008);
    hiss(o, r, { f: 620, q: 0.8, rise: 0.001, hold: 9, gain: 0.12 }); for (const t of [0.9, 2.7]) flutter(o, r, t, 0.3, 5, 700, 900, 0.3); return loop(o, 4); } },
  // ------------------------------------------------ the walls of card, each with the ring of a tin can
  { name: "card.up", seconds: 0.75, lufs: -18.5, takes: 2, make(o, r, n) { tin(o, r, 0, 1250 + 90 * n, 0.5, 0.7); hiss(o, r, { at: 0.02, f: [[0, 520], [0.2, 1700]], q: 1.2, amp: [[0, 0], [0.16, 1], [0.21, 0]] }); pat(o, r, 0.22, 1.1, 1); wood(o, r, 0.22, 310 + 15 * n, 0.9); flutter(o, r, 0.24, 0.2, 5, 1300, 900, 0.3); walls(o, 0.2); drive(o, 1.4); } }, // clink, shhh, tock: it stands
  { name: "card.down", seconds: 0.65, lufs: -20, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.24, 500, 1300, 0.7, 0.8); hiss(o, r, { at: 0.2, f: [[0, 1500], [0.15, 480]], q: 0.7, rise: 0.001, fall: 0.2, gain: 1.2 }); wood(o, r, 0.2, 260 + 14 * n, 0.8); tin(o, r, 0.27, 1300 + 80 * n, 0.3, 0.6); walls(o, 0.2); } }, // flat on the ground, and the can rattles once
  { name: "card.slap", seconds: 0.6, lufs: -16.5, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 2000], [0.1, 700]], q: 0.7, rise: 0.0006, fall: 0.12, gain: 1.5 }); pat(o, r, 0, 1.6, 1.3); ring(o, 420 + 24 * n, [[1, 0.8, 0.35], [1.51, 0.5, 0.22], [2.4, 0.3, 0.12]], 0.8); boing(o, 0.05, 330 + 30 * n, 0.35, 0.5); drive(o, 1.8); walls(o, 0.18); } }, // a head against card
  { name: "drum.bounce", seconds: 0.8, lufs: -16.8, takes: 2, make(o, r, n) { ring(o, 236 + 12 * n, [[1, 1, 0.45], [1.59, 0.7, 0.3], [2.14, 0.5, 0.2], [2.65, 0.35, 0.14]]); hiss(o, r, { f: 3000, q: 0.7, rise: 0.0006, fall: 0.22, gain: 0.8 }); pat(o, r, 0, 1, 0.8); boing(o, 0.01, 300 + 20 * n, 0.4, 0.5); drive(o, 2); walls(o, 0.18); } }, // off the skin of the big toy drum
];
