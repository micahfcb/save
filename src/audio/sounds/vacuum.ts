/** The chalk vacuum: a hungry, friendly machine on squeaky wheels. A motor, a hose, a cord that gets tight, and a plug that pops. */
import { between, drive, filter, hiss, loop, ring, tone, voice, walls, type Buf, type Path, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, tin, whoosh, wood } from "./clay.ts";
import { dust, scrape, tock } from "./chalk.ts";

type Points = readonly (readonly [number, number])[];
const times = (p: Points, k: number): Path => p.map(([t, v]) => [t, v * k] as const);
/** The motor: a buzz, its overtones in a box of tin, and the air that it moves. All of it follows one height. */
export function motor(o: Buf, r: Rng, at: number, f: Points, amp: Points, gain = 1, air = 0.5) {
  tone(o, { at, f, wave: "saw", amp, gain: 0.5 * gain }); tone(o, { at, f: times(f, 2.01), wave: "hollow", amp, gain: 0.45 * gain }); tone(o, { at, f: times(f, 4.03), amp, gain: 0.22 * gain, vib: [23, 0.01] });
  hiss(o, r, { at, f: times(f, 5), q: 1.5, amp, gain: air * gain });
}
/** A dry axle that cries. */
const squeak = (o: Buf, at: number, len: number, from: number, to: number, gain = 1) => { tone(o, { at, f: [[0, from], [len, to]], wave: "hollow", vib: [38, 0.03], amp: [[0, 0], [len * 0.3, gain], [len * 0.8, 0.7 * gain], [len, 0]] }); tone(o, { at, f: [[0, from * 2.02], [len, to * 2.02]], amp: [[0, 0], [len * 0.3, 0.3 * gain], [len, 0]] }); };
/** A rope under load: single dry cracks, closer and higher. */
function creak(o: Buf, r: Rng, at: number, len: number, count: number, from: number, to: number, gain = 1) { for (let i = 0; i < count; i++) { const k = i / count, f = from * (to / from) ** k; ring(o, f * between(r, 0.96, 1.04), [[1, 0.8, 0.03], [1.9, 0.5, 0.02], [3.1, 0.3, 0.012]], gain * between(r, 0.7, 1), at + len * k ** 0.85); hiss(o, r, { at: at + len * k ** 0.85, f: f * 2.4, q: 1.4, rise: 0.0005, fall: 0.014, gain: 0.5 * gain }); } }
/** Lips of rubber: air that goes out. */
function flap(o: Buf, r: Rng, at: number, len: number, rate: Points, f: number, gain = 1) { let t = 0; while (t < len) { const k = t / len, now = rate[0][1] + (rate[1][1] - rate[0][1]) * k; tone(o, { at: at + t, f: [[0, f * (1.1 - 0.4 * k)], [0.02, f * (0.8 - 0.3 * k)]], rise: 0.002, fall: 0.6 / now, gain: gain * (1 - 0.6 * k), drive: 2 }); hiss(o, r, { at: at + t, f: f * 3, q: 1, rise: 0.001, fall: 0.5 / now, gain: 0.6 * gain * (1 - 0.6 * k) }); t += 1 / now; } }

type Call = { at?: number; f: Points; say: string; size?: number; vib?: readonly [number, number]; gain?: number };
/** He talks through his hose, with his mouth full. */
export function call(o: Buf, r: Rng, { at = 0, f, say, size = 0.9, vib = [7, 0.02], gain = 1 }: Call) {
  const len = f[f.length - 1][0], mouth = [...say] as Vowel[];
  voice(o, r, { at, f, amp: [[0, 0], [0.03, 0.9 * gain], [len * 0.7, gain], [len, 0]], say: mouth.map((v, i) => [(len * i) / Math.max(1, mouth.length - 1), v] as const), size, rough: 0.14, vib, breath: 0.22 });
}
export const hose = (o: Buf) => { filter(o, "band", 760, 0.9, 0.7, 0.8); drive(o, 1.5); walls(o, 0.3); };

export const vacuumSounds: Recipe[] = [
  // Two coughs of the starter, a hole, and then the motor climbs and climbs, and shakes at the top.
  { name: "warn.suck", seconds: 1.55, lufs: -13.5, make(o, r) {
    for (const t of [0, 0.2]) { motor(o, r, t, [[0, 150], [0.06, 235], [0.13, 170]], [[0, 0], [0.012, 1], [0.08, 0.8], [0.14, 0]], 1, 0.6); tin(o, r, t, 720, 0.4, 0.4); }
    motor(o, r, 0.42, [[0, 165], [0.35, 270], [0.8, 520], [1.06, 700]], [[0, 0], [0.05, 0.28], [0.5, 0.6], [0.9, 1], [1.02, 0.95], [1.08, 0]], 1, 0.7); tone(o, { at: 0.6, f: [[0, 700], [0.88, 2350]], vib: [14, 0.03], amp: [[0, 0], [0.4, 0.25], [0.8, 0.6], [0.9, 0]] }); drive(o, 1.8); walls(o, 0.12); } },
  // ------------------------------------------------ endless, as long as he is awake
  { name: "vac.motor", seconds: 1.15, lufs: -31, loop: true, make(o, r) { motor(o, r, 0, [[0, 148], [1.15, 148]], [[0, 0.8], [0.25, 1], [0.5, 0.8], [0.75, 1], [1, 0.8], [1.15, 0.9]], 1, 0.3); return loop(o, 1); } }, // he purrs
  { name: "vac.roll", seconds: 0.98, lufs: -26, loop: true, make(o, r) { squeak(o, 0.02, 0.13, 980, 1320, 0.8); squeak(o, 0.31, 0.1, 1180, 940, 0.55); squeak(o, 0.6, 0.15, 900, 1240, 0.7); for (let i = 0; i < 7; i++) wood(o, r, i * 0.125, 340 + 40 * (i % 3), 0.3); hiss(o, r, { f: 760, q: 1, rise: 0.001, hold: 2, gain: 0.28 }); return loop(o, 0.87); } }, // eek, uk, eek
  { name: "vac.cord", seconds: 1.12, lufs: -25, loop: true, make(o, r) { creak(o, r, 0.01, 0.46, 9, 520, 760); creak(o, r, 0.55, 0.4, 7, 600, 820, 0.8); tone(o, { f: [[0, 233], [0.5, 262], [1.12, 233]], wave: "hollow", vib: [27, 0.01], amp: [[0, 0.16], [0.5, 0.24], [1.12, 0.16]] }); return loop(o, 1); } }, // the tighter, the higher
  // ------------------------------------------------ chalk and electricity
  { name: "vac.draw", seconds: 1.55, lufs: -19.5, make(o, r) { [[0, 0.3, 1700, 2600], [0.34, 0.2, 2700, 1900], [0.58, 0.26, 1800, 2900], [0.88, 0.09, 2500, 2100], [1, 0.09, 2500, 2100], [1.12, 0.09, 2600, 2100], [1.24, 0.24, 1900, 3100]].forEach(([t, l, a, b], i) => { tock(o, r, t, 900 + 70 * i, 0.7); scrape(o, r, t, l, a, b, 1); }); drive(o, 1.4); walls(o, 0.16); } }, // round, round, and three wheels
  { name: "vac.plug", seconds: 0.95, lufs: -18.5, make(o, r) { whoosh(o, r, 0, 0.4, 700, 2200, 0.7, 0.8); wood(o, r, 0.4, 420, 1.1); tock(o, r, 0.43, 760, 1); for (let i = 0; i < 6; i++) hiss(o, r, { at: 0.44 + i * 0.022, f: between(r, 3000, 5200), q: 1.5, rise: 0.0005, fall: 0.015, gain: 0.7 }); motor(o, r, 0.52, [[0, 80], [0.16, 260], [0.38, 160]], [[0, 0], [0.1, 0.9], [0.24, 0.6], [0.4, 0]]); drive(o, 1.5); walls(o, 0.14); } }, // it flies, clack, it sparks, and he is on
  { name: "vac.suck", seconds: 1.35, lufs: -16, make(o, r) { motor(o, r, 0, [[0, 700], [0.12, 620], [0.9, 560], [1.25, 240]], [[0, 0], [0.01, 0.9], [0.5, 0.7], [0.95, 0.5], [1.3, 0]], 0.7, 1.1); hiss(o, r, { f: [[0, 900], [0.4, 2500], [1.2, 800]], q: 1, amp: [[0, 0], [0.02, 1], [0.6, 0.8], [1.3, 0]] }); for (let i = 0; i < 12; i++) tock(o, r, 0.1 + i * 0.07, between(r, 700, 1500), 0.45); drive(o, 1.8); walls(o, 0.12); } }, // everything flies in, and rattles in the hose
  { name: "vac.gulp", seconds: 0.8, lufs: -17, takes: 2, make(o, r, n) { tone(o, { f: [[0, 260 + 20 * n], [0.12, 720 + 40 * n]], rise: 0.002, fall: 0.14, gain: 1, drive: 2 }); hiss(o, r, { f: [[0, 700], [0.12, 2200]], q: 1.2, rise: 0.002, fall: 0.13, gain: 0.9 }); for (let i = 0; i < 5; i++) tin(o, r, 0.16 + i * 0.05, 700 + 80 * i, 0.35, 0.3); plop(o, r, 0.45, 250, 1.6); pat(o, r, 0.46, 1.2, 0.8); drive(o, 1.7); walls(o, 0.2); } }, // foomp, through the hose, gulp
  { name: "vac.spit", seconds: 0.55, lufs: -18.5, takes: 2, make(o, r, n) { plop(o, r, 0, 420 + 30 * n, 1.5); hiss(o, r, { f: [[0, 1900], [0.2, 600]], q: 0.8, rise: 0.001, fall: 0.24, gain: 1.1 }); pat(o, r, 0, 0.9, 0.9); boing(o, 0.03, 420, 0.3, 0.4); drive(o, 1.8); walls(o, 0.2); } }, // p-too!
  { name: "vac.wipe", seconds: 2.05, lufs: -20.5, make(o, r) { for (let i = 0; i < 8; i++) { const t = i * 0.24; hiss(o, r, { at: t, f: i % 2 ? [[0, 1900], [0.2, 850]] : [[0, 850], [0.2, 1900]], q: 1, amp: [[0, 0], [0.05, 0.9], [0.17, 0.7], [0.23, 0]] }); squeak(o, t + 0.06, 0.1, i % 2 ? 760 : 620, i % 2 ? 640 : 760, 0.28); } walls(o, 0.14); } }, // rub, rub, rub
  { name: "vac.gone", seconds: 0.55, lufs: -22, make(o, r) { dust(o, r, 0, 0.4, 1); plop(o, r, 0, 520, 1); pat(o, r, 0, 0.7, 0.6); walls(o, 0.18); } }, // foff, and there is no peg
  { name: "vac.back", seconds: 0.85, lufs: -21.5, make(o, r) { scrape(o, r, 0, 0.2, 1600, 2700); scrape(o, r, 0.24, 0.2, 2600, 1700); scrape(o, r, 0.48, 0.12, 1900, 2700); tock(o, r, 0.64, 1250, 1.2); tock(o, r, 0.645, 620, 0.8); drive(o, 2.2); walls(o, 0.18); } }, // two strokes, a lid, tock: it stands again
  { name: "vac.slip", seconds: 1.5, lufs: -18.5, make(o, r) { for (let i = 0; i < 5; i++) hiss(o, r, { at: i * 0.17, f: i % 2 ? [[0, 2200], [0.15, 1000]] : [[0, 1000], [0.15, 2200]], q: 1, amp: [[0, 0], [0.04, 0.8], [0.12, 0.6], [0.165, 0]] }); tone(o, { at: 0.8, f: [[0, 420], [0.3, 1500]], amp: [[0, 0], [0.05, 0.5], [0.28, 0.4], [0.32, 0]], vib: [18, 0.04] }); plop(o, r, 1.08, 760, 1.2); dust(o, r, 1.08, 0.3, 0.8); drive(o, 1.4); walls(o, 0.16); } }, // he rubs himself out, last of all the handle, and pip
  // ------------------------------------------------ the cord
  { name: "vac.nearly", seconds: 0.6, lufs: -19, make(o, r) { creak(o, r, 0, 0.2, 7, 480, 900, 1); boing(o, 0.2, 420, 0.32, 0.9); wood(o, r, 0.2, 640, 0.5); walls(o, 0.16); } }, // krrrk, doing: only a little more
  { name: "vac.tight", seconds: 1.25, lufs: -16.5, make(o, r) { creak(o, r, 0, 1.12, 34, 430, 1500, 1); tone(o, { f: [[0, 240], [1.1, 690]], wave: "hollow", vib: [22, 0.035], amp: [[0, 0], [0.08, 0.5], [0.95, 0.85], [1.14, 0]] }); motor(o, r, 0, [[0, 190], [1.05, 430]], [[0, 0], [0.1, 0.5], [1, 0.8], [1.13, 0]], 0.6); for (const t of [0.16, 0.47, 0.75, 0.96]) squeak(o, t, 0.12, 1050, 1500, 0.5); drive(o, 1.6); walls(o, 0.12); } }, // he pulls with all his might
  { name: "vac.pop", seconds: 0.75, lufs: -16.8, make(o, r) { tone(o, { f: [[0, 330], [0.05, 980]], rise: 0.001, fall: 0.09, gain: 1.3, drive: 2 }); pat(o, r, 0, 1.4, 1.2); hiss(o, r, { f: 2200, q: 0.7, rise: 0.0005, fall: 0.06, gain: 1.4 }); boing(o, 0.03, 300, 0.55, 0.9); for (let i = 0; i < 4; i++) wood(o, r, 0.16 + 0.12 * i, 560 + 90 * (i % 2), 0.5 - 0.08 * i); drive(o, 1.9); walls(o, 0.16); } }, // POP! And the plug hops over the floor
  { name: "vac.empty", seconds: 1.5, lufs: -18, make(o, r) { motor(o, r, 0, [[0, 430], [0.5, 210], [1, 92]], [[0, 0.9], [0.4, 0.7], [0.95, 0.25], [1.05, 0]], 0.8, 0.4); hiss(o, r, { f: [[0, 2600], [1.2, 700]], q: 1, amp: [[0, 0.5], [0.7, 0.4], [1.25, 0]] }); flap(o, r, 0.35, 0.95, [[0, 34], [1, 13]], 330, 0.9); drive(o, 1.5); walls(o, 0.16); } }, // vvvooo-o-o, and his bag goes prrrt
  // ------------------------------------------------ and what he says
  { name: "vac.mmm", seconds: 0.9, lufs: -20, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 250], [0.18, 390 + 20 * n], [0.34, 330]], say: "uoo" }); call(o, r, { at: 0.4, f: [[0, 270], [0.16, 330 + 20 * n], [0.42, 240]], say: "mmm", gain: 1.2 }); hose(o); } }, // ooh! Chalk! Mmm
  { name: "vac.nom", seconds: 0.75, lufs: -22.5, takes: 3, make(o, r, n) { for (let i = 0; i < 3; i++) { call(o, r, { at: i * 0.2, f: [[0, 230 + 20 * ((i + n) % 3)], [0.07, 290 + 20 * ((i + n) % 3)], [0.16, 220]], say: "oam" }); tock(o, r, i * 0.2 + 0.13, 1000 + 120 * i, 0.3); } hose(o); } }, // nom nom nom
  { name: "vac.uhoh", seconds: 0.65, lufs: -19.5, make(o, r) { call(o, r, { f: [[0, 340], [0.12, 350]], say: "au" }); call(o, r, { at: 0.24, f: [[0, 290], [0.12, 270], [0.3, 230]], say: "oou" }); hose(o); } },
  { name: "vac.hnn", seconds: 1.15, lufs: -19.5, make(o, r) { call(o, r, { f: [[0, 210], [0.4, 280], [0.8, 380], [1.08, 470]], say: "eeaa", vib: [15, 0.05] }); hose(o); } }, // hnnnnng
  { name: "vac.woozy", seconds: 1.35, lufs: -20, make(o, r) { call(o, r, { f: [[0, 360], [0.25, 240], [0.5, 330], [0.75, 210], [1.2, 140]], say: "oauaou", vib: [4, 0.05] }); hose(o); } },
  { name: "vac.huh", seconds: 0.5, lufs: -20, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 260], [0.1, 250], [0.32, 420 + 30 * n]], say: "oaa" }); hose(o); } },
  { name: "vac.hic", seconds: 0.35, lufs: -20, make(o, r) { call(o, r, { f: [[0, 300], [0.07, 560], [0.17, 430]], say: "iia" }); plop(o, r, 0.15, 620, 0.5); hose(o); } }, // hic! It did not taste good
  { name: "vac.fly", seconds: 0.95, lufs: -20, make(o, r) { call(o, r, { f: [[0, 400], [0.2, 640], [0.5, 520], [0.8, 610]], say: "ueaae", size: 1.2, vib: [10, 0.06] }); hose(o); } },
  { name: "vac.small", seconds: 0.75, lufs: -20, make(o, r) { call(o, r, { f: [[0, 540], [0.14, 500]], say: "oa", size: 1.4 }); call(o, r, { at: 0.22, f: [[0, 560], [0.14, 620], [0.36, 380]], say: "aeu", size: 1.4 }); hose(o); } }, // but I was still hungry
];
