/** A print lab at night: stepper motors, plastic thread, spools, neon. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, whoosh, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** A motor that takes one step: zip, or zup. */
export const zip = (o: Buf, r: Rng, at: number, f: number, len = 0.09, gain = 1) => { tone(o, { at, f: [[0, f * 0.8], [0.012, f], [len, f]], wave: "saw", amp: [[0, 0], [0.004, 0.5 * gain], [len * 0.8, 0.42 * gain], [len, 0]] }); tone(o, { at, f: [[0, f * 1.6], [0.012, f * 2], [len, f * 2]], wave: "hollow", amp: [[0, 0], [0.004, 0.3 * gain], [len * 0.8, 0.22 * gain], [len, 0]] }); hiss(o, r, { at, f: 2800, q: 1.2, rise: 0.0005, fall: 0.008, gain: 0.3 * gain }); };
/** An empty spool: hollow plastic. */
export const reel = (o: Buf, r: Rng, at: number, f = 520, gain = 1) => { wood(o, r, at, f, gain); tone(o, { at, f: [[0, f * 1.3], [0.03, f]], wave: "hollow", rise: 0.001, fall: 0.09, gain: 0.5 * gain }); pat(o, r, at, 0.8 * gain, 0.6 * gain); };
/** Soft plastic that comes out in loops. */
export const noodle = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { squelch(o, r, at, len, 280, 1500, gain); for (let i = 0; i < len * 14; i++) plop(o, r, at + i / 14, between(r, 380, 900), 0.4 * gain); };
/** A rubber duck, out of the machine and still warm. */
export const quack = (o: Buf, at: number, gain = 1) => { tone(o, { at, f: [[0, 640], [0.05, 880], [0.17, 600]], wave: "saw", vib: [33, 0.06], amp: [[0, 0], [0.008, 0.7 * gain], [0.12, 0.5 * gain], [0.18, 0]] }); tone(o, { at, f: [[0, 1280], [0.05, 1760], [0.17, 1200]], wave: "hollow", amp: [[0, 0], [0.008, 0.4 * gain], [0.18, 0]] }); };
const motorbass = (m: number) => note("motorbass", m, 0.6, -21.5, (o, r) => { // the big motor under the table
  const f = hz(m); tone(o, { f: [[0, f * 0.86], [0.02, f]], wave: "saw", amp: [[0, 0], [0.006, 0.8], [0.22, 0.6], [0.46, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.005, 0.55], [0.4, 0]] }); drive(o, 2.1); filter(o, "low", [[0, 2300], [0.15, 1300], [0.46, 800]], 0.9); filter(o, "band", 660, 0.8, 0.5, 1); hiss(o, r, { f: 2100, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); walls(o, 0.14); });
const steplead = (m: number) => note("steplead", m, 0.8, -23, (o, r) => { // a small motor that sings: zip, zup
  const f = hz(m); for (const [k, g] of [[1, 0.6], [2.003, 0.3], [3, 0.14]] as const) tone(o, { f: [[0, f * k * 0.85], [0.016, f * k]], wave: "hollow", vib: [27, 0.003], amp: [[0, 0], [0.005, g], [0.3, 0.7 * g], [0.42, 0]] }); tone(o, { f, wave: "saw", amp: [[0, 0], [0.005, 0.25], [0.3, 0.14], [0.4, 0]] }); hiss(o, r, { f: 2900, q: 1.1, rise: 0.0005, fall: 0.012, gain: 0.35 }); drive(o, 1.5); room(o, 0.2, 0.7, 4800, 1.1); });
const threadharp = (m: number) => note("threadharp", m, 1.0, -23, (o, r) => { // tight plastic thread, plucked
  const f = hz(m); pluck(o, r, f, 0.55, 0.99); level(o); tone(o, { f: [[0, f * 1.02], [0.04, f]], wave: "hollow", amp: [[0, 0], [0.004, 0.5], [0.3, 0.3], [0.7, 0]] }); drive(o, 1.4); hiss(o, r, { f: 2500, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.22, 0.9, 4800, 1.4); });
export const nozzlehorn = (m: number) => note("nozzlehorn", m, 0.92, -20.5, (o, r) => { // warm, and a little proud
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3200 + f], [0.2, 2016 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 1050, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.2, 0.8, 4400, 1.2); });
export const neonbell = (m: number) => note("neonbell", m, 1.0, -23, (o, r) => { // a neon tube that somebody taps
  const f = hz(m); ring(o, f, [[1, 0.95, 0.9], [2.62, 0.3, 0.32], [5.1, 0.18, 0.12], [8.2, 0.08, 0.05]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.011, gain: 0.32 }); room(o, 0.22, 0.85, 5600, 1.2); });
const neonpad = (m: number) => note("neonpad", m, 1.1, -24, (o, r) => { // the light itself, very soft
  const f = hz(m); for (const d of [0.994, 1.006]) tone(o, { f: f * d, wave: "hollow", vib: [4.6, 0.006], amp: [[0, 0], [0.025, 0.7], [0.6, 0.6], [0.95, 0]], gain: 0.6 }); tone(o, { f: f * 2, amp: [[0, 0], [0.03, 0.25], [0.8, 0]] }); filter(o, "low", 2800 + f, 0.8); hiss(o, r, { f: 1900, q: 0.8, amp: [[0, 0], [0.012, 0.16], [0.6, 0]] }); room(o, 0.22, 1, 4600, 1.6); });

export const placeSounds: Recipe[] = [
  motorbass(46), motorbass(58), steplead(64), steplead(76), steplead(88), threadharp(57), threadharp(69), threadharp(81), nozzlehorn(56), nozzlehorn(68), nozzlehorn(80), neonbell(76), neonbell(88), neonpad(62), neonpad(74), neonpad(86),
  { name: "platekick", seconds: 0.32, lufs: -21.5, make(o, r) { tone(o, { f: [[0, 500], [0.035, 275], [0.18, 225]], wave: "hollow", rise: 0.002, fall: 0.2, drive: 2 }); pat(o, r, 0, 1.2, 0.7); drive(o, 1.6); walls(o, 0.14); } }, // the warm plate
  { name: "clipsnare", seconds: 0.22, lufs: -24.5, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 2300 + 250 * n], [0.08, 3300]], q: 0.8, rise: 0.0006, fall: 0.09, gain: 1 }); reel(o, r, 0.001, 620 + 50 * n, 0.8); walls(o, 0.2); } }, // clack
  { name: "ticker", seconds: 0.12, lufs: -28, takes: 3, make(o, r, n) { zip(o, r, 0.001, [1760, 2093, 1568][n], 0.035, 0.8); wood(o, r, 0.001, 1900, 0.4); } }, // tk, tk
  // ------------------------------------------------ the spools, in the waves and at the boss
  { name: "spool.comes", seconds: 0.5, lufs: -21, make(o, r) { [0, 0.13].forEach((t, i) => { plop(o, r, t, 420 + 130 * i, 1); reel(o, r, t + 0.02, 560 + 90 * i, 0.9); }); drive(o, 1.4); walls(o, 0.16); } }, // plop, plop: on their stands
  { name: "spool.up", seconds: 0.45, lufs: -19.5, make(o, r) { reel(o, r, 0, 600, 1.2); for (let i = 0; i < 5; i++) wood(o, r, 0.08 + i * 0.035, 1100 + 70 * i, 0.7); tone(o, { at: 0.02, f: [[0, 440], [0.2, 760]], wave: "hollow", amp: [[0, 0], [0.02, 0.4], [0.2, 0]] }); walls(o, 0.16); } }, // tock, krrrt: over his head
  { name: "spool.slips", seconds: 0.75, lufs: -20.5, make(o, r) { for (const [t, g] of [[0, 1.2], [0.17, 0.8], [0.28, 0.5]] as const) reel(o, r, t, 480 + 60 * g, g); for (let i = 0; i < 9; i++) wood(o, r, 0.36 + i * 0.032, 760 + 40 * (i % 2), 0.45 - 0.03 * i); walls(o, 0.16); } }, // tock, tock, tok, krrrrr: it rolls home
  { name: "spool.loads", seconds: 0.75, lufs: -19, make(o, r) { tone(o, { f: [[0, 392], [0.54, 1175]], wave: "saw", vib: [37, 0.05], amp: [[0, 0], [0.02, 0.4], [0.5, 0.5], [0.55, 0]] }); whoosh(o, r, 0, 0.5, 600, 2000, 0.7, 0.7); reel(o, r, 0.56, 640, 1.3); wood(o, r, 0.6, 1300, 0.8); drive(o, 1.5); walls(o, 0.16); } }, // wirrrrr-KLICK
  { name: "noodles.burst", seconds: 1.45, lufs: -17, make(o, r) { pat(o, r, 0, 1.6, 1.3); noodle(o, r, 0, 0.6, 1.2); tone(o, { f: [[0, 420], [0.12, 260], [0.5, 520]], wave: "saw", vib: [23, 0.14], amp: [[0, 0], [0.01, 0.6], [0.45, 0.5], [0.55, 0]] }); for (let i = 0; i < 9; i++) plop(o, r, 0.6 + i * 0.085, 500 + 45 * i, 0.8 - 0.05 * i); [0.62, 0.8, 0.98].forEach((t, i) => boing(o, t, 330 + 60 * i, 0.12, 0.5)); drive(o, 1.6); walls(o, 0.18); } }, // splurrrrp, and plip plip plip plip
  { name: "duck.quacks", seconds: 0.75, lufs: -20, make(o, r) { zip(o, r, 0, 660, 0.09, 0.8); zip(o, r, 0.11, 880, 0.09, 0.8); plop(o, r, 0.24, 520, 0.9); quack(o, 0.34, 1); drive(o, 1.3); walls(o, 0.18); } }, // zip-zup, plop: quack
  // The air: neon hum, two small motors at the other end of the room, and now and then a layer is ready: tik.
  { name: "printlab", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    for (const [f, g] of [[196, 0.05], [392, 0.035], [588, 0.02]] as const) tone(o, { f, wave: "hollow", vib: [0.5, 0.002], amp: [[0, g], [8.4, g]] }); hiss(o, r, { f: [[0, 700], [4, 900], [8.4, 700]], q: 0.7, rise: 0.001, hold: 9, gain: 0.08 }); for (const [t, f] of [[0.6, 523], [0.75, 659], [0.9, 523], [3.1, 587], [3.25, 784], [3.4, 587], [3.55, 784], [6.2, 659], [6.35, 523]] as const) zip(o, r, t, f, 0.11, 0.05); for (const t of [1.6, 4.5, 7.2]) wood(o, r, t, 1500, 0.08); return loop(o, 8); } },
  { name: "pad.bounce", seconds: 0.7, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 300 + 25 * n, 0.4, 1.3); reel(o, r, 0.002, 520 + 40 * n, 0.7); drive(o, 2.1); walls(o, 0.2); } }, // bomm, off soft plastic
];
