/** A land of felt in a sewing hoop: a homemade band of ukulele, whistling, comb and paper, and an old sewing machine that keeps the time. Its sock is in sock.ts. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, shape, tone, voice, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, sprinkles, tin, whoosh, wood } from "./clay.ts";
import { note } from "./orchestra.ts";

const uke = (m: number) => note("uke", m, 0.8, -22, (o, r) => { // soft strings on a box no bigger than a loaf of bread
  pluck(o, r, hz(m), 0.42, 0.988); level(o); ring(o, hz(m), [[1, 0.25, 0.5], [2, 0.12, 0.25]]); filter(o, "band", 620, 1, 0.75, 0.7); ring(o, 410, [[1, 0.18, 0.06], [1.8, 0.1, 0.04]]); hiss(o, r, { f: 1900, q: 1, rise: 0.0005, fall: 0.012, gain: 0.25 }); shape(o, { rise: 0.001, hold: 0.06, fall: 0.85 }); walls(o, 0.12); });
const whistler = (m: number) => note("whistler", m, 1.4, -23, (o, r) => { // somebody whistles while they sew: more air than tone at first, and it slides into the note
  const f = hz(m), amp = [[0, 0], [0.035, 0.85], [0.1, 1], [0.85, 0.8], [1.2, 0]] as const, vib = [5.8, 0.009] as const; tone(o, { f: [[0, f * 0.93], [0.06, f]], amp, vib }); tone(o, { f: [[0, f * 1.86], [0.06, f * 2]], amp, vib, gain: 0.07 });
  hiss(o, r, { f, q: 9, amp: [[0, 0], [0.02, 0.7], [0.1, 0.3], [0.85, 0.22], [1.2, 0]] }); hiss(o, r, { f: 3400, q: 0.8, rise: 0.006, fall: 0.05, gain: 0.08 }); room(o, 0.18, 0.8, 4600); });
export const kazoo = (m: number) => note("kazoo", m, 0.95, -21, (o, r) => { // a comb, a paper, and somebody who sings into it
  const f = hz(m); tone(o, { f: [[0, f * 0.94], [0.04, f]], wave: "saw", vib: [6, 0.008], rise: 0.012, hold: 9 }); drive(o, 1.8); filter(o, "band", [[0, 700], [0.06, 1150], [0.5, 950]], 1.2, 0.35, 1); filter(o, "low", 3400, 0.7);
  hiss(o, r, { f: 2300, q: 1.5, rise: 0.01, hold: 9, gain: 0.05 }); shape(o, { amp: [[0, 0], [0.018, 1], [0.12, 0.8], [0.55, 0.72], [0.8, 0]] }); room(o, 0.13, 0.6, 3800); });
const hum = (m: number) => note("hum", m, 1.6, -24, (o, r) => { // three neighbors with shut mouths
  const f = hz(m), amp = [[0, 0], [0.1, 0.8], [0.9, 0.9], [1.35, 0]] as const; for (const [d, g] of [[0.996, 0.5], [1.003, 0.5]] as const) tone(o, { f: f * d, wave: "saw", amp, vib: [between(r, 4.6, 5.6), 0.006], phase: r(), gain: g }); tone(o, { f, amp, gain: 0.6 }); filter(o, "band", 620, 0.9, 0.2, 1); filter(o, "low", 1900, 0.8); room(o, 0.2, 0.9, 3000); });
export const thimble = (m: number) => note("thimble", m, 1, -24, (o, r) => { // steel thimbles in a row, tapped with a needle
  ring(o, hz(m), [[1, 1, 0.8], [1.003, 0.35, 0.65], [2.4, 0.22, 0.2], [4.3, 0.15, 0.08]]); hiss(o, r, { f: 4200, q: 1, rise: 0.0005, fall: 0.01, gain: 0.4 }); room(o, 0.16, 0.7, 5200); });
const gut = (m: number) => note("gut", m, 0.75, -21.5, (o, r) => { // a tub, a broomstick and one fat string
  pluck(o, r, hz(m), 0.4, 0.985); level(o); tone(o, { f: [[0, hz(m) * 1.02], [0.05, hz(m)]], wave: "saw", rise: 0.003, fall: 0.45, gain: 0.45 }); drive(o, 2.8); filter(o, "band", 560, 0.8, 0.4, 1.1); wood(o, r, 0, 330, 0.15); shape(o, { rise: 0.001, hold: 0.08, fall: 0.8 }); });
const bumble = (m: number) => note("bumble", m, 0.8, -20.5, (o, r) => { // a bassoon with a cold: every note begins with a small hop
  const f = hz(m); tone(o, { f: [[0, f * 1.12], [0.03, f * 0.97], [0.07, f]], wave: "saw", rise: 0.008, hold: 0.2, fall: 0.5 }); tone(o, { f: f * 1.004, wave: "hollow", rise: 0.008, hold: 0.18, fall: 0.45, gain: 0.8 }); drive(o, 2); filter(o, "band", [[0, 420], [0.06, 760], [0.4, 560]], 1.8, 0.3, 1.1); hiss(o, r, { f: 1200, q: 2, rise: 0.001, fall: 0.03, gain: 0.25 }); room(o, 0.13, 0.6, 3000); });

/** Two hands, or more. */
const claps = (o: Buf, r: Rng, at: number, people: number, gain = 1) => { for (let i = 0; i < people; i++) hiss(o, r, { at: at + (i ? r() * 0.018 : 0), f: between(r, 1050, 1700), q: 1.5, rise: 0.0006, fall: between(r, 0.05, 0.09), gain: gain * between(r, 0.6, 1) }); };
/** One stitch: the needle goes down through the felt, and the wheel ticks. */
const stitch = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { ring(o, f, [[1, 0.6, 0.03], [2.3, 0.4, 0.015]], gain, at); hiss(o, r, { at, f: 1500, q: 1, rise: 0.0005, fall: 0.03, gain: 0.7 * gain }); };
/** Something large and soft that is hit: wool, or a cushion. */
export const fump = (o: Buf, r: Rng, at: number, size = 1, gain = 1) => { pat(o, r, at, 1.3 * size, gain); hiss(o, r, { at, f: [[0, 900], [0.16, 380]], q: 0.8, rise: 0.003, fall: 0.2 * size, gain: 0.9 * gain }); };

export const feltSounds: Recipe[] = [
  uke(60), uke(72), uke(83), whistler(74), whistler(85), kazoo(62), kazoo(74), kazoo(86), hum(64), hum(76), thimble(78), thimble(92), gut(45), gut(56), bumble(46), bumble(58), bumble(69),
  { name: "hands", seconds: 0.2, lufs: -22, takes: 2, make(o, r) { claps(o, r, 0, 3); walls(o, 0.25); } },
  { name: "stitch", seconds: 0.08, lufs: -27, takes: 2, make(o, r, n) { stitch(o, r, 0, n ? 940 : 1260); } }, // needle, wheel, needle, wheel
  { name: "beans", seconds: 0.12, lufs: -28, takes: 3, make(o, r) { hiss(o, r, { f: 4300, q: 0.8, amp: [[0, 0], [0.012, 1], [0.09, 0]] }); for (let i = 0; i < 6; i++) ring(o, between(r, 2200, 4200), [[1, 0.4, 0.015]], 0.6, r() * 0.04); } }, // buttons in a jar
  { name: "block", seconds: 0.18, lufs: -25, takes: 2, make(o, r, n) { wood(o, r, 0, n ? 780 : 640); } },
  { name: "meadow", seconds: 6.5, lufs: -38, loop: true, make(o, r) { // a mild wind over wool, two small birds, and a sewing machine three houses away
    hiss(o, r, { f: [[0, 420], [2.2, 760], [4.4, 480], [6.4, 430]], q: 0.9, rise: 0.001, hold: 9, gain: 0.3 });
    for (const [t, f, n] of [[0.7, 2500, 3], [2.1, 3100, 2], [3.9, 2350, 4], [5.1, 3300, 2]] as const) for (let i = 0; i < n; i++) tone(o, { at: t + i * 0.13, f: [[0, f * (1 + 0.06 * i)], [0.04, f * 1.22], [0.09, f * 0.95]], amp: [[0, 0], [0.02, 0.5], [0.09, 0]] });
    for (let i = 0; i < 16; i++) stitch(o, r, 1.5 + i * 0.085, i % 2 ? 900 : 1150, 0.22 * Math.sin((Math.PI * (i + 1)) / 17)); return loop(o, 6); } },
  // ------------------------------------------------ the pepper plants
  { name: "pepper.pick", seconds: 0.6, lufs: -18.5, takes: 2, make(o, r, n) { ring(o, 980 + 70 * n, [[1, 0.7, 0.05], [1.9, 0.5, 0.03]]); plop(o, r, 0.004, 470 + 30 * n, 1.2); whoosh(o, r, 0.03, 0.42, 900, 2900, 0.6, 0.4); tone(o, { at: 0.05, f: [[0, 700], [0.34, 1750]], vib: [28, 0.05], amp: [[0, 0], [0.08, 0.5], [0.36, 0]] }); drive(o, 1.4); walls(o, 0.14); } }, // snap, and off it whistles
  { name: "pepper.fly", seconds: 1.2, lufs: -26, loop: true, make(o, r) { for (let i = 0; i < 22; i++) hiss(o, r, { at: i * 0.052, f: 1500 + 500 * (i % 2), q: 1.6, amp: [[0, 0], [0.02, 1], [0.052, 0.1]] }); hiss(o, r, { f: 3000, q: 0.8, rise: 0.001, hold: 9, gain: 0.12 }); return loop(o, 1.04); } }, // it turns over and over
  { name: "pepper.ripe", seconds: 0.5, lufs: -27, takes: 2, make(o, r, n) { tone(o, { f: [[0, 380], [0.22, 820 + 60 * n], [0.27, 760]], wave: "hollow", vib: [16, 0.02], amp: [[0, 0], [0.16, 0.6], [0.28, 0]] }); plop(o, r, 0.25, 620, 0.8); } }, // it swells, and pip: a new one
  { name: "pepper.swing", seconds: 0.55, lufs: -25, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 1800], [0.12, 1100]], q: 1, rise: 0.001, fall: 0.13, gain: 0.8 }); boing(o, 0.005, 340 + 30 * n, 0.4, 0.7); } }, // the stem nods: not now
  { name: "cushion.bounce", seconds: 0.8, lufs: -17, takes: 2, make(o, r, n) { fump(o, r, 0, 1.1, 1.1); boing(o, 0.01, 280 + 20 * n, 0.55, 1); sprinkles(o, r, 0.03, 0.3, 9, 0.7); tin(o, r, 0.02, 1500, 0.15, 0.5); drive(o, 1.7); walls(o, 0.16); } }, // soft, springy, and all its pins jingle
];
