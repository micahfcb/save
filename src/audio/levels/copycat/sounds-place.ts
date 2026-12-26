/** The hall of mirrors: wet fingers on glass, warm bulbs, plush, and an organ that runs on steam. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Light on glass: a handful of tiny bells that run up or down. */
export const glint = (o: Buf, at: number, n: number, a: number, b: number, gain = 1, step = 0.03) => { for (let i = 0; i < n; i++) ring(o, a * (b / a) ** (i / Math.max(1, n - 1)), [[1, 0.4 * gain, 0.22], [2.76, 0.12 * gain, 0.08]], 1, at + i * step); };

const velvetbass = (m: number) => note("velvetbass", m, 0.8, -21.5, (o, r) => { // it walks on carpet
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.04, f]], wave: "saw", amp: [[0, 0], [0.01, 0.9], [0.3, 0.6], [0.68, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.01, 0.5], [0.55, 0]] }); drive(o, 1.9); filter(o, "low", [[0, 1500], [0.2, 1000], [0.65, 650]], 0.9); filter(o, "band", 680, 0.8, 0.5, 1); hiss(o, r, { f: 1300, q: 1, rise: 0.0008, fall: 0.012, gain: 0.2 }); walls(o, 0.1); });
const wetglass = (m: number) => note("wetglass", m, 1.6, -23, (o, r) => { // a finger on the edge of a glass
  const f = hz(m); tone(o, { f: [[0, f * 0.985], [0.05, f]], vib: [5.2, 0.005], amp: [[0, 0], [0.03, 0.9], [0.5, 0.8], [1.4, 0]] }); tone(o, { f: f * 2.0, vib: [5.2, 0.005], amp: [[0, 0], [0.05, 0.5], [1.2, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.04, 0.36], [0.8, 0]] }); ring(o, f, [[1, 0.35, 0.8], [2.32, 0.12, 0.3]]); hiss(o, r, { f: f * 2.4, q: 3, amp: [[0, 0], [0.015, 0.35], [0.2, 0.06], [1, 0]] }); room(o, 0.3, 1.2, 5600, 1.4); });
export const bulbchime = (m: number) => note("bulbchime", m, 1.05, -23, (o, r) => { // a warm bulb that is tapped
  const f = hz(m); ring(o, f, [[1, 0.9, 0.8], [2.1, 0.3, 0.35], [3.9, 0.22, 0.16], [6.3, 0.12, 0.07]]); hiss(o, r, { f: 5000, q: 1, rise: 0.0004, fall: 0.008, gain: 0.35 }); room(o, 0.26, 1, 6000, 1.3); });
const steamorgan = (m: number) => note("steamorgan", m, 1.2, -23, (o, r) => { // the small one, beside the ticket window
  const f = hz(m); for (const [k, g, d] of [[1, 0.9, 1], [1, 0.4, 1.006], [2, 0.62, 1], [3, 0.42, 1], [4, 0.22, 1]] as const) tone(o, { f: [[0, f * k * d * 0.985], [0.03, f * k * d]], vib: [6.2, 0.005], amp: [[0, 0], [0.018, g], [0.5, g * 0.85], [1, 0]] }); hiss(o, r, { f: f * 2, q: 1.2, amp: [[0, 0], [0.008, 0.55], [0.06, 0.12], [0.8, 0]] }); room(o, 0.24, 0.9, 5000, 1.2); });
export const fairhorn = (m: number) => note("fairhorn", m, 0.9, -21, (o, r) => { // ladies and gentlemen!
  const f = hz(m); section(o, r, m, 2); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "hollow", vib: [6.5, 0.006], amp: [[0, 0], [0.012, 0.5], [0.7, 0]] }); drive(o, 1.6); filter(o, "low", [[0, 900 + f], [0.03, 3800 + f], [0.22, 2500 + f], [0.7, 1100 + f]], 0.9); filter(o, "band", 1450, 1.1, 0.6, 0.6); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.025, gain: 0.14 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.22, 0.8, 4600, 1.2); });

export const placeSounds: Recipe[] = [
  velvetbass(41), velvetbass(53), wetglass(65), wetglass(77), bulbchime(75), bulbchime(87), steamorgan(60), steamorgan(72), steamorgan(84), fairhorn(53), fairhorn(65), fairhorn(76),
  { name: "fingersnap", seconds: 0.2, lufs: -25, takes: 2, make(o, r, n) { hiss(o, r, { at: 0.001, f: 2300 + 200 * n, q: 2.2, rise: 0.0004, fall: 0.03, gain: 1 }); tone(o, { at: 0.001, f: [[0, 1700 + 100 * n], [0.02, 1300]], rise: 0.0006, fall: 0.025, gain: 0.7 }); walls(o, 0.35); } },
  { name: "brushes", seconds: 0.2, lufs: -27, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 3000 + 500 * n], [0.12, 2300]], q: 0.6, rise: 0.004, fall: 0.12, gain: 1 }); hiss(o, r, { f: 1400, q: 1, rise: 0.001, fall: 0.02, gain: 0.5 }); } },
  { name: "velvetdrum", seconds: 0.35, lufs: -22.5, make(o, r) { tone(o, { f: [[0, 380], [0.05, 250], [0.2, 215]], wave: "hollow", rise: 0.002, fall: 0.24, drive: 1.8 }); pat(o, r, 0, 1.3, 0.7); drive(o, 1.6); walls(o, 0.14); } },
  { name: "splinters", seconds: 0.2, lufs: -27.5, takes: 3, make(o, r) { for (let i = 0; i < 5; i++) ring(o, between(r, 3000, 5400), [[1, 0.5, between(r, 0.03, 0.1)]], between(r, 0.4, 1), 0.001 + i * 0.006); hiss(o, r, { at: 0.001, f: 6000, q: 0.8, rise: 0.0005, fall: 0.03, gain: 0.5 }); } }, // glass beads in a box
  // The air: a fair behind three walls, lamps that sing very softly, a drop of light now and then, and its picture from the other side.
  { name: "mirrors", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 480], [4, 620], [8.4, 480]], q: 0.8, rise: 0.001, hold: 9, gain: 0.1 }); for (let i = 0; i < 14; i++) hiss(o, r, { at: 0.2 + i * 0.56, f: between(r, 500, 900), q: 2.5, rise: 0.05, fall: 0.25, gain: 0.05 }); tone(o, { f: 932, amp: [[0, 0.012], [4, 0.02], [8.4, 0.012]] }); for (const [t, a, b] of [[1.4, 1400, 2800], [1.9, 2800, 1400], [5.3, 1700, 3400], [5.8, 3400, 1700]] as const) glint(o, t, 5, a, b, 0.07, 0.05); return loop(o, 8); } },
  { name: "glass.bounce", seconds: 0.8, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); ring(o, 520 + 40 * n, [[1, 0.8, 0.35], [2.32, 0.5, 0.22], [4.25, 0.3, 0.12]]); boing(o, 0.003, 330 + 30 * n, 0.5, 1.1); glint(o, 0.02, 6, 1200, 3200, 0.7); glint(o, 0.24, 6, 3200, 1200, 0.35); drive(o, 1.5); walls(o, 0.24); } }, // doinggg. gnnniod
  // Cream pies, in the waves and at the boss.
  { name: "pie.comes", seconds: 0.55, lufs: -20.5, make(o, r) { squelch(o, r, 0, 0.16, 280, 900, 0.6); plop(o, r, 0.12, 390, 1.1); plop(o, r, 0.24, 620, 0.6); glint(o, 0.26, 4, 1600, 2700, 0.4); drive(o, 1.4); walls(o, 0.16); } }, // plop, with a cherry on top
  { name: "pie.splat", seconds: 0.95, lufs: -16, takes: 2, make(o, r, n) { pat(o, r, 0, 2, 1.5); hiss(o, r, { f: [[0, 2600], [0.25, 700]], q: 0.7, rise: 0.001, fall: 0.24, gain: 1.1 }); squelch(o, r, 0.01, 0.36, 240, 1300, 1.2); tone(o, { at: 0.05, f: [[0, 420 + 40 * n], [0.12, 1500 + 100 * n], [0.42, 380]], wave: "hollow", vib: [19, 0.06], amp: [[0, 0], [0.02, 0.45], [0.3, 0.35], [0.44, 0]] }); [0.46, 0.57, 0.71].forEach((t, i) => plop(o, r, t, 420 + 110 * i, 0.75 - 0.15 * i)); drive(o, 1.7); walls(o, 0.18); } }, // SPLATSCH, whoops, and it still drips
];
