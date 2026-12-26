/** The Star Room: brass cups, glass stars, a round ceiling. Every sound has a long quiet tail, because the dome gives it back. */
import { drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Something round flies past and turns: wow-wow-wow. */
export function whirr(o: Buf, r: Rng, at: number, len: number, a: number, b: number, turns: number, gain = 1) { const f: [number, number][] = [], amp: [number, number][] = [[0, 0]]; for (let i = 0; i <= turns * 2; i++) { const k = i / (turns * 2), v = a * (b / a) ** k; f.push([k * len, v * (i % 2 ? 1.22 : 1)]); if (i && i < turns * 2) amp.push([k * len, gain * (i % 2 ? 0.8 : 0.35)]); } amp.push([len, 0]); tone(o, { at, f, amp }); hiss(o, r, { at, f: f.map(([t, v]) => [t, v * 3] as const), q: 1.3, amp, gain: 0.7 }); }

const glider = (m: number) => note("glider", m, 1.9, -22.5, (o, r) => { // a hand in the air, and the air sings
  const f = hz(m); voice(o, r, { f: [[0, f * 0.92], [0.07, f], [1.7, f]], amp: [[0, 0], [0.09, 0.8], [0.4, 1], [1.1, 0.8], [1.7, 0]], say: [[0, "u"], [0.6, "o"], [1.6, "u"]], size: 1.05, breath: 0.03, vib: [5.6, 0.009], gain: 0.8 }); tone(o, { f: [[0, f * 0.92], [0.07, f]], wave: "hollow", vib: [5.6, 0.009], amp: [[0, 0], [0.08, 0.7], [1.1, 0.6], [1.7, 0]], gain: 0.6 }); filter(o, "band", 1000, 0.7, 0.7, 0.6); room(o, 0.3, 1.4, 4200, 1.6); });
export const starglass = (m: number) => note("starglass", m, 1.55, -23, (o, r) => { // a star on a thread
  const f = hz(m); ring(o, f, [[1, 0.9, 1.4], [1.0035, 0.5, 1.3], [2.76, 0.28, 0.5], [5.42, 0.14, 0.2]]); tone(o, { f: f * 2, amp: [[0, 0], [0.12, 0.12], [1, 0]] }); hiss(o, r, { f: 5000, q: 1, rise: 0.0005, fall: 0.012, gain: 0.22 }); room(o, 0.36, 1.5, 6000, 1.6); });
export const skyhorn = (m: number) => note("skyhorn", m, 1.25, -20.5, (o, r) => { // horns behind the dome
  const f = hz(m); section(o, r, m, 3); drive(o, 1.4); filter(o, "low", [[0, 600 + f], [0.1, 2700 + f], [0.5, 1700 + f], [1.1, 800 + f]], 0.8); filter(o, "band", 850, 0.9, 0.6, 0.9); tone(o, { f, amp: [[0, 0], [0.04, 0.3], [0.9, 0]] }); const a = [[0, 0], [0.03, 0.9], [0.2, 1], [0.7, 0.7], [1.1, 0]]; for (let i = 0, k = 0; i < o.length; i++) { const t = i / 24000; while (k < a.length - 2 && t > a[k + 1][0]) k++; const [t0, v0] = a[k], [t1, v1] = a[k + 1]; o[i] *= t >= t1 ? 0 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0); } room(o, 0.3, 1.3, 3600, 1.6); });
const deepsyn = (m: number) => note("deepsyn", m, 0.95, -22, (o) => { // a round, warm engine
  const f = hz(m); tone(o, { f, wave: "saw", amp: [[0, 0], [0.012, 0.9], [0.3, 0.7], [0.85, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.012, 0.6], [0.7, 0]] }); drive(o, 2.2); filter(o, "low", [[0, 700], [0.05, 1900], [0.7, 700]], 1); filter(o, "band", 620, 0.8, 0.5, 1); });
const widepad = (m: number) => note("widepad", m, 2.3, -26, (o, r) => { // light that takes a while to arrive
  const f = hz(m); section(o, r, m, 4); filter(o, "low", [[0, 500 + f], [0.7, 2100 + f], [2.2, 700 + f]], 0.7); hiss(o, r, { f: f * 6, q: 1.5, amp: [[0, 0], [0.5, 0.05], [2, 0]] }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.16 ? t / 0.16 : t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) / 0.65); } room(o, 0.4, 1.6, 3800, 1.7); });

export const placeSounds: Recipe[] = [
  glider(64), glider(76), glider(86), starglass(76), starglass(91), skyhorn(52), skyhorn(64), skyhorn(79), deepsyn(41), deepsyn(53), widepad(60), widepad(72),
  { name: "stardust", seconds: 0.2, lufs: -27.5, takes: 2, make(o, r, n) { hiss(o, r, { f: 5600 + 300 * n, q: 0.9, rise: 0.002, fall: 0.07, gain: 1 }); ring(o, 3400 + 400 * n, [[1, 0.2, 0.08], [1.7, 0.15, 0.05]]); } },
  { name: "moondrum", seconds: 0.5, lufs: -22, make(o, r) { tone(o, { f: [[0, 420], [0.06, 270], [0.3, 225]], wave: "hollow", rise: 0.002, fall: 0.28, drive: 2 }); hiss(o, r, { f: 1200, q: 0.8, rise: 0.001, fall: 0.03, gain: 0.6 }); drive(o, 1.6); room(o, 0.26, 0.9, 2800, 1.5); } },
  { name: "airclap", seconds: 0.45, lufs: -24.5, make(o, r) { for (const t of [0, 0.012, 0.026]) hiss(o, r, { at: t, f: 2100, q: 0.7, rise: 0.0008, fall: 0.05, gain: 0.8 }); hiss(o, r, { at: 0.03, f: [[0, 2300], [0.3, 1400]], q: 0.7, rise: 0.002, fall: 0.25, gain: 0.35 }); room(o, 0.25, 0.8, 4000, 1.5); } },
  // The air: a dome that breathes, a machine that turns the stars, and now and then one of them says something.
  { name: "space", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 420], [4, 760], [8.4, 420]], q: 1.2, rise: 0.001, hold: 9, gain: 0.16 }); for (const [f, g, v] of [[349.2, 0.05, 0.31], [523.3, 0.04, 0.23], [784, 0.022, 0.19]] as const) tone(o, { f, vib: [v, 0.004], amp: [[0, g], [2, g * 0.4], [5, g * 1.2], [8.4, g]] });
    for (const [t, f] of [[1.1, 2093], [1.25, 1568], [4.6, 2349], [6.3, 1760], [6.42, 2637]] as const) ring(o, f, [[1, 0.09, 0.9], [2.76, 0.03, 0.3]], 1, t); for (let i = 0; i < 16; i++) wood(o, r, 0.1 + i * 0.5, i % 2 ? 1500 : 1300, 0.03); return loop(o, 8); } },
  { name: "drum.float", seconds: 1.0, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.1); tone(o, { f: [[0, 260 + 20 * n], [0.12, 520 + 40 * n], [0.6, 440 + 40 * n]], wave: "hollow", vib: [7, 0.03], rise: 0.002, fall: 0.6, gain: 0.9 }); hiss(o, r, { f: [[0, 700], [0.3, 2400]], q: 1, rise: 0.001, fall: 0.35, gain: 0.7 }); drive(o, 1.6); room(o, 0.25, 1, 4200, 1.5); } }, // buuuuuoing, without weight
  // The little planets.
  { name: "planet.kick", seconds: 0.85, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1, 1.1); ring(o, 620 + 60 * n, [[1, 0.8, 0.25], [1.7, 0.4, 0.15], [2.9, 0.25, 0.08]]); tin(o, r, 0.004, 1500, 0.3, 0.8); whirr(o, r, 0.03, 0.7, 500 + 40 * n, 1050 + 80 * n, 3, 0.8); drive(o, 1.4); walls(o, 0.2); } }, // tock, and it leaves its cup and hums
  { name: "planet.grown", seconds: 0.55, lufs: -25, takes: 2, make(o, r, n) { tone(o, { f: [[0, 400], [0.18, 900 + 80 * n]], amp: [[0, 0], [0.05, 0.6], [0.19, 0]] }); tin(o, r, 0.2, 1300 + 80 * n, 0.6, 1); wood(o, r, 0.2, 640, 0.5); walls(o, 0.24); } }, // wip-tink: a new one lies in its cup
  { name: "cup.empty", seconds: 0.5, lufs: -24, make(o, r) { tin(o, r, 0, 1100, 0.8, 1.6); ring(o, 1650, [[1, 0.3, 0.4]]); hiss(o, r, { f: 2300, q: 1, rise: 0.001, fall: 0.04, gain: 0.4 }); walls(o, 0.24); } },
];
