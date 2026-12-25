/** The Lava Robot: a wind-up toy with a stove in his belly. Everything in him clicks, and his mouth is a tin can. */
import { between, drive, filter, hiss, hz, loop, ring, room, samples, tone, voice, walls, type Buf, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, squelch, tin, whoosh, wood } from "./clay.ts";
import { note } from "./orchestra.ts";
import { flutter } from "./popup.ts";
import { ratchet } from "./tin.ts";

/** The echo inside a can: it holds on to one height and its overtones, and that makes any voice a robot. */
function can(o: Buf, f: number, hold = 0.7) { const n = samples(1 / f); for (let i = n; i < o.length; i++) o[i] += o[i - n] * hold; filter(o, "band", 1250, 0.7, 0.45, 1); }
/** Syllables that jump from note to note and never slide, unless `to` says so. The jaw claps before each. */
type Syllable = { at: number; len: number; midi: number; to?: number; say: string };
export function talk(o: Buf, r: Rng, list: Syllable[], size = 0.95) {
  for (const { at, len, midi, to = midi, say } of list) {
    const mouth = [...say] as Vowel[]; ring(o, 1150 * size, [[1, 0.5, 0.025], [1.7, 0.4, 0.015]], 0.5, at);
    voice(o, r, { at, f: [[0, hz(midi)], [len * 0.3, hz(midi)], [len, hz(to)]], amp: [[0, 0], [0.012, 1], [len - 0.03, 0.55], [len, 0]], say: mouth.map((v, i) => [(len * i) / Math.max(1, mouth.length - 1), v] as const), size, rough: 0.12, breath: 0.08, vib: [27, 0.014] });
  }
  can(o, 310 * size); walls(o, 0.16);
}
/** One bubble in something thick. */
const blub = (o: Buf, at: number, f: number, gain = 1) => tone(o, { at, f: [[0, f], [0.05, f * 1.9]], rise: 0.004, fall: 0.09, gain, drive: 1.4 });
/** Thick and soft: a spoon of porridge, not a fire. */
export function glorp(o: Buf, r: Rng, at: number, size: number, gain = 1) { pat(o, r, at, size, 1.2 * gain); squelch(o, r, at + 0.01, 0.16 * size, 260, 850, 0.8 * gain); }

export const robotSounds: Recipe[] = [
  // ------------------------------------------------ his voice
  { name: "robot.laugh", seconds: 0.95, lufs: -20, takes: 2, make(o, r, n) { talk(o, r, [0, 1, 2, 3, 4].map((i) => ({ at: i * 0.15, len: 0.1, midi: (n ? [57, 60, 57, 60, 53] : [60, 57, 53, 57, 60])[i], say: "a" }))); } },
  { name: "robot.tada", seconds: 0.95, lufs: -19, make(o, r) { talk(o, r, [{ at: 0, len: 0.12, midi: 55, say: "a" }, { at: 0.17, len: 0.55, midi: 62, say: "aa" }]); } },
  { name: "robot.ohno", seconds: 1.25, lufs: -18.5, make(o, r) { talk(o, r, [{ at: 0, len: 0.24, midi: 65, say: "o" }, { at: 0.32, len: 0.72, midi: 63, to: 51, say: "oou" }]); } },
  { name: "robot.ouch", seconds: 0.9, lufs: -19.5, takes: 2, make(o, r, n) { talk(o, r, [0, 1, 2].map((i) => ({ at: i * 0.21, len: 0.17, midi: 66 - 4 * i - 2 * n, to: 62 - 4 * i - 2 * n, say: "oi" }))); } }, // oy yoy yoy
  { name: "robot.huh", seconds: 0.55, lufs: -21, make(o, r) { talk(o, r, [{ at: 0, len: 0.32, midi: 53, to: 62, say: "ue" }]); } },
  { name: "robot.fly", seconds: 0.95, lufs: -20, make(o, r) { talk(o, r, [0, 1, 2, 3, 4].map((i) => ({ at: i * 0.145, len: 0.13, midi: i % 2 ? 74 : 70, say: "a" })), 1.25); } },
  { name: "robot.small", seconds: 0.65, lufs: -20, make(o, r) { talk(o, r, [{ at: 0, len: 0.14, midi: 76, say: "i" }, { at: 0.2, len: 0.26, midi: 71, to: 69, say: "ie" }], 1.45); } }, // size of a can of beans
  // ------------------------------------------------ dangers
  { name: "robot.belly", seconds: 2, lufs: -16.5, loop: true, make(o, r) { for (let i = 0; i < 17; i++) blub(o, i * 0.11 + r() * 0.03, between(r, 430, 660), between(r, 0.8, 1)); hiss(o, r, { f: 620, q: 1.4, rise: 0.001, hold: 9, gain: 0.12 }); return loop(o, 1.7); } }, // simmers. The fuller, the faster and higher it is played
  { name: "warn.lava", seconds: 1.55, lufs: -13.5, make(o, r) { // boils over: bubbles that climb and hurry, and the whistle of a kettle over them, until the pot is full
    for (let t = 0; t < 1.42; ) { const k = t / 1.42; blub(o, t, 420 * 2.9 ** k, 0.75 + 0.35 * k); t += 0.125 - 0.075 * k; }
    for (const [d, g] of [[1, 0.5], [1.012, 0.35]] as const) tone(o, { at: 0.25, f: [[0, 760 * d], [0.7, 1250 * d], [1.2, 2350 * d]], vib: [17, 0.012], amp: [[0, 0], [0.25, 0.35], [1.1, 1], [1.18, 0.9], [1.21, 0]], gain: g }); drive(o, 1.7); walls(o, 0.12); } },
  { name: "warn.lid", seconds: 2.85, lufs: -13.5, make(o, r) { // the lid of the volcano dances, three corks, and three whistles that come down
    for (let t = 0, i = 0; t < 0.94; i++) { const k = t / 0.94; tin(o, r, t, i % 2 ? 620 : 780, 1.45, 0.4); t += 0.115 - 0.055 * k; }
    [0.99, 1.21, 1.43].forEach((t, i) => { plop(o, r, t, 380 + 60 * i, 1.5); whoosh(o, r, t, 0.3, 700, 2200, 0.5, 0.6); tone(o, { at: t + 0.3, f: [[0, 1900 + 220 * i], [1, 560 + 70 * i]], amp: [[0, 0], [0.12, 0.45], [0.85, 0.75], [1, 0]] }); }); drive(o, 1.5); walls(o, 0.14); } },
  // ------------------------------------------------ lava
  { name: "robot.shoot", seconds: 0.65, lufs: -16, takes: 2, make(o, r, n) { glorp(o, r, 0, 1.6); tone(o, { f: [[0, 620 + 40 * n], [0.16, 250]], rise: 0.002, fall: 0.3, gain: 0.8, drive: 1.6 }); whoosh(o, r, 0.03, 0.5, 420, 1300, 0.6, 0.25); drive(o, 1.7); } }, // blorp
  { name: "robot.stick", seconds: 0.7, lufs: -16.5, takes: 2, make(o, r, n) { glorp(o, r, 0, 1.9); wood(o, r, 0.002, 285 + 15 * n, 0.5); squelch(o, r, 0.14, 0.32, 280, 620, 0.5); walls(o, 0.16); drive(o, 1.6); } }, // a pancake against a wall
  { name: "robot.crust", seconds: 1.35, lufs: -21.5, takes: 2, make(o, r) { hiss(o, r, { f: [[0, 2600], [1.2, 1300]], q: 0.8, amp: [[0, 0], [0.05, 0.3], [1.2, 0]] }); for (let i = 0; i < 26; i++) { const k = (i / 26) ** 1.25, t = k * 1.25 + r() * 0.03; ring(o, 700 * 3 ** k * between(r, 0.8, 1.2), [[1, 0.8, 0.02], [2.3, 0.5, 0.012]], between(r, 0.4, 1), t); hiss(o, r, { at: t, f: 2600, q: 1, rise: 0.0005, fall: 0.012, gain: 0.5 }); } } }, // it cools: crackles, higher and harder
  note("ding", 84, 1.6, -17, (o, r) => { ring(o, hz(84), [[1, 1, 1.5], [1.002, 0.4, 1.3], [2, 0.35, 0.8], [3.01, 0.3, 0.5], [4.18, 0.2, 0.25]]); hiss(o, r, { f: 5000, q: 1, rise: 0.0005, fall: 0.012, gain: 0.5 }); room(o, 0.12, 0.6, 5200); }), // the bell of an oven: it is ready!
  { name: "robot.burn", seconds: 0.95, lufs: -19, make(o, r) { hiss(o, r, { f: [[0, 700], [0.15, 1900], [0.7, 600]], q: 0.8, amp: [[0, 0], [0.08, 1], [0.3, 0.5], [0.8, 0]] }); flutter(o, r, 0.08, 0.6, 16, 1900, 700, 0.8); glorp(o, r, 0.3, 1.2, 0.6); walls(o, 0.16); } }, // the card curls up and is gone
  { name: "robot.rock", seconds: 0.45, lufs: -21, takes: 3, make(o, r, n) { glorp(o, r, 0, 1.2); wood(o, r, 0.002, 340 + 24 * n, 0.5); } },
  { name: "robot.roll", seconds: 1.55, lufs: -20, make(o, r) { for (let i = 0; i < 14; i++) { const t = 1.36 * (i / 14) ** 0.85; pat(o, r, t, 0.7, 0.35 + 0.04 * i); wood(o, r, t, 300 + 60 * (i % 2), 0.3 + 0.03 * i); } hiss(o, r, { f: 520, q: 1.2, amp: [[0, 0], [1.1, 0.5], [1.4, 0]] }); } },
  // ------------------------------------------------ tin and clockwork
  { name: "robot.bell", seconds: 1.5, lufs: -14.5, takes: 2, make(o, r, n) { const f = 523 * (n ? 1.06 : 1); ring(o, f, [[0.5, 0.5, 1.2], [1, 1, 1.3], [1.19, 0.5, 0.9], [2, 0.6, 0.8], [2.74, 0.4, 0.5], [3.76, 0.3, 0.3], [5.2, 0.2, 0.15]]); pat(o, r, 0, 1.2, 0.9); hiss(o, r, { f: 3400, kind: "high", rise: 0.0005, fall: 0.02, gain: 0.4 }); drive(o, 1.5); room(o, 0.14, 0.8, 4600); } }, // his whole belly is a bell
  { name: "robot.gulp", seconds: 0.85, lufs: -17, make(o, r) { tone(o, { f: [[0, 700], [0.14, 280], [0.24, 460]], rise: 0.006, fall: 0.3, gain: 1, drive: 1.6 }); for (let i = 0; i < 5; i++) blub(o, 0.26 + i * 0.075, 620 - 70 * i, 0.7); tin(o, r, 0.02, 900, 0.4, 0.8); walls(o, 0.18); } }, // in at the stove door
  { name: "robot.clang", seconds: 0.5, lufs: -18.5, takes: 2, make(o, r, n) { ring(o, 455 + 30 * n, [[1, 0.8, 0.14], [1.47, 0.7, 0.1], [2.2, 0.4, 0.07], [3.1, 0.3, 0.04]]); pat(o, r, 0, 0.7, 0.6); drive(o, 1.9); walls(o, 0.16); } }, // donk. No bell: this does nothing
  { name: "robot.wobble", seconds: 1.2, lufs: -18, make(o, r) { boing(o, 0, 420, 0.95, 1); for (let i = 0; i < 9; i++) tin(o, r, 0.06 + i * 0.1, i % 2 ? 980 : 820, 0.45 * (1 - i / 10), 0.4); walls(o, 0.16); drive(o, 1.4); } }, // the neck is a spring
  { name: "robot.down", seconds: 1.6, lufs: -17, make(o, r) { ratchet(o, r, 0, 1.3, [0.024, 0.21], [1500, 520], 1.1); tone(o, { f: [[0, 700], [1.2, 230]], wave: "hollow", vib: [9, 0.03], amp: [[0, 0], [0.04, 0.5], [0.9, 0.3], [1.3, 0]] }); pat(o, r, 1.36, 1.1, 0.8); walls(o, 0.18); drive(o, 1.4); } }, // the spring runs down
  { name: "robot.up", seconds: 1, lufs: -18, make(o, r) { ratchet(o, r, 0, 0.72, [0.08, 0.022], [700, 1700], 1); tone(o, { f: [[0, 260], [0.74, 760]], wave: "hollow", amp: [[0, 0], [0.6, 0.45], [0.76, 0]] }); boing(o, 0.74, 520, 0.2, 0.7); walls(o, 0.16); drive(o, 1.4); } },
  { name: "robot.stall", seconds: 1.15, lufs: -21, make(o, r) { for (const [t, f] of [[0, 700], [0.5, 760]] as const) { ratchet(o, r, t, 0.3, [0.045, 0.03], [f, f * 1.5]); boing(o, t + 0.32, 300, 0.14, 0.6); } walls(o, 0.16); } }, // krrrk-doing, krrrk-doing: his feet are stuck
  { name: "robot.valve", seconds: 0.4, lufs: -23, make(o, r) { tone(o, { f: [[0, 900], [0.09, 1250], [0.17, 980], [0.26, 1400]], wave: "hollow", amp: [[0, 0], [0.03, 0.5], [0.24, 0.5], [0.28, 0]] }); tin(o, r, 0.26, 700, 0.8, 0.4); } }, // a squeaky tap: now it fills
  { name: "robot.steam", seconds: 0.95, lufs: -25, make(o, r) { hiss(o, r, { f: [[0, 2600], [0.7, 1100]], q: 0.9, amp: [[0, 0], [0.04, 1], [0.3, 0.5], [0.8, 0]] }); tone(o, { f: [[0, 760], [0.6, 420]], amp: [[0, 0], [0.05, 0.25], [0.6, 0]] }); } }, // pffff. Empty
  { name: "robot.walk", seconds: 1.9, lufs: -28, loop: true, make(o, r) { for (let i = 0; i < 4; i++) { const t = 0.02 + i * 0.4; tin(o, r, t, i % 2 ? 640 : 560, 0.7, 0.35); pat(o, r, t, 0.9, 0.7); ratchet(o, r, t + 0.12, 0.2, [0.05, 0.05], [1300, 1300], 0.35); } return loop(o, 1.6); } },
  { name: "robot.land", seconds: 1.55, lufs: -15.5, make(o, r) { // dropped into the box: he lands at 0.45, the spring throws him up, and he snaps his claws
    tone(o, { f: [[0, 1700], [0.43, 620]], amp: [[0, 0], [0.05, 0.35], [0.4, 0.55], [0.44, 0]] }); pat(o, r, 0.45, 2, 1.5); tin(o, r, 0.45, 390, 1.1, 1.6); for (let i = 0; i < 5; i++) tin(o, r, 0.5 + i * 0.045, between(r, 700, 1500), 0.4, 0.4); boing(o, 0.7, 380, 0.4, 0.9); for (const t of [1.14, 1.34]) { wood(o, r, t, 900, 0.6); tin(o, r, t, 1350, 0.4, 0.4); } room(o, 0.14, 0.6, 3800); drive(o, 1.6); } },
];
