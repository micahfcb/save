/** The pop-up book: a toy brass band and a crowd cut out of paper. The field who thinks that he is the boss is in pitch.ts. */
import { between, drive, filter, hiss, hz, loop, ring, room, samples, shape, tone, voice, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, wood } from "./clay.ts";
import { note } from "./orchestra.ts";

export const cornet = (m: number) => note("cornet", m, 1.1, -20.5, (o, r) => { // tin, small, proud, and never quite clean
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "saw", vib: [6.2, 0.005], rise: 0.006, hold: 9 }); tone(o, { f: f * 1.005, wave: "hollow", rise: 0.006, hold: 9, gain: 0.6 }); drive(o, 1.6);
  filter(o, "low", [[0, 1500 + f], [0.04, 4200 + f], [0.3, 2600 + f]], 0.8); filter(o, "band", 1650, 1.1, 0.35, 1); hiss(o, r, { f: f * 3, q: 2, rise: 0.003, fall: 0.04, gain: 0.2 }); shape(o, { amp: [[0, 0], [0.02, 1], [0.12, 0.75], [0.7, 0.68], [0.95, 0]] }); room(o, 0.15, 0.7, 4000); });
const tuba = (m: number) => note("tuba", m, 0.8, -20.5, (o, r) => { // oom
  const f = hz(m); tone(o, { f: [[0, f * 0.92], [0.05, f]], wave: "saw", rise: 0.014, hold: 0.2, fall: 0.5 }); filter(o, "low", [[0, 500], [0.06, 1500], [0.5, 700]], 1); drive(o, 3); filter(o, "band", 760, 0.8, 0.35, 1.1); hiss(o, r, { f: 700, q: 1.5, rise: 0.008, fall: 0.06, gain: 0.3 }); room(o, 0.14, 0.7, 2800, 1.1); });
const concertina = (m: number) => note("concertina", m, 1.4, -22, (o, r) => { // folded paper that breathes: two reeds for each button
  const f = hz(m), amp = [[0, 0], [0.05, 0.9], [0.2, 0.8], [0.8, 1], [1.15, 0]] as const; tone(o, { f: f * 0.9965, wave: "saw", amp, gain: 0.6 }); tone(o, { f: f * 1.0035, wave: "saw", phase: 0.4, amp, gain: 0.6 }); tone(o, { f: f * 2, wave: "hollow", amp, gain: 0.2 });
  filter(o, "low", 3600, 0.7); filter(o, "band", 1250, 1, 0.5, 0.7); hiss(o, r, { f: 1700, q: 1, amp, gain: 0.03 }); wood(o, r, 0, 900, 0.12); room(o, 0.14, 0.7, 4200); });
export const glock = (m: number) => note("glock", m, 1.1, -24, (o, r) => { // a toy with a wooden hammer
  ring(o, hz(m), [[1, 1, 1.1], [2.76, 0.3, 0.35], [5.4, 0.16, 0.1]]); wood(o, r, 0, 1300, 0.2); room(o, 0.18, 0.9, 5000); });

/** Many small sheets, one after the other: a stand that unfolds, a flag, a page. */
export function flutter(o: Buf, r: Rng, at: number, len: number, count: number, from: number, to: number, gain = 1) {
  for (let i = 0; i < count; i++) { const k = i / count, f = from * (to / from) ** k; hiss(o, r, { at: at + len * k + r() * 0.006, f: f * between(r, 0.9, 1.1), q: 1.1, rise: 0.0015, fall: between(r, 0.02, 0.045), gain: gain * between(r, 0.6, 1) }); }
}
function claps(o: Buf, r: Rng, at: number, people: number, gain = 1) { for (let i = 0; i < people; i++) hiss(o, r, { at: at + r() * 0.022, f: between(r, 950, 1900), q: 1.3, rise: 0.0006, fall: between(r, 0.03, 0.07), gain: (gain * between(r, 0.5, 1)) / Math.sqrt(people) }); }
/** Little people of card. They are more rustle than voice. */
function people(o: Buf, r: Rng, len: number, f: readonly [number, number], mouth: "a" | "o" | "e") {
  for (let i = 0; i < 4; i++) { const k = between(r, 0.8, 1.35), l = len * between(r, 0.8, 1); voice(o, r, { at: r() * 0.07, f: [[0, f[0] * k], [l * 0.3, f[1] * k], [l, f[0] * k * 0.9]], amp: [[0, 0], [0.05, 0.5], [l * 0.5, 0.45], [l, 0]], say: [[0, mouth === "o" ? "u" : "e"], [0.1, mouth], [l, mouth]], size: between(r, 1.2, 1.6), breath: 0.55, gain: 0.6 }); }
  flutter(o, r, 0, len * 0.9, Math.round(len * 40), 1800, 2600, 0.45);
}
export const popupSounds: Recipe[] = [
  cornet(66), cornet(76), cornet(87), tuba(45), tuba(57), concertina(62), concertina(73), concertina(84), glock(79), glock(92),
  { name: "clap", seconds: 0.2, lufs: -23, takes: 3, make(o, r) { claps(o, r, 0, 5); walls(o, 0.2); } },
  { name: "flap", seconds: 0.12, lufs: -27, takes: 3, make(o, r, n) { hiss(o, r, { f: 2100 + 200 * n, q: 0.9, rise: 0.001, fall: 0.06, gain: 1 }); wood(o, r, 0, 540, 0.25); } }, // a snare made of card
  { name: "crowd", seconds: 4.4, lufs: -36, loop: true, make(o, r) { // many sheets of paper that cannot sit still, and a murmur
    for (let t = 0; t < 4.36; t += between(r, 0.02, 0.07)) hiss(o, r, { at: t, f: between(r, 1200, 3200), q: 1.2, rise: 0.006, fall: between(r, 0.03, 0.09), gain: between(r, 0.15, 0.7) });
    for (let i = 0; i < 7; i++) { const f = between(r, 210, 330); voice(o, r, { at: i * 0.5, f: [[0, f], [0.5, f * 1.15], [0.8, f * 0.9]], amp: [[0, 0], [0.2, 0.2], [0.8, 0]], say: [[0, "o"], [0.3, "a"], [0.8, "u"]], size: 1.3, breath: 0.4 }); }
    return loop(o, 3.9); } },
  { name: "crowd.cheer", seconds: 1.5, lufs: -21, takes: 2, make(o, r, n) { people(o, r, 1.1, n ? [380, 520] : [330, 560], n ? "e" : "a"); for (let t = 0.15; t < 1.2; t += between(r, 0.05, 0.1)) claps(o, r, t, 2, 0.5 * (1.3 - t)); walls(o, 0.2); } },
  { name: "crowd.ooh", seconds: 0.9, lufs: -23, takes: 2, make(o, r, n) { people(o, r, 0.75, n ? [420, 300] : [460, 340], "o"); walls(o, 0.2); } },
  { name: "whistle", seconds: 0.62, lufs: -21, takes: 2, make(o, r, n) { // a small pea in a small whistle
    const len = n ? 0.42 : 0.5; for (const f of [2050, 2170]) tone(o, { f: [[0, f * 0.95], [0.04, f], [len, f * 0.99]], vib: [31, 0.018], amp: [[0, 0], [0.02, 0.6], [len - 0.05, 0.6], [len, 0]] });
    hiss(o, r, { f: 2300, q: 2, amp: [[0, 0], [0.02, 0.35], [len, 0]] }); for (let i = 0; i < o.length; i++) o[i] *= 0.7 + 0.3 * Math.sin((i / samples(1)) * 2 * Math.PI * 31); walls(o, 0.2); } },
  { name: "stand.up", seconds: 0.8, lufs: -17.5, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 700], [0.1, 1900]], q: 1.8, amp: [[0, 0], [0.08, 0.9], [0.12, 0]] }); flutter(o, r, 0.08, 0.2, 13, 900, 2700); pat(o, r, 0.3, 1.2, 1); hiss(o, r, { at: 0.3, f: 1700 + 150 * n, q: 0.7, rise: 0.0006, fall: 0.09, gain: 1.5 }); wood(o, r, 0.3, 380, 0.7); walls(o, 0.2); drive(o, 1.8); } }, // zip, frrrrt, FLAP
  { name: "stand.down", seconds: 0.8, lufs: -19, takes: 2, make(o, r) { hiss(o, r, { f: [[0, 1700], [0.1, 700]], q: 1.8, amp: [[0, 0], [0.05, 0.8], [0.12, 0]] }); flutter(o, r, 0.06, 0.24, 13, 2600, 800); pat(o, r, 0.31, 1.5, 0.9); hiss(o, r, { at: 0.31, f: [[0, 900], [0.2, 400]], q: 0.7, rise: 0.004, fall: 0.22, gain: 1 }); walls(o, 0.2); } }, // and a puff of air under the page
  { name: "stand.slap", seconds: 0.6, lufs: -16.5, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 2300], [0.1, 900]], q: 0.7, rise: 0.0006, fall: 0.11, gain: 1.5 }); pat(o, r, 0, 1.6, 1.3); wood(o, r, 0.002, 300 + 25 * n, 0.7); boing(o, 0.05, 360 + 30 * n, 0.4, 0.8); drive(o, 1.9); walls(o, 0.18); } }, // a sheet of card on a head
  { name: "stand.bounce", seconds: 0.75, lufs: -17, takes: 2, make(o, r, n) { hiss(o, r, { f: 1500 + 150 * n, q: 0.7, rise: 0.0006, fall: 0.07, gain: 1.4 }); pat(o, r, 0, 1, 0.9); boing(o, 0.004, 330 + 20 * n, 0.5, 0.8); flutter(o, r, 0.04, 0.4, 16, 2000, 1500, 0.6); drive(o, 1.6); walls(o, 0.18); } },
];
