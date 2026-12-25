/** The Pitch: a soccer field of card who stands up, with a goal for a mouth. The net rustles when he talks. */
import { between, drive, hiss, ring, room, tone, voice, walls, type Buf, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, squelch, tin, whoosh, wood } from "./clay.ts";
import { flutter } from "./popup.ts";

const talk = (o: Buf, r: Rng, len: number, f: readonly number[], say: string) => {
  const spread = <T>(list: readonly T[]) => list.map((v, i) => [(len * i) / (list.length - 1), v] as const);
  voice(o, r, { f: spread(f), amp: [[0, 0], [0.03, 1], [len * 0.7, 0.8], [len, 0]], say: spread([...say] as Vowel[]), size: 0.7, rough: 0.4, breath: 0.22, vib: [6, 0.02] });
  flutter(o, r, 0, len, Math.round(len * 30), 1500, 1900, 0.4); walls(o, 0.2);
};
export const pitchSounds: Recipe[] = [
  { name: "pitch.laugh", seconds: 0.95, lufs: -20, takes: 2, make(o, r, n) { for (let i = 0; i < 4; i++) voice(o, r, { at: i * 0.19, f: [[0, (185 + 12 * n) * 0.96 ** i], [0.13, (160 + 12 * n) * 0.96 ** i]], amp: [[0, 0], [0.02, 1], [0.08, 0.8], [0.15, 0]], say: [[0, "o"], [0.15, n ? "o" : "a"]], size: 0.7, rough: 0.4, breath: 0.25 }); flutter(o, r, 0, 0.75, 20, 1400, 1900, 0.35); walls(o, 0.2); } },
  { name: "pitch.ouch", seconds: 0.75, lufs: -18, takes: 2, make(o, r, n) { talk(o, r, 0.58, n ? [260, 380, 210] : [330, 300, 180], n ? "aou" : "oau"); } },
  { name: "pitch.fly", seconds: 0.95, lufs: -20, make(o, r) { talk(o, r, 0.85, [240, 360, 300, 340], "uaoa"); } },
  { name: "pitch.small", seconds: 0.7, lufs: -20, make(o, r) { voice(o, r, { f: [[0, 520], [0.2, 700], [0.55, 480]], amp: [[0, 0], [0.03, 0.9], [0.3, 0.7], [0.58, 0]], say: [[0, "o"], [0.25, "e"], [0.58, "u"]], size: 1.3, breath: 0.25, vib: [9, 0.05] }); flutter(o, r, 0.1, 0.4, 9, 2400, 1700, 0.5); walls(o, 0.2); } }, // folded up small, and his voice with him
  // ------------------------------------------------ dangers
  { name: "warn.poke", seconds: 1.45, lufs: -14, make(o, r) { // the flag is drawn back and shakes faster and faster, then the pole is tight
    let t = 0, i = 0; while (t < 1.12) { hiss(o, r, { at: t, f: 1000 + 1100 * t, q: 1.2, rise: 0.002, fall: 0.05, gain: 0.8 + 0.5 * t }); wood(o, r, t, i % 2 ? 640 : 520, 0.35); t += 0.15 - 0.09 * (t / 1.12); i++; }
    tone(o, { at: 1.14, f: [[0, 420], [0.26, 1250]], wave: "hollow", amp: [[0, 0], [0.04, 0.7], [0.25, 1], [0.28, 0]] }); drive(o, 1.8); walls(o, 0.16); } },
  { name: "warn.shoot", seconds: 1.75, lufs: -14.5, make(o, r) { // two short whistles, and a long breath in through the net
    for (const at of [0, 0.26]) for (const f of [1500, 1590]) tone(o, { at, f, vib: [31, 0.02], amp: [[0, 0], [0.012, 0.8], [0.11, 0.8], [0.14, 0]] });
    hiss(o, r, { at: 0.5, f: [[0, 450], [1.15, 1500]], q: 1.8, amp: [[0, 0], [0.9, 1.1], [1.12, 1.6], [1.2, 0]] }); voice(o, r, { at: 0.5, f: [[0, 130], [1.15, 260]], amp: [[0, 0], [0.3, 0.6], [1.1, 1.1], [1.18, 0]], say: [[0, "m"], [0.7, "o"], [1.18, "a"]], size: 0.72, rough: 0.6, breath: 0.4 }); walls(o, 0.16); } },
  // ------------------------------------------------ flags
  { name: "pitch.poke", seconds: 0.5, lufs: -17, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.2, 700, 2600, 1.1, 0.7); wood(o, r, 0.16, 400 + 30 * n, 1); pat(o, r, 0.16, 1, 1); flutter(o, r, 0.18, 0.22, 7, 2100, 1500, 0.6); drive(o, 1.7); } },
  { name: "pitch.stuck", seconds: 0.9, lufs: -17, make(o, r) { wood(o, r, 0, 330, 1); pat(o, r, 0, 1.4, 1); boing(o, 0.02, 290, 0.8, 1); flutter(o, r, 0.05, 0.6, 18, 2000, 1400, 0.4); walls(o, 0.18); drive(o, 1.5); } }, // the pole sits in the ground and trembles
  { name: "pitch.tug", seconds: 1.3, lufs: -22, make(o, r) { for (const [t, f] of [[0, 210], [0.42, 230], [0.84, 260]] as const) { voice(o, r, { at: t, f: [[0, f], [0.24, f * 1.3]], amp: [[0, 0], [0.05, 0.7], [0.22, 0.8], [0.26, 0]], say: [[0, "m"], [0.24, "u"]], size: 0.72, rough: 0.5, breath: 0.3 }); for (let k = 0; k < 4; k++) wood(o, r, t + 0.04 + k * 0.05, 620 + 40 * k, 0.3); } walls(o, 0.18); } }, // nnng! nnng! It will not come out
  { name: "pitch.pull", seconds: 0.6, lufs: -16.5, make(o, r) { hiss(o, r, { f: [[0, 500], [0.24, 1500]], q: 2, amp: [[0, 0], [0.2, 0.9], [0.25, 0]] }); plop(o, r, 0.1, 420, 1.4); wood(o, r, 0.11, 520, 0.6); flutter(o, r, 0.14, 0.35, 12, 1500, 2900, 0.7); walls(o, 0.18); drive(o, 1.6); } },
  { name: "pitch.fall", seconds: 1.4, lufs: -15.5, make(o, r) { flutter(o, r, 0, 0.55, 22, 2600, 700); whoosh(o, r, 0, 0.6, 1800, 700, 1, 0.8); pat(o, r, 0.58, 2, 1.6); hiss(o, r, { at: 0.58, f: [[0, 1700], [0.4, 450]], q: 0.7, rise: 0.001, fall: 0.5, gain: 1.6 }); wood(o, r, 0.58, 260, 0.9); room(o, 0.18, 0.7, 3200); drive(o, 1.9); } }, // like a tree, only flat
  // ------------------------------------------------ mouth
  { name: "pitch.open", seconds: 0.6, lufs: -20, make(o, r) { for (let k = 0; k < 9; k++) ring(o, 520 * (1 + 0.05 * k), [[1, 0.6, 0.03], [2.1, 0.4, 0.02]], 0.8, k * 0.028); voice(o, r, { at: 0.22, f: [[0, 230], [0.28, 190]], amp: [[0, 0], [0.04, 0.8], [0.3, 0]], say: [[0, "a"], [0.3, "a"]], size: 0.75, breath: 0.4 }); walls(o, 0.2); } }, // creak, "aah"
  { name: "pitch.shoot", seconds: 0.7, lufs: -15.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.4); hiss(o, r, { f: [[0, 2300], [0.2, 700]], q: 0.8, fall: 0.2, gain: 1.4 }); whoosh(o, r, 0.02, 0.6, 500, 1900 + 150 * n, 0.9, 0.25); drive(o, 2); } },
  { name: "pitch.gulp", seconds: 1, lufs: -15, make(o, r) { hiss(o, r, { f: [[0, 1200], [0.3, 2600]], q: 1, rise: 0.003, fall: 0.3, gain: 1 }); for (let i = 0; i < 12; i++) ring(o, between(r, 700, 1500), [[1, 0.5, 0.06], [2.3, 0.3, 0.03]], 0.6 * (1 - i / 14), i * 0.03); pat(o, r, 0, 1.4, 1.2); tone(o, { at: 0.36, f: [[0, 480], [0.12, 260], [0.2, 420]], rise: 0.01, fall: 0.24, gain: 1, drive: 1.6 }); plop(o, r, 0.56, 300, 1); walls(o, 0.2); drive(o, 1.7); } }, // the net, and a swallow
  { name: "pitch.clang", seconds: 0.7, lufs: -18, takes: 2, make(o, r, n) { tin(o, r, 0, 560 + 30 * n, 1, 1.8); wood(o, r, 0, 420, 0.7); pat(o, r, 0, 0.8, 0.6); walls(o, 0.18); drive(o, 2.2); } }, // the crossbar
  { name: "pitch.burp", seconds: 1, lufs: -18, make(o, r) { voice(o, r, { f: [[0, 130], [0.15, 175], [0.7, 110]], amp: [[0, 0], [0.04, 1], [0.5, 1], [0.75, 0]], say: [[0, "o"], [0.3, "a"], [0.75, "o"]], size: 0.8, rough: 0.9, breath: 0.2, vib: [13, 0.06] }); plop(o, r, 0.74, 520, 0.9); flutter(o, r, 0.1, 0.7, 14, 1300, 1700, 0.3); walls(o, 0.2); } },
  // ------------------------------------------------ the whole field
  { name: "pitch.up", seconds: 1.3, lufs: -16, make(o, r) { flutter(o, r, 0, 0.9, 34, 600, 2600); tone(o, { f: [[0, 233], [0.9, 466]], wave: "hollow", vib: [8, 0.02], amp: [[0, 0], [0.7, 0.4], [0.95, 0]] }); pat(o, r, 0.92, 1.8, 1.4); hiss(o, r, { at: 0.92, f: 1300, q: 0.7, rise: 0.001, fall: 0.18, gain: 1.4 }); room(o, 0.18, 0.7, 3600); drive(o, 1.6); } },
  { name: "pitch.fold", seconds: 1.1, lufs: -16, make(o, r) { for (let i = 0; i < 5; i++) { flutter(o, r, i * 0.15, 0.1, 6, 1100 * 1.2 ** i, 1500 * 1.2 ** i, 0.8); pat(o, r, i * 0.15 + 0.1, 1.2 - 0.17 * i, 0.9); wood(o, r, i * 0.15 + 0.1, 330 * 1.16 ** i, 0.5); } squelch(o, r, 0.75, 0.1, 500, 1200, 0.3); walls(o, 0.2); drive(o, 1.6); } }, // fold by fold, smaller and smaller
];
