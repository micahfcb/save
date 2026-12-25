/** The printed comic: a small swing band, and pages that bang. The word who lives there is in word.ts. */
import { drive, filter, hiss, hz, level, loop, pluck, ring, room, samples, shape, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, squelch, whoosh, wood } from "./clay.ts";
import { note, section } from "./orchestra.ts";

export const trumpets = (m: number) => note("trumpets", m, 1.15, -19.5, (o, r) => { // two of them, bright at once, with a small fall at the end
  const f = hz(m); section(o, r, m, 2); drive(o, 1.8); filter(o, "low", [[0, 1200 + f], [0.03, 5200 + f], [0.25, 3000 + f], [1, 1400 + f]], 0.8); filter(o, "band", 1350, 0.8, 0.6, 1);
  hiss(o, r, { f: f * 2, q: 1.5, rise: 0.004, fall: 0.05, gain: 0.2 }); shape(o, { amp: [[0, 0], [0.018, 1], [0.12, 0.72], [0.7, 0.68], [1, 0]] }); room(o, 0.2, 0.9, 3800, 1.2); });
const mute = (m: number) => note("mute", m, 1.2, -21, (o, r) => { // a trumpet with a rubber cup in front: wah
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.05, f]], wave: "saw", vib: [5.6, 0.006], rise: 0.008, hold: 9 }); const x = o.slice();
  filter(o, "band", [[0, 900], [0.11, 2100], [0.45, 1700], [1.1, 1000]], 2, 0.06, 1); filter(x, "band", 3100, 2.5); for (let i = 0; i < o.length; i++) o[i] += x[i] * 0.35; hiss(o, r, { f: 2400, q: 1, rise: 0.003, fall: 0.03, gain: 0.12 });
  shape(o, { amp: [[0, 0], [0.025, 1], [0.2, 0.8], [0.75, 0.7], [1.05, 0]] }); room(o, 0.18, 0.8, 4000); });
const sax = (m: number) => note("sax", m, 0.85, -21, (o, r) => { // the big one, with sand in his throat
  const f = hz(m), n = o.length; tone(o, { f: [[0, f * 0.94], [0.05, f]], wave: "saw", rise: 0.01, hold: 0.3, fall: 0.5 }); tone(o, { f: f * 1.004, wave: "hollow", rise: 0.01, hold: 0.25, fall: 0.5, gain: 0.5 });
  for (let i = 0; i < n; i++) o[i] *= 0.82 + 0.18 * Math.sin((i / samples(1)) * 2 * Math.PI * 27);
  const x = o.slice(); filter(o, "band", 620, 1.4, 0.2, 1); filter(x, "band", 1500, 2); for (let i = 0; i < n; i++) o[i] += x[i] * 0.7;
  drive(o, 2); hiss(o, r, { f: 1700, q: 1, rise: 0.004, fall: 0.05, gain: 0.25 }); room(o, 0.16, 0.7, 3200, 1.1); });
const upright = (m: number) => note("upright", m, 0.75, -21.5, (o, r) => { // a fat string, and the finger that lets go of it
  pluck(o, r, hz(m), 0.45, 0.99, 1); level(o); tone(o, { f: hz(m), wave: "saw", rise: 0.004, fall: 0.5, gain: 0.4 }); drive(o, 2.8); filter(o, "band", 720, 0.8, 0.45, 1); shape(o, { rise: 0.001, hold: 0.12, fall: 0.75 }); wood(o, r, 0, 310, 0.18); hiss(o, r, { f: 1900, fall: 0.014, gain: 0.3 }); });
export const vibes = (m: number) => note("vibes", m, 1.5, -23.5, (o, r) => { // bars of metal, and a fan that turns
  ring(o, hz(m), [[1, 1, 1.7], [1.003, 0.25, 1.4], [4, 0.28, 0.5], [10.2, 0.07, 0.06]]); for (let i = 0; i < o.length; i++) o[i] *= 0.86 + 0.14 * Math.cos((i / samples(1)) * 2 * Math.PI * 5.2);
  hiss(o, r, { f: 1500, rise: 0.001, fall: 0.02, gain: 0.25 }); room(o, 0.22, 1.1, 4200, 1.2); });

/** Card on card, heavy with ink: a panel that turns on its hinge and lands. */
function panel(o: Buf, r: Rng, shut: boolean, n: number) {
  whoosh(o, r, 0, 0.24, shut ? 500 : 900, shut ? 1700 : 1100, 0.8, 0.6); for (let i = 0; i < 5; i++) wood(o, r, i * 0.034, 700 + (shut ? 60 : -50) * i, 0.16);
  pat(o, r, 0.215, shut ? 1.5 : 0.9, 1.2); hiss(o, r, { at: 0.215, f: 1900 + 120 * n, q: 0.8, rise: 0.0008, fall: 0.07, gain: 1.1 }); wood(o, r, 0.217, shut ? 300 : 420, 0.8);
}
export const comicSounds: Recipe[] = [
  trumpets(60), trumpets(70), trumpets(80), mute(66), mute(76), mute(86), sax(46), sax(58), upright(44), vibes(74), vibes(87),
  { name: "snap", seconds: 0.26, lufs: -23, takes: 3, make(o, r, n) { hiss(o, r, { f: 1750 + 90 * n, q: 2.6, rise: 0.0006, fall: 0.05, gain: 1.2 }); ring(o, 1480 + 50 * n, [[1, 0.5, 0.035], [1.7, 0.25, 0.02]]); hiss(o, r, { at: 0.012, f: 900, q: 1, fall: 0.03, gain: 0.35 }); room(o, 0.25, 0.5, 4500, 1.3); } }, // two fingers in a dry hall
  { name: "ride", seconds: 0.42, lufs: -29, takes: 3, make(o, r, n) { hiss(o, r, { f: 5600, kind: "high", rise: 0.001, fall: 0.3, gain: 0.45 }); ring(o, 2350 + 30 * n, [[1, 0.3, 0.3], [1.51, 0.2, 0.25], [2.13, 0.15, 0.16]]); hiss(o, r, { f: 3400, rise: 0.0005, fall: 0.012, gain: 0.5 }); } },
  { name: "press", seconds: 3.3, lufs: -39, loop: true, make(o, r) { // the printing press, two rooms away: ka-chunk, and paper that slides
    hiss(o, r, { f: 500, q: 0.7, rise: 0.001, hold: 9, gain: 0.12 }); const x = loop(o, 2.8);
    for (let i = 0; i < 4; i++) { const t = i * 0.7 + 0.05; wood(x, r, t, 360, 0.3); wood(x, r, t + 0.12, 300, 0.45); pat(x, r, t + 0.12, 1, 0.2); hiss(x, r, { at: t + 0.24, f: [[0, 1500], [0.3, 2300]], q: 1, amp: [[0, 0], [0.12, 0.16], [0.32, 0]] }); }
    return filter(x, "low", 1900); } },
  { name: "panel.shut", seconds: 0.6, lufs: -17.5, takes: 2, make(o, r, n) { panel(o, r, true, n); walls(o, 0.2); drive(o, 1.8); } },
  { name: "panel.open", seconds: 0.6, lufs: -19, takes: 2, make(o, r, n) { panel(o, r, false, n); tone(o, { at: 0.23, f: [[0, 520], [0.05, 640], [0.12, 540], [0.2, 610]], rise: 0.003, fall: 0.26, gain: 0.4 }); walls(o, 0.2); drive(o, 1.8); } }, // it trembles: a springy wall again
  { name: "panel.bounce", seconds: 0.8, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 0.9); boing(o, 0.004, 262 + 20 * n, 0.6, 1.1); squelch(o, r, 0.02, 0.2, 500, 1900, 0.5); hiss(o, r, { f: [[0, 3000], [0.12, 900]], q: 0.7, fall: 0.14, gain: 0.9 }); drive(o, 1.6); walls(o, 0.18); } }, // a spring full of ink
];
