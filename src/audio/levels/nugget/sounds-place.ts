/** Inside a lunch box: steel walls, straws, forks, crumbs, soft bread. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, tin, whoosh, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Crumbs and crust: krk. */
export const crust = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { const n = Math.max(3, Math.round(len * 70)); for (let i = 0; i < n; i++) { const t = at + len * ((i + 0.8 * r()) / n); hiss(o, r, { at: t, f: between(r, 1300, 3600), q: 1.8, rise: 0.0004, fall: between(r, 0.005, 0.016), gain: gain * between(r, 0.3, 1) }); } };
/** A fork that touches steel. */
export const fork = (o: Buf, r: Rng, at: number, f = 1900, gain = 1) => { ring(o, f, [[1, 0.6 * gain, 0.35], [2.72, 0.35 * gain, 0.16], [5.1, 0.15 * gain, 0.06]], 1, at); hiss(o, r, { at, f: 4300, q: 1, rise: 0.0004, fall: 0.008, gain: 0.4 * gain }); };
const bandbass = (m: number) => note("bandbass", m, 0.62, -21.5, (o, r) => { // a rubber band round the box
  const f = hz(m); pluck(o, r, f, 0.4, 0.982); level(o); tone(o, { f: [[0, f * 1.04], [0.05, f]], wave: "saw", amp: [[0, 0], [0.005, 0.8], [0.2, 0.5], [0.5, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.005, 0.45], [0.36, 0]] }); drive(o, 2); filter(o, "low", [[0, 2300], [0.12, 1200], [0.5, 750]], 1); filter(o, "band", 680, 0.8, 0.5, 1); hiss(o, r, { f: 1700, q: 1, rise: 0.0006, fall: 0.012, gain: 0.25 }); walls(o, 0.14); });
const strawflute = (m: number) => note("strawflute", m, 0.95, -23, (o, r) => { // straws of different lengths, still a bit sticky
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.03, f]], vib: [5.8, 0.006], amp: [[0, 0], [0.02, 1], [0.35, 0.8], [0.78, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.012, 0.38], [0.5, 0]] }); tone(o, { f: f * 2, amp: [[0, 0], [0.015, 0.34], [0.6, 0]] }); hiss(o, r, { f: f * 2, q: 1.4, amp: [[0, 0], [0.006, 0.9], [0.04, 0.25], [0.6, 0.08], [0.78, 0]] }); room(o, 0.18, 0.6, 5200, 0.8); });
export const forkbell = (m: number) => note("forkbell", m, 1.0, -23, (o, r) => { // a fork on a glass of lemonade
  const f = hz(m); ring(o, f, [[1, 0.85, 0.8], [2.74, 0.4, 0.3], [5.2, 0.2, 0.12]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.011, gain: 0.32 }); room(o, 0.22, 0.85, 5600, 1.2); });
export const flaskhorn = (m: number) => note("flaskhorn", m, 0.92, -20.5, (o, r) => { // blown over the top of a flask
  const f = hz(m); section(o, r, m, 2); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "hollow", amp: [[0, 0], [0.012, 0.6], [0.7, 0]] }); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 2700 + f], [0.2, 1701 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 780, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.2, 0.8, 4400, 1.2); });
const jellyorgan = (m: number) => note("jellyorgan", m, 0.95, -24, (o, r) => { // it wobbles, because it is made of jelly
  const f = hz(m); for (const d of [0.994, 1.006]) tone(o, { f: f * d, wave: "hollow", vib: [7.5, 0.012], amp: [[0, 0], [0.02, 0.7], [0.5, 0.55], [0.8, 0]], gain: 0.6 }); tone(o, { f: f * 2, wave: "saw", vib: [7.5, 0.012], amp: [[0, 0], [0.02, 0.22], [0.7, 0]] }); filter(o, "low", 2700 + f, 0.8); hiss(o, r, { f: 1700, q: 1, amp: [[0, 0], [0.01, 0.12], [0.5, 0]] }); room(o, 0.16, 0.6, 4400, 0.8); });

export const placeSounds: Recipe[] = [
  bandbass(46), bandbass(58), strawflute(64), strawflute(76), strawflute(87), forkbell(76), forkbell(88), flaskhorn(56), flaskhorn(68), flaskhorn(80), jellyorgan(62), jellyorgan(74),
  { name: "lunchlid", seconds: 0.34, lufs: -22.5, takes: 2, make(o, r, n) { tin(o, r, 0.001, 330 + 24 * n, 0.9, 0.9); pat(o, r, 0, 1.3, 0.9); tone(o, { f: [[0, 400], [0.05, 260]], wave: "hollow", rise: 0.002, fall: 0.18, gain: 0.7 }); drive(o, 1.7); walls(o, 0.2); } }, // domm, the lid
  { name: "crunch", seconds: 0.2, lufs: -26, takes: 3, make(o, r) { crust(o, r, 0.001, 0.09, 1.2); hiss(o, r, { at: 0.001, f: 2600, q: 0.7, rise: 0.0005, fall: 0.05, gain: 0.8 }); walls(o, 0.16); } }, // krk
  { name: "lunchspoons", seconds: 0.16, lufs: -26, takes: 3, make(o, r, n) { fork(o, r, 0.001, 1500 + 210 * n, 0.8); wood(o, r, 0.001, 900 + 60 * n, 0.4); } },
  // The air: bees, wind that goes over an open lid, a park far away, a bottle that is opened.
  { name: "lunchbox", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 420], [3, 640], [6, 460], [8.4, 420]], q: 1.4, rise: 0.001, hold: 9, gain: 0.16 }); for (const [t, l, f] of [[0.8, 1.6, 230], [4.6, 1.9, 246]] as const) tone(o, { at: t, f: [[0, f], [l * 0.5, f * 1.2], [l, f * 0.95]], wave: "saw", vib: [17, 0.03], amp: [[0, 0], [l * 0.5, 0.05], [l, 0]] }); for (const [t, f] of [[2.9, 2500], [3.05, 2900], [3.2, 2500], [6.9, 2700], [7.05, 3100]] as const) tone(o, { at: t, f: [[0, f], [0.09, f * 1.14]], rise: 0.004, fall: 0.09, gain: 0.05 }); crust(o, r, 7.5, 0.25, 0.08); return loop(o, 8); } },
  { name: "jelly.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); boing(o, 0.004, 250 + 25 * n, 0.55, 1.4); tone(o, { f: [[0, 300], [0.08, 560 + 30 * n], [0.4, 340]], wave: "hollow", vib: [13, 0.08], rise: 0.002, fall: 0.38, gain: 0.8 }); tin(o, r, 0.01, 700, 0.25, 0.8); drive(o, 1.6); walls(o, 0.2); } }, // blobbb-bb-b
  // ------------------------------------------------ crumbs and cups, in the waves and at the boss
  { name: "crumb.lands", seconds: 0.35, lufs: -22, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 1); crust(o, r, 0, 0.12, 1.2); wood(o, r, 0.001, 420 + 60 * n, 0.5); walls(o, 0.16); } }, // pof
  { name: "crumb.up", seconds: 0.35, lufs: -21, make(o, r) { crust(o, r, 0, 0.09, 1.6); wood(o, r, 0, 620, 0.9); tone(o, { f: [[0, 480], [0.12, 760]], wave: "hollow", rise: 0.002, fall: 0.12, gain: 0.6 }); walls(o, 0.16); } }, // knack, over the head
  { name: "crumb.falls", seconds: 0.5, lufs: -21, make(o, r) { crust(o, r, 0, 0.2, 1.5); tone(o, { f: [[0, 620], [0.25, 330]], wave: "hollow", vib: [13, 0.05], rise: 0.002, fall: 0.25, gain: 0.7 }); pat(o, r, 0.22, 1, 0.8); crust(o, r, 0.22, 0.1, 1); walls(o, 0.16); } },
  { name: "crumb.flies", seconds: 0.55, lufs: -22, make(o, r) { pat(o, r, 0, 0.8, 0.6); whoosh(o, r, 0, 0.46, 600, 2000, 1.2, 0.5); crust(o, r, 0.02, 0.4, 0.4); } },
  { name: "cup.gulps", seconds: 0.55, lufs: -18, make(o, r) { pat(o, r, 0, 1.3, 1); plop(o, r, 0.002, 420, 1.2); squelch(o, r, 0.02, 0.2, 320, 1000, 0.8); boing(o, 0.14, 392, 0.2, 0.8); drive(o, 1.5); walls(o, 0.16); } }, // gulp, that one
  { name: "cup.chews", seconds: 0.8, lufs: -20.5, make(o, r) { [0, 0.2, 0.4].forEach((t, i) => { squelch(o, r, t, 0.13, 350, 800, 0.8); crust(o, r, t, 0.08, 1); tone(o, { at: t + 0.02, f: [[0, 330 + 30 * i], [0.13, 420 + 50 * i]], wave: "hollow", amp: [[0, 0], [0.02, 0.6], [0.14, 0]] }); }); pat(o, r, 0, 0.8, 0.6); walls(o, 0.16); } }, // mm? Mm? Mmm?
  { name: "cup.spits", seconds: 0.5, lufs: -18.5, make(o, r) { pat(o, r, 0, 1, 0.9); hiss(o, r, { f: [[0, 2700], [0.09, 1300]], q: 0.9, rise: 0.001, fall: 0.1, gain: 1.1 }); plop(o, r, 0.01, 620, 1); boing(o, 0.03, 440, 0.26, 1); crust(o, r, 0.05, 0.15, 0.8); drive(o, 1.5); walls(o, 0.16); } }, // ptui! Not mine
  { name: "cup.hops", seconds: 0.6, lufs: -20, make(o, r) { [[0, 330], [0.07, 392], [0.15, 494]].forEach(([t, f]) => { boing(o, t, f, 0.26, 0.9); pat(o, r, t, 0.9, 0.6); }); walls(o, 0.16); } }, // bop-bop-bop
  { name: "cup.peas", seconds: 0.65, lufs: -18.5, make(o, r) { [0, 0.12, 0.24].forEach((t, i) => { pat(o, r, t, 0.9, 0.8); plop(o, r, t, 560 + 110 * i, 1.1); hiss(o, r, { at: t, f: 2300, q: 1, rise: 0.001, fall: 0.06, gain: 0.7 }); }); drive(o, 1.5); walls(o, 0.16); } }, // p-p-ptui
  { name: "pea.bonks", seconds: 0.4, lufs: -19, make(o, r) { tin(o, r, 0, 620, 0.9, 0.7); pat(o, r, 0, 1.1, 0.9); boing(o, 0.004, 440, 0.15, 0.6); walls(o, 0.18); } }, // tonk
];
