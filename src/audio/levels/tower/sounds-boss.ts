/** The Block Boss: a tower with a face on the top block. His voice comes from high up, and below it something always knocks. */
import { drive, filter, loop, tone, walls, type Buf } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { block, tumble } from "./sounds-place.ts";

/** Wood in the throat: each word knocks through all floors. */
export const stack = throat({ size: 0.86, rough: 0.26, breath: 0.08, vib: [5.5, 0.03] }, (o, r, l, len, at) => { const g = l.gain ?? 1; block(o, r, at, 390, 0.3 * g); if (len > 0.2) block(o, r, at + len * 0.6, 470, 0.22 * g); });
export const attic = (o: Buf) => { filter(o, "band", 880, 1.2, 0.65, 0.6); drive(o, 1.6); walls(o, 0.2); };

export const bossSounds: Recipe[] = [
  ...bossLines("klotz", stack, 196, { finish: attic, gap: 0.05, long: [1.6, 1.25], vowels: { what: "oae", woozy: "oauoa" },
    laugh: [[1, 0.1, "o"], [1.12, 0.1, "o"], [1.26, 0.1, "o"], [1.5, 0.28, "oa"]], // ho-ho-ho-hoa, each one a block higher
    chat: [[[1, 0.2, "u"], [1.12, 0.2, "o"], [1.26, 0.2, "a"], [1.5, 0.24, "e"]], [[1.4, 0.2, "ei"], [1, 0.36, "ou"]], [[0.9, 0.3, "m"], [1.3, 0.34, "oa"]]], // higher, higher, higher, higher
    tada: (o, r) => { [0, 0.12, 0.23, 0.33, 0.42].forEach((t, i) => block(o, r, t, 330 * 1.14 ** i, 1)); stack(o, r, { at: 0.56, f: [[0, 190], [0.25, 300], [0.5, 270]], say: "ua" }); stack(o, r, { at: 1.08, f: [[0, 300], [0.15, 350], [0.45, 210]], say: "eo" }); } }), // tock tock tock tock tock: I am the biggest
  // ------------------------------------------------ endless
  { name: "tower.stands", seconds: 1.75, lufs: -26, loop: true, make(o, r) { for (const [t, f] of [[0.02, 420], [0.42, 520], [0.82, 470], [1.22, 580]] as const) block(o, r, t, f, 0.6); tone(o, { at: 0.1, f: [[0, 340], [0.6, 390], [1.2, 330]], wave: "saw", vib: [27, 0.03], amp: [[0, 0], [0.3, 0.06], [1, 0.06], [1.3, 0]] }); return loop(o, 1.6); } }, // he leans. Tock. He leans to the other side
  { name: "tower.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { stack(o, r, { at: 0.04, f: [[0, 205], [0.35, 280], [0.72, 175]], say: "oao" }); stack(o, r, { at: 0.92, f: [[0, 195], [0.35, 260], [0.72, 165]], say: "uoa" }); attic(o); for (const [t, f] of [[0.1, 640], [0.3, 520], [0.7, 700], [1.1, 480], [1.4, 600]] as const) block(o, r, t, f, 0.5); return loop(o, 1.74); } }, // all blocks turn. Kick here
  // ------------------------------------------------ himself
  { name: "tower.comes", seconds: 1.5, lufs: -17.5, make(o, r) { let t = 0; for (let i = 0; i < 8; i++) { pat(o, r, t, 1.1, 0.7); block(o, r, t, 300 * 1.1 ** i, 1.1); t += 0.13 - 0.008 * i; } pat(o, r, 0.94, 1.8, 1.4); block(o, r, 0.94, 330, 1.4); block(o, r, 1.18, 640, 0.4); drive(o, 1.6); walls(o, 0.2); } }, // tock, tock, tock, tock... and his head on top: BOMM
  { name: "tower.hit", seconds: 1.35, lufs: -16, make(o, r) { pat(o, r, 0, 1.9, 1.5); block(o, r, 0, 330, 1.8); boing(o, 0.004, 240, 0.35, 0.8); tumble(o, r, 0.06, 1, 16, 1.4); stack(o, r, { at: 0.05, f: [[0, 330], [0.07, 480], [0.25, 290]], say: "oa", gain: 0.6 }); drive(o, 1.8); walls(o, 0.2); } }, // KLACK, and the whole house comes down
  { name: "tower.rolls", seconds: 1.0, lufs: -19, make(o, r) { for (let i = 0; i < 6; i++) block(o, r, i * 0.085, 360 * 1.1 ** i, 0.9); whoosh(o, r, 0.05, 0.45, 350, 1100, 0.6, 0.6); pat(o, r, 0.54, 1.5, 1.2); block(o, r, 0.54, 360, 1); drive(o, 1.6); walls(o, 0.18); } }, // built again
  { name: "warn.tower", seconds: 1.85, lufs: -17, make(o, r) {
    tone(o, { f: [[0, 205], [1.2, 310], [1.7, 435]], wave: "saw", vib: [24, 0.08], amp: [[0, 0], [0.12, 0.25], [1.45, 0.72], [1.7, 0]] });
    for (const [at, f] of [[0, 330], [0.62, 360], [1.04, 395], [1.34, 420], [1.55, 470]]) block(o, r, at, f, 1.2);
    filter(o, "low", 2400);
    walls(o, 0.12);
  } },
  { name: "tower.falls", seconds: 0.9, lufs: -17, make(o, r) {
    pat(o, r, 0, 1.8, 1.4);
    tumble(o, r, 0, 0.7, 9, 1.5);
    walls(o, 0.18);
  } },
  { name: "tower.loose", seconds: 0.5, lufs: -21, make(o, r) {
    block(o, r, 0, 560, 1.2);
    block(o, r, 0.15, 770, 1);
    boing(o, 0.16, 490, 0.24, 0.55);
    walls(o, 0.16);
  } },
  { name: "tower.slides", seconds: 0.75, lufs: -19, make(o, r) {
    whoosh(o, r, 0.015, 0.34, 720, 1450, 0.9, 0.7);
    block(o, r, 0, 460, 1.4);
    tumble(o, r, 0.28, 0.37, 5, 0.85);
    walls(o, 0.16);
  } },
  { name: "tower.boing", seconds: 0.46, lufs: -20.5, make(o, r) {
    block(o, r, 0, 430, 1.1);
    boing(o, 0.015, 320, 0.32, 1.2);
    walls(o, 0.16);
  } },
  { name: "tower.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { block(o, r, 0, 400 + 50 * n, 1.3); pat(o, r, 0, 1, 0.9); block(o, r, 0.12, 560, 0.4); drive(o, 1.5); walls(o, 0.18); } }, // tock. Glued
];
