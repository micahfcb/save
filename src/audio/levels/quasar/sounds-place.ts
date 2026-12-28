/** A lake of black glass under brass rings: long echoes, small gears, light that hums. */
import { drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Brass teeth of the great model: tk-tk-tk. */
export const cogs = (o: Buf, r: Rng, at: number, len: number, n: number, gain = 1) => { for (let i = 0; i < n; i++) { const t = at + (len * i) / n; ring(o, 1450 + 260 * (i % 3), [[1, 0.35 * gain, 0.05], [2.7, 0.2 * gain, 0.025]], 1, t); hiss(o, r, { at: t, f: 2700, q: 1.4, rise: 0.0004, fall: 0.008, gain: 0.4 * gain }); } };
/** The beam of a lighthouse passes: wwwUMMM. */
export const beam = (o: Buf, at: number, len: number, f: number, gain = 1) => { for (const [k, g] of [[1, 0.6], [1.5, 0.4], [2.01, 0.35], [3.02, 0.18]] as const) tone(o, { at, f: [[0, f * k * 0.96], [len * 0.5, f * k * 1.05], [len, f * k * 0.95]], wave: "saw", amp: [[0, 0], [len * 0.5, g * gain], [len, 0]] }); };
const gravitybass = (m: number) => note("gravitybass", m, 0.72, -21.5, (o, r) => { // it pulls everything towards it
  const f = hz(m); tone(o, { f: [[0, f * 1.03], [0.05, f]], wave: "saw", amp: [[0, 0], [0.006, 0.9], [0.25, 0.6], [0.6, 0]] }); tone(o, { f: f * 2.005, wave: "saw", amp: [[0, 0], [0.006, 0.45], [0.45, 0]] }); drive(o, 2); filter(o, "low", [[0, 700], [0.05, 2400], [0.3, 1100], [0.6, 720]], 1.3); filter(o, "band", 640, 0.8, 0.5, 1); hiss(o, r, { f: 1700, q: 1, rise: 0.0005, fall: 0.012, gain: 0.25 }); walls(o, 0.14); });
const starwire = (m: number) => note("starwire", m, 1.25, -23, (o, r) => { // a wire that sings when a hand comes near
  const f = hz(m); tone(o, { f: [[0, f * 0.94], [0.05, f]], vib: [5.6, 0.011], amp: [[0, 0], [0.014, 1], [0.5, 0.9], [1.05, 0]] }); tone(o, { f: [[0, f * 1.88], [0.05, f * 2]], vib: [5.6, 0.011], amp: [[0, 0], [0.016, 0.58], [0.9, 0]] }); tone(o, { f: [[0, f * 2.82], [0.05, f * 3]], vib: [5.6, 0.011], amp: [[0, 0], [0.016, 0.34], [0.8, 0]] }); hiss(o, r, { f: f * 2, q: 2, amp: [[0, 0], [0.006, 0.35], [0.05, 0.05], [0.8, 0]] }); room(o, 0.28, 1.4, 5000, 2); });
export const planetbell = (m: number) => note("planetbell", m, 1.2, -23, (o, r) => { // glass planets touch their rings
  const f = hz(m); ring(o, f, [[1, 0.9, 1], [2.32, 0.4, 0.4], [4.25, 0.24, 0.16], [6.63, 0.1, 0.06]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.011, gain: 0.32 }); room(o, 0.28, 1.4, 5400, 2); });
export const nebulahorn = (m: number) => note("nebulahorn", m, 0.92, -20.5, (o, r) => { // from the other side of the lake
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3300 + f], [0.2, 2079 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 1000, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.28, 1.4, 4200, 2); });
const ringchoir = (m: number) => note("ringchoir", m, 1.2, -24, (o, r) => { // each ring has one voice
  const f = hz(m); for (const [d, s] of [[0.995, 0.95], [1.005, 1.08]] as const) voice(o, r, { f: [[0, f * d * 0.98], [0.06, f * d], [1, f * d]], amp: [[0, 0], [0.03, 0.9], [0.6, 0.8], [1, 0]], say: [[0, "u"], [0.3, "a"], [0.9, "o"]], size: s, breath: 0.12, vib: [4.8, 0.007], gain: 0.55 }); tone(o, { f, wave: "hollow", amp: [[0, 0], [0.02, 0.45], [0.7, 0.35], [1, 0]], gain: 0.6 }); room(o, 0.3, 1.4, 4600, 2); });

export const placeSounds: Recipe[] = [
  gravitybass(44), gravitybass(56), starwire(64), starwire(76), starwire(88), planetbell(76), planetbell(88), nebulahorn(56), nebulahorn(68), nebulahorn(80), ringchoir(62), ringchoir(74), ringchoir(86),
  { name: "pulsekick", seconds: 0.32, lufs: -21.5, make(o, r) { tone(o, { f: [[0, 560], [0.03, 280], [0.2, 212]], wave: "hollow", rise: 0.001, fall: 0.22, drive: 2.1 }); pat(o, r, 0, 1.3, 0.8); hiss(o, r, { f: 2600, q: 1, rise: 0.0004, fall: 0.009, gain: 0.45 }); drive(o, 1.7); walls(o, 0.14); } }, // the heart of a star
  { name: "cometsnare", seconds: 0.36, lufs: -24, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 2600 + 200 * n], [0.25, 4200]], q: 0.7, amp: [[0, 0], [0.002, 1.1], [0.06, 0.45], [0.3, 0]] }); tone(o, { f: [[0, 500], [0.04, 370]], rise: 0.001, fall: 0.06, gain: 0.7 }); room(o, 0.22, 0.8, 5000, 1.6); } }, // with a tail
  { name: "starhat", seconds: 0.18, lufs: -28, takes: 3, make(o, r, n) { hiss(o, r, { f: 5000 + 300 * n, q: 0.9, rise: 0.0006, fall: 0.04, gain: 1 }); ring(o, 3300 + 170 * n, [[1, 0.3, 0.06], [1.47, 0.2, 0.04]], 1, 0.001); } },
  { name: "cogtick", seconds: 0.16, lufs: -27, takes: 3, make(o, r, n) { ring(o, 1500 + 220 * n, [[1, 0.6, 0.06], [2.7, 0.35, 0.03]], 1, 0.001); hiss(o, r, { at: 0.001, f: 2700, q: 1, rise: 0.0004, fall: 0.012, gain: 0.7 }); wood(o, r, 0.001, 820 + 60 * n, 0.4); walls(o, 0.2); } }, // one tooth further
  // The air: the great model turns, a lake that hardly moves, two stars that talk to each other.
  { name: "orbits", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 480], [4, 720], [8.4, 480]], q: 0.8, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 4; i++) cogs(o, r, 0.3 + i * 2, 0.5, 3, 0.09); beam(o, 0.6, 3, 262, 0.05); beam(o, 4.6, 3, 294, 0.05); for (const [t, f] of [[2.3, 1568], [2.6, 2093], [6.4, 1760], [6.7, 2349], [7.0, 1760]] as const) ring(o, f, [[1, 0.05, 0.5], [2.3, 0.02, 0.2]], 1, t); return loop(o, 8); } },
  { name: "orbit.rolling", seconds: 1.18, lufs: -25.5, loop: true, make(o, r) {
    cogs(o, r, 0.03, 0.96, 11, 0.85);
    hiss(o, r, { f: 640, q: 0.8, rise: 0.01, hold: 1.02, gain: 0.15 });
    return loop(o, 1.04);
  } },
  { name: "orbit.chime", seconds: 1.65, lufs: -18.5, make(o, r) {
    pat(o, r, 0, 1.15, 0.95);
    ring(o, 523, [[1, 0.93, 1.1], [2.32, 0.43, 0.52], [4.25, 0.18, 0.23]], 1, 0.028);
    room(o, 0.25, 1.15, 5300, 1.6);
  } },
  { name: "orbit.bounce", seconds: 0.8, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.3); boing(o, 0.004, 285 + 25 * n, 0.5, 1.2); ring(o, 784 + 90 * n, [[1, 0.5, 0.6], [2.32, 0.25, 0.3], [4.2, 0.12, 0.12]], 1, 0.004); cogs(o, r, 0.12, 0.3, 5, 0.6); drive(o, 1.6); room(o, 0.18, 0.7, 4600, 1.5); } }, // bommm, off a brass ring
];
