/** The building site: planks, pipes, real sand, and men and women who hum while they carry. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, iron, pat, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Sand that runs, falls or is cut. */
export const sand = (o: Buf, r: Rng, at: number, len: number, gain = 1, f = 2600) => { hiss(o, r, { at, f: [[0, f], [len * 0.4, f * 0.8], [len, f * 0.55]], q: 0.7, amp: [[0, 0], [Math.min(0.01, len * 0.1), gain], [len * 0.4, 0.55 * gain], [len, 0]] }); for (let i = 0; i < len * 60; i++) hiss(o, r, { at: at + r() * len * 0.9, f: between(r, 1800, 5000), q: 2, rise: 0.0004, fall: 0.006, gain: gain * between(r, 0.2, 0.7) }); };

const plankbass = (m: number) => note("plankbass", m, 0.7, -21, (o, r) => { // a plank over two barrels, and somebody walks on it
  const f = hz(m); pluck(o, r, f, 0.4, 0.985); level(o); tone(o, { f: [[0, f * 0.98], [0.03, f]], wave: "saw", amp: [[0, 0], [0.008, 0.7], [0.25, 0.4], [0.58, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.004, 0.35], [0.12, 0]] }); drive(o, 2); filter(o, "low", [[0, 2200], [0.2, 1000], [0.6, 700]], 0.9); filter(o, "band", 620, 0.8, 0.55, 1); wood(o, r, 0, 520, 0.35); walls(o, 0.1); });
const singingsaw = (m: number) => note("singingsaw", m, 1.7, -23, (o, r) => { // bent over the knee, it sings like a lady far away
  const f = hz(m); for (const [k, g] of [[1, 1], [2, 0.42], [3, 0.2]] as const) tone(o, { f: [[0, f * k * 0.965], [0.07, f * k]], vib: [5.4, 0.007], amp: [[0, 0], [0.045, 0.8 * g], [0.5, g], [1.1, 0.7 * g], [1.6, 0]] }); hiss(o, r, { f: f * 2, q: 3, amp: [[0, 0], [0.02, 0.12], [0.3, 0.05], [1.4, 0]] }); room(o, 0.3, 1.1, 5000, 1.3); });
export const siteshorn = (m: number) => note("siteshorn", m, 0.95, -20.5, (o, r) => { // the horn that says when it is Monday
  const f = hz(m); section(o, r, m, 3); tone(o, { f: [[0, f * 0.96], [0.03, f]], wave: "hollow", amp: [[0, 0], [0.012, 0.5], [0.4, 0.4], [0.75, 0]] }); drive(o, 1.7); filter(o, "low", [[0, 800 + f], [0.04, 3000 + f], [0.25, 2000 + f], [0.75, 900 + f]], 0.8); filter(o, "band", 800, 0.9, 0.6, 0.7); hiss(o, r, { f: f * 1.8, q: 1.3, rise: 0.002, fall: 0.03, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.012 ? t / 0.012 : t < 0.35 ? 1 - 0.35 * (t / 0.35) : Math.max(0, 0.65 * (1 - (t - 0.35) / 0.42)); } room(o, 0.18, 0.8, 3800, 1.2); });
export const scaffold = (m: number) => note("scaffold", m, 1, -23, (o, r) => { // a pipe on a pipe
  const f = hz(m); ring(o, f, [[1, 0.8, 0.75], [2.76, 0.5, 0.35], [5.4, 0.22, 0.12], [8.9, 0.08, 0.05]]); tone(o, { f, amp: [[0, 0], [0.003, 0.3], [0.4, 0]] }); hiss(o, r, { f: 4200, q: 1, rise: 0.0004, fall: 0.01, gain: 0.35 }); room(o, 0.2, 0.8, 5600, 1.1); });
const crew = (m: number) => note("crew", m, 1.2, -22.5, (o, r) => { // ho
  const f = hz(m); for (const [d, s, at] of [[1, 0.86, 0], [1.006, 0.78, 0.01], [0.995, 0.95, 0.016]] as const) voice(o, r, { at, f: [[0, f * d * 0.96], [0.05, f * d], [1, f * d]], amp: [[0, 0], [0.018, 1], [0.25, 0.85], [0.7, 0.5], [1, 0]], say: [[0, "a"], [0.1, "o"], [1, "o"]], size: s, breath: 0.16, rough: 0.05, vib: [4.6 + d, 0.006], gain: 0.5 }); hiss(o, r, { f: 1300, q: 0.9, rise: 0.003, fall: 0.05, gain: 0.25 }); room(o, 0.22, 0.8, 3600, 1.2); });

export const placeSounds: Recipe[] = [
  plankbass(41), plankbass(53), singingsaw(64), singingsaw(76), siteshorn(52), siteshorn(64), siteshorn(76), scaffold(76), scaffold(88), crew(58), crew(70),
  { name: "hammer", seconds: 0.25, lufs: -24, takes: 3, make(o, r, n) { iron(o, r, 0.001, 980 + 90 * n, 0.5, 0.16); wood(o, r, 0.001, 640 + 30 * n, 0.9); hiss(o, r, { at: 0.001, f: 3300, q: 0.9, rise: 0.0004, fall: 0.012, gain: 0.4 }); drive(o, 1.4); walls(o, 0.2); } }, // tok, a bit off, because the nail is bent
  { name: "shovel", seconds: 0.3, lufs: -26, takes: 2, make(o, r, n) { sand(o, r, 0, 0.17, 1, 2800 + 300 * n); tin(o, r, 0.005, 1300 + 100 * n, 0.12, 0.5); } }, // krrsch
  { name: "barrel", seconds: 0.35, lufs: -22, make(o, r) { tone(o, { f: [[0, 420], [0.04, 260], [0.2, 215]], wave: "hollow", rise: 0.001, fall: 0.24, drive: 2 }); tin(o, r, 0, 310, 0.5, 0.8); pat(o, r, 0, 1.1, 0.6); drive(o, 1.7); walls(o, 0.16); } }, // dunk
  // The air: wind over sand, a mixer that turns and turns, a crane that creaks, a blackbird on it.
  { name: "building", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 700], [3, 1100], [6, 650], [8.4, 700]], q: 0.6, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 11; i++) { const t = 0.05 + i * 0.75; hiss(o, r, { at: t, f: [[0, 900], [0.3, 1500], [0.6, 800]], q: 0.9, amp: [[0, 0], [0.25, 0.12], [0.6, 0]] }); wood(o, r, t + 0.3, 300, 0.05); } tone(o, { at: 3.1, f: [[0, 520], [0.5, 610], [0.9, 540]], wave: "hollow", vib: [13, 0.03], amp: [[0, 0], [0.2, 0.05], [0.7, 0.04], [0.9, 0]] });
    for (const [t, a, b] of [[5.2, 2100, 2500], [5.42, 2600, 2200], [5.62, 1900, 2800], [5.95, 2400, 2000]] as const) tone(o, { at: t, f: [[0, a], [0.13, b]], amp: [[0, 0], [0.02, 0.07], [0.1, 0.06], [0.15, 0]] }); return loop(o, 8); } },
  { name: "sand.bounce", seconds: 0.7, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 260 + 25 * n, 0.4, 1); wood(o, r, 0, 360 + 30 * n, 0.7); sand(o, r, 0.03, 0.4, 0.6); drive(o, 1.6); walls(o, 0.16); } }, // bommm, off the bent plank, and it rains sand
];
