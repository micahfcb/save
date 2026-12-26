/** The race track: rubber, tin, a workbench, and engines that are not bigger than a fist. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** An engine: it fires so many times a second, and all above that is its exhaust pipe. */
export function motor(o: Buf, r: Rng, at: number, f: readonly (readonly [number, number])[], gain = 1, rough = 0.05) {
  const len = f[f.length - 1][0], amp = [[0, 0], [Math.min(0.04, len * 0.15), 0.8 * gain], [len * 0.8, gain], [len, 0]] as const, by = (k: number) => f.map(([t, v]) => [t, v * k] as const);
  tone(o, { at, f: by(1), wave: "saw", vib: [23, rough], amp, gain: 0.7 }); tone(o, { at, f: by(1.505), wave: "saw", vib: [17, rough], amp, gain: 0.4 }); tone(o, { at, f: by(3.01), wave: "hollow", vib: [23, rough], amp, gain: 0.25 }); hiss(o, r, { at, f: by(4.5), q: 1.2, amp, gain: 0.5 });
}
/** Rubber on a smooth road: iiiiih. */
export const squeal = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { for (const k of [1, 1.19]) tone(o, { at, f: [[0, a * k], [len, b * k]], wave: "hollow", vib: [29, 0.035], amp: [[0, 0], [0.03, 0.5 * gain], [len * 0.7, 0.4 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, a * 1.8], [len, b * 1.8]], q: 1.4, amp: [[0, 0], [0.02, 0.4 * gain], [len * 0.7, 0.3 * gain], [len, 0]] }); };

const slapbass = (m: number) => note("slapbass", m, 0.5, -22.8, (o, r) => { // a thumb, a string, and the wood behind it
  const f = hz(m); pluck(o, r, f, 0.6, 0.982); level(o); tone(o, { f, wave: "saw", amp: [[0, 0], [0.003, 0.5], [0.12, 0.3], [0.4, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.003, 0.5], [0.3, 0]] }); drive(o, 2); filter(o, "low", [[0, 5200], [0.06, 2400], [0.4, 900]], 1.1); filter(o, "band", 800, 0.8, 0.5, 0.9); hiss(o, r, { f: 3300, q: 0.9, rise: 0.0004, fall: 0.012, gain: 0.7 }); });
const twang = (m: number) => note("twang", m, 0.95, -23.8, (o, r) => { // a guitar in a garage
  const f = hz(m); pluck(o, r, f, 0.6, 0.992); level(o); tone(o, { f: [[0, f * 1.015], [0.05, f]], wave: "saw", vib: [6, 0.005], amp: [[0, 0], [0.004, 0.5], [0.3, 0.3], [0.8, 0]] }); drive(o, 1.7); filter(o, "low", [[0, 5200], [0.4, 2400]], 0.9); room(o, 0.24, 0.7, 4800, 1); });
export const tailpipe = (m: number) => note("tailpipe", m, 0.9, -21.8, (o, r) => { // four pipes in a row, polished
  const f = hz(m); section(o, r, m, 3); tone(o, { f: [[0, f * 0.97], [0.03, f]], wave: "saw", vib: [31, 0.004], amp: [[0, 0], [0.012, 0.6], [0.4, 0.4], [0.72, 0]] }); drive(o, 2); filter(o, "low", [[0, 1100 + f], [0.03, 3900 + f], [0.6, 1300 + f]], 1); filter(o, "band", 950, 0.9, 0.6, 0.7); hiss(o, r, { f: f * 2, q: 1.3, rise: 0.002, fall: 0.03, gain: 0.16 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.012 ? t / 0.012 : t < 0.3 ? 1 - 0.4 * (t / 0.3) : Math.max(0, 0.6 * (1 - (t - 0.3) / 0.42)); } room(o, 0.18, 0.7, 4200, 1.1); });
export const spanner = (m: number) => note("spanner", m, 1, -23, (o, r) => { // it fell on the floor, and it was in tune
  const f = hz(m); ring(o, f, [[1, 0.9, 0.6], [2.9, 0.35, 0.22], [5.7, 0.2, 0.1], [8.3, 0.08, 0.05]]); hiss(o, r, { f: 4800, q: 1, rise: 0.0004, fall: 0.012, gain: 0.4 }); room(o, 0.2, 0.8, 6000, 1.1); });
const garageorgan = (m: number) => note("garageorgan", m, 0.7, -24, (o) => { const f = hz(m); for (const [k, g] of [[1, 0.8], [2, 0.5], [3, 0.35], [6, 0.1]] as const) tone(o, { f: f * k, vib: [6.6, 0.004], amp: [[0, 0], [0.008, g], [0.4, g * 0.8], [0.55, 0]] }); drive(o, 1.5); room(o, 0.16, 0.6, 4500, 1); });

export const placeSounds: Recipe[] = [
  slapbass(38), slapbass(50), twang(57), twang(69), twang(81), tailpipe(52), tailpipe(64), tailpipe(76), spanner(76), spanner(88), garageorgan(60), garageorgan(70),
  { name: "gaspedal", seconds: 0.3, lufs: -21.5, make(o, r) { tone(o, { f: [[0, 560], [0.03, 270], [0.16, 205]], rise: 0.001, fall: 0.18, drive: 2.6 }); pat(o, r, 0, 1, 0.5); drive(o, 1.9); walls(o, 0.12); } },
  { name: "bonnetsnare", seconds: 0.28, lufs: -24.2, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 3000 + 200 * n], [0.12, 2000]], q: 0.6, rise: 0.0006, fall: 0.11, gain: 1 }); tin(o, r, 0, 620 + 40 * n, 0.6, 0.5); tone(o, { f: [[0, 480], [0.05, 330]], rise: 0.001, fall: 0.06, gain: 0.7 }); walls(o, 0.18); } }, // somebody shuts the bonnet, on the beat
  { name: "pistons", seconds: 0.12, lufs: -27.2, takes: 3, make(o, r, n) { hiss(o, r, { f: 1500 + 500 * n, q: 1.1, rise: 0.0006, fall: 0.035, gain: 1 }); tone(o, { f: [[0, 420 + 60 * n], [0.04, 300]], wave: "saw", rise: 0.001, fall: 0.035, gain: 0.6 }); wood(o, r, 0, 900 + 130 * n, 0.3); } }, // tuck
  // The air: a warm evening, a small crowd of toys, a flag, an engine that somebody tunes far away.
  { name: "racetrack", seconds: 8.4, lufs: -40, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 600], [4, 900], [8.4, 600]], q: 0.6, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 18; i++) hiss(o, r, { at: 0.1 + i * 0.45, f: between(r, 900, 1500), q: 1.2, rise: 0.02, fall: 0.07, gain: 0.07 }); motor(o, r, 1.6, [[0, 240], [0.3, 420], [0.7, 260], [1.1, 520], [1.8, 230]], 0.05); motor(o, r, 5.6, [[0, 380], [0.8, 560], [1.6, 330]], 0.035); for (let i = 0; i < 26; i++) hiss(o, r, { at: 3.2 + between(r, 0, 2.2), f: between(r, 700, 1500), q: 3, rise: 0.03, fall: 0.12, gain: 0.05 }); return loop(o, 8); } },
  { name: "tires.bounce", seconds: 0.6, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); boing(o, 0.004, 250 + 25 * n, 0.42, 1.2); tone(o, { f: [[0, 300], [0.06, 520 + 30 * n], [0.2, 330]], wave: "hollow", rise: 0.002, fall: 0.18, gain: 0.7 }); squeal(o, r, 0.02, 0.12, 900, 1300, 0.3); drive(o, 1.6); walls(o, 0.16); } }, // bommm: rubber gives everything back
  // The switches of the track.
  { name: "switch.now", seconds: 0.62, lufs: -23.5, loop: true, make(o, r) { for (const [t, f] of [[0.002, 1180], [0.25, 940]] as const) { wood(o, r, t, f, 0.7); tone(o, { at: t, f: f, wave: "hollow", amp: [[0, 0], [0.004, 0.45], [0.05, 0.3], [0.09, 0]] }); } return loop(o, 0.5); } }, // tick, tock, tick, tock, as the lamp of a car that wants to turn
  { name: "switch.set", seconds: 0.6, lufs: -17.5, make(o, r) { pat(o, r, 0, 1, 0.8); tin(o, r, 0, 520, 0.8, 0.8); [0.05, 0.09, 0.125].forEach((t, i) => wood(o, r, t, 800 + 150 * i, 0.6)); tin(o, r, 0.17, 780, 1.1, 1.2); wood(o, r, 0.17, 420, 0.8); drive(o, 1.6); walls(o, 0.18); } }, // trrr-KLACK. It holds
  { name: "switch.twang", seconds: 0.75, lufs: -19.5, make(o, r) { pat(o, r, 0, 0.9, 0.7); tin(o, r, 0, 480, 0.4, 0.7); boing(o, 0.004, 420, 0.6, 1.3); walls(o, 0.16); } }, // boi-oi-oing, and it stands as before
  { name: "switch.whirl", seconds: 0.85, lufs: -20, make(o, r) { for (let i = 0; i < 11; i++) { const t = 0.5 * (i / 11) ** 1.5; wood(o, r, t, 900 - 25 * i, 0.6); tin(o, r, t, 1300 - 40 * i, 0.15, 0.4); } boing(o, 0.56, 380, 0.25, 0.8); whoosh(o, r, 0, 0.5, 700, 1700, 0.5, 0.2); walls(o, 0.16); } }, // once round, and once more, and nothing
  // The toy cart.
  { name: "cart.purrs", seconds: 1.12, lufs: -29, loop: true, make(o, r) { for (let i = 0; i < 16; i++) { wood(o, r, 0.002 + i / 16, i % 4 ? 760 : 980, 0.4); hiss(o, r, { at: 0.002 + i / 16, f: 1900, q: 1.2, rise: 0.002, fall: 0.02, gain: 0.35 }); } tone(o, { f: 320, wave: "saw", vib: [16, 0.03], amp: [[0, 0.08], [1.12, 0.08]] }); return loop(o, 1); } }, // trrrrrr, a key on its back
  { name: "cart.knocks", seconds: 0.4, lufs: -20, takes: 2, make(o, r, n) { wood(o, r, 0, 620 + 90 * n, 1.2); pat(o, r, 0, 1, 0.8); wood(o, r, 0.09, 880 + 60 * n, 0.5); walls(o, 0.16); } }, // a skittle
  { name: "cart.flips", seconds: 1.35, lufs: -17, make(o, r) { pat(o, r, 0, 1.5, 1.2); boing(o, 0.004, 270, 0.5, 1.3); whoosh(o, r, 0.08, 0.75, 500, 1800, 0.6, 0.45); for (let i = 0; i < 6; i++) wood(o, r, 0.2 + i * 0.1, 700 + 80 * (i % 2), 0.3); tin(o, r, 0.9, 700, 0.8, 0.8); wood(o, r, 0.9, 500, 0.9); wood(o, r, 1.02, 640, 0.5); wood(o, r, 1.1, 760, 0.3); drive(o, 1.5); walls(o, 0.18); } }, // boing, over and over, klack-ti-tack
];
