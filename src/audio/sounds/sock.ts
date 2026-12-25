/** The Sock Monster: a giant with a mouth full of wool, and a stomach that talks more than he does. Everything that goes wrong in him is silly, and nothing is ever wet. */
import { between, drive, filter, hiss, loop, ring, room, tone, voice, walls, type Buf, type Path, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, sprinkles, whoosh, wood } from "./clay.ts";
import { fump } from "./felt.ts";
import { note } from "./orchestra.ts";

type Call = { at?: number; f: readonly (readonly [number, number])[]; say: string; size?: number; rough?: number; vib?: readonly [number, number]; gain?: number };
/** One call out of the wool. Pitches are [seconds, Hz], the vowels go evenly over it. */
export function call(o: Buf, r: Rng, { at = 0, f, say, size = 0.82, rough = 0.22, vib = [6, 0.025], gain = 1 }: Call) {
  const len = f[f.length - 1][0], mouth = [...say] as Vowel[];
  voice(o, r, { at, f: f as Path, amp: [[0, 0], [0.02, 0.9 * gain], [len * 0.6, gain], [len, 0]], say: mouth.map((v, i) => [(len * i) / Math.max(1, mouth.length - 1), v] as const), size, rough, vib, breath: 0.16 });
}
export const wool = (o: Buf) => { filter(o, "low", 3300, 0.7); walls(o, 0.16); };
/** A slide whistle: up is a jump, down is a fall. */
export const slide = (o: Buf, r: Rng, at: number, len: number, from: number, to: number, gain = 1) => { tone(o, { at, f: [[0, from], [len, to]], vib: [9, 0.012], amp: [[0, 0], [0.03, 0.7 * gain], [len * 0.8, 0.8 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, from * 2], [len, to * 2]], q: 3, amp: [[0, 0], [0.03, 0.3 * gain], [len, 0]] }); };
/** Something round goes down a long sleeve. */
const glug = (o: Buf, at: number, f: number, gain = 1) => tone(o, { at, f: [[0, f], [0.04, f * 0.62], [0.09, f * 1.25]], rise: 0.005, fall: 0.11, gain, drive: 1.4 });

export const sockSounds: Recipe[] = [
  // ------------------------------------------------ the jug band
  note("jug", 45, 0.55, -20.5, (o, r) => { const f = 110; tone(o, { f: [[0, f * 0.88], [0.05, f]], wave: "hollow", rise: 0.014, hold: 0.1, fall: 0.35 }); drive(o, 3); filter(o, "band", 520, 0.9, 0.3, 1.2); hiss(o, r, { f: 720, q: 2, rise: 0.008, fall: 0.14, gain: 0.7 }); walls(o, 0.14); }), // somebody blows over the neck of a big bottle
  { name: "spoons", seconds: 0.16, lufs: -25, takes: 3, make(o, r, n) { for (const t of [0, 0.028]) ring(o, 1750 + 160 * n, [[1, 0.7, 0.04], [1.7, 0.5, 0.03], [2.6, 0.3, 0.015]], t ? 0.7 : 1, t); hiss(o, r, { f: 3200, q: 1, rise: 0.0005, fall: 0.012, gain: 0.5 }); } },
  { name: "washboard", seconds: 0.16, lufs: -26.5, takes: 2, make(o, r, n) { for (let i = 0; i < 7; i++) hiss(o, r, { at: i * 0.014, f: (n ? 3100 - i * 160 : 2100 + i * 160), q: 2, rise: 0.0006, fall: 0.012, gain: 0.7 + 0.05 * i }); } },
  // ------------------------------------------------ dangers
  { name: "warn.shake", seconds: 1.5, lufs: -13.5, make(o, r) { // a woodpecker under the carpet. Four times it knocks, each time higher and nearer
    [[0, 0.2, 400], [0.36, 0.2, 520], [0.72, 0.2, 680], [1.02, 0.36, 900]].forEach(([at, len, f], i) => { for (let t = 0; t < len; t += 0.04) { const h = f * (1 + (0.35 * t) / len); tone(o, { at: at + t, f: [[0, h * 1.25], [0.03, h]], wave: "hollow", rise: 0.001, fall: 0.05, gain: 0.75 + 0.1 * i, drive: 1.5 }); hiss(o, r, { at: at + t, f: h * 2, q: 1.2, rise: 0.0006, fall: 0.03, gain: 0.5 }); } }); drive(o, 1.6); walls(o, 0.12); } },
  { name: "warn.bite", seconds: 1.6, lufs: -13.5, make(o, r) { // hungry jaws: nyam-nyam, nyam-nyam, nyam-nyam, and then they cannot wait any more
    [0, 0.13, 0.42, 0.55, 0.84, 0.97, 1.2, 1.29, 1.38, 1.47].forEach((t, i) => { const h = i < 6 ? (i % 2 ? 1.18 : 1) : 1.2 + 0.09 * (i - 6); ring(o, 1650 * h, [[1, 0.9, 0.09], [1.47, 0.6, 0.06], [2.2, 0.3, 0.03]], 1.2, t); hiss(o, r, { at: t, f: 2700, q: 0.9, rise: 0.0005, fall: 0.02, gain: 0.8 }); call(o, r, { at: t + 0.006, f: [[0, 430 * h], [0.075, 330 * h]], say: "ia", size: 1.15, gain: 0.8, rough: 0.1 }); }); drive(o, 2); walls(o, 0.1); } },
  { name: "warn.spit", seconds: 1.6, lufs: -13.5, make(o, r) { // he fills his cheeks: hoop! hoop! And there it stands and trembles behind his lips
    for (const [at, a, b] of [[0, 520, 1350], [0.38, 700, 1850]] as const) { tone(o, { at, f: [[0, a], [0.26, b]], amp: [[0, 0], [0.05, 0.6], [0.23, 1], [0.27, 0]] }); hiss(o, r, { at, f: [[0, a * 1.5], [0.26, b * 1.5]], q: 1.6, amp: [[0, 0], [0.2, 0.6], [0.27, 0]] }); }
    for (let i = 0; i < 11; i++) { const t = 0.78 + i * 0.063, k = i / 10; tone(o, { at: t, f: (i % 2 ? 1500 : 1180) * (1 + 0.22 * k), wave: "hollow", amp: [[0, 0], [0.008, 0.6 + 0.4 * k], [0.05, 0.5 + 0.4 * k], [0.062, 0]] }); ring(o, 2900, [[1, 0.35, 0.03]], 0.5 + 0.5 * k, t); } drive(o, 1.4); walls(o, 0.1); } },
  // ------------------------------------------------ wool in motion
  { name: "sock.rise", seconds: 2.1, lufs: -16, make(o, r) { // something trembles in the hole, louder and louder. At 1 s it is much longer than one thought
    for (let t = 0, i = 0; t < 0.9; i++) { const k = t / 0.9; tone(o, { at: t, f: [[0, 330 + 160 * k], [0.03, 280 + 130 * k]], wave: "hollow", rise: 0.002, fall: 0.06, gain: 0.25 + 0.4 * k }); t += 0.075 - 0.03 * k; } plop(o, r, 0.99, 420, 1.6); fump(o, r, 0.99, 1.3, 1.1); slide(o, r, 1, 0.42, 420, 1700, 0.9); boing(o, 1.4, 460, 0.5, 0.9); drive(o, 1.5); walls(o, 0.16); } },
  { name: "sock.up", seconds: 0.95, lufs: -17, takes: 2, make(o, r, n) { plop(o, r, 0, 400 + 30 * n, 1.6); fump(o, r, 0.002, 1.2, 1); slide(o, r, 0.02, 0.24, 460, 1500, 0.8); boing(o, 0.24, 430 + 30 * n, 0.45, 0.8); drive(o, 1.5); walls(o, 0.16); } },
  { name: "sock.down", seconds: 0.75, lufs: -21, takes: 2, make(o, r, n) { slide(o, r, 0.02, 0.36, 1250 + 80 * n, 330, 0.8); whoosh(o, r, 0, 0.36, 500, 1500, 0.6, 0.5); plop(o, r, 0.38, 330, 1.2); fump(o, r, 0.38, 0.8, 0.5); walls(o, 0.16); } }, // zip, and only the hole is left
  { name: "sock.bite", seconds: 0.7, lufs: -16, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.13, 500, 1900, 0.8, 0.8); wood(o, r, 0.12, 620 + 40 * n, 1.3); wood(o, r, 0.128, 930 + 50 * n, 0.8); fump(o, r, 0.12, 1.5, 1.1); call(o, r, { at: 0.13, f: [[0, 290], [0.12, 230], [0.36, 170]], say: "aao", gain: 1.2 }); drive(o, 2.2); walls(o, 0.16); } }, // hamm!
  { name: "sock.spit", seconds: 0.7, lufs: -16.5, takes: 2, make(o, r, n) { plop(o, r, 0, 520 + 50 * n, 1.6); hiss(o, r, { f: [[0, 2600], [0.12, 1100]], q: 0.8, rise: 0.001, fall: 0.14, gain: 1 }); tone(o, { at: 0.02, f: [[0, 1500], [0.45, 640]], vib: [24, 0.09], amp: [[0, 0], [0.04, 0.6], [0.45, 0]] }); drive(o, 1.5); walls(o, 0.14); } }, // p-too! It spins
  { name: "sock.gulp", seconds: 1.15, lufs: -17.5, takes: 2, make(o, r, n) { tone(o, { f: [[0, 760], [0.12, 300], [0.22, 520]], rise: 0.005, fall: 0.28, gain: 1.1, drive: 1.6 }); for (let i = 0; i < 6; i++) glug(o, 0.27 + i * 0.125, (620 - 55 * i) * (n ? 1.08 : 1), 0.6 - 0.04 * i); wool(o); } }, // glp, and down it goes, stripe by stripe
  // The pepper is on its way down. The deeper it is, the faster and higher this is played, until he is green.
  { name: "sock.sizzle", seconds: 1.6, lufs: -17, loop: true, make(o, r) { hiss(o, r, { f: 2300, q: 0.9, rise: 0.001, hold: 9, gain: 0.55 }); for (let i = 0; i < 46; i++) { const t = i * 0.035 + r() * 0.02; ring(o, between(r, 1300, 2700), [[1, 0.8, 0.02], [2.1, 0.4, 0.01]], between(r, 0.4, 1), t); } for (const d of [1, 1.013]) tone(o, { f: 880 * d, vib: [15, 0.02], rise: 0.001, hold: 9, gain: 0.3 }); return loop(o, 1.3); } },
  { name: "sock.pat", seconds: 0.35, lufs: -21, takes: 3, make(o, r, n) { fump(o, r, 0, 0.9 + 0.1 * n, 1); drive(o, 1.4); } },
  { name: "sock.slip", seconds: 1.2, lufs: -18, make(o, r) { slide(o, r, 0.05, 0.75, 900, 300, 0.7); for (let i = 0; i < 7; i++) hiss(o, r, { at: 0.08 + i * 0.1, f: 900 - 60 * i, q: 1.4, rise: 0.02, fall: 0.07, gain: 0.7 }); plop(o, r, 0.84, 300, 1.5); wool(o); drive(o, 1.9); } }, // he pulls himself through a crack in the floor
  // ------------------------------------------------ what his stomach says
  { name: "sock.burp", seconds: 1.75, lufs: -15.5, takes: 2, make(o, r, n) { // it rumbles, it stops, he waits ... and there it is. And then a very small one
    for (let i = 0; i < 5; i++) glug(o, 0.02 + i * 0.075, 330 + 60 * i, 0.4 + 0.06 * i);
    call(o, r, { at: 0.53, f: n ? [[0, 135], [0.15, 190], [0.5, 150], [0.72, 105]] : [[0, 120], [0.22, 175], [0.42, 128], [0.6, 165], [0.76, 100]], say: n ? "oaao" : "oaoau", size: 0.92, rough: 0.95, vib: [15, 0.16], gain: 1.3 }); for (let i = 0; i < 9; i++) glug(o, 0.55 + i * 0.075, i % 2 ? 420 : 520, 0.45); drive(o, 1.8);
    call(o, r, { at: 1.42, f: [[0, 520], [0.11, 760]], say: "ui", size: 1.35, rough: 0, gain: 0.7 }); wool(o); } },
  { name: "sock.sick", seconds: 1.5, lufs: -17.5, takes: 2, make(o, r, n) { // on a boat: up, down, up, down, hic! And three buttons fall out
    const f: [number, number][] = [[0, 230], [0.16, 390], [0.34, 240], [0.5, 420], [0.7, 250]]; call(o, r, { f, say: n ? "uauau" : "ououo", rough: 0.1, gain: 0.9 }); tone(o, { f: f.map(([t, h]) => [t, h * 3] as const), amp: [[0, 0], [0.05, 0.4], [0.6, 0.4], [0.7, 0]] });
    call(o, r, { at: 0.77, f: [[0, 480], [0.1, 900]], say: "ii", size: 1.2, rough: 0 }); plop(o, r, 0.79, 640, 1.3); [0.98, 1.09, 1.17, 1.23].forEach((t, i) => wood(o, r, t, 1150 + 170 * (i % 3), 0.5 - 0.09 * i)); wool(o); } },
  { name: "sock.brr", seconds: 0.85, lufs: -20, make(o, r) { for (let i = 0; i < 13; i++) hiss(o, r, { at: i * 0.05, f: i % 2 ? 1500 : 1000, q: 1.2, rise: 0.008, fall: 0.05, gain: 0.7 }); call(o, r, { f: [[0, 260], [0.35, 330], [0.7, 220]], say: "oeo", vib: [20, 0.12], gain: 0.8 }); wool(o); } }, // he shakes it off
  // ------------------------------------------------ and what he says himself
  { name: "sock.hoho", seconds: 0.9, lufs: -20.5, takes: 2, make(o, r, n) { [0, 0.2, 0.4, 0.58].slice(0, 4 - n).forEach((t, i) => call(o, r, { at: t, f: [[0, 215 - 12 * i], [0.13, 165 - 10 * i]], say: "oo" })); wool(o); } },
  { name: "sock.hello", seconds: 0.9, lufs: -19, make(o, r) { call(o, r, { f: [[0, 190], [0.2, 250]], say: "ua" }); call(o, r, { at: 0.24, f: [[0, 320], [0.2, 390], [0.5, 230]], say: "uau" }); wool(o); } }, // wah-ooh: food!
  { name: "sock.aah", seconds: 0.95, lufs: -20, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 190], [0.5, 270 + 20 * n], [0.75, 285 + 20 * n]], say: "oaaa", vib: [5, 0.04] }); wool(o); } }, // his mouth is open. Is there more?
  { name: "sock.mmm", seconds: 1.1, lufs: -20, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 210], [0.15, 280], [0.38, 220]], say: "eao", rough: 0.1 }); call(o, r, { at: 0.46, f: [[0, 230], [0.2, 330 + 20 * n], [0.52, 230]], say: "eaa", rough: 0.1 }); wool(o); } },
  { name: "sock.oops", seconds: 0.6, lufs: -19, make(o, r) { call(o, r, { f: [[0, 330], [0.12, 310]], say: "aa" }); call(o, r, { at: 0.2, f: [[0, 250], [0.3, 215]], say: "oou" }); wool(o); } },
  { name: "sock.woozy", seconds: 1.4, lufs: -20, make(o, r) { call(o, r, { f: [[0, 360], [0.2, 250], [0.42, 330], [0.65, 210], [0.88, 270], [1.2, 150]], say: "oaoaoa", vib: [4, 0.05] }); wool(o); } },
  { name: "sock.hihi", seconds: 0.5, lufs: -23, takes: 2, make(o, r, n) { for (let i = 0; i < 4; i++) call(o, r, { at: i * 0.105, f: [[0, 400 + 25 * ((i + n) % 3)], [0.07, 330]], say: "ie", size: 1, rough: 0 }); wool(o); } }, // it tickles
  { name: "sock.fly", seconds: 1, lufs: -20, make(o, r) { call(o, r, { f: [[0, 420], [0.25, 700], [0.55, 520], [0.85, 640]], say: "uaaoa", size: 1.2, vib: [10, 0.07] }); wool(o); } },
  { name: "sock.small", seconds: 0.7, lufs: -20, make(o, r) { call(o, r, { f: [[0, 620], [0.13, 560]], say: "ou", size: 1.5, rough: 0 }); call(o, r, { at: 0.2, f: [[0, 540], [0.3, 400]], say: "ua", size: 1.5, rough: 0 }); wool(o); } },
  // Toffee: the jaws come down, crunch, and then they do not want to come apart again: nyeeeow. It happens again and again.
  { name: "sock.chew", seconds: 2.4, lufs: -22.5, loop: true, make(o, r) { [0.03, 1.03].forEach((t, i) => { for (let k = 0; k < 4; k++) wood(o, r, t + k * 0.035, 1000 + 210 * ((k + i) % 3), 0.4 - 0.07 * k); pat(o, r, t, 1.1, 0.5); const u = i ? 1.12 : 1;
    tone(o, { at: t + 0.2, f: [[0, 330 * u], [0.45, 720 * u], [0.5, 380 * u]], wave: "hollow", vib: [21, 0.05], amp: [[0, 0], [0.06, 0.35], [0.44, 0.6], [0.5, 0]] }); call(o, r, { at: t + 0.2, f: [[0, 190 * u], [0.45, 300 * u], [0.55, 220 * u]], say: "eao", gain: 0.5 }); plop(o, r, t + 0.7, 520 * u, 0.7); }); wool(o); return loop(o, 2); } },
  // ------------------------------------------------ the red thread
  { name: "sock.thread", seconds: 1.05, lufs: -16.5, make(o, r) { for (let i = 0; i < 9; i++) { const t = 0.032 * i; hiss(o, r, { at: t, f: 1100 * 1.09 ** i, q: 1.6, rise: 0.001, fall: 0.03, gain: 0.8 }); ring(o, 480 * 1.1 ** i, [[1, 0.6, 0.04], [2.02, 0.3, 0.02]], 0.8, t); } fump(o, r, 0.31, 1, 0.9); boing(o, 0.31, 560, 0.6, 1.1); drive(o, 1.5); walls(o, 0.14); } }, // zzzip, and doing: it holds
  { name: "sock.strain", seconds: 2.1, lufs: -23, loop: true, make(o, r) { for (const [t, f] of [[0.02, 360], [0.92, 410]] as const) { for (let i = 0; i < 13; i++) { const k = i / 12; tone(o, { at: t + 0.42 * k ** 0.8, f: [[0, f * (1 + 0.7 * k)], [0.03, f * (1.1 + 0.7 * k)]], wave: "hollow", rise: 0.002, fall: 0.04, gain: 0.35 + 0.45 * k }); hiss(o, r, { at: t + 0.42 * k ** 0.8, f: 1300 + 700 * k, q: 1.5, rise: 0.001, fall: 0.03, gain: 0.35 }); } boing(o, t + 0.5, 330, 0.2, 0.7); } return loop(o, 1.8); } }, // wool creaks, a little further, a little further, and back. One pull in 0.9 s, as he moves
  { name: "sock.miss", seconds: 0.7, lufs: -20.5, takes: 2, make(o, r, n) { slide(o, r, 0, 0.14, 1300, 620 + 40 * n, 0.5); fump(o, r, 0.13, 1.1, 1); hiss(o, r, { at: 0.14, f: [[0, 1400], [0.3, 600]], q: 0.8, rise: 0.01, fall: 0.35, gain: 0.5 }); drive(o, 1.3); } }, // poff, into the wool behind him
  { name: "sock.eep", seconds: 0.45, lufs: -19, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 420], [0.09, 820 + 60 * n], [0.3, 700]], say: "iii", size: 1.15, rough: 0, vib: [15, 0.06] }); wool(o); } }, // oh no, a pepper!
  { name: "sock.huh", seconds: 0.55, lufs: -20, make(o, r) { call(o, r, { f: [[0, 200], [0.2, 260], [0.38, 400]], say: "oae", rough: 0.1 }); wool(o); } },
  { name: "sock.hnn", seconds: 1, lufs: -21, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 230], [0.55, 350 + 25 * n], [0.65, 330]], say: "eee", rough: 0.6, vib: [18, 0.04] }); call(o, r, { at: 0.7, f: [[0, 300], [0.2, 190]], say: "ao" }); wool(o); } }, // hnnng ... pah
  { name: "sock.sugar", seconds: 0.7, lufs: -23, make(o, r) { sprinkles(o, r, 0, 0.5, 26, 1); for (let i = 0; i < 5; i++) wood(o, r, 0.08 + i * 0.1, 900 + 120 * (i % 2), 0.35); room(o, 0.1, 0.4, 5000); } }, // crunch
];
