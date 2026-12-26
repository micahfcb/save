/** The playground: painted steel, rope, old tyres, dry leaves, and a low sun. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** The ring of a swing on its bar: iiiek. */
export const creak = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { tone(o, { at, f: [[0, a], [len * 0.6, b], [len, b * 0.94]], wave: "saw", vib: [43, 0.03], amp: [[0, 0], [len * 0.2, 0.3 * gain], [len * 0.8, 0.26 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, a * 2.2], [len, b * 2.2]], q: 3, amp: [[0, 0], [len * 0.2, 0.3 * gain], [len, 0]] }); };
export const chain = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { const n = Math.max(2, Math.round(len * 26)); for (let i = 0; i < n; i++) ring(o, between(r, 1700, 3300), [[1, 0.35, between(r, 0.02, 0.05)], [1.6, 0.2, 0.02]], gain * between(r, 0.4, 1), at + len * ((i + 0.6 * r()) / n)); };
export const leaves = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { for (let i = 0; i < len * 55; i++) hiss(o, r, { at: at + len * r() * 0.95, f: between(r, 2200, 5200), q: 1.6, rise: 0.0008, fall: between(r, 0.006, 0.03), gain: gain * between(r, 0.15, 0.7) }); };

const ropebass = (m: number) => note("ropebass", m, 0.65, -21.5, (o, r) => { // a rope from a tree, and a tyre that hums
  const f = hz(m); pluck(o, r, f, 0.35, 0.984); level(o); tone(o, { f: [[0, f * 1.03], [0.05, f]], wave: "saw", amp: [[0, 0], [0.006, 0.8], [0.22, 0.5], [0.52, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.006, 0.4], [0.4, 0]] }); drive(o, 2); filter(o, "low", [[0, 2000], [0.15, 1100], [0.5, 700]], 1); filter(o, "band", 650, 0.8, 0.5, 1); hiss(o, r, { f: 1400, q: 1, rise: 0.0006, fall: 0.014, gain: 0.25 }); walls(o, 0.1); });
const lipwhistle = (m: number) => note("lipwhistle", m, 1.15, -23.5, (o, r) => { // with cold lips
  const f = hz(m); tone(o, { f: [[0, f * 0.965], [0.045, f]], vib: [5.6, 0.008], amp: [[0, 0], [0.022, 0.95], [0.4, 0.85], [0.95, 0]] }); tone(o, { f: f * 2, vib: [5.6, 0.008], amp: [[0, 0], [0.03, 0.07], [0.8, 0]] }); hiss(o, r, { f, q: 6, amp: [[0, 0], [0.012, 0.6], [0.1, 0.22], [0.9, 0]] }); hiss(o, r, { f: f * 2.2, q: 1.2, amp: [[0, 0], [0.008, 0.1], [0.06, 0.03], [0.8, 0]] }); room(o, 0.22, 0.9, 5600, 1.3); });
export const climbbars = (m: number) => note("climbbars", m, 1, -23, (o, r) => { // a stick along the climbing frame
  const f = hz(m); ring(o, f, [[1, 0.85, 0.65], [2.76, 0.4, 0.26], [5.4, 0.2, 0.1]]); wood(o, r, 0, 1500, 0.16); hiss(o, r, { f: 3400, q: 1, rise: 0.0004, fall: 0.01, gain: 0.3 }); room(o, 0.2, 0.8, 5400, 1.2); });
export const gymhorn = (m: number) => note("gymhorn", m, 0.9, -20.5, (o, r) => { // the school band, outdoors, with scarves
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3900 + f], [0.2, 2500 + f], [0.7, 1100 + f]], 0.9); filter(o, "band", 1050, 1, 0.65, 0.6); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.03, gain: 0.16 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.4 * (t / 0.3) : Math.max(0, 0.6 * (1 - (t - 0.3) / 0.42)); } room(o, 0.16, 0.7, 4200, 1.3); });
const seesaw = (m: number) => note("seesaw", m, 0.75, -24, (o, r) => { // a squeezebox that somebody left on the bench
  const f = hz(m); for (const d of [0.996, 1.005]) tone(o, { f: f * d, wave: "hollow", amp: [[0, 0], [0.015, 0.7], [0.35, 0.6], [0.6, 0]], gain: 0.6 }); tone(o, { f: f * 2, wave: "saw", amp: [[0, 0], [0.02, 0.2], [0.5, 0]] }); filter(o, "low", 2600 + f, 0.8); hiss(o, r, { f: 1900, q: 1, amp: [[0, 0], [0.01, 0.12], [0.5, 0]] }); room(o, 0.16, 0.7, 4200, 1.1); });

export const placeSounds: Recipe[] = [
  ropebass(47), ropebass(59), lipwhistle(76), lipwhistle(88), climbbars(77), climbbars(89), gymhorn(57), gymhorn(69), gymhorn(80), seesaw(64), seesaw(74),
  { name: "tyredrum", seconds: 0.32, lufs: -22, takes: 2, make(o, r, n) { tone(o, { f: [[0, 420 + 30 * n], [0.05, 270], [0.2, 225]], wave: "hollow", rise: 0.002, fall: 0.22, drive: 1.9 }); pat(o, r, 0, 1.2, 0.8); drive(o, 1.6); walls(o, 0.12); } }, // bomb: with a stick on an old tyre
  { name: "slidesnare", seconds: 0.28, lufs: -24, takes: 2, make(o, r, n) { tin(o, r, 0.001, 540 + 50 * n, 0.7, 0.6); hiss(o, r, { at: 0.001, f: [[0, 3200], [0.12, 2000]], q: 0.6, rise: 0.0006, fall: 0.1, gain: 0.9 }); walls(o, 0.2); } }, // the slide
  { name: "swingchain", seconds: 0.18, lufs: -27, takes: 3, make(o, r) { chain(o, r, 0.001, 0.09, 1); hiss(o, r, { at: 0.001, f: 4200, q: 0.9, rise: 0.0005, fall: 0.03, gain: 0.5 }); } },
  { name: "leafshaker", seconds: 0.18, lufs: -27.5, takes: 2, make(o, r) { leaves(o, r, 0, 0.13, 1); hiss(o, r, { f: 3300, q: 0.7, rise: 0.004, fall: 0.09, gain: 0.8 }); } },
  // The air: wind in two trees, leaves that run over the ground, an empty swing, a crow, far away a bicycle bell.
  { name: "playground", seconds: 8.4, lufs: -40, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 600], [2, 1100], [4.2, 560], [6.2, 980], [8.4, 600]], q: 0.7, rise: 0.001, hold: 9, gain: 0.15 }); leaves(o, r, 1.2, 1.5, 0.13); leaves(o, r, 5.4, 1.2, 0.11); for (const t of [0.4, 2.4, 4.4, 6.4]) { creak(o, r, t, 0.35, 900, 1080, 0.09); creak(o, r, t + 1, 0.35, 760, 660, 0.07); } for (const t of [3.5, 3.85]) tone(o, { at: t, f: [[0, 640], [0.2, 520]], wave: "saw", vib: [47, 0.12], amp: [[0, 0], [0.03, 0.05], [0.16, 0.04], [0.22, 0]] }); ring(o, 2350, [[1, 0.03, 0.3]], 1, 7.2); ring(o, 2350, [[1, 0.03, 0.4]], 1, 7.35); return loop(o, 8); } },
  { name: "tyre.bounce", seconds: 0.65, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 230 + 25 * n, 0.45, 1.2); tone(o, { f: [[0, 280], [0.06, 470 + 30 * n], [0.22, 310]], wave: "hollow", rise: 0.002, fall: 0.2, gain: 0.7 }); chain(o, r, 0.05, 0.25, 0.4); leaves(o, r, 0.06, 0.3, 0.4); drive(o, 1.6); walls(o, 0.14); } }, // bompf, and the leaves jump too
  // An empty tyre in the waves: somebody pushes it, and it rushes through.
  { name: "tyre.pushed", seconds: 1.35, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.4, 1.2); boing(o, 0.003, 270, 0.25, 1); creak(o, r, 0.05, 0.35, 650, 1050, 0.8); hiss(o, r, { at: 0.15, f: [[0, 400], [0.4, 2100], [1, 500]], q: 1.2, amp: [[0, 0], [0.35, 1], [0.6, 0.5], [1, 0]] }); chain(o, r, 0.4, 0.3, 0.4); creak(o, r, 0.95, 0.3, 1000, 680, 0.6); drive(o, 1.5); walls(o, 0.14); } }, // bompf, WUUUSCH
  { name: "tyre.wobbles", seconds: 0.5, lufs: -22, make(o, r) { pat(o, r, 0, 1, 0.9); boing(o, 0.003, 230, 0.3, 0.8); creak(o, r, 0.08, 0.2, 760, 640, 0.5); drive(o, 1.4); walls(o, 0.14); } }, // bomp: not now
];
