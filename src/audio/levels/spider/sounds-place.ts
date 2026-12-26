/** Under the Bed: wood, wool, dust, and toys that are awake when they should not be. All of it is close and soft, because a mattress is the ceiling. */
import { drive, filter, hiss, hz, level, loop, pluck, ring, room, shape, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, wood } from "../../sounds/clay.ts";
import { note } from "../../sounds/orchestra.ts";

/** Teeth of a small wheel, `n` of them: trrrrt. */
export function ratchet(o: Buf, r: Rng, at: number, len: number, n: number, a: number, b: number, gain = 1) { for (let i = 0; i < n; i++) { const k = i / n, f = a * (b / a) ** k; ring(o, f, [[1, 0.6 * gain, 0.03], [2.7, 0.3 * gain, 0.015]], 1, at + len * k); hiss(o, r, { at: at + len * k, f: f * 2.2, q: 1.2, rise: 0.0004, fall: 0.009, gain: 0.5 * gain }); } }

export const nightbox = (m: number) => note("nightbox", m, 1.25, -23, (o, r) => { // steel teeth over a small wooden box
  const f = hz(m); ring(o, f, [[1, 0.9, 1.05], [2.005, 0.25, 0.5], [6.27, 0.16, 0.12]]); ring(o, f * 1.004, [[1, 0.35, 0.9]]); wood(o, r, 0, 900, 0.18); hiss(o, r, { f: 3600, q: 1, rise: 0.0004, fall: 0.008, gain: 0.25 }); room(o, 0.18, 0.8, 5000, 0.9); });
const moonreed = (m: number) => note("moonreed", m, 1.0, -22, (o, r) => { // a reed with a sock in it
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.04, f]], wave: "hollow", vib: [5, 0.004], amp: [[0, 0], [0.025, 1], [0.2, 0.85], [0.5, 0.7], [0.85, 0]] }); tone(o, { f: [[0, f * 0.96], [0.04, f]], wave: "saw", amp: [[0, 0], [0.02, 0.25], [0.5, 0.15], [0.8, 0]] }); filter(o, "band", 1050, 1, 0.65, 0.8); filter(o, "low", 1500 + f * 1.5, 0.8); hiss(o, r, { f: f * 3, q: 1.5, rise: 0.003, fall: 0.03, gain: 0.14 }); room(o, 0.2, 0.8, 3400, 1); });
export const yawnhorn = (m: number) => note("yawnhorn", m, 1.05, -20.5, (o, r) => { // a horn that says "waah"
  const f = hz(m); tone(o, { f: [[0, f * 0.95], [0.05, f]], wave: "saw", vib: [5, 0.004], amp: [[0, 0], [0.025, 1], [0.25, 0.9], [0.6, 0.7], [0.92, 0]] }); drive(o, 1.6); filter(o, "band", [[0, 520], [0.13, 1500], [0.5, 1100], [0.9, 560]], 1.6, 0.4, 1); filter(o, "low", 3600 + f, 0.8); hiss(o, r, { f: f * 2, q: 1.4, rise: 0.004, fall: 0.03, gain: 0.14 }); room(o, 0.2, 0.8, 3600, 1.1); });
const tiptoebass = (m: number) => note("tiptoebass", m, 0.55, -21.5, (o, r) => { // plucked, and at once a finger on the string
  pluck(o, r, hz(m), 0.45, 0.982, 1); level(o); tone(o, { f: hz(m) * 2, rise: 0.002, fall: 0.25, gain: 0.45 }); drive(o, 2); filter(o, "band", 560, 0.9, 0.6, 1); wood(o, r, 0, 260, 0.3); shape(o, { rise: 0.001, hold: 0.03, fall: 0.45 }); walls(o, 0.12); });

export const placeSounds: Recipe[] = [
  nightbox(74), nightbox(88), moonreed(52), moonreed(64), moonreed(77), yawnhorn(52), yawnhorn(64), yawnhorn(76), tiptoebass(41), tiptoebass(52),
  { name: "clocktick", seconds: 0.14, lufs: -26, takes: 2, make(o, r, n) { wood(o, r, 0, n ? 1050 : 1350, 0.9); ring(o, n ? 2300 : 2900, [[1, 0.2, 0.05]]); walls(o, 0.2); } }, // tick, tock
  { name: "slipper", seconds: 0.28, lufs: -23, takes: 2, make(o, r, n) { pat(o, r, 0, 1.1, 1); hiss(o, r, { at: 0.03, f: [[0, 900 + 100 * n], [0.1, 1800]], q: 1, amp: [[0, 0], [0.03, 0.35], [0.11, 0]] }); walls(o, 0.14); } }, // flip, flop
  { name: "rattlebox", seconds: 0.2, lufs: -25.5, takes: 2, make(o, r, n) { for (let i = 0; i < 5; i++) wood(o, r, i * 0.013 + r() * 0.008, 1500 + 250 * n + 300 * r(), 0.5 - 0.07 * i); hiss(o, r, { f: 4200, q: 0.8, rise: 0.001, fall: 0.06, gain: 0.5 }); } }, // building blocks in a tin
  // The air: the clock on the wall, somebody big who sleeps above, a floorboard, and the small motor of a toy that nobody has switched off.
  { name: "bedroom", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: 480, q: 0.8, rise: 0.001, hold: 9, gain: 0.07 }); for (const t of [0.2, 4.2]) { hiss(o, r, { at: t, f: [[0, 380], [1.3, 620], [1.7, 500]], q: 1.8, amp: [[0, 0], [1.1, 0.4], [1.6, 0]] }); hiss(o, r, { at: t + 1.9, f: [[0, 700], [1.4, 400]], q: 1.8, amp: [[0, 0], [0.3, 0.32], [1.5, 0]] }); }
    for (let i = 0; i < 8; i++) wood(o, r, 0.5 + i, i % 2 ? 1050 : 1350, 0.09); tone(o, { at: 5.7, f: [[0, 340], [0.2, 520], [0.32, 430]], wave: "saw", vib: [31, 0.12], amp: [[0, 0], [0.05, 0.06], [0.3, 0.04], [0.34, 0]] }); return loop(o, 8); } },
  { name: "pillow.bounce", seconds: 0.75, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.7, 1.2); hiss(o, r, { f: [[0, 700], [0.18, 1700], [0.4, 700]], q: 0.8, rise: 0.003, fall: 0.35, gain: 1 }); boing(o, 0.03, 230 + 20 * n, 0.4, 0.9); for (let i = 0; i < 6; i++) hiss(o, r, { at: 0.2 + i * 0.05, f: 3000 + 900 * r(), q: 1.5, rise: 0.003, fall: 0.03, gain: 0.2 }); drive(o, 1.7); walls(o, 0.16); } }, // fummp, and some feathers
  // The remote control and its truck.
  { name: "pad.down", seconds: 0.3, lufs: -20.5, make(o, r) { wood(o, r, 0, 420, 1); pat(o, r, 0, 0.9, 0.7); tone(o, { at: 0.04, f: [[0, 880], [0.05, 1180], [0.13, 1180]], wave: "hollow", amp: [[0, 0], [0.006, 0.5], [0.1, 0.4], [0.13, 0]] }); walls(o, 0.16); } }, // klock-beep: somebody listens now
  { name: "pad.up", seconds: 0.24, lufs: -23.5, make(o, r) { wood(o, r, 0, 640, 0.9); tone(o, { at: 0.03, f: [[0, 1000], [0.08, 740]], wave: "hollow", amp: [[0, 0], [0.006, 0.4], [0.07, 0.3], [0.09, 0]] }); walls(o, 0.16); } },
  { name: "truck.drives", seconds: 0.62, lufs: -24, loop: true, make(o, r) { tone(o, { f: [[0, 330], [0.25, 350], [0.62, 330]], wave: "saw", vib: [24, 0.03], rise: 0.001, hold: 1, gain: 0.5 }); for (let i = 0; i < 8; i++) wood(o, r, 0.01 + i * 0.075, i % 2 ? 700 : 560, 0.35); filter(o, "band", 900, 0.8, 0.5, 0.8); return loop(o, 0.52); } }, // nnnnn, with wooden wheels
  { name: "truck.bumps", seconds: 0.4, lufs: -21, make(o, r) { wood(o, r, 0, 300, 1.1); tin(o, r, 0, 900, 0.5, 0.8); pat(o, r, 0, 1, 0.8); wood(o, r, 0.13, 420, 0.5); walls(o, 0.18); } },
];
