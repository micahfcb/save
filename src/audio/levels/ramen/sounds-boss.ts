/** Slurp: a bowl as big as a car, and he talks with his mouth full, because he is his mouth. */
import { drive, filter, hiss, loop, tone, walls, type Buf } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { bowl, simmer, slurp } from "./sounds-place.ts";

/** A deep voice through soup. */
export const soup = throat({ size: 0.86, rough: 0.14, breath: 0.1, vib: [9, 0.05] }, (o, r, l, len, at) => { const g = l.gain ?? 1, n = Math.max(1, Math.round(len * 11)); for (let i = 0; i < n; i++) plop(o, r, at + (len * (i + 0.3)) / n, 420 + 260 * r(), 0.28 * g); });
export const china = (o: Buf) => { filter(o, "band", 820, 1.2, 0.65, 0.6); drive(o, 1.5); walls(o, 0.2); };
/** His two legs: tock, tock. */
const legs = (o: Buf, r: Parameters<typeof wood>[1], at: number, gain = 1) => { wood(o, r, at, 560, gain); wood(o, r, at + 0.11, 680, 0.8 * gain); };

export const bossSounds: Recipe[] = [
  ...bossLines("broth", soup, 200, { finish: china, gap: 0.04, long: [1.65, 1.2], vowels: { what: "uoe", woozy: "uoauou", ohno: "oau" },
    laugh: [[1, 0.12, "u"], [1.15, 0.12, "o"], [1, 0.12, "u"], [1.4, 0.3, "oa"]], // blu-blo-blu-bloaa
    chat: [[[1, 0.2, "m"], [1.35, 0.4, "ma"]], [[1.2, 0.12, "u"], [1.2, 0.12, "u"], [0.9, 0.36, "ou"]], [[0.9, 0.24, "o"], [1.3, 0.16, "i"], [1.1, 0.3, "oa"]]], // mmm-mmaaa, more!
    tada: (o, r) => { simmer(o, r, 0, 0.35, 5, 0.9); soup(o, r, { at: 0.3, f: [[0, 190], [0.25, 300], [0.62, 220]], say: "uao" }); slurp(o, r, 0.98, 0.42, 0.8); bowl(o, r, 1.45, 620, 0.7); } }), // blubb, uaaaoh, sssslllp, pling
  // ------------------------------------------------ endless
  { name: "ramen.stands", seconds: 1.7, lufs: -26, loop: true, make(o, r) { simmer(o, r, 0.01, 1.5, 9, 0.8); for (const t of [0.2, 1]) { wood(o, r, t, 560, 0.35); bowl(o, r, t + 0.02, 760, 0.12); } return o.slice(0, Math.round(1.6 * 24000)); } }, // he cooks, quietly
  { name: "ramen.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { soup(o, r, { at: 0.04, f: [[0, 205], [0.35, 280], [0.72, 180]], say: "uou" }); soup(o, r, { at: 0.92, f: [[0, 195], [0.35, 260], [0.72, 170]], say: "ouo" }); china(o); squelch(o, r, 0.1, 0.6, 260, 800, 0.4); squelch(o, r, 0.95, 0.6, 260, 800, 0.4); return o.slice(0, Math.round(1.74 * 24000)); } }, // it slops from side to side. Kick here
  // ------------------------------------------------ himself
  { name: "ramen.comes", seconds: 1.55, lufs: -17.5, make(o, r) { for (let i = 0; i < 4; i++) legs(o, r, 0.02 + i * 0.21, 0.6 + 0.12 * i); pat(o, r, 0.95, 1.8, 1.3); bowl(o, r, 0.95, 440, 1); squelch(o, r, 0.96, 0.45, 300, 1100, 0.7); plop(o, r, 1.3, 380, 0.7); drive(o, 1.6); walls(o, 0.2); } }, // tock-tock, tock-tock, BLONNG, and a wave goes round inside
  { name: "ramen.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { bowl(o, r, 0, 620 + 50 * n, 1); pat(o, r, 0, 1, 0.9); plop(o, r, 0.08, 400 + 60 * n, 0.6); drive(o, 1.4); walls(o, 0.18); } }, // pling, blub
  { name: "ramen.walks", seconds: 0.7, lufs: -22, loop: true, make(o, r) { legs(o, r, 0.004, 1); legs(o, r, 0.29, 0.9); plop(o, r, 0.16, 420, 0.4); plop(o, r, 0.43, 480, 0.4); return loop(o, 0.58); } }, // tock-tock, tock-tock, on two chopsticks
  // ------------------------------------------------ he slops
  // The soup climbs up to the rim on one side, and the bowl creaks.
  { name: "warn.slosh", seconds: 1.8, lufs: -13.5, make(o, r) { bowl(o, r, 0.001, 520, 0.8); tone(o, { f: [[0, 262], [1.6, 660]], wave: "saw", vib: [7, 0.05], amp: [[0, 0], [0.012, 0.5], [1.5, 0.9], [1.64, 0]] }); hiss(o, r, { f: [[0, 600], [1.6, 2100]], q: 1.1, amp: [[0, 0], [0.012, 0.5], [1.5, 1.1], [1.64, 0]] }); for (let i = 0, t = 0.03; t < 1.55; i++) { plop(o, r, t, 380 * 1.05 ** i, 1.1); t += 0.2 - 0.085 * t; } wood(o, r, 0.4, 330, 0.7); wood(o, r, 0.95, 370, 0.8); filter(o, "band", 1000, 0.8, 0.4, 0.8); drive(o, 1.8); walls(o, 0.14); } },
  { name: "ramen.sloshes", seconds: 0.75, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.4, 1); whoosh(o, r, 0, 0.45, 500, 2300, 1.4, 0.5); squelch(o, r, 0.01, 0.42, 320, 1400, 1.1); soup(o, r, { at: 0.02, f: [[0, 230], [0.12, 330], [0.3, 250]], say: "ua", gain: 0.6 }); drive(o, 1.6); walls(o, 0.18); } }, // hu-WUSCHSCH
  { name: "ramen.splash", seconds: 0.85, lufs: -18, make(o, r) { pat(o, r, 0, 1.7, 1.4); squelch(o, r, 0.002, 0.3, 300, 1700, 1.1); hiss(o, r, { f: [[0, 2600], [0.3, 1200]], q: 0.6, rise: 0.001, fall: 0.3, gain: 0.8 }); [0.28, 0.38, 0.45, 0.57].forEach((t, i) => plop(o, r, t, 480 + 80 * (i % 3), 0.8 - 0.14 * i)); drive(o, 1.5); walls(o, 0.2); } }, // PLATSCH, plip plip plop
  // ------------------------------------------------ he orders, he eats
  { name: "ramen.orders", seconds: 0.8, lufs: -19.5, make(o, r) { plop(o, r, 0, 330, 1.1); plop(o, r, 0.1, 440, 1); plop(o, r, 0.2, 590, 1); soup(o, r, { at: 0.24, f: [[0, 210], [0.18, 230], [0.42, 360]], say: "mua" }); drive(o, 1.4); walls(o, 0.18); } }, // blip blop blup, mmmuaaa?
  { name: "ramen.burps", seconds: 1.15, lufs: -17, make(o, r) { soup(o, r, { at: 0, f: [[0, 260], [0.12, 180], [0.5, 150], [0.62, 200]], say: "uoe", rough: 0.75, gain: 1.1 }); simmer(o, r, 0.05, 0.5, 7, 0.8); pat(o, r, 0.66, 1.2, 0.9); whoosh(o, r, 0.66, 0.24, 600, 1900, 0.8, 0.5); boing(o, 0.67, 330, 0.22, 0.7); drive(o, 1.7); walls(o, 0.2); } }, // buuuuäärp, ptui. Wrong one
  { name: "ramen.mixes", seconds: 0.7, lufs: -19.5, make(o, r) { [0, 0.09, 0.17, 0.26].forEach((t, i) => { boing(o, t, [300, 380, 340, 440][i], 0.2, 0.9); pat(o, r, t, 0.7, 0.5); }); [0.46, 0.5, 0.55].forEach((t) => pat(o, r, t, 1, 0.8)); walls(o, 0.18); } }, // hop hop hop hop, all somewhere else
  { name: "ramen.happy", seconds: 0.95, lufs: -18.5, make(o, r) { slurp(o, r, 0, 0.3, 1); bowl(o, r, 0.32, 523, 0.9); bowl(o, r, 0.44, 659, 0.9); bowl(o, r, 0.56, 784, 1); legs(o, r, 0.34, 0.6); legs(o, r, 0.58, 0.6); drive(o, 1.3); walls(o, 0.2); } }, // ssslllp, pling pling pling, and he dances
  { name: "ramen.hics", seconds: 1.75, lufs: -16, make(o, r) { pat(o, r, 0, 1.9, 1.5); bowl(o, r, 0, 392, 1.1); for (const [t, f, g] of [[0.02, 330, 1.1], [0.66, 370, 0.85], [1.22, 415, 0.65]] as const) { soup(o, r, { at: t, f: [[0, f], [0.07, f * 1.75], [0.13, f * 1.5]], say: "i", gain: g }); plop(o, r, t + 0.15, 620, g); squelch(o, r, t + 0.16, 0.28, 300, 1500, 0.8 * g); bowl(o, r, t + 0.16, 700, 0.3 * g); } drive(o, 1.7); walls(o, 0.2); } }, // BONNG. HIC, schwapp! Hic, schwapp. hic
  { name: "ramen.tips", seconds: 1.25, lufs: -16.5, make(o, r) { [0, 0.12, 0.22, 0.3, 0.37, 0.43].forEach((t, i) => wood(o, r, t, 700 - 60 * i, 0.8)); soup(o, r, { at: 0.05, f: [[0, 260], [0.2, 420], [0.5, 210]], say: "uoa", gain: 0.8 }); pat(o, r, 0.6, 2, 1.7); bowl(o, r, 0.6, 370, 1.4); bowl(o, r, 0.61, 555, 0.6); squelch(o, r, 0.62, 0.4, 260, 1300, 1); [0.86, 0.95, 1.05].forEach((t, i) => plop(o, r, t, 440 + 70 * i, 0.7 - 0.15 * i)); drive(o, 1.7); walls(o, 0.2); } }, // takatakatak, uooaaa, BLONNNG
];
