/** The clock tower: brass wheels, oil, chains, and a bell that is older than the town. */
import { drive, filter, hiss, hz, loop, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, iron, pat, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** One tooth of a wheel falls into the next: tick. Low and wide for a big wheel. */
export const tooth = (o: Buf, r: Rng, at: number, f = 1900, gain = 1) => { ring(o, f, [[1, 0.6 * gain, 0.028], [1.73, 0.4 * gain, 0.018], [2.9, 0.25 * gain, 0.012]], 1, at); hiss(o, r, { at, f: f * 1.5, q: 1, rise: 0.0004, fall: 0.007, gain: 0.7 * gain }); };
export const turning = (o: Buf, r: Rng, at: number, len: number, n: number, a: number, b: number, gain = 1) => { for (let i = 0; i < n; i++) tooth(o, r, at + (len * i) / n, a + ((b - a) * i) / n, gain * (i % 2 ? 0.7 : 1)); };

const pendulum = (m: number) => note("pendulum", m, 1.1, -21.5, (o, r) => { // a disk of brass as big as a table: wommm
  const f = hz(m); tone(o, { f: [[0, f * 0.985], [0.08, f]], wave: "saw", amp: [[0, 0], [0.012, 0.8], [0.3, 0.6], [0.95, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.012, 0.5], [0.7, 0]] }); ring(o, f * 4, [[1, 0.25, 0.5], [2.4, 0.1, 0.2]]); drive(o, 1.9); filter(o, "low", [[0, 1500], [0.2, 1100], [1, 600]], 0.8); filter(o, "band", 640, 0.8, 0.55, 1); hiss(o, r, { f: 1200, q: 1, rise: 0.001, fall: 0.02, gain: 0.25 }); walls(o, 0.12); });
const brassfiddle = (m: number) => note("brassfiddle", m, 1.4, -22.5, (o, r) => { // a bow on the edge of a cogwheel
  const f = hz(m); section(o, r, m, 2); tone(o, { f: [[0, f * 0.985], [0.05, f]], wave: "saw", vib: [5.6, 0.007], amp: [[0, 0], [0.03, 0.7], [0.7, 0.6], [1.2, 0]] }); filter(o, "low", 3400 + f, 0.8); filter(o, "band", 1500, 1, 0.75, 0.6); filter(o, "band", 480, 1.2, 0.85, 0.4); hiss(o, r, { f: f * 3, q: 1.6, amp: [[0, 0], [0.01, 0.3], [0.06, 0.1], [1.1, 0]] }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.02 ? t / 0.02 : t < 0.7 ? 1 - 0.25 * (t / 0.7) : Math.max(0, 0.75 * (1 - (t - 0.7) / 0.5)); } room(o, 0.24, 1, 4600, 1.2); });
export const gearbell = (m: number) => note("gearbell", m, 1.5, -22.5, (o, r) => { // it strikes the hours, and small wheels strike along
  const f = hz(m); ring(o, f, [[1, 0.8, 1.3], [0.5, 0.18, 1.1], [2, 0.4, 0.7], [2.99, 0.25, 0.4], [4.2, 0.18, 0.2], [5.43, 0.1, 0.12]]); hiss(o, r, { f: 3600, q: 1, rise: 0.0004, fall: 0.01, gain: 0.35 }); room(o, 0.26, 1.2, 5200, 1.3); });
export const steamhorn = (m: number) => note("steamhorn", m, 0.95, -21, (o, r) => { // polished every Sunday
  const f = hz(m); section(o, r, m, 3); drive(o, 1.4); filter(o, "low", [[0, 800 + f], [0.05, 3200 + f], [0.3, 2100 + f], [0.75, 900 + f]], 0.8); filter(o, "band", 1000, 0.9, 0.7, 0.5); hiss(o, r, { f: 2600, q: 0.8, amp: [[0, 0], [0.008, 0.3], [0.07, 0.08], [0.5, 0]] }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.014 ? t / 0.014 : t < 0.35 ? 1 - 0.35 * (t / 0.35) : Math.max(0, 0.65 * (1 - (t - 0.35) / 0.42)); } room(o, 0.22, 0.9, 4000, 1.3); });
const cuckoopipe = (m: number) => note("cuckoopipe", m, 0.7, -22, (o, r) => { // two pipes of wood and a very small bellows
  const f = hz(m); tone(o, { f: [[0, f * 0.98], [0.025, f]], amp: [[0, 0], [0.014, 1], [0.3, 0.85], [0.5, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.014, 0.12], [0.45, 0]] }); hiss(o, r, { f: f * 2, q: 1.4, amp: [[0, 0], [0.008, 0.6], [0.05, 0.15], [0.45, 0]] }); room(o, 0.24, 0.8, 5000, 1.1); });
const regulator = (m: number) => note("regulator", m, 0.9, -24, (o) => { const f = hz(m); for (const [k, g] of [[1, 0.9], [2, 0.35], [3, 0.2], [4, 0.12]] as const) tone(o, { f: f * k, vib: [4.8, 0.003], amp: [[0, 0], [0.02, g], [0.45, g * 0.8], [0.75, 0]] }); room(o, 0.22, 0.8, 4200, 1.1); });

export const placeSounds: Recipe[] = [
  pendulum(44), pendulum(56), brassfiddle(64), brassfiddle(76), gearbell(64), gearbell(77), gearbell(88), steamhorn(54), steamhorn(66), steamhorn(77), cuckoopipe(70), cuckoopipe(82), regulator(62), regulator(72),
  { name: "escapement", seconds: 0.1, lufs: -26, takes: 3, make(o, r, n) { tooth(o, r, 0.001, [1500, 1950, 1700][n]); wood(o, r, 0.001, [620, 760, 690][n], 0.4); } }, // tick, tack
  { name: "bigwheel", seconds: 0.4, lufs: -22, make(o, r) { iron(o, r, 0.001, 290, 0.6, 0.25); pat(o, r, 0, 1.4, 1); tone(o, { f: [[0, 360], [0.05, 240]], wave: "hollow", rise: 0.002, fall: 0.22, gain: 0.6 }); tooth(o, r, 0.03, 900, 0.7); drive(o, 1.6); walls(o, 0.2); } }, // tonk
  { name: "ratchets", seconds: 0.2, lufs: -26, takes: 2, make(o, r, n) { [0.001, 0.028, 0.055, 0.085].forEach((t, i) => tooth(o, r, t, 2300 + 200 * n + 130 * i, 0.6 + 0.12 * i)); } }, // trrrt
  // The air: the great pendulum, wheels near and far, a chain, a pigeon that has seen it all. Everything ticks in halves of a second.
  { name: "clockwork", seconds: 8.4, lufs: -39.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 420], [4, 520], [8.4, 420]], q: 0.7, rise: 0.001, hold: 9, gain: 0.08 }); for (let i = 0; i < 16; i++) { tooth(o, r, 0.12 + i * 0.5, i % 2 ? 1100 : 1350, 0.16); tooth(o, r, 0.37 + i * 0.5, 2600, 0.05); } for (let i = 0; i < 4; i++) hiss(o, r, { at: 0.2 + i * 2, f: [[0, 330], [0.6, 560], [1.4, 330]], q: 1.1, amp: [[0, 0], [0.6, 0.14], [1.4, 0]] }); turning(o, r, 5.1, 0.9, 22, 1700, 2100, 0.05); return loop(o, 8); } },
  { name: "mainspring.bounce", seconds: 0.85, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); tin(o, r, 0.001, 520 + 40 * n, 0.6, 1.1); boing(o, 0.002, 310 + 30 * n, 0.65, 1.4); turning(o, r, 0.12, 0.4, 9, 2400, 1700, 0.4); drive(o, 1.5); walls(o, 0.2); } }, // doi-oi-oing: the main spring
  { name: "alarm.rings", seconds: 1.3, lufs: -17, make(o, r) { pat(o, r, 0, 1, 0.9); for (let i = 0; i < 26; i++) ring(o, i % 2 ? 1560 : 1310, [[1, 0.5, 0.1], [2.76, 0.25, 0.05]], 1 - 0.018 * i, 0.001 + i * 0.038); for (let i = 0; i < 5; i++) { wood(o, r, i * 0.2, 520 + 60 * (i % 2), 0.7); boing(o, i * 0.2, 420, 0.1, 0.4); } drive(o, 1.6); walls(o, 0.2); } }, // a small one, in the waves: rrring, and it hops
];
