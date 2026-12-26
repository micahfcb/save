/** The Snow Globe: glass, frost, felt, and toy drums that are taller than a hero. All of it stands under a dome, so everything has a small round echo. */
import { between, drive, filter, hiss, hz, loop, pluck, ring, room, shape, tone, voice, walls, level, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, wood } from "../../sounds/clay.ts";
import { note } from "../../sounds/orchestra.ts";

/** Wrapping paper, crumpled: a run of small dry cracks. */
export function crumple(o: Buf, r: Rng, at: number, len: number, gain = 1, f = 2300) { const n = Math.round(4 + len * 42); for (let i = 0; i < n; i++) hiss(o, r, { at: at + len * ((i + r()) / n), f: f * between(r, 0.6, 1.5), q: 1.3, rise: 0.0005, fall: between(r, 0.008, 0.03), gain: gain * between(r, 0.3, 1) * Math.sin(Math.PI * (0.12 + (0.8 * i) / n)) }); }
/** A ribbon that is pulled: zwip. */
export function ribbon(o: Buf, r: Rng, at: number, len: number, f: number, gain = 1) { tone(o, { at, f: [[0, f], [len, f * 2.3]], wave: "hollow", vib: [38, 0.02], amp: [[0, 0], [len * 0.2, 0.6 * gain], [len * 0.85, 0.7 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, f * 2], [len, f * 4]], q: 1.2, amp: [[0, 0], [len * 0.3, 0.6 * gain], [len, 0]] }); }
export const jingle = (o: Buf, r: Rng, at: number, gain = 1, n = 5) => { for (let i = 0; i < n; i++) ring(o, between(r, 3100, 5200), [[1, 0.5, 0.09], [1.51, 0.35, 0.06]], gain * between(r, 0.4, 0.9), at + r() * 0.02); };

export const flake = (m: number) => note("flake", m, 1.3, -23, (o, r) => { // a glass bell, no larger than a thumb
  ring(o, hz(m), [[1, 0.9, 1.15], [1.003, 0.35, 1], [2.02, 0.22, 0.5], [3.93, 0.3, 0.28], [6.8, 0.12, 0.1]]); hiss(o, r, { f: 3800, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.26, 1.2, 6000, 1.3); });
const icewhistle = (m: number) => note("icewhistle", m, 1.45, -23, (o, r) => { // an icicle with holes in it
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.06, f]], vib: [5.4, 0.006], amp: [[0, 0], [0.05, 0.9], [0.2, 1], [0.8, 0.75], [1.3, 0]] }); tone(o, { f: f * 2, vib: [5.4, 0.006], amp: [[0, 0], [0.04, 0.2], [1.2, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.03, 0.1], [0.5, 0]] }); hiss(o, r, { f: f * 1.5, q: 1.4, amp: [[0, 0], [0.03, 0.4], [0.12, 0.13], [1.1, 0.08], [1.3, 0]] }); room(o, 0.32, 1.2, 5000, 1.4); });
const snowchoir = (m: number) => note("snowchoir", m, 1.5, -23.5, (o, r) => { // three in woolen hats
  const f = hz(m); for (const [d, s, at] of [[1, 1, 0], [1.006, 1.12, 0.012], [0.995, 1.25, 0.02]] as const) voice(o, r, { at, f: [[0, f * d * 0.97], [0.07, f * d], [1.3, f * d]], amp: [[0, 0], [0.06, 0.8], [0.3, 1], [0.8, 0.7], [1.3, 0]], say: [[0, "m"], [0.07, "u"], [1.2, "u"]], size: s, breath: 0.1, vib: [5 + d, 0.008], gain: 0.5 }); tone(o, { f, amp: [[0, 0], [0.06, 0.5], [0.8, 0.35], [1.3, 0]], gain: 0.5 }); room(o, 0.34, 1.3, 4200, 1.4); });
export const toyhorn = (m: number) => note("toyhorn", m, 0.95, -20.5, (o, r) => { // a horn for a toy guard, with a mitten in its bell
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "saw", vib: [5.5, 0.004], amp: [[0, 0], [0.018, 1], [0.1, 0.8], [0.4, 0.7], [0.75, 0]] }); filter(o, "low", [[0, 1200 + f], [0.05, 3400 + f], [0.7, 1200 + f]], 0.9); filter(o, "band", 1250, 1.1, 0.5, 1); hiss(o, r, { f: f * 2.5, q: 1.4, rise: 0.003, fall: 0.03, gain: 0.16 }); room(o, 0.2, 0.8, 4600, 1.1); });
const nutbass = (m: number) => note("nutbass", m, 0.8, -21.5, (o, r) => { // a wooden box with one string
  pluck(o, r, hz(m), 0.42, 0.989, 1); level(o); tone(o, { f: hz(m) * 2, rise: 0.003, fall: 0.5, gain: 0.35 }); drive(o, 2); filter(o, "band", 520, 0.9, 0.6, 0.9); wood(o, r, 0, 330, 0.35); shape(o, { rise: 0.001, hold: 0.06, fall: 0.85 }); walls(o, 0.14); });
const steeple = (m: number) => note("steeple", m, 2.6, -25, (o, r) => { // the clock on the tower, wrapped in snow
  ring(o, hz(m), [[1, 0.7, 2.4], [1.19, 0.4, 1.8], [1.5, 0.35, 1.4], [2, 0.6, 1.6], [2.74, 0.3, 0.8], [4.1, 0.15, 0.4]]); hiss(o, r, { f: 900, q: 1, rise: 0.002, fall: 0.04, gain: 0.2 }); room(o, 0.4, 1.6, 2600, 1.6); });

export const placeSounds: Recipe[] = [
  flake(74), flake(88), icewhistle(74), icewhistle(86), snowchoir(60), snowchoir(74), toyhorn(52), toyhorn(64), toyhorn(76), nutbass(41), nutbass(51), steeple(67),
  { name: "sleighbells", seconds: 0.28, lufs: -27, takes: 3, make(o, r, n) { jingle(o, r, 0.002, 1, 7); jingle(o, r, 0.055 + 0.008 * n, 0.45, 4); hiss(o, r, { f: 5200, q: 0.8, rise: 0.001, fall: 0.05, gain: 0.3 }); } },
  { name: "tamtoy", seconds: 0.3, lufs: -23.5, takes: 2, make(o, r, n) { tone(o, { f: [[0, 420 + 30 * n], [0.04, 300 + 20 * n]], rise: 0.001, fall: 0.14 }); ring(o, 710 + 40 * n, [[1, 0.4, 0.09], [1.6, 0.3, 0.06]]); hiss(o, r, { f: 2600, q: 0.6, rise: 0.0005, fall: 0.07, gain: 0.7 }); walls(o, 0.2); } }, // tam!
  { name: "bigtoydrum", seconds: 0.55, lufs: -22, make(o, r) { tone(o, { f: [[0, 330], [0.09, 240]], wave: "hollow", rise: 0.002, fall: 0.22, drive: 3 }); ring(o, 470, [[1, 0.6, 0.2], [1.6, 0.4, 0.12]]); pat(o, r, 0, 1.2, 0.9); drive(o, 1.7); room(o, 0.2, 0.7, 3000, 1.3); } },
  // The air: a round quiet, as below a lid of glass. Snow that ticks on it from inside, a breath of wind that finds no door, a sleigh somewhere.
  { name: "snowglobe", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 520], [3, 900], [5.4, 640], [8.4, 520]], q: 0.8, rise: 0.001, hold: 9, gain: 0.12 }); hiss(o, r, { f: 5200, q: 0.5, rise: 0.001, hold: 9, gain: 0.02 }); for (const [f, g] of [[587.3, 0.028], [880, 0.02], [1174.7, 0.014]] as const) tone(o, { f, vib: [0.4, 0.002], amp: [[0, g], [4, g * 0.4], [8.4, g]] });
    for (let i = 0; i < 46; i++) ring(o, between(r, 2400, 6200), [[1, 1, 0.05]], between(r, 0.02, 0.09), 0.1 + r() * 8.1); for (const t of [4.8, 5.23, 5.66, 6.09]) jingle(o, r, t, 0.1 * (1 - Math.abs(t - 5.4) / 1.5), 4); return loop(o, 8); } },
  { name: "toydrum.bounce", seconds: 0.85, lufs: -17, takes: 2, make(o, r, n) { tone(o, { f: [[0, 300 + 25 * n], [0.07, 190 + 15 * n]], rise: 0.0015, fall: 0.35, drive: 2, gain: 1.2 }); ring(o, 430 + 30 * n, [[1, 0.6, 0.3], [1.6, 0.4, 0.2], [2.3, 0.2, 0.1]]); hiss(o, r, { f: 1700, q: 0.7, rise: 0.0006, fall: 0.06, gain: 1 }); boing(o, 0.06, 360 + 30 * n, 0.35, 0.5); hiss(o, r, { at: 0.02, f: 2900, q: 0.7, amp: [[0, 0], [0.01, 0.5], [0.25, 0]] }); jingle(o, r, 0.1, 0.5); jingle(o, r, 0.26, 0.3); drive(o, 1.7); room(o, 0.18, 0.7, 4200, 1.2); } }, // BOMMM, and all its small bells
  // The presents of the waves.
  { name: "present.giggle", seconds: 0.72, lufs: -22.5, takes: 2, make(o, r, n) { [0, 0.11, 0.22, 0.33].forEach((t, i) => voice(o, r, { at: 0.03 + t, f: [[0, (520 + 40 * n) * 1.06 ** i], [0.08, (430 + 40 * n) * 1.06 ** i]], amp: [[0, 0], [0.012, 1], [0.05, 0.7], [0.085, 0]], say: [[0, i % 2 ? "i" : "u"]], size: 1.35 })); filter(o, "low", 1700, 0.8); for (let i = 0; i < 6; i++) wood(o, r, i * 0.085, i % 2 ? 360 : 300, 0.35); crumple(o, r, 0, 0.55, 0.4); drive(o, 1.4); walls(o, 0.2); } }, // hihihi, through cardboard, and the box shakes
  { name: "present.pop", seconds: 0.95, lufs: -17, make(o, r) { pat(o, r, 0, 1.2, 1); ribbon(o, r, 0.02, 0.09, 900, 0.5); tone(o, { at: 0.004, f: [[0, 240], [0.06, 700]], wave: "hollow", rise: 0.002, fall: 0.12 }); boing(o, 0.06, 300, 0.5, 0.8); crumple(o, r, 0.05, 0.4, 0.9); jingle(o, r, 0.12, 0.6, 8); drive(o, 1.6); walls(o, 0.2); } }, // pop! And somebody flies out
  { name: "present.empty", seconds: 0.75, lufs: -22, make(o, r) { wood(o, r, 0, 420, 0.7); crumple(o, r, 0.01, 0.25, 0.7); tone(o, { at: 0.12, f: [[0, 500], [0.18, 330], [0.5, 210]], wave: "hollow", vib: [7, 0.03], amp: [[0, 0], [0.02, 0.6], [0.35, 0.4], [0.5, 0]] }); walls(o, 0.22); } }, // nobody at home: bwoooh
];
