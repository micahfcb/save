/** The Octopus: a goalie who has never let one in, and tells everybody. Eight wet rubber gloves, one eye, a golden gong, and a referee in his own favor. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, voice, walls, type Buf, type Path, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, sprinkles, squelch, whoosh, wood } from "./clay.ts";
import { bubble, clink } from "./mosaic.ts";
import { note } from "./orchestra.ts";

type Call = { at?: number; f: readonly (readonly [number, number])[]; say: string; size?: number; vib?: readonly [number, number]; gain?: number };
/** He talks through his nose, with his chin up, and there is always a little water in it. */
export function call(o: Buf, r: Rng, { at = 0, f, say, size = 0.95, vib = [6.5, 0.03], gain = 1 }: Call) {
  const len = f[f.length - 1][0], mouth = [...say] as Vowel[];
  voice(o, r, { at, f: f as Path, amp: [[0, 0], [0.025, 0.9 * gain], [len * 0.7, gain], [len, 0]], say: mouth.map((v, i) => [(len * i) / Math.max(1, mouth.length - 1), v] as const), size, rough: 0.06, vib, breath: 0.08 });
}
export const nose = (o: Buf) => { filter(o, "band", 1150, 1.1, 0.75, 0.6); drive(o, 1.5); walls(o, 0.14); };
/** A wet rubber glove on something hard. */
export const smack = (o: Buf, r: Rng, at: number, size = 1, gain = 1) => { pat(o, r, at, size, gain); hiss(o, r, { at, f: [[0, 2600], [0.05, 1300]], q: 0.8, rise: 0.0005, fall: 0.05, gain: 0.9 * gain }); squelch(o, r, at + 0.012, 0.07, 420, 1500, 0.5 * gain); };
/** A sucker that lets go. */
const pop = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { tone(o, { at, f: [[0, f], [0.035, f * 2.2]], rise: 0.001, fall: 0.05, gain }); hiss(o, r, { at, f: f * 3, q: 1.2, rise: 0.0005, fall: 0.012, gain: 0.5 * gain }); };
/** A pea in a whistle: two tones that rub, broken into a trill. */
function pea(o: Buf, r: Rng, at: number, len: number, gain = 1) {
  const amp: [number, number][] = [[0, 0]]; for (let t = 0.012, i = 0; t < len - 0.03; t += 0.021, i++) amp.push([t, i % 2 ? 0.45 : 1]); amp.push([len, 0]);
  for (const [f, g] of [[2150, 0.6], [2290, 0.5], [4420, 0.12]] as const) tone(o, { at, f: [[0, f * 0.9], [0.03, f], [len - 0.03, f], [len, f * 0.86]], amp, gain: g * gain }); hiss(o, r, { at, f: 2300, q: 1.5, amp, gain: 0.35 * gain });
}
/** Wet rubber that is stretched: it sticks, slips, and squeaks higher and higher. */
function stretch(o: Buf, r: Rng, at: number, len: number, from: number, to: number, gain = 1) {
  tone(o, { at, f: [[0, from], [len, to]], wave: "hollow", vib: [31, 0.05], amp: [[0, 0], [0.03, 0.55 * gain], [len * 0.9, gain], [len, 0]] }); hiss(o, r, { at, f: [[0, from * 2.2], [len, to * 2.2]], q: 3, amp: [[0, 0], [0.03, 0.4 * gain], [len * 0.9, 0.7 * gain], [len, 0]] });
}

export const octopusSounds: Recipe[] = [
  // ------------------------------------------------ his band
  { name: "mitt", seconds: 0.2, lufs: -23.5, takes: 2, make(o, r, n) { smack(o, r, 0, 0.6 + 0.1 * n, 1); drive(o, 1.4); walls(o, 0.2); } },
  { name: "pea", seconds: 0.3, lufs: -29, takes: 2, make(o, r, n) { pea(o, r, 0, n ? 0.2 : 0.14); } },
  // The gong is tuned, so it always belongs to the chord of the moment. Large and warm, it blooms a little after the stroke and then hovers.
  ...[60, 72].map((m) => note("gong", m, 3.2, -15, (o, r) => {
    const f = hz(m); ring(o, f, [[0.5, m < 66 ? 0.2 : 0.45, 2.6], [1, 1, 3], [1.004, 0.55, 2.7], [2, m < 66 ? 0.95 : 0.5, 1.9], [2.007, m < 66 ? 0.5 : 0.3, 1.7], [3, m < 66 ? 0.55 : 0.3, 1.1], [4.02, 0.22, 0.8], [5.4, 0.16, 0.45], [6.8, 0.12, 0.3]]);
    for (const [n, g] of [[3.01, 0.14], [4, 0.12], [6.02, 0.06]] as const) tone(o, { f: f * n, amp: [[0, 0], [0.14, 1], [0.5, 0.55], [1.9, 0]], vib: [4.5, 0.002], gain: g }); // the bloom
    hiss(o, r, { f: 1500, q: 0.7, rise: 0.0005, fall: 0.05, gain: 0.5 }); drive(o, 1.5); room(o, 0.2, 1.6, 4400, 1.6); })),
  { name: "gong.ball", seconds: 0.8, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); ring(o, 392 + 12 * n, [[1, 0.6, 0.4], [1.48, 0.7, 0.3], [2.3, 0.6, 0.25], [3.7, 0.5, 0.16], [5.9, 0.35, 0.09]], 0.8); boing(o, 0.03, 300, 0.4, 0.35); drive(o, 1.8); room(o, 0.12, 0.5, 4200); } }, // leather on gold: BO
  { name: "gong.sugar", seconds: 1.6, lufs: -17.5, make(o, r) { hiss(o, r, { f: [[0, 1800], [0.5, 5200]], q: 0.7, amp: [[0, 0], [0.01, 0.8], [0.25, 0.4], [0.7, 0]] }); for (let i = 0; i < 34; i++) { const k = i / 34; ring(o, 1050 * 2.6 ** k * between(r, 0.97, 1.03), [[1, 0.8, 0.16], [2.4, 0.3, 0.06]], 0.75 - 0.4 * k, 1.1 * k ** 1.3); } sprinkles(o, r, 0, 1.2, 40, 0.8); room(o, 0.14, 0.7, 5600); } }, // a shower on metal, and it runs upward
  // ------------------------------------------------ dangers
  { name: "warn.slap", seconds: 1.55, lufs: -13.5, make(o, r) { stretch(o, r, 0, 0.52, 560, 1150, 0.95); stretch(o, r, 0.7, 0.17, 700, 1100, 0.7); stretch(o, r, 0.95, 0.57, 780, 2100, 1); drive(o, 1.7); walls(o, 0.1); } }, // he pulls a glove back: nyeeek. A better grip, nyik, and nyeeeek!
  { name: "warn.float", seconds: 1.65, lufs: -13.5, make(o, r) { // a ball of glass that is tossed from glove to glove, faster and faster
    [0, 0.34, 0.62, 0.85, 1.04, 1.19, 1.31, 1.41, 1.5].forEach((t, i) => { const f = 1560 * 1.055 ** i; ring(o, f, [[1, 1, 0.2], [1.5, 0.5, 0.12], [2.62, 0.55, 0.07]], 0.85 + 0.03 * i, t); smack(o, r, t, 0.45, 0.45); hiss(o, r, { at: t, f: 4200, q: 1, rise: 0.0005, fall: 0.012, gain: 0.6 }); }); drive(o, 1.5); walls(o, 0.1); } },
  { name: "warn.ink", seconds: 1.75, lufs: -13.5, make(o, r) { // he fills up: a deep slurp, and out of it a boiling bottle that climbs
    for (let i = 0; i < 3; i++) { const t = i * 0.27; tone(o, { at: t, f: [[0, 640 - 70 * i], [0.12, 330 - 20 * i], [0.21, 560 - 50 * i]], amp: [[0, 0], [0.03, 1], [0.17, 0.8], [0.22, 0]], drive: 2 }); squelch(o, r, t, 0.2, 300, 900, 0.8); }
    for (let t = 0.84, k = 0; t < 1.6; t += 0.075 - 0.035 * k) { k = (t - 0.84) / 0.76; bubble(o, t, 400 + 320 * k, 0.8 + 0.4 * k); hiss(o, r, { at: t, f: 700 + 300 * k, q: 1.6, rise: 0.002, fall: 0.04, gain: 0.5 }); } drive(o, 1.9); walls(o, 0.1); } },
  // ------------------------------------------------ what the player has to hear
  { name: "octo.now", seconds: 0.4, lufs: -21, make(o, r) { pop(o, r, 0, 620, 1); clink(o, r, 0.07, 2100, 0.8, 1.2); walls(o, 0.16); } }, // his eye clicks into place. The two notes that go with it come from the band
  { name: "octo.tick", seconds: 1.1, lufs: -23, loop: true, make(o, r) { for (let i = 0; i < 4; i++) { const f = i % 2 ? 1180 : 1560; wood(o, r, 0.01 + i * 0.25, f, 0.8); clink(o, r, 0.012 + i * 0.25, f * 1.9, 0.35, 0.4); } return loop(o, 1); } }, // a clock of wood and glass, four in a second
  // ------------------------------------------------ gloves, ink and water
  { name: "octo.rise", seconds: 2.3, lufs: -16, make(o, r) { // two long trills of the whistle, eight gloves on the glass bar, one after the other, and he pulls himself up
    pea(o, r, 0, 0.24, 0.8); pea(o, r, 0.34, 0.5, 0.9); for (let i = 0; i < 8; i++) { const t = 0.95 + 0.085 * i; smack(o, r, t, 0.8, 0.8 + 0.04 * i); clink(o, r, t, 900 * 1.07 ** i, 0.45, 0.6); } whoosh(o, r, 0.9, 0.8, 380, 1300, 0.6, 0.8); plop(o, r, 1.66, 360, 1.5); drive(o, 1.5); room(o, 0.12, 0.5, 4600); } },
  { name: "octo.grab", seconds: 0.6, lufs: -17, takes: 2, make(o, r, n) { smack(o, r, 0, 1.3, 1.2); smack(o, r, 0.055, 0.9, 0.8); squelch(o, r, 0.09, 0.2, 340 + 40 * n, 900, 0.7); drive(o, 1.7); walls(o, 0.16); } }, // flap! It sticks
  { name: "octo.slap", seconds: 0.55, lufs: -16, takes: 2, make(o, r, n) { smack(o, r, 0, 1.5, 1.3); smack(o, r, 0.075, 1.3 - 0.1 * n, 1.2); clink(o, r, 0.004, 780 + 60 * n, 0.5, 0.8); drive(o, 1.9); walls(o, 0.2); } }, // left, right, and the tiles jump
  { name: "octo.throw", seconds: 0.95, lufs: -17, takes: 2, make(o, r, n) { smack(o, r, 0, 0.8, 0.9); whoosh(o, r, 0.01, 0.6, 600, 2100, 0.8, 0.3); for (let i = 0; i < 6; i++) ring(o, (980 + 50 * n) * (i % 2 ? 1.12 : 1), [[1, 0.6, 0.12], [2.6, 0.3, 0.05]], 0.8 - 0.1 * i, 0.04 + i * 0.1); drive(o, 1.4); } }, // round and round it goes
  { name: "octo.ink", seconds: 1.05, lufs: -16, make(o, r) { plop(o, r, 0, 300, 1.8); squelch(o, r, 0, 0.4, 280, 1100, 1.2); hiss(o, r, { f: [[0, 1500], [0.7, 420]], q: 0.7, rise: 0.002, fall: 0.8, gain: 1 }); for (let i = 0; i < 9; i++) bubble(o, 0.2 + i * 0.075, between(r, 380, 720), 0.5 - 0.04 * i); drive(o, 1.8); walls(o, 0.14); } },
  { name: "octo.peel", seconds: 0.95, lufs: -22, takes: 2, make(o, r, n) { for (let i = 0; i < 9; i++) pop(o, r, 0.02 + 0.8 * (i / 9) ** 0.85, 480 * 1.06 ** ((i * (n ? 5 : 3)) % 9), 0.7 + 0.03 * i); stretch(o, r, 0, 0.75, 380, 560, 0.18); walls(o, 0.16); } }, // pop, pop-pop, off the floor
  { name: "octo.found", seconds: 0.65, lufs: -20, make(o, r) { whoosh(o, r, 0, 0.4, 500, 1700, 0.9, 0.6); for (let i = 0; i < 4; i++) smack(o, r, 0.3 + i * 0.045, 0.7, 0.7); walls(o, 0.16); } }, // all the gloves come back
  { name: "octo.glue", seconds: 0.95, lufs: -17.5, make(o, r) { smack(o, r, 0, 1.1, 1); squelch(o, r, 0.03, 0.35, 420, 1500, 0.9); for (const t of [0.4, 0.62]) stretch(o, r, t, 0.16, 520, 860, 0.5); sprinkles(o, r, 0, 0.6, 20, 0.8); drive(o, 1.5); walls(o, 0.14); } }, // sugar between the fingers: he pulls, he pulls again, no
  { name: "octo.slip", seconds: 1.15, lufs: -18, make(o, r) { for (let i = 0; i < 6; i++) { stretch(o, r, i * 0.12, 0.1, 480 + 60 * i, 760 + 70 * i, 0.5); pop(o, r, 0.1 + i * 0.12, 430 + 50 * i, 0.8); } plop(o, r, 0.82, 380, 1.6); squelch(o, r, 0.8, 0.2, 320, 1000, 0.8); drive(o, 1.6); walls(o, 0.16); } }, // arm by arm between the bars
  // Three pulls at the glue and a rest, once in a second, as he moves. Rubber is stretched a little, and snaps back.
  { name: "octo.tug", seconds: 1.12, lufs: -23, loop: true, make(o, r) { [0.03, 0.28, 0.53].forEach((t, i) => { stretch(o, r, t, 0.13, 470 + 60 * i, 880 + 90 * i, 0.8); smack(o, r, t + 0.14, 0.55, 0.45 + 0.1 * i); }); return loop(o, 1); } },
  { name: "octo.free", seconds: 0.8, lufs: -19.5, make(o, r) { stretch(o, r, 0, 0.26, 520, 1500, 0.8); for (let i = 0; i < 8; i++) pop(o, r, 0.2 + i * 0.045, 520 * 1.07 ** i, 0.6 + 0.05 * i); sprinkles(o, r, 0.26, 0.4, 14, 0.6); smack(o, r, 0.56, 0.9, 0.8); drive(o, 1.4); walls(o, 0.16); } }, // nnnn-pop-pop-pop: glove after glove, and flap
  { name: "octo.pop", seconds: 0.3, lufs: -20.5, make(o, r) { pop(o, r, 0, 700, 1.3); hiss(o, r, { f: 2600, q: 0.7, rise: 0.0005, fall: 0.04, gain: 1 }); bubble(o, 0.05, 900, 0.4); bubble(o, 0.11, 1250, 0.3); drive(o, 1.4); walls(o, 0.2); } }, // his bubble
  // Asleep. His breath takes 2.42 s, and the bubble follows it: in with a snore, and it shrinks. Out with a thin whistle, and it swells.
  { name: "octo.snore", seconds: 2.62, lufs: -22, loop: true, make(o, r) {
    for (let i = 0; i < 17; i++) { const k = i / 16; hiss(o, r, { at: 0.32 + i * 0.037, f: 620 + 260 * k, q: 1.6, rise: 0.004, fall: 0.034, gain: 0.45 + 0.45 * Math.sin(Math.PI * k) }); } call(o, r, { at: 0.32, f: [[0, 150], [0.35, 190], [0.62, 160]], say: "oaa", gain: 0.6 });
    tone(o, { at: 1.42, f: [[0, 760], [0.75, 1240], [0.95, 1180]], vib: [7, 0.02], amp: [[0, 0], [0.12, 0.35], [0.7, 0.5], [0.95, 0]] }); hiss(o, r, { at: 1.42, f: [[0, 1500], [0.8, 2400]], q: 2, amp: [[0, 0], [0.2, 0.25], [0.95, 0]] }); return loop(o, 2.417); } },
  // ------------------------------------------------ and what he says
  { name: "octo.yawn", seconds: 1.95, lufs: -16.5, takes: 2, make(o, r, n) { // he breathes in, his mouth is a barn door, he pats it (wa-wa-wa), and at the end he chews on nothing
    hiss(o, r, { f: [[0, 700], [0.3, 1700]], q: 1.2, amp: [[0, 0], [0.22, 0.5], [0.34, 0]] }); call(o, r, { at: 0.12, f: [[0, 220], [0.2, 420 + 25 * n], [0.42, 520 + 25 * n], [0.6, 470]], say: "oaaa", vib: [5, 0.03], gain: 1.1 });
    [0.74, 0.91, 1.08].forEach((t, i) => call(o, r, { at: t, f: [[0, 430 - 60 * i], [0.08, 460 - 65 * i], [0.16, 390 - 60 * i]], say: "uau", gain: 1.1 - 0.1 * i })); call(o, r, { at: 1.26, f: [[0, 270], [0.25, 170]], say: "ao", gain: 0.8 }); for (const t of [1.58, 1.74]) { squelch(o, r, t, 0.09, 420, 1200, 0.5); pop(o, r, t + 0.06, 480, 0.35); } nose(o); } },
  { name: "octo.grin", seconds: 0.75, lufs: -19.5, takes: 2, make(o, r, n) { [0, 0.15, 0.3].forEach((t, i) => call(o, r, { at: t, f: [[0, 330 + 30 * i], [0.1, 290 + 25 * i]], say: "ea" })); call(o, r, { at: 0.45, f: [[0, 340], [0.1, 420 + 25 * n], [0.22, 350]], say: "eee", gain: 0.9 }); nose(o); } }, // he-he-heee: found you
  { name: "octo.hm", seconds: 0.6, lufs: -18.5, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 300], [0.1, 265], [0.24, 330 + 20 * n], [0.42, 285]], say: "eae" }); nose(o); } }, // hm! Of course
  { name: "octo.whaa", seconds: 1.75, lufs: -18, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 190], [0.14, 330], [0.5, 390 + 20 * n], [0.85, 330], [1.15, 380], [1.5, 640 + 40 * n]], say: "uaaaae", vib: [4.5, 0.055] }); nose(o); } }, // whaaaa-a?
  { name: "octo.ooh", seconds: 0.85, lufs: -20, make(o, r) { call(o, r, { f: [[0, 290], [0.25, 430], [0.65, 340]], say: "oaao" }); nose(o); } }, // a fish!
  { name: "octo.huh", seconds: 0.5, lufs: -19.5, make(o, r) { call(o, r, { f: [[0, 300], [0.12, 290], [0.34, 480]], say: "eaa" }); nose(o); } },
  { name: "octo.aha", seconds: 0.65, lufs: -20, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 290], [0.1, 280]], say: "aa" }); call(o, r, { at: 0.16, f: [[0, 430 + 20 * n], [0.12, 400], [0.34, 270]], say: "aaa" }); nose(o); } }, // there you are
  { name: "octo.ohno", seconds: 0.95, lufs: -18.5, takes: 2, make(o, r, n) { call(o, r, { f: [[0, 520 + 30 * n], [0.12, 500]], say: "oo" }); call(o, r, { at: 0.18, f: [[0, 560], [0.2, 480], [0.6, 250]], say: "aaoo", vib: [7, 0.06] }); nose(o); } }, // my goal!
  { name: "octo.hey", seconds: 0.5, lufs: -20, make(o, r) { call(o, r, { f: [[0, 330], [0.1, 470], [0.34, 390]], say: "eee", vib: [16, 0.05] }); nose(o); } },
  { name: "octo.hum", seconds: 1.15, lufs: -23, takes: 2, make(o, r, n) { (n ? [330, 415, 370, 494] : [330, 330, 415, 494]).forEach((f, i) => call(o, r, { at: i * 0.22, f: [[0, f * 0.96], [0.05, f], [i === 3 ? 0.4 : 0.18, f * 0.98]], say: "ee", gain: 0.9 })); nose(o); } }, // he hums while he waits
  { name: "octo.woozy", seconds: 1.4, lufs: -20, make(o, r) { call(o, r, { f: [[0, 430], [0.25, 290], [0.5, 400], [0.75, 250], [1.2, 190]], say: "aeaoao", vib: [4, 0.06] }); for (let i = 0; i < 6; i++) bubble(o, 0.3 + i * 0.13, 520 + 60 * i, 0.3); nose(o); } },
  { name: "octo.fly", seconds: 1, lufs: -20, make(o, r) { call(o, r, { f: [[0, 480], [0.2, 760], [0.5, 600], [0.85, 720]], say: "eaaea", size: 1.25, vib: [10, 0.07] }); nose(o); } },
  { name: "octo.small", seconds: 0.75, lufs: -20, make(o, r) { call(o, r, { f: [[0, 620], [0.12, 580]], say: "ea", size: 1.45 }); call(o, r, { at: 0.2, f: [[0, 600], [0.12, 680], [0.36, 450]], say: "eaa", size: 1.45 }); nose(o); } }, // that did not count
];
