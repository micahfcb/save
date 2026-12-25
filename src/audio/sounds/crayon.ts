/** The Fridge Door: a kitchen in the evening. Somebody hums at the stove, a child draws at the table. A small piano with steel rods, a mouth organ, glasses and a bottle, and pencil on paper keeps the time. Its Scribble is in scribble.ts. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Path, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, tin, wood } from "./clay.ts";
import { note } from "./orchestra.ts";

/** Graphite on paper with a table below it: lighter and smoother than chalk. */
export function pencil(o: Buf, r: Rng, at: number, len: number, from: number, to: number, gain = 1) {
  const f = (k: number): Path => [[0, from * k], [len, to * k]], amp = [[0, 0], [len * 0.25, 0.8 * gain], [len * 0.7, gain], [len, 0]] as const;
  hiss(o, r, { at, f: f(1), q: 1.1, amp }); hiss(o, r, { at, f: f(0.3), q: 2, amp, gain: 0.5 });
}

export const tinypiano = (m: number) => note("tinypiano", m, 1, -22, (o, r) => { // steel rods that were never quite in tune, and one hears the little keys
  const f = hz(m); ring(o, f, [[1, 1, 0.75], [1.004, 0.55, 0.6], [2.01, m < 70 ? 0.9 : 0.4, 0.4], [3.93, m < 70 ? 0.6 : 0.3, 0.16], [6.7, 0.12, 0.05]]); wood(o, r, 0, 820, 0.24); hiss(o, r, { f: 3300, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.12, 0.6, 4300); });
export const croon = (m: number) => note("croon", m, 1.7, -22.5, (o, r) => { // one person at the stove, lips shut, thinking of something else. It slides into each note
  const f = hz(m); voice(o, r, { f: [[0, f * 0.93], [0.11, f], [1.6, f]], amp: [[0, 0], [0.08, 0.85], [0.4, 1], [1.1, 0.75], [1.5, 0]], say: [[0, "m"], [0.2, "u"], [0.9, "u"], [1.4, "m"]], size: 0.98, breath: 0.09, vib: [5, 0.009] }); for (const k of [2, 3]) tone(o, { f: f * k, amp: [[0, 0], [0.1, 1], [1.1, 0.75], [1.5, 0]], gain: (m < 70 ? 0.26 : 0.1) / (k - 1) }); drive(o, 1.4); room(o, 0.18, 0.8, 3600, 1.1); });
export const harmonica = (m: number) => note("harmonica", m, 1.1, -21, (o, r) => { // two reeds that beat against each other, and a hand that opens in front of them: wah
  const f = hz(m), amp = [[0, 0], [0.022, 0.9], [0.1, 0.8], [0.4, 1], [0.7, 0.8], [0.94, 0]] as const; tone(o, { f: f * 0.9965, wave: "saw", amp, gain: 0.55 }); tone(o, { f: f * 1.0045, wave: "saw", phase: 0.4, amp, gain: 0.5 }); tone(o, { f: f * 2.003, wave: "hollow", amp, gain: 0.28 });
  filter(o, "band", [[0, 1000], [0.16, 2100], [0.55, 1700], [0.94, 900]], 0.9, 0.35, 1); hiss(o, r, { f: 2400, q: 1, amp, gain: 0.05 }); room(o, 0.14, 0.7, 4200); });
export const tumbler = (m: number) => note("tumbler", m, 1.4, -23, (o, r) => { // a spoon against a glass with some water in it
  ring(o, hz(m), [[1, 1, 1.1], [1.006, 0.35, 0.9], [2.32, 0.35, 0.4], [4.25, 0.2, 0.12]]); tin(o, r, 0, 2500, 0.1, 0.3); room(o, 0.16, 0.9, 6000, 1.2); });
const bottle = (m: number) => note("bottle", m, 0.8, -21, (o, r) => { // somebody blows over a bottle, and it answers with a soft thump
  const f = hz(m), amp = [[0, 0], [0.02, 1], [0.2, 0.75], [0.5, 0.45], [0.68, 0]] as const; tone(o, { f: [[0, f * 1.05], [0.05, f]], wave: "hollow", amp }); tone(o, { f: f * 2, wave: "hollow", amp, gain: 0.8 }); tone(o, { f: f * 4, wave: "hollow", amp, gain: m < 50 ? 0.75 : 0.4 }); hiss(o, r, { f: f * 4, q: 2, amp, gain: 0.35 }); wood(o, r, 0, 300, 0.25); drive(o, 1.9); });

export const crayonSounds: Recipe[] = [
  tinypiano(62), tinypiano(74), tinypiano(86), croon(50), croon(62), croon(74), harmonica(50), harmonica(62), harmonica(74), harmonica(86), tumbler(80), tumbler(93), bottle(45), bottle(55),
  // The brushes of this band are pencils: a long stroke, a short one, and a shake of small ones.
  { name: "sketch", seconds: 0.3, lufs: -25.5, takes: 3, make(o, r, n) { pencil(o, r, 0.002, [0.2, 0.09, 0.14][n], n % 2 ? 3300 : 2300, n % 2 ? 2500 : 3500); pat(o, r, 0, 0.3, 0.25); } },
  { name: "shading", seconds: 0.34, lufs: -28, takes: 2, make(o, r, n) { for (let i = 0; i < 4; i++) pencil(o, r, i * 0.066, 0.062, i % 2 ? 2900 + 200 * n : 2300, i % 2 ? 2300 : 2900 + 200 * n, 1 - 0.13 * i); } },
  { name: "pageflick", seconds: 0.25, lufs: -24.5, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 1300], [0.03, 2900 + 200 * n], [0.12, 1100]], q: 0.8, amp: [[0, 0], [0.004, 1], [0.03, 0.5], [0.15, 0]] }); wood(o, r, 0, 520 + 40 * n, 0.5); walls(o, 0.2); drive(o, 1.4); } }, // the corner of a page
  { name: "potlid", seconds: 0.4, lufs: -26, takes: 2, make(o, r, n) { tin(o, r, 0, 620 + 50 * n, 0.8, 1); tin(o, r, 0.028, 660 + 50 * n, 0.35, 0.6); drive(o, 1.4); } }, // the soup lifts its lid
  { name: "tabletop", seconds: 0.3, lufs: -22.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.2, 1); wood(o, r, 0, 205 + 15 * n, 0.8); drive(o, 1.8); walls(o, 0.13); } },
  // The air: the fridge purrs on two soft tones, a clock, a soup that simmers, a plate, a spoon, and rain that is not sure yet.
  { name: "kitchen", seconds: 8.4, lufs: -39, loop: true, make(o, r) {
    tone(o, { f: 233, vib: [2, 0.002], amp: [[0, 0.1], [8.4, 0.1]] }); tone(o, { f: 349.5, amp: [[0, 0.06], [4, 0.09], [8.4, 0.06]] }); hiss(o, r, { f: [[0, 420], [4, 600], [8.4, 420]], q: 0.8, rise: 0.001, hold: 9, gain: 0.2 });
    for (let t = 0.03; t < 8.3; t += 1) wood(o, r, t, Math.round(t) % 2 ? 1350 : 1600, 0.13); for (let i = 0; i < 34; i++) tone(o, { at: 0.1 + r() * 8, f: [[0, between(r, 300, 480)], [0.05, between(r, 560, 800)]], rise: 0.004, fall: 0.05, gain: 0.13 });
    tin(o, r, 2.35, 1500, 0.16, 1); tin(o, r, 2.52, 1720, 0.1, 0.8); tin(o, r, 6.1, 900, 0.14, 1.2); for (const [t, a, b] of [[4.2, 2300, 3100], [4.42, 3100, 2400], [4.6, 2400, 3200]] as const) pencil(o, r, t, 0.17, a, b, 0.28); return loop(o, 8); } },
  { name: "eraser.bounce", seconds: 0.75, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); boing(o, 0.008, 360 + 30 * n, 0.45, 1.1); boing(o, 0.05, 545 + 30 * n, 0.3, 0.4); hiss(o, r, { f: 1500, q: 0.8, rise: 0.0008, fall: 0.05, gain: 0.8 }); drive(o, 1.8); walls(o, 0.16); } }, // a lump of rubber as large as a sofa
];
