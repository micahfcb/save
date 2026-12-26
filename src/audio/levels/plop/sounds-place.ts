/** Bubble Bath: wet tiles, copper pipes, foam, a duck of rubber. Everything stands in a small room with hard walls, so everything rings. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** One drop that falls into a full tub: the small tick, and the bubble that it takes with it. */
export function drop(o: Buf, r: Rng, at: number, f: number, gain = 1) { hiss(o, r, { at, f: 5200, q: 1, rise: 0.0005, fall: 0.012, gain: 0.35 * gain }); tone(o, { at: at + 0.012, f: [[0, f], [0.03, f * 1.32], [0.09, f * 1.5]], rise: 0.002, fall: 0.09, gain }); }
/** Rubber with a hole in it. */
export function squeak(o: Buf, r: Rng, at: number, len: number, f: number, gain = 1) { tone(o, { at, f: [[0, f * 0.7], [len * 0.25, f * 1.2], [len, f * 0.85]], wave: "hollow", vib: [31, 0.03], amp: [[0, 0], [len * 0.15, 0.8 * gain], [len * 0.7, 0.6 * gain], [len, 0]] }); hiss(o, r, { at, f: f * 2.2, q: 1.4, amp: [[0, 0], [len * 0.2, 0.3 * gain], [len, 0]] }); }

const tenor = (m: number) => note("tenor", m, 1.75, -22, (o, r) => { // chest out, eyes shut, soap in one hand
  const f = hz(m); voice(o, r, { f: [[0, f * 0.95], [0.08, f], [1.5, f]], amp: [[0, 0], [0.05, 0.85], [0.35, 1], [1.05, 0.8], [1.45, 0]], say: [[0, "o"], [0.1, "a"], [0.9, "a"], [1.4, "o"]], size: 0.93, breath: 0.05, vib: [5.6, 0.013] }); tone(o, { f: f * 2, amp: [[0, 0], [0.06, 1], [1, 0.8], [1.45, 0]], gain: 0.16 }); drive(o, 1.3); room(o, 0.34, 1.2, 5200, 0.9); });
export const slidehorn = (m: number) => note("slidehorn", m, 0.95, -20.5, (o, r) => { // a trombone in warm water: it slides into each note
  const f = hz(m); tone(o, { f: [[0, f * 0.9], [0.055, f]], wave: "saw", amp: [[0, 0], [0.03, 0.9], [0.12, 1], [0.35, 0.8], [0.75, 0]] }); tone(o, { f: [[0, f * 0.9], [0.055, f]], wave: "hollow", amp: [[0, 0], [0.03, 0.5], [0.7, 0]] }); filter(o, "low", [[0, 500 + f], [0.09, 1900 + f * 1.5], [0.7, 700 + f]], 1.1); filter(o, "band", 760, 0.9, 0.7, 0.7); hiss(o, r, { f: 1200, q: 1, rise: 0.004, fall: 0.03, gain: 0.12 }); room(o, 0.22, 0.8, 4200); });
const tuba = (m: number) => note("tuba", m, 0.8, -21, (o, r) => { // it waddles
  const f = hz(m); tone(o, { f: [[0, f * 0.93], [0.04, f]], wave: "saw", amp: [[0, 0], [0.02, 1], [0.18, 0.75], [0.6, 0]], gain: 0.8 }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.02, 0.6], [0.55, 0]] }); drive(o, 2.4); filter(o, "low", [[0, 1500], [0.5, 700]], 0.8); filter(o, "band", 560, 0.8, 0.5, 1); hiss(o, r, { f: 700, q: 1, fall: 0.03, gain: 0.2 }); walls(o, 0.14); });
export const copper = (m: number) => note("copper", m, 1.35, -23, (o, r) => { // a knock on the water pipe, and the whole house hears it
  ring(o, hz(m), [[1, 1, 1], [1.004, 0.4, 0.8], [2.76, 0.45, 0.35], [5.4, 0.25, 0.1]]); tin(o, r, 0, 1900, 0.16, 0.4); room(o, 0.24, 1, 6500, 0.9); });
const bubble = (m: number) => note("bubble", m, 0.7, -23, (o, r) => { // a soap bubble that knows its note
  const f = hz(m); tone(o, { f: [[0, f * 0.62], [0.035, f]], rise: 0.002, fall: 0.42 }); tone(o, { f: [[0, f * 1.3], [0.035, f * 2]], rise: 0.002, fall: 0.2, gain: 0.3 }); hiss(o, r, { f: 4200, q: 1, rise: 0.0005, fall: 0.012, gain: 0.25 }); room(o, 0.2, 0.7, 5000); });

export const placeSounds: Recipe[] = [
  tenor(60), tenor(72), slidehorn(50), slidehorn(62), slidehorn(75), tuba(41), tuba(51), copper(78), copper(91), bubble(72), bubble(84),
  { name: "toothbrush", seconds: 0.2, lufs: -26, takes: 3, make(o, r, n) { for (const [t, a, b] of [[0, 2600, 4200], [0.06, 4000, 2500]] as const) hiss(o, r, { at: t, f: [[0, a + 250 * n], [0.06, b + 250 * n]], q: 0.9, amp: [[0, 0], [0.015, 1], [0.045, 0.7], [0.062, 0]], gain: n === 2 && t ? 0.3 : 1 }); wood(o, r, 0, 900, 0.12); } }, // up, down, and the back teeth
  { name: "tapdrop", seconds: 0.35, lufs: -25, takes: 3, make(o, r, n) { drop(o, r, 0, [980, 1240, 820][n]); walls(o, 0.35); } },
  { name: "tilepat", seconds: 0.3, lufs: -22.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 1); hiss(o, r, { f: [[0, 2600], [0.06, 900]], q: 0.8, rise: 0.0005, fall: 0.05, gain: 0.7 }); plop(o, r, 0.004, 210 + 15 * n, 0.5); drive(o, 1.8); walls(o, 0.2); } }, // a wet foot on tiles
  { name: "pumpel", seconds: 0.35, lufs: -23.5, takes: 2, make(o, r, n) { tone(o, { f: [[0, 260 + 20 * n], [0.05, 700 + 40 * n]], wave: "hollow", rise: 0.002, fall: 0.08, gain: 0.8 }); hiss(o, r, { f: [[0, 1100], [0.06, 2400]], q: 1, rise: 0.001, fall: 0.06, gain: 0.8 }); drive(o, 1.6); walls(o, 0.24); } }, // the plunger lets go: pwop
  // The air: water that runs somewhere behind the wall, warm steam, foam that crackles, and three taps with three opinions about time.
  { name: "bathroom", seconds: 8.4, lufs: -39, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 700], [4, 950], [8.4, 700]], q: 0.7, rise: 0.001, hold: 9, gain: 0.13 }); hiss(o, r, { f: 3600, q: 0.6, rise: 0.001, hold: 9, gain: 0.035 }); tone(o, { f: 196, vib: [0.7, 0.004], amp: [[0, 0.05], [4, 0.08], [8.4, 0.05]] }); tone(o, { f: 293.7, amp: [[0, 0.03], [4, 0.05], [8.4, 0.03]] });
    for (const [t, f] of [[0.4, 900], [2.4, 910], [4.4, 895], [6.4, 905], [1.5, 1350], [4.7, 1330], [7.3, 640]] as const) { drop(o, r, t, f, 0.4); drop(o, r, t + 0.19, f * 1.05, 0.1); } for (let i = 0; i < 40; i++) tone(o, { at: 0.1 + r() * 8, f: between(r, 1800, 4200), rise: 0.001, fall: 0.012, gain: 0.06 }); squeak(o, r, 3.35, 0.12, 900, 0.06); return loop(o, 8); } },
  { name: "duck.bounce", seconds: 0.8, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.3, 1.1); squeak(o, r, 0.012, 0.17, 760 + 60 * n, 1); boing(o, 0.03, 330 + 25 * n, 0.4, 0.8); squeak(o, r, 0.27, 0.13, 980 + 60 * n, 0.7); drop(o, r, 0.42, 700, 0.4); drive(o, 1.6); walls(o, 0.2); } }, // a duck as large as a boat: quee-ack
  // The chain and its drain.
  { name: "chain.pull", seconds: 0.7, lufs: -18.5, takes: 2, make(o, r, n) { [0, 0.05, 0.1].forEach((t, i) => tin(o, r, t, 1500 + 160 * i + 40 * n, 0.7, 0.5)); wood(o, r, 0.13, 300, 0.9); tin(o, r, 0.14, 620, 0.8, 1); [0.24, 0.31, 0.37].forEach((t, i) => tin(o, r, t, 1750 - 110 * i, 0.3 - 0.06 * i, 0.4)); drive(o, 1.5); walls(o, 0.22); } }, // clink-clank, ka-tonk
  { name: "flush", seconds: 2.1, lufs: -19, make(o, r) { hiss(o, r, { f: [[0, 500], [0.18, 1700], [0.9, 1200], [1.7, 500]], q: 0.7, amp: [[0, 0], [0.12, 1], [0.9, 0.7], [1.75, 0]] }); for (let i = 0; i < 6; i++) { const t = 0.12 + 0.25 * i; hiss(o, r, { at: t, f: [[0, 600], [0.13, 2000 - 170 * i], [0.26, 600]], q: 1.8, amp: [[0, 0], [0.13, 0.8 - 0.09 * i], [0.26, 0]] }); } for (let i = 0; i < 5; i++) tone(o, { at: 1.35 + i * 0.09, f: [[0, 330 - 28 * i], [0.06, 470 - 40 * i]], rise: 0.003, fall: 0.07, gain: 0.8 }); drive(o, 1.5); walls(o, 0.2); } }, // fshhhh, round and round, gl-gl-glub
  { name: "cistern.full", seconds: 0.7, lufs: -23, make(o, r) { for (let i = 0; i < 5; i++) drop(o, r, i * 0.06, 620 * 1.12 ** i, 0.7); tin(o, r, 0.33, 980, 0.6, 1.2); walls(o, 0.25); } }, // the last drops, ting: you may pull again
  { name: "chain.call", seconds: 0.4, lufs: -24, make(o, r) { [0, 0.07, 0.16].forEach((t, i) => tin(o, r, t, 1650 + 130 * (i % 2), 0.6 - 0.12 * i, 0.5)); walls(o, 0.2); } },
];
