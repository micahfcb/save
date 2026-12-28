/** A play mat in soft daylight: painted wood, lacquer, marbles, a ruler on the edge of a table. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** One block on another: tock. */
export const block = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { wood(o, r, at, f, 0.9 * gain); wood(o, r, at + 0.004, f * 1.48, 0.45 * gain); hiss(o, r, { at, f: 1500, q: 1, rise: 0.0005, fall: 0.02, gain: 0.4 * gain }); };
/** A tower falls: many blocks, and the last ones roll. */
export const tumble = (o: Buf, r: Rng, at: number, len: number, n: number, gain = 1) => { for (let i = 0; i < n; i++) block(o, r, at + len * (i / n) ** 1.3, between(r, 330, 760), gain * (1 - (0.6 * i) / n)); };
const boxbass = (m: number) => note("boxbass", m, 0.66, -21.5, (o, r) => { // one string over a box of blocks
  const f = hz(m); pluck(o, r, f, 0.45, 0.984); level(o); tone(o, { f: [[0, f * 1.02], [0.04, f]], wave: "saw", amp: [[0, 0], [0.005, 0.7], [0.22, 0.4], [0.54, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.005, 0.4], [0.4, 0]] }); drive(o, 2); filter(o, "low", [[0, 2200], [0.15, 1100], [0.55, 720]], 0.9); filter(o, "band", 640, 0.8, 0.5, 1); block(o, r, 0, 520, 0.3); walls(o, 0.14); });
const lacquerbars = (m: number) => note("lacquerbars", m, 0.8, -23, (o, r) => { // bars of painted wood, each in its own color
  const f = hz(m); ring(o, f, [[1, 1, 0.38], [3.93, 0.35, 0.12], [9.2, 0.12, 0.04]]); tone(o, { f, wave: "hollow", amp: [[0, 0], [0.003, 0.35], [0.12, 0.1], [0.3, 0]] }); tone(o, { f: f * 2, amp: [[0, 0], [0.003, 0.25], [0.25, 0]] }); hiss(o, r, { f: 2300, q: 1, rise: 0.0005, fall: 0.014, gain: 0.4 }); room(o, 0.2, 0.7, 4600, 1); });
const toyflute = (m: number) => note("toyflute", m, 1, -23.5, (o, r) => { // with a wooden plug in it
  const f = hz(m); tone(o, { f: [[0, f * 0.975], [0.03, f]], vib: [5.2, 0.007], amp: [[0, 0], [0.018, 1], [0.4, 0.85], [0.82, 0]] }); tone(o, { f: f * 2, amp: [[0, 0], [0.02, 0.32], [0.6, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.015, 0.14], [0.4, 0]] }); hiss(o, r, { f: f * 1.5, q: 1.4, amp: [[0, 0], [0.007, 0.6], [0.05, 0.15], [0.7, 0.05], [0.82, 0]] }); room(o, 0.2, 0.7, 5400, 1); });
export const beadbell = (m: number) => note("beadbell", m, 1.0, -23, (o, r) => { // a glass bead falls into a cup
  const f = hz(m); ring(o, f, [[1, 0.9, 0.7], [2.4, 0.3, 0.24], [4.1, 0.22, 0.12], [6.8, 0.1, 0.05]]); wood(o, r, 0, 1700, 0.15); hiss(o, r, { f: 3600, q: 1, rise: 0.0004, fall: 0.01, gain: 0.25 }); room(o, 0.22, 0.85, 5600, 1.2); });
export const parcelhorn = (m: number) => note("parcelhorn", m, 0.92, -20.5, (o, r) => { // a band of wooden soldiers
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3000 + f], [0.2, 1890 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 980, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.18, 0.7, 4000, 1.1); });
const squeezebox = (m: number) => note("squeezebox", m, 0.95, -24, (o, r) => { // made of cardboard, with four buttons
  const f = hz(m); for (const d of [0.995, 1.004]) tone(o, { f: f * d, wave: "hollow", amp: [[0, 0], [0.02, 0.7], [0.5, 0.6], [0.8, 0]], gain: 0.6 }); tone(o, { f: f * 2, wave: "saw", amp: [[0, 0], [0.02, 0.22], [0.7, 0]] }); tone(o, { f: f * 4, amp: [[0, 0], [0.02, 0.1], [0.6, 0]] }); filter(o, "low", 2900 + f, 0.8); hiss(o, r, { f: 1900, q: 1, amp: [[0, 0], [0.012, 0.14], [0.6, 0]] }); room(o, 0.16, 0.6, 4400, 1); });

export const placeSounds: Recipe[] = [
  boxbass(44), boxbass(56), lacquerbars(64), lacquerbars(76), lacquerbars(88), toyflute(67), toyflute(79), toyflute(88), beadbell(76), beadbell(88), parcelhorn(56), parcelhorn(68), parcelhorn(80), squeezebox(62), squeezebox(74),
  { name: "blockclack", seconds: 0.2, lufs: -24, takes: 3, make(o, r, n) { block(o, r, 0.001, [520, 640, 760][n], 1); walls(o, 0.2); } }, // tock, tack, tick
  { name: "cupdrum", seconds: 0.32, lufs: -22, takes: 2, make(o, r, n) { tone(o, { f: [[0, 480 + 30 * n], [0.05, 290], [0.2, 235]], wave: "hollow", rise: 0.002, fall: 0.22, drive: 1.8 }); pat(o, r, 0, 1.2, 0.8); wood(o, r, 0.001, 400, 0.4); drive(o, 1.6); walls(o, 0.16); } }, // a cup, upside down
  { name: "marbles", seconds: 0.22, lufs: -27, takes: 3, make(o, r, n) { for (const [t, g] of [[0.001, 1], [0.05, 0.6], [0.085, 0.4], [0.11, 0.25]] as const) ring(o, 2300 + 260 * n, [[1, 0.5 * g, 0.04], [2.3, 0.25 * g, 0.02]], 1, t); hiss(o, r, { at: 0.001, f: 3800, q: 1, rise: 0.0005, fall: 0.02, gain: 0.5 }); walls(o, 0.2); } }, // tick-tick-tick
  // The air: a quiet room, a clock in the kitchen, a marble that still rolls, sparrows at the window.
  { name: "blocks", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 460], [4, 560], [8.4, 460]], q: 0.7, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 8; i++) wood(o, r, 0.5 + i, i % 2 ? 900 : 1050, 0.035); for (let i = 0; i < 22; i++) ring(o, 1500 + 20 * i, [[1, 0.03, 0.03]], 1, 2.1 + i * 0.075); for (const [t, f] of [[4.9, 3000], [5.02, 3400], [5.2, 2900], [7.0, 3200], [7.12, 3500]] as const) tone(o, { at: t, f: [[0, f], [0.06, f * 1.16]], rise: 0.004, fall: 0.07, gain: 0.045 }); return loop(o, 8); } },
  { name: "mat.bounce", seconds: 0.7, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 270 + 25 * n, 0.4, 1.1); block(o, r, 0.01, 470 + 40 * n, 0.8); hiss(o, r, { f: [[0, 1200], [0.2, 600]], q: 0.8, rise: 0.002, fall: 0.2, gain: 0.7 }); block(o, r, 0.3, 640, 0.4); block(o, r, 0.4, 700, 0.25); drive(o, 1.6); walls(o, 0.16); } }, // bomff, and two blocks hop along
];
