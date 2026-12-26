/** The noodle street: china, lacquer, a pot that never stops, rain on paper and cloth. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Soup that thinks: blub, blub. */
export const simmer = (o: Buf, r: Rng, at: number, len: number, n: number, gain = 1) => { for (let i = 0; i < n; i++) plop(o, r, at + len * ((i + r() * 0.8) / n), between(r, 260, 620), gain * between(r, 0.3, 0.8)); };
/** A noodle that goes in: ssslllp, and its end claps on the lip. */
export const slurp = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { tone(o, { at, f: [[0, 420], [len, 1500]], wave: "saw", vib: [33, 0.09], amp: [[0, 0], [len * 0.15, 0.25 * gain], [len * 0.85, 0.35 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, 900], [len, 3400]], q: 2.4, amp: [[0, 0], [len * 0.15, 0.7 * gain], [len * 0.9, gain], [len, 0]] }); plop(o, r, at + len, 700, 0.8 * gain); };
export const bowl = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { ring(o, f, [[1, 0.7, 0.5], [2.32, 0.45, 0.28], [4.25, 0.25, 0.14], [6.6, 0.12, 0.07]], gain, at); hiss(o, r, { at, f: 4200, q: 1, rise: 0.0004, fall: 0.01, gain: 0.4 * gain }); };

const brothbass = (m: number) => note("brothbass", m, 0.75, -21.5, (o, r) => { // round and warm, and good for the belly
  const f = hz(m); pluck(o, r, f, 0.3, 0.988); level(o); tone(o, { f: [[0, f * 0.97], [0.04, f]], wave: "saw", amp: [[0, 0], [0.008, 0.7], [0.3, 0.45], [0.62, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.008, 0.4], [0.5, 0]] }); drive(o, 1.9); filter(o, "low", [[0, 1800], [0.2, 1000], [0.6, 700]], 0.9); filter(o, "band", 600, 0.8, 0.55, 1); hiss(o, r, { f: 1100, q: 1, rise: 0.0008, fall: 0.015, gain: 0.25 }); walls(o, 0.1); });
const noodlestring = (m: number) => note("noodlestring", m, 1.05, -22.5, (o, r) => { // plucked with a fork, and the string is not quite dry
  const f = hz(m); pluck(o, r, f, 0.55, 0.993); level(o); tone(o, { f: [[0, f * 1.02], [0.06, f]], wave: "hollow", vib: [6.4, 0.007], amp: [[0, 0], [0.004, 0.5], [0.35, 0.3], [0.8, 0]] }); drive(o, 1.3); filter(o, "band", 1200, 0.9, 0.75, 0.5); hiss(o, r, { f: 2900, q: 1, rise: 0.0005, fall: 0.014, gain: 0.35 }); room(o, 0.22, 0.8, 4800, 1.1); });
export const bowlchime = (m: number) => note("bowlchime", m, 1.1, -23, (o, r) => { bowl(o, r, 0, hz(m), 1); tone(o, { f: hz(m), amp: [[0, 0], [0.003, 0.25], [0.5, 0]] }); room(o, 0.22, 0.9, 5600, 1.1); }); // rice bowls, from small to big
const steamflute = (m: number) => note("steamflute", m, 2, -23.5, (o, r) => { // the kettle has learned a song
  const f = hz(m); tone(o, { f: [[0, f * 0.975], [0.06, f]], vib: [4.9, 0.007], amp: [[0, 0], [0.04, 0.9], [0.6, 0.85], [1.3, 0.7], [1.85, 0]] }); tone(o, { f: f * 2, vib: [4.9, 0.007], amp: [[0, 0], [0.05, 0.22], [1.7, 0]] }); hiss(o, r, { f, q: 3.5, amp: [[0, 0], [0.02, 0.8], [0.12, 0.35], [1.2, 0.25], [1.8, 0]] }); hiss(o, r, { f: 3600, q: 0.8, amp: [[0, 0], [0.02, 0.18], [0.3, 0.06], [1.6, 0]] }); room(o, 0.28, 1.1, 4600, 1.3); });
export const kettlehorn = (m: number) => note("kettlehorn", m, 0.9, -21, (o, r) => { // copper, and a little steam at the start of each note
  const f = hz(m); section(o, r, m, 3); drive(o, 1.5); filter(o, "low", [[0, 800 + f], [0.04, 3200 + f], [0.25, 2100 + f], [0.7, 900 + f]], 0.9); filter(o, "band", 900, 1.1, 0.6, 0.7); hiss(o, r, { f: 2900, q: 0.9, amp: [[0, 0], [0.008, 0.35], [0.08, 0.08], [0.5, 0]] }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.012 ? t / 0.012 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.2, 0.8, 4000, 1.2); });

export const placeSounds: Recipe[] = [
  brothbass(46), brothbass(57), noodlestring(64), noodlestring(76), noodlestring(88), bowlchime(76), bowlchime(89), steamflute(66), steamflute(78), kettlehorn(56), kettlehorn(68), kettlehorn(79),
  { name: "chopsticks", seconds: 0.1, lufs: -26, takes: 3, make(o, r, n) { wood(o, r, 0.001, [1250, 1480, 1360][n], 1); wood(o, r, 0.007, 1700 + 60 * n, 0.4); } },
  { name: "boardknife", seconds: 0.2, lufs: -24, takes: 2, make(o, r, n) { wood(o, r, 0.001, 520 + 40 * n, 1.1); hiss(o, r, { at: 0.001, f: 3100, q: 0.8, rise: 0.0005, fall: 0.03, gain: 0.8 }); tin(o, r, 0.001, 2300, 0.15, 0.5); walls(o, 0.18); } }, // tschopp
  { name: "soupdrum", seconds: 0.35, lufs: -22, make(o, r) { tone(o, { f: [[0, 400], [0.05, 265], [0.2, 225]], wave: "hollow", rise: 0.002, fall: 0.24, drive: 2 }); pat(o, r, 0, 1.2, 0.6); plop(o, r, 0.01, 300, 0.4); drive(o, 1.6); walls(o, 0.14); } },
  { name: "bubblepot", seconds: 0.16, lufs: -26, takes: 3, make(o, r, n) { plop(o, r, 0, [420, 560, 480][n], 1); plop(o, r, 0.05, [600, 460, 700][n], 0.5); } }, // blip
  // The air: rain on an awning, a pot, a gutter, paper lanterns that rub, bowls that are washed somewhere.
  { name: "noodlebar", seconds: 8.4, lufs: -40, loop: true, make(o, r) {
    hiss(o, r, { f: 2700, q: 0.5, rise: 0.001, hold: 9, gain: 0.06 }); hiss(o, r, { f: [[0, 600], [4, 760], [8.4, 600]], q: 0.7, rise: 0.001, hold: 9, gain: 0.08 }); for (let i = 0; i < 46; i++) hiss(o, r, { at: r() * 8.2, f: between(r, 900, 1900), q: 2.5, rise: 0.0006, fall: 0.018, gain: between(r, 0.04, 0.13) }); simmer(o, r, 0.1, 8, 22, 0.13); for (const [t, f] of [[2.3, 1500], [2.52, 1750], [6.1, 1600]] as const) bowl(o, r, t, f, 0.05); for (const t of [1.1, 3.9, 5.2, 7.3]) tone(o, { at: t, f: [[0, 900], [0.05, 1400]], rise: 0.001, fall: 0.07, gain: 0.1 }); return loop(o, 8); } },
  { name: "awn.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); boing(o, 0.004, 270 + 25 * n, 0.45, 1.1); hiss(o, r, { at: 0.01, f: [[0, 1700], [0.2, 900]], q: 0.8, rise: 0.003, fall: 0.2, gain: 0.7 }); for (let i = 0; i < 8; i++) tone(o, { at: 0.06 + i * 0.035, f: [[0, between(r, 1300, 2200)], [0.03, 2600]], rise: 0.001, fall: 0.04, gain: 0.14 }); drive(o, 1.6); walls(o, 0.18); } }, // whomp: the cloth throws him back, and all its drops too
];
