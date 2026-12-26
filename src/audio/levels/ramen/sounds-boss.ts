/** Slurp: a bowl as big as a car, and he talks with his mouth full, because he is his mouth. */
import { drive, filter, walls, type Buf } from "../../render/dsp.ts";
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
  { name: "ramen.hit", seconds: 1.3, lufs: -16, make(o, r) { pat(o, r, 0, 1.9, 1.5); bowl(o, r, 0, 392, 1.3); wood(o, r, 0, 420, 0.7); boing(o, 0.004, 240, 0.4, 0.8); squelch(o, r, 0.06, 0.5, 300, 1500, 1); [0.55, 0.68, 0.8, 0.95].forEach((t, i) => plop(o, r, t, 420 + 90 * i, 0.9 - 0.15 * i)); slurp(o, r, 0.9, 0.22, 0.4); drive(o, 1.7); walls(o, 0.2); } }, // BONNNG, platsch, plip, plop, plop
  { name: "ramen.rolls", seconds: 1.0, lufs: -19, make(o, r) { bowl(o, r, 0, 520, 0.5); whoosh(o, r, 0.05, 0.45, 350, 1000, 0.6, 0.6); squelch(o, r, 0.1, 0.4, 260, 900, 0.7); pat(o, r, 0.5, 1.5, 1.1); bowl(o, r, 0.5, 440, 0.7); legs(o, r, 0.66, 0.8); drive(o, 1.6); walls(o, 0.18); } },
  { name: "ramen.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { bowl(o, r, 0, 620 + 50 * n, 1); pat(o, r, 0, 1, 0.9); plop(o, r, 0.08, 400 + 60 * n, 0.6); drive(o, 1.4); walls(o, 0.18); } }, // pling, blub
];
