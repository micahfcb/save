/** The ring of energy around a hero: he takes two hits, and after the first one he is in danger. Clear, but never bitter. */
import { between, drive, hiss, ring, tone, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { pat, plop, whoosh } from "./clay.ts";

/** One soft thump of a clay chest. The upper partial carries it on a small speaker. */
const thump = (o: Buf, r: Rng, at: number, f: number, gain: number) => { tone(o, { at, f: [[0, f * 1.35], [0.05, f]], rise: 0.004, fall: 0.13, gain, drive: 2.5 }); tone(o, { at, f: [[0, f * 2.9], [0.05, f * 2.1]], rise: 0.003, fall: 0.08, gain: 0.7 * gain }); pat(o, r, at, 1.2, 0.35 * gain); };
const glass = (o: Buf, f: number, at: number, gain: number, long: number) => ring(o, f, [[1, 0.8, long], [2.32, 0.4, long * 0.5], [4.1, 0.2, long * 0.25]], gain, at);

export const energy: Recipe[] = [
  { name: "ring.break", seconds: 0.6, lufs: -20, takes: 2, make(o, r, n) { plop(o, r, 0, 520, 0.8); hiss(o, r, { f: 2600, fall: 0.03, gain: 0.7 }); [1180, 940, 700].forEach((f, i) => glass(o, f * (1 + 0.04 * n), 0.075 * i, 0.9 - 0.15 * i, 0.09)); for (let i = 0; i < 5; i++) ring(o, between(r, 1400, 2600), [[1, 1, 0.03], [2.3, 0.5, 0.015]], 0.35 - 0.05 * i, 0.22 + i * between(r, 0.03, 0.055)); drive(o, 1.4); } }, // pop, and half of it falls down in pieces
  { name: "ring.whole", seconds: 0.7, lufs: -21, make(o, r) { whoosh(o, r, 0, 0.3, 700, 2300, 0.6, 0.8); [560, 700, 880].forEach((f, i) => glass(o, f, 0.08 * i, 0.5 + 0.1 * i, 0.1)); pat(o, r, 0.26, 0.6, 0.6); glass(o, 1120, 0.26, 0.9, 0.22); drive(o, 1.4); } }, // round it goes, and it closes
  { name: "ring.beat", seconds: 0.5, lufs: -29, make(o, r) { thump(o, r, 0, 285, 1); thump(o, r, 0.2, 240, 0.7); drive(o, 1.6); } }, // bu-bumm
];
