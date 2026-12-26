/** Lacabaca: in front a cow, behind a bus, and in the middle a song. He moos through his radiator, and his horns honk. */
import { drive, filter, hiss, hz, loop, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, tin, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { WORDS, type Word } from "./sounds-place.ts";

/** Two horns a third apart, as on an old bus. */
export function honk(o: Buf, at: number, len: number, f: number, gain = 1) { for (const k of [1, 1.26]) { tone(o, { at, f: [[0, f * k * 0.94], [0.03, f * k], [len, f * k * 0.98]], wave: "saw", amp: [[0, 0], [0.012, 0.5 * gain], [len * 0.8, 0.45 * gain], [len, 0]] }); tone(o, { at, f: f * k * 2, wave: "hollow", amp: [[0, 0], [0.012, 0.2 * gain], [len, 0]] }); } }
export const cowbell = (o: Buf, r: Rng, at: number, gain = 1, f = 640) => tin(o, r, at, f, 0.7 * gain, 1.1);
export const moo = throat({ size: 0.84, rough: 0.16, breath: 0.1, vib: [5.5, 0.025] }, (o, _r, l, len, at) => { const g = l.gain ?? 1; for (const k of [1, 1.26]) tone(o, { at, f: l.f.map(([t, v]) => [t, v * k * 2] as const), wave: "hollow", amp: [[0, 0], [0.03, 0.09 * g], [len * 0.7, 0.09 * g], [len, 0]] }); });
/** Through the radiator. */
export const grille = (o: Buf) => { filter(o, "band", 1000, 0.9, 0.65, 0.6); drive(o, 1.6); walls(o, 0.16); };
/** A diesel with milk in it: `f` is how fast it turns. */
const engine = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { tone(o, { at, f: [[0, a], [len, b]], wave: "saw", vib: [17, 0.05], amp: [[0, 0], [len * 0.12, 0.8 * gain], [len * 0.85, gain], [len, 0]] }); tone(o, { at, f: [[0, a * 2.02], [len, b * 2.02]], wave: "hollow", vib: [13, 0.04], amp: [[0, 0], [len * 0.12, 0.5 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, a * 4], [len, b * 4]], q: 1, amp: [[0, 0], [len * 0.2, 0.4 * gain], [len * 0.85, 0.5 * gain], [len, 0]] }); };

/** He sings one word, exactly on the tone of its pad: his voice, the same an octave lower, and a horn. The end of the loop is silence. */
const word = (id: Word): Recipe => ({ name: `sing.${id}`, seconds: 1.1, lufs: -18, loop: true, make(o, r) {
  const f = hz(WORDS[id]); if (id === "ca") hiss(o, r, { f: 2600, q: 1, rise: 0.0006, fall: 0.022, gain: 0.9 }); if (id === "ka") { hiss(o, r, { f: 3200, q: 1, rise: 0.0006, fall: 0.02, gain: 0.9 }); wood(o, r, 0, 900, 0.3); } if (id === "ba") plop(o, r, 0, 330, 0.8);
  const say = id === "la" ? ([[0, "e"], [0.06, "a"], [0.7, "a"]] as const) : ([[0, "o"], [0.03, "a"], [0.7, "a"]] as const), at = id === "la" ? 0 : 0.012;
  voice(o, r, { at, f: [[0, f * 0.98], [0.03, f], [0.72, f]], amp: [[0, 0], [0.02, 0.9], [0.2, 1], [0.5, 0.8], [0.72, 0]], say, size: 1, breath: 0.05, vib: [5.5, 0.005] }); voice(o, r, { at, f: f / 2, amp: [[0, 0], [0.02, 0.8], [0.5, 0.6], [0.72, 0]], say, size: 0.84, breath: 0.08, vib: [5.5, 0.005], gain: 0.9 });
  tone(o, { at, f, wave: "saw", amp: [[0, 0], [0.02, 0.22], [0.5, 0.16], [0.7, 0]] }); drive(o, 1.4); walls(o, 0.14); for (let i = 0; i < o.length; i++) { const t = i / 24000; if (t > 0.76) o[i] *= Math.max(0, 1 - (t - 0.76) / 0.1); }
} });

export const bossSounds: Recipe[] = [
  word("la"), word("ca"), word("ba"), word("ka"),
  ...bossLines("muh", moo, 205, { finish: grille, gap: 0.03, long: [1.6, 1.15],
    laugh: [[1.1, 0.12, "u"], [1.2, 0.12, "u"], [1.35, 0.12, "u"], [1.6, 0.26, "ua"]], // mu-hu-hu-huaa
    chat: [[[1, 0.14, "a"], [1.2, 0.14, "a"], [1.4, 0.14, "a"], [1.7, 0.24, "a"]], [[0.9, 0.5, "mu"], [1.3, 0.24, "um"]], [[1, 0.1, "o"], [1, 0.1, "o"], [1.4, 0.16, "a"], [1.1, 0.26, "au"]]], // la-ca-ba... now what am I? A cow? A bus?
    tada: (o, r) => { honk(o, 0, 0.12, 370); honk(o, 0.17, 0.2, 370); moo(o, r, { at: 0.42, f: [[0, 170], [0.3, 260], [0.9, 200]], say: "muuu" }); cowbell(o, r, 1.3, 0.7); } }), // toot-tooot, MUUUUH, clonk
  // He paws the road and lets the engine roar, three times, always higher, and each time his bell strikes. Then it holds: he will go now.
  { name: "warn.engine", seconds: 1.75, lufs: -13.5, make(o, r) { [[0, 0.36, 330, 520], [0.44, 0.34, 390, 640], [0.86, 0.8, 460, 1050]].forEach(([t, l, a, b]) => { engine(o, r, t, l, a, b, 1); cowbell(o, r, t, 1.1, 880); }); honk(o, 1.38, 0.24, 620, 0.9); drive(o, 1.8); walls(o, 0.1); } },
  // ------------------------------------------------ endless
  { name: "bus.idles", seconds: 1.12, lufs: -26, loop: true, make(o, r) { for (let i = 0; i < 8; i++) { pat(o, r, 0.004 + i * 0.125, 0.7, i % 2 ? 0.5 : 0.8); wood(o, r, 0.03 + i * 0.125, 380 + 40 * (i % 2), 0.25); } cowbell(o, r, 0.6, 0.2); return loop(o, 1); } }, // tucka-tucka-tucka, clonk
  { name: "bus.jigs", seconds: 0.98, lufs: -20, loop: true, make(o, r) { [0, 0.215, 0.43, 0.645].forEach((t, i) => { pat(o, r, 0.004 + t, 1.2, 1); cowbell(o, r, 0.004 + t + 0.107, 0.8, i % 2 ? 720 : 640); boing(o, 0.004 + t, 260 + 40 * (i % 2), 0.13, 0.5); }); return loop(o, 0.86); } }, // his own song is in his legs
  { name: "bus.sways", seconds: 2.0, lufs: -21.5, loop: true, make(o, r) { moo(o, r, { at: 0.03, f: [[0, 220], [0.35, 300], [0.72, 200]], say: "uau" }); moo(o, r, { at: 0.9, f: [[0, 210], [0.35, 280], [0.7, 185]], say: "uou" }); for (const t of [0.3, 0.75, 1.15, 1.6]) cowbell(o, r, t, 0.45, 640); grille(o); return loop(o, 1.75); } }, // muuUUuuh. Kick here
  // ------------------------------------------------ himself
  { name: "bus.comes", seconds: 1.5, lufs: -17.5, make(o, r) { engine(o, r, 0, 0.95, 330, 560, 0.8); honk(o, 0.12, 0.1, 440, 0.8); honk(o, 0.26, 0.18, 440, 0.8); tone(o, { at: 0.86, f: [[0, 1700], [0.4, 1100]], wave: "hollow", vib: [31, 0.03], amp: [[0, 0], [0.04, 0.6], [0.35, 0.5], [0.42, 0]] }); pat(o, r, 1.28, 1.4, 1); cowbell(o, r, 1.3, 0.8); drive(o, 1.6); walls(o, 0.18); } }, // brrrm, toot-toot, iiiiik, clonk
  { name: "bus.clears", seconds: 0.45, lufs: -22.5, make(o, r) { moo(o, r, { f: [[0, 230], [0.1, 200]], say: "m" }); moo(o, r, { at: 0.16, f: [[0, 240], [0.2, 300]], say: "m" }); grille(o); } }, // hm-hmm. Quiet, please
  { name: "bus.drives", seconds: 1.45, lufs: -17.5, make(o, r) { engine(o, r, 0, 1.3, 480, 700, 1); moo(o, r, { at: 0.1, f: [[0, 260], [0.3, 390], [1, 300]], say: "muu", gain: 0.8 }); for (const t of [0.1, 0.3, 0.5, 0.7, 0.9, 1.1]) { cowbell(o, r, t, 0.5); pat(o, r, t, 0.9, 0.5); } drive(o, 1.6); walls(o, 0.16); } }, // out of the way, MUUUUH!
  { name: "bus.leaps", seconds: 1.15, lufs: -18, make(o, r) { boing(o, 0, 230, 0.35, 1.2); whoosh(o, r, 0.03, 0.85, 400, 1900, 1, 0.45); moo(o, r, { at: 0.1, f: [[0, 250], [0.35, 480], [0.7, 260]], say: "uiu" }); pat(o, r, 0.9, 1.9, 1.4); tin(o, r, 0.9, 420, 0.5, 1); cowbell(o, r, 0.93, 0.9); drive(o, 1.7); walls(o, 0.18); } }, // over everybody, huiiii, and BUMP
  { name: "pads.hop", seconds: 1.65, lufs: -19, make(o, r) { [0, 0.12, 0.24, 0.36].forEach((t, i) => { boing(o, t, 330 + 60 * i, 0.22, 0.8); plop(o, r, t, 420 + 50 * i, 0.5); }); whoosh(o, r, 0.3, 1, 500, 1500, 0.6, 0.5); [1.18, 1.27, 1.36, 1.45].forEach((t, i) => pat(o, r, t, 1.2, 1 - 0.1 * i)); drive(o, 1.4); walls(o, 0.18); } }, // the pads get up and look for another place
  { name: "answer.right", seconds: 0.5, lufs: -22.5, make(o, r) { [0, 0.05, 0.1].forEach((t, i) => hiss(o, r, { at: t, f: 4200 + 700 * i, q: 1.6, rise: 0.001, fall: 0.05, gain: 0.7 })); wood(o, r, 0, 760, 0.4); hiss(o, r, { at: 0.12, f: 6000, q: 0.8, rise: 0.01, fall: 0.2, gain: 0.35 }); } }, // a small cheer of sugar. It has no tone, because the pad has one
  { name: "answer.wrong", seconds: 0.6, lufs: -18.5, make(o, r) { honk(o, 0, 0.16, 311, 1); honk(o, 0.19, 0.3, 233, 1); pat(o, r, 0, 1, 0.7); drive(o, 1.5); walls(o, 0.16); } }, // bööp-bööh
  { name: "answer.mute", seconds: 0.25, lufs: -25, make(o, r) { pat(o, r, 0, 1.2, 1); hiss(o, r, { f: 900, q: 1, rise: 0.001, fall: 0.05, gain: 0.5 }); } }, // only felt. Not now
  { name: "song.done", seconds: 1.0, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.4, 1.1); hiss(o, r, { f: 5000, q: 0.5, rise: 0.001, fall: 0.6, gain: 0.8 }); [0, 0.11, 0.22].forEach((t) => cowbell(o, r, t, 0.9)); [0.05, 0.16, 0.27, 0.38, 0.49].forEach((t) => hiss(o, r, { at: t, f: 2100, q: 0.7, rise: 0.001, fall: 0.05, gain: 0.7 })); drive(o, 1.5); walls(o, 0.2); } }, // tusch! And his legs begin
  { name: "horn.off", seconds: 1.4, lufs: -16, make(o, r) { pat(o, r, 0, 1.8, 1.4); hiss(o, r, { f: [[0, 3000], [0.12, 1200]], q: 0.7, rise: 0.0005, fall: 0.12, gain: 1.4 }); for (const k of [1, 1.26]) tone(o, { at: 0.01, f: [[0, 440 * k], [0.4, 980 * k], [0.95, 300 * k]], wave: "saw", vib: [8, 0.05], amp: [[0, 0], [0.012, 0.5], [0.8, 0.35], [0.98, 0]] }); tin(o, r, 1.0, 900, 0.9, 1.2); tin(o, r, 1.13, 1050, 0.6, 1); tin(o, r, 1.22, 1200, 0.4, 1); drive(o, 1.8); walls(o, 0.2); } }, // TÖÖÖÖÖT through the air, klong, klong, kling
  { name: "bus.packs", seconds: 0.9, lufs: -19, make(o, r) { tone(o, { f: [[0, 1200], [0.55, 260]], vib: [12, 0.06], amp: [[0, 0], [0.03, 0.6], [0.5, 0.4], [0.58, 0]] }); hiss(o, r, { f: [[0, 2300], [0.55, 700]], q: 0.9, amp: [[0, 0], [0.02, 0.6], [0.5, 0.3], [0.58, 0]] }); pat(o, r, 0.58, 1.3, 1.1); cowbell(o, r, 0.62, 0.7, 900); drive(o, 1.4); walls(o, 0.18); } }, // pffffff, clonk: a small one is left
  { name: "bus.pat", seconds: 0.4, lufs: -21, takes: 2, make(o, r, n) { tin(o, r, 0, 480 + 40 * n, 0.8, 1); pat(o, r, 0, 1.2, 1); cowbell(o, r, 0.06, 0.5); drive(o, 1.5); walls(o, 0.18); } },
];
