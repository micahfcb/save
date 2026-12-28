/** The great hall of everything: a full orchestra, and at the front one very small dot. */
import { drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, sprinkles, tin, whoosh, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** The dot: a tiny pip. */
export const pip = (o: Buf, r: Rng, at: number, f = 1200, gain = 1) => { tone(o, { at, f: [[0, f * 0.8], [0.02, f], [0.07, f * 0.94]], rise: 0.002, fall: 0.07, gain }); hiss(o, r, { at, f: 3000, q: 1, rise: 0.0005, fall: 0.008, gain: 0.3 * gain }); };
/** Everything rushes into one point, or out of it. */
export const rush = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { hiss(o, r, { at, f: [[0, a * 3], [len, b * 3]], q: 0.8, amp: [[0, 0], [len * 0.85, 0.9 * gain], [len, 0]] }); for (const k of [1, 1.5, 2.02]) tone(o, { at, f: [[0, a * k], [len, b * k]], wave: "saw", amp: [[0, 0], [len * 0.85, 0.3 * gain], [len, 0]] }); };
const everybass = (m: number) => note("everybass", m, 0.7, -21, (o, r) => { // all low strings in one row
  const f = hz(m); for (const d of [0.996, 1.004]) tone(o, { f: [[0, f * d * 1.02], [0.04, f * d]], wave: "saw", amp: [[0, 0], [0.007, 0.7], [0.3, 0.5], [0.58, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.006, 0.45], [0.45, 0]] }); drive(o, 2.1); filter(o, "low", [[0, 2400], [0.2, 1200], [0.58, 760]], 0.9); filter(o, "band", 650, 0.8, 0.5, 1); hiss(o, r, { f: 1500, q: 1, rise: 0.0006, fall: 0.014, gain: 0.25 }); walls(o, 0.16); });
const dotpiano = (m: number) => note("dotpiano", m, 0.95, -23, (o, r) => { // small, and it knows all the tunes
  const f = hz(m); ring(o, f, [[1, 0.95, 0.6], [2.004, 0.45, 0.4], [3.02, 0.26, 0.22], [4.05, 0.14, 0.12]]); wood(o, r, 0, 1050, 0.22); hiss(o, r, { f: 2900, q: 1, rise: 0.0005, fall: 0.011, gain: 0.3 }); tone(o, { f: f * 1.004, wave: "hollow", amp: [[0, 0], [0.002, 0.28], [0.25, 0.1], [0.6, 0]] }); room(o, 0.2, 1, 5200, 1.6); });
const everystrings = (m: number) => note("everystrings", m, 1.1, -23, (o, r) => { // every violin there is
  const f = hz(m); for (const d of [0.993, 1, 1.007]) tone(o, { f: f * d, wave: "saw", vib: [5.6 + d, 0.006], amp: [[0, 0], [0.018, 0.8], [0.5, 0.7], [0.92, 0]], gain: 0.4 }); filter(o, "low", [[0, 3600 + f], [0.9, 2200 + f]], 0.8); filter(o, "band", 1300, 0.8, 0.6, 0.6); hiss(o, r, { f: 2600, q: 1, amp: [[0, 0], [0.006, 0.25], [0.05, 0.05], [0.6, 0]] }); room(o, 0.24, 1.2, 4800, 1.9); });
export const everyhorn = (m: number) => note("everyhorn", m, 0.92, -20.5, (o, r) => { // and every horn
  const f = hz(m); section(o, r, m, 4); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3600 + f], [0.2, 2268 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 1100, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.26, 1.2, 4400, 1.9); });
export const birthbell = (m: number) => note("birthbell", m, 1.15, -23, (o, r) => { // a star is born
  const f = hz(m); ring(o, f, [[1, 0.95, 1], [2.005, 0.35, 0.5], [2.76, 0.26, 0.28], [5.4, 0.14, 0.1]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.011, gain: 0.32 }); room(o, 0.26, 1.2, 5600, 1.9); });
const everychoir = (m: number) => note("everychoir", m, 1.2, -23.5, (o, r) => { // everybody who was ever saved
  const f = hz(m); for (const [d, s, at] of [[1, 0.92, 0], [1.006, 1.1, 0.008], [0.994, 1.02, 0.014]] as const) voice(o, r, { at, f: [[0, f * d * 0.97], [0.05, f * d], [1, f * d]], amp: [[0, 0], [0.025, 0.9], [0.6, 0.85], [1, 0]], say: [[0, "o"], [0.12, "a"], [0.95, "a"]], size: s, breath: 0.1, vib: [5 + d, 0.008], gain: 0.5 }); tone(o, { f, wave: "hollow", amp: [[0, 0], [0.02, 0.4], [0.7, 0.3], [1, 0]], gain: 0.5 }); room(o, 0.28, 1.3, 4600, 2); });

export const placeSounds: Recipe[] = [
  everybass(44), everybass(56), dotpiano(64), dotpiano(76), dotpiano(88), everystrings(62), everystrings(74), everystrings(86), everyhorn(56), everyhorn(68), everyhorn(80), birthbell(76), birthbell(88), everychoir(62), everychoir(74), everychoir(86),
  { name: "everydrum", seconds: 0.42, lufs: -21, takes: 2, make(o, r, n) { tone(o, { f: [[0, 500 + 20 * n], [0.05, 270], [0.3, 215]], wave: "hollow", rise: 0.002, fall: 0.32, drive: 2 }); pat(o, r, 0, 1.6, 1); drive(o, 1.7); room(o, 0.18, 0.7, 4000, 1.8); } }, // DOMM
  { name: "everysnare", seconds: 0.28, lufs: -24, takes: 3, make(o, r, n) { hiss(o, r, { f: 2900 + 240 * n, q: 0.6, rise: 0.0006, fall: 0.11, gain: 1 }); tone(o, { f: [[0, 490 + 20 * n], [0.04, 360]], rise: 0.001, fall: 0.06, gain: 0.8 }); walls(o, 0.24); } },
  { name: "everydust", seconds: 0.2, lufs: -28, takes: 3, make(o, r, n) { hiss(o, r, { f: 4600 + 300 * n, q: 0.8, amp: [[0, 0], [0.004, 1], [0.03, 0.4], [0.1, 0]] }); sprinkles(o, r, 0.001, 0.09, 6, 0.6); } },
  { name: "pippip", seconds: 0.14, lufs: -27, takes: 3, make(o, r, n) { pip(o, r, 0.001, [980, 1170, 1310][n], 1); wood(o, r, 0.001, 900, 0.3); walls(o, 0.18); } }, // the dot counts
  // ------------------------------------------------ the small seeds in the waves
  { name: "seed.swells", seconds: 0.55, lufs: -19.5, make(o, r) { wood(o, r, 0, 820, 0.9); pat(o, r, 0, 1, 0.9); [0.02, 0.15, 0.26, 0.35, 0.42].forEach((t, i) => pip(o, r, t, 800 * 1.16 ** i, 0.9)); walls(o, 0.18); } }, // tock, pip pip pip-pip-pip
  { name: "seed.pops", seconds: 1.05, lufs: -17, make(o, r) { pat(o, r, 0, 1.9, 1.6); boing(o, 0.004, 294, 0.3, 0.9); whoosh(o, r, 0, 0.35, 600, 2600, 0.8, 0.3); sprinkles(o, r, 0.02, 0.7, 24, 1); [1047, 1319, 1568].forEach((f, i) => ring(o, f, [[1, 0.35, 0.5], [2.76, 0.12, 0.16]], 1, 0.03 + 0.05 * i)); drive(o, 1.4); walls(o, 0.2); } }, // PUMM: a very small big bang
  { name: "seed.tumbles", seconds: 0.4, lufs: -21.5, takes: 2, make(o, r, n) { boing(o, 0, 370 + 60 * n, 0.18, 0.9); pat(o, r, 0.2, 1.2, 1); walls(o, 0.18); } }, // wupp, plumps
  // The air: white nothing, and in it, very far away, a piece of every world: a bell, a drop, a gear, a bird, a laugh.
  { name: "bang", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 520], [3, 820], [6, 560], [8.4, 520]], q: 0.6, rise: 0.001, hold: 9, gain: 0.14 }); ring(o, 1319, [[1, 0.05, 0.6], [2.76, 0.02, 0.2]], 1, 0.7); plop(o, r, 1.9, 640, 0.08); for (let i = 0; i < 5; i++) wood(o, r, 2.9 + i * 0.12, 900, 0.05); for (const [t, f] of [[4.2, 2600], [4.34, 3100], [4.5, 2700]] as const) tone(o, { at: t, f: [[0, f], [0.07, f * 1.15]], rise: 0.004, fall: 0.08, gain: 0.045 }); tin(o, r, 5.5, 700, 0.05, 1); boing(o, 6.3, 392, 0.4, 0.05); pip(o, r, 7.3, 1200, 0.08); pip(o, r, 7.5, 1200, 0.06); return loop(o, 8); } },
  { name: "piece.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 290 + 25 * n, 0.45, 1.2); wood(o, r, 0.002, 470 + 40 * n, 0.6); ring(o, 1047 + 120 * n, [[1, 0.35, 0.4], [2.76, 0.15, 0.15]], 1, 0.01); pip(o, r, 0.3, 1200, 0.5); drive(o, 1.6); walls(o, 0.2); } }, // bomm, off a piece of the world, and pip
];
