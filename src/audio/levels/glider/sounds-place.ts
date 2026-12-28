/** Paper Sky: airmail paper, wind, wooden fans, cork. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** A sheet of paper that bends: frrrp. */
export const sheet = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { for (let i = 0; i < len * 42; i++) hiss(o, r, { at: at + (i + r() * 0.7) / 42, f: between(r, 1500, 3600), q: 1.6, rise: 0.0008, fall: 0.02, gain: gain * between(r, 0.35, 1) * (0.6 + 0.4 * Math.sin((i / (len * 42)) * Math.PI)) }); hiss(o, r, { at, f: [[0, 700], [len * 0.5, 1500], [len, 800]], q: 0.8, amp: [[0, 0], [len * 0.4, 0.45 * gain], [len, 0]] }); };
/** A crease along a ruler: zzt, sharp at its end. */
export const crease = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { hiss(o, r, { at, f: [[0, f * 2.2], [0.11, f * 4]], q: 2.4, amp: [[0, 0], [0.006, 0.7 * gain], [0.1, 1.1 * gain], [0.13, 0]] }); tone(o, { at, f: [[0, f * 0.8], [0.11, f]], wave: "hollow", amp: [[0, 0], [0.01, 0.35 * gain], [0.11, 0.5 * gain], [0.2, 0]] }); wood(o, r, at + 0.11, f, 0.5 * gain); };
/** Wind that takes something along. */
export const gust = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { hiss(o, r, { at, f: [[0, a], [len * 0.45, b], [len, a * 1.2]], q: 1.1, amp: [[0, 0], [len * 0.35, gain], [len * 0.6, 0.8 * gain], [len, 0]] }); tone(o, { at, f: [[0, a], [len * 0.45, b * 0.8], [len, a]], vib: [6, 0.03], amp: [[0, 0], [len * 0.4, 0.16 * gain], [len, 0]] }); };
const kitebass = (m: number) => note("kitebass", m, 0.6000000000000001, -21.5, (o, r) => { // a long string in the wind, and somebody plucks it
  const f = hz(m); tone(o, { f: [[0, f * 1.02], [0.03, f]], wave: "saw", amp: [[0, 0], [0.007, 0.8], [0.21, 0.55], [0.46, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.006, 0.5], [0.39, 0]] }); drive(o, 2.1); filter(o, "low", [[0, 2000], [0.15, 1425], [0.46, 850]], 0.9); filter(o, "band", 660, 0.8, 0.5, 1); hiss(o, r, { f: 1900, q: 1, rise: 0.0005, fall: 0.012, gain: 0.25 }); walls(o, 0.14); });
const windwhistle = (m: number) => note("windwhistle", m, 1, -23.5, (o, r) => { // somebody whistles with both hands in the pockets
  const f = hz(m); tone(o, { f: [[0, f * 0.95], [0.035, f]], vib: [5.6, 0.008], amp: [[0, 0], [0.016, 0.9], [0.45, 0.75], [0.85, 0]] }); tone(o, { f: f * 2, vib: [5.6, 0.008], amp: [[0, 0], [0.016, 0.12], [0.7, 0]] }); hiss(o, r, { f, q: 3, amp: [[0, 0], [0.008, 0.45], [0.08, 0.16], [0.7, 0]] }); room(o, 0.22, 0.9, 5000, 1.3); });
const skyaccordion = (m: number) => note("skyaccordion", m, 1.1, -24, (o, r) => { // it breathes in and out with the wind
  const f = hz(m); for (const d of [0.994, 1.006]) tone(o, { f: f * d, wave: "saw", vib: [6.2, 0.007], amp: [[0, 0], [0.022, 0.7], [0.6, 0.6], [0.95, 0]], gain: 0.6 }); tone(o, { f: f * 2, amp: [[0, 0], [0.025, 0.35], [0.8, 0]] }); filter(o, "low", 3300 + f, 0.8); hiss(o, r, { f: 1900, q: 0.8, amp: [[0, 0], [0.012, 0.12], [0.6, 0]] }); room(o, 0.2, 0.9, 4600, 1.5); });
export const airmailhorn = (m: number) => note("airmailhorn", m, 0.92, -20.5, (o, r) => { // folded out of a map
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3300 + f], [0.2, 2079 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 1000, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.22, 0.9, 4800, 1.4); });
export const pinbell = (m: number) => note("pinbell", m, 1.0, -23, (o, r) => { // a drawing pin on a glass
  const f = hz(m); ring(o, f, [[1, 0.95, 0.8], [2.8, 0.28, 0.3], [5.3, 0.16, 0.12], [8.1, 0.07, 0.05]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.011, gain: 0.32 }); room(o, 0.22, 0.85, 5600, 1.2); });
const stringharp = (m: number) => note("stringharp", m, 1.05, -23, (o, r) => { // parcel string, eight in a row
  const f = hz(m); pluck(o, r, f, 0.6, 0.991); level(o); tone(o, { f: [[0, f * 1.01], [0.04, f]], wave: "hollow", vib: [4.8, 0.006], amp: [[0, 0], [0.004, 0.5], [0.35, 0.3], [0.8, 0]] }); drive(o, 1.4); hiss(o, r, { f: 2600, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.22, 0.9, 4800, 1.4); });

export const placeSounds: Recipe[] = [
  kitebass(46), kitebass(58), windwhistle(66), windwhistle(78), windwhistle(88), skyaccordion(62), skyaccordion(74), skyaccordion(86), airmailhorn(56), airmailhorn(68), airmailhorn(80), pinbell(76), pinbell(88), stringharp(57), stringharp(69), stringharp(81),
  { name: "mapdrum", seconds: 0.32, lufs: -22, make(o, r) { tone(o, { f: [[0, 460], [0.04, 280], [0.2, 235]], wave: "hollow", rise: 0.002, fall: 0.2, drive: 1.8 }); pat(o, r, 0, 1.2, 0.8); sheet(o, r, 0, 0.06, 0.5); drive(o, 1.5); walls(o, 0.14); } }, // a rolled-up map
  { name: "papersnare", seconds: 0.24, lufs: -25, takes: 3, make(o, r, n) { hiss(o, r, { f: [[0, 2100 + 250 * n], [0.12, 3300]], q: 0.7, amp: [[0, 0], [0.004, 1], [0.05, 0.5], [0.16, 0]] }); sheet(o, r, 0.001, 0.09, 0.6); walls(o, 0.18); } }, // brushes on paper
  { name: "pagetick", seconds: 0.12, lufs: -28, takes: 3, make(o, r, n) { hiss(o, r, { f: 3000 + 500 * n, q: 1.4, rise: 0.0006, fall: 0.03, gain: 1 }); wood(o, r, 0.001, 1500 + 130 * n, 0.35); } }, // ft
  // ------------------------------------------------ the fans, the wind and the cork, in the waves and at the boss
  { name: "fan.turns", seconds: 0.55, lufs: -18.5, make(o, r) { pat(o, r, 0, 1.4, 1.2); wood(o, r, 0, 420, 1.2); for (let i = 0; i < 6; i++) wood(o, r, 0.06 + i * 0.045, 760 + 60 * (i % 2), 0.7); wood(o, r, 0.36, 520, 1.2); pat(o, r, 0.36, 1.2, 0.9); drive(o, 1.6); walls(o, 0.18); } }, // tock, krrrt, TOCK: a quarter to the right
  { name: "fan.blows", seconds: 2.4, lufs: -25, loop: true, make(o, r) { hiss(o, r, { f: [[0, 700], [0.6, 1000], [1.2, 760], [1.8, 1050], [2.4, 700]], q: 0.9, rise: 0.001, hold: 3, gain: 0.8 }); for (let i = 0; i < 18; i++) hiss(o, r, { at: i * 0.1257, f: 1500, q: 1.5, rise: 0.03, fall: 0.05, gain: 0.35 }); return loop(o, 2.263); } }, // wup wup wup, and the wind
  { name: "wind.takes", seconds: 0.95, lufs: -18.5, make(o, r) { gust(o, r, 0, 0.8, 500, 1900, 1.3); sheet(o, r, 0.12, 0.45, 0.5); tone(o, { at: 0.05, f: [[0, 500], [0.35, 980], [0.7, 820]], wave: "hollow", vib: [9, 0.05], amp: [[0, 0], [0.05, 0.35], [0.6, 0.25], [0.75, 0]] }); walls(o, 0.16); } }, // huuuiiii: come along
  { name: "cork.sticks", seconds: 0.35, lufs: -20, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); wood(o, r, 0, 480 + 60 * n, 0.8); plop(o, r, 0.03, 560 + 80 * n, 0.7); drive(o, 1.5); walls(o, 0.16); } }, // plopp, on the board
  // The air: high wind, long grass, a page that turns, one bird that thinks it is a paper plane.
  { name: "papersky", seconds: 8.4, lufs: -40, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 520], [2, 860], [4.4, 480], [6.4, 920], [8.4, 520]], q: 0.8, rise: 0.001, hold: 9, gain: 0.16 }); for (const t of [1.2, 4.9]) sheet(o, r, t, 0.7, 0.05); for (const t of [2.6, 2.78, 6.9]) tone(o, { at: t, f: [[0, 1900], [0.05, 2500], [0.12, 2100]], amp: [[0, 0], [0.02, 0.03], [0.13, 0]] }); return loop(o, 8); } },
  { name: "cloud.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.7, 1.5); boing(o, 0.004, 320 + 30 * n, 0.45, 1.3); gust(o, r, 0.01, 0.5, 700, 1900, 0.7); drive(o, 1.8); walls(o, 0.18); } }, // bomm, off a cloud, and up
];
