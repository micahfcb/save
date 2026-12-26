/** The woven castle: reeds, strings, skins, and a wind that lives in banners. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Heavy cloth in the wind: flapp, flapp. */
export const cloth = (o: Buf, r: Rng, at: number, len: number, gain = 1, f = 900) => { const n = Math.max(2, Math.round(len * 9)); for (let i = 0; i < n; i++) hiss(o, r, { at: at + (len * i) / n, f: [[0, f * between(r, 1.2, 1.9)], [0.07, f * 0.7]], q: 0.9, rise: 0.003, fall: 0.09, gain: gain * between(r, 0.5, 1) }); };

const threadbass = (m: number) => note("threadbass", m, 0.75, -21, (o, r) => { // a rope over a chest
  const f = hz(m); pluck(o, r, f, 0.45, 0.987); level(o); tone(o, { f, wave: "saw", amp: [[0, 0], [0.006, 0.6], [0.3, 0.35], [0.62, 0]] }); drive(o, 1.9); filter(o, "low", [[0, 2400], [0.15, 1200], [0.6, 700]], 0.9); filter(o, "band", 700, 0.8, 0.55, 1); hiss(o, r, { f: 1700, q: 1, rise: 0.0006, fall: 0.015, gain: 0.3 }); walls(o, 0.1); });
export const shawm = (m: number) => note("shawm", m, 1.05, -22.5, (o, r) => { // a goose that went to a good school
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "saw", vib: [6, 0.006], amp: [[0, 0], [0.012, 1], [0.4, 0.85], [0.85, 0]] }); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "hollow", vib: [6, 0.006], amp: [[0, 0], [0.012, 0.6], [0.8, 0]] }); filter(o, "band", 1500, 1.8, 0.35, 0.9); filter(o, "band", 3000, 1.6, 0.8, 0.35); hiss(o, r, { f: 2500, q: 1.4, amp: [[0, 0], [0.006, 0.3], [0.05, 0.06], [0.7, 0]] }); room(o, 0.24, 0.9, 4600, 1.2); });
export const cittern = (m: number) => note("cittern", m, 1.1, -22.5, (o, r) => { // two strings for each note, and a feather that plucks
  const f = hz(m); pluck(o, r, f, 0.75, 0.993); level(o); const x = o.slice(); o.fill(0); for (let i = 0; i < x.length; i++) o[i] = 0.7 * x[i] + (i > 260 ? 0.45 * x[i - 260] : 0); tone(o, { f: f * 2, amp: [[0, 0], [0.003, 0.2], [0.35, 0]] }); hiss(o, r, { f: 3800, q: 1, rise: 0.0005, fall: 0.012, gain: 0.35 }); room(o, 0.22, 0.8, 5000, 1.1); });
export const herald = (m: number) => note("herald", m, 0.95, -20.5, (o, r) => { // four of them on the tower, with cloth hanging from the horns
  const f = hz(m); section(o, r, m, 4); drive(o, 1.8); filter(o, "low", [[0, 1000 + f], [0.03, 4400 + f], [0.2, 2900 + f], [0.75, 1200 + f]], 0.9); filter(o, "band", 1250, 1, 0.6, 0.6); hiss(o, r, { f: f * 2, q: 1.6, rise: 0.002, fall: 0.025, gain: 0.14 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.01 ? t / 0.01 : t < 0.35 ? 1 - 0.35 * (t / 0.35) : Math.max(0, 0.65 * (1 - (t - 0.35) / 0.42)); } room(o, 0.26, 1, 4400, 1.4); });
const bourdon = (m: number) => note("bourdon", m, 2.1, -25, (o, r) => { // the bag of the pipe never needs to breathe
  const f = hz(m); for (const d of [0.997, 1.003]) tone(o, { f: f * d, wave: "saw", amp: [[0, 0], [0.12, 0.8], [1.3, 0.8], [2, 0]], gain: 0.5 }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.12, 0.3], [1.3, 0.3], [2, 0]] }); filter(o, "low", 1900 + f, 0.8); filter(o, "band", 1100, 1.2, 0.7, 0.5); hiss(o, r, { f: 1500, q: 1, amp: [[0, 0], [0.1, 0.04], [1.9, 0]] }); room(o, 0.2, 0.8, 3600, 1.2); });

export const placeSounds: Recipe[] = [
  threadbass(44), threadbass(56), shawm(66), shawm(78), cittern(64), cittern(76), cittern(88), herald(54), herald(66), herald(78), bourdon(58), bourdon(67),
  { name: "tabor", seconds: 0.28, lufs: -23, takes: 2, make(o, r, n) { tone(o, { f: [[0, 460 + 20 * n], [0.05, 300]], wave: "hollow", rise: 0.001, fall: 0.17, drive: 1.6 }); hiss(o, r, { f: 1700, q: 0.7, rise: 0.0006, fall: 0.06, gain: 0.8 }); pat(o, r, 0, 0.9, 0.5); walls(o, 0.16); } }, // dumm
  { name: "nakers", seconds: 0.25, lufs: -24, takes: 3, make(o, r, n) { tone(o, { f: [[0, [420, 520, 470][n]], [0.04, [330, 410, 370][n]]], rise: 0.001, fall: 0.18, drive: 1.8 }); hiss(o, r, { f: 1400, q: 1, rise: 0.0006, fall: 0.025, gain: 0.7 }); walls(o, 0.18); } }, // two small kettles on a belt
  { name: "shoebells", seconds: 0.25, lufs: -27, takes: 3, make(o, r) { for (let i = 0; i < 7; i++) ring(o, between(r, 2700, 4600), [[1, 0.5, between(r, 0.05, 0.14)], [1.6, 0.2, 0.04]], between(r, 0.4, 1), 0.001 + i * 0.005); } }, // tsching
  // The air: wind in long banners, ropes that knock on poles, swallows, a cart far below.
  { name: "tapestry", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 520], [2.5, 900], [5, 560], [7, 820], [8.4, 520]], q: 0.7, rise: 0.001, hold: 9, gain: 0.13 }); for (const [t, l, g] of [[0.5, 0.7, 0.14], [2.6, 0.9, 0.18], [5.2, 0.6, 0.12], [6.7, 0.9, 0.16]] as const) cloth(o, r, t, l, g); for (const t of [1.6, 1.84, 4.1, 6.2, 6.4]) wood(o, r, t, 760, 0.06); for (let i = 0; i < 9; i++) tone(o, { at: 3.3 + i * 0.09, f: [[0, 3100 + 250 * (i % 3)], [0.05, 3700]], rise: 0.004, fall: 0.05, gain: 0.035 }); return loop(o, 8); } },
  { name: "cloth.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 250 + 25 * n, 0.4, 0.9); cloth(o, r, 0.02, 0.4, 0.9, 1100); tone(o, { f: [[0, 290], [0.07, 480 + 30 * n], [0.25, 320]], wave: "hollow", rise: 0.002, fall: 0.22, gain: 0.6 }); drive(o, 1.6); walls(o, 0.18); } }, // whumpf: a fat pillow with tassels
  // The banners, in the waves and at the boss: somebody pulls the cord.
  { name: "banner.up", seconds: 0.7, lufs: -18.5, make(o, r) { wood(o, r, 0.001, 640, 0.7); for (let i = 0; i < 13; i++) { const t = 0.03 + i * 0.032; wood(o, r, t, 420 + 34 * i, 0.55); hiss(o, r, { at: t, f: 1200 + 110 * i, q: 1.1, rise: 0.002, fall: 0.04, gain: 0.6 }); } cloth(o, r, 0.02, 0.42, 0.8, 1300); wood(o, r, 0.47, 520, 1.3); pat(o, r, 0.47, 1.2, 0.8); drive(o, 1.5); walls(o, 0.2); } },
  // rrrrrrp, klack
  { name: "banner.giggle", seconds: 0.55, lufs: -24, takes: 2, make(o, r, n) { for (let i = 0; i < 4; i++) voice(o, r, { at: 0.01 + i * 0.105, f: [[0, 560 + 50 * n], [0.03, 640 + 50 * n - 25 * i], [0.075, 540]], amp: [[0, 0], [0.012, 1], [0.05, 0.7], [0.08, 0]], say: [[0, "i"]], size: 1.3, rough: 0.1, breath: 0.3 }); filter(o, "band", 1100, 0.9, 0.35, 0.8); cloth(o, r, 0.4, 0.12, 0.35, 1500); drive(o, 1.4); walls(o, 0.16); } },
];
