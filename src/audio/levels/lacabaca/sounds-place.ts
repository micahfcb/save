/** Songland: brass that was polished this morning, sugar that rings, drums with skins of felt. Outdoors, on green hills. */
import { drive, filter, hiss, hz, loop, ring, room, tone, voice, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** The tone of each pad, and of the word that he sings for it. */
export const WORDS = { la: 72, ca: 76, ba: 79, ka: 84 } as const;
export type Word = keyof typeof WORDS;

const sousa = (m: number) => note("sousa", m, 0.7, -21, (o, r) => { // a tuba that one can wear
  const f = hz(m); tone(o, { f: [[0, f * 0.95], [0.03, f]], wave: "saw", amp: [[0, 0], [0.015, 1], [0.15, 0.7], [0.55, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.015, 0.6], [0.5, 0]] }); drive(o, 2.2); filter(o, "low", [[0, 2000], [0.4, 800]], 0.8); filter(o, "band", 600, 0.8, 0.5, 1); hiss(o, r, { f: 800, q: 1, rise: 0.002, fall: 0.03, gain: 0.2 }); walls(o, 0.1); });
export const bandhorn = (m: number) => note("bandhorn", m, 0.95, -20.5, (o, r) => { // three cornets, and all three want to be first
  const f = hz(m); section(o, r, m, 3); drive(o, 1.6); filter(o, "low", [[0, 1000 + f], [0.035, 4200 + f], [0.2, 2700 + f], [0.75, 1200 + f]], 0.8); filter(o, "band", 1200, 0.9, 0.6, 0.7); hiss(o, r, { f: f * 2, q: 1.6, rise: 0.003, fall: 0.03, gain: 0.14 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.012 ? t / 0.012 : t < 0.35 ? 1 - 0.4 * (t / 0.35) : Math.max(0, 0.6 * (1 - (t - 0.35) / 0.42)); } room(o, 0.18, 0.8, 4400, 1.2); });
const piccolino = (m: number) => note("piccolino", m, 0.8, -23.5, (o, r) => { // the smallest player walks in front
  const f = hz(m); tone(o, { f: [[0, f * 0.97], [0.025, f]], vib: [6.5, 0.006], amp: [[0, 0], [0.018, 1], [0.3, 0.8], [0.65, 0]] }); tone(o, { f: f * 2, amp: [[0, 0], [0.015, 0.3], [0.5, 0]] }); hiss(o, r, { f: f * 1.4, q: 1.3, amp: [[0, 0], [0.012, 0.5], [0.06, 0.12], [0.5, 0.05], [0.65, 0]] }); room(o, 0.18, 0.7, 5500, 1.1); });
export const sugarbell = (m: number) => note("sugarbell", m, 1.1, -23, (o, r) => { // a stick of candy on a bar of steel
  ring(o, hz(m), [[1, 0.9, 0.95], [2.756, 0.3, 0.3], [5.4, 0.16, 0.1]]); hiss(o, r, { f: 4600, q: 1, rise: 0.0004, fall: 0.01, gain: 0.3 }); room(o, 0.18, 0.8, 6500, 1.1); });
const lollychoir = (m: number) => note("lollychoir", m, 1.25, -22.5, (o, r) => { // la!
  const f = hz(m); for (const [d, s, at] of [[1, 1.12, 0], [1.005, 1.25, 0.01], [0.996, 1, 0.016]] as const) voice(o, r, { at, f: [[0, f * d * 0.97], [0.05, f * d], [1.05, f * d]], amp: [[0, 0], [0.025, 0.9], [0.3, 1], [0.7, 0.65], [1.05, 0]], say: [[0, "e"], [0.05, "a"], [0.9, "a"]], size: s, breath: 0.07, vib: [5.2 + d, 0.008], gain: 0.5 }); tone(o, { f, amp: [[0, 0], [0.03, 0.4], [0.7, 0.3], [1.05, 0]], gain: 0.5 }); room(o, 0.24, 1, 4600, 1.3); });
/** A drum with a bar of steel under its skin. It rings `RINGS` seconds, then the bed ends, so the rest of the loop is silence. */
const padTone = (id: Word): Recipe => ({ name: `pad.${id}`, seconds: 1.05, lufs: -19, loop: true, make(o, r) { const f = hz(WORDS[id]); ring(o, f, [[1, 1, 0.8], [2.756, 0.25, 0.25], [4, 0.2, 0.16]]); tone(o, { f, wave: "hollow", amp: [[0, 0], [0.006, 0.4], [0.45, 0.2], [0.75, 0]] }); tone(o, { f: f / 2, wave: "hollow", amp: [[0, 0], [0.006, 0.35], [0.3, 0]] }); hiss(o, r, { f: 2500, q: 0.8, rise: 0.0006, fall: 0.03, gain: 0.4 }); walls(o, 0.12); for (let i = 0; i < o.length; i++) { const t = i / 24000; if (t > 0.7) o[i] *= Math.max(0, 1 - (t - 0.7) / 0.22); } } });

export const placeSounds: Recipe[] = [
  sousa(41), sousa(52), bandhorn(52), bandhorn(64), bandhorn(76), piccolino(76), piccolino(88), sugarbell(76), sugarbell(90), lollychoir(60), lollychoir(72), lollychoir(81),
  { name: "bigbass", seconds: 0.4, lufs: -22, make(o, r) { tone(o, { f: [[0, 400], [0.05, 260], [0.25, 215]], wave: "hollow", rise: 0.002, fall: 0.25, drive: 2 }); pat(o, r, 0, 1.4, 0.8); drive(o, 1.7); walls(o, 0.16); } }, // DUMM
  { name: "paradesnare", seconds: 0.22, lufs: -24.5, takes: 2, make(o, r, n) { hiss(o, r, { f: 2900 + 300 * n, q: 0.6, rise: 0.0006, fall: 0.09, gain: 1 }); tone(o, { f: [[0, 480 + 20 * n], [0.04, 360]], rise: 0.001, fall: 0.05, gain: 0.7 }); wood(o, r, 0, 1100, 0.2); walls(o, 0.14); } },
  { name: "plates", seconds: 0.4, lufs: -25.5, make(o, r) { hiss(o, r, { f: 5200, q: 0.5, rise: 0.001, fall: 0.28, gain: 1 }); tin(o, r, 0, 2300, 0.4, 1.8); } }, // two lids, and one player with strong arms
  // The air: a warm wind over grass, a cow far away, crickets that keep the beat, a bell on a neck.
  { name: "songland", seconds: 8.4, lufs: -41, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 700], [3, 1300], [6, 800], [8.4, 700]], q: 0.6, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 16; i++) for (const k of [0, 0.03, 0.06]) tone(o, { at: 0.12 + i * 0.5 + k, f: 3900, rise: 0.003, fall: 0.015, gain: 0.035 }); voice(o, r, { at: 2.2, f: [[0, 190], [0.3, 240], [1, 200]], amp: [[0, 0], [0.2, 0.11], [0.8, 0.08], [1, 0]], say: [[0, "m"], [0.25, "u"], [1, "u"]], size: 0.8 });
    for (const [t, f] of [[5.1, 830], [5.32, 830], [5.7, 800], [6.4, 830]] as const) tin(o, r, t, f, 0.05, 1.6); return loop(o, 8); } },
  { name: "chime.bounce", seconds: 0.75, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.3, 1.1); wood(o, r, 0, 420, 0.8); boing(o, 0.004, 340 + 30 * n, 0.35, 0.8); [0, 0.03, 0.06, 0.09, 0.12].forEach((t, i) => ring(o, hz([84, 88, 91, 96, 100][n ? 4 - i : i]), [[1, 0.35, 0.35], [2.756, 0.1, 0.1]], 1, t)); drive(o, 1.5); walls(o, 0.18); } }, // into the glockenspiel: brrrling
  // The four drum pads.
  padTone("la"), padTone("ca"), padTone("ba"), padTone("ka"),
  { name: "pad.skin", seconds: 0.3, lufs: -22, takes: 2, make(o, r, n) { pat(o, r, 0, 1.2, 1); hiss(o, r, { f: 1700 + 200 * n, q: 0.8, rise: 0.0006, fall: 0.04, gain: 0.8 }); walls(o, 0.14); } }, // a shoe on felt. The tone has a sound of its own
  { name: "pad.party", seconds: 0.6, lufs: -22, make(o, r) { [0, 0.11, 0.22, 0.33].forEach((t, i) => { wood(o, r, t, i % 2 ? 900 : 700, 0.6); hiss(o, r, { at: t, f: 5000, q: 0.8, rise: 0.001, fall: 0.03, gain: 0.5 }); tin(o, r, t + 0.055, 1900, 0.2, 0.5); }); walls(o, 0.16); } }, // chick-a-chick-a: they cannot help it
];
