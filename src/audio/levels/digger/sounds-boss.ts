/** Digger Dan: a diesel in his belly, oil in his elbows, sand between his teeth. */
import { drive, filter, hiss, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, iron, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { sand } from "./sounds-place.ts";

/** Oil that is pressed through a thin pipe: his arm, his neck, his eyebrows. */
export const oil = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { tone(o, { at, f: [[0, a], [len, b]], wave: "saw", vib: [37, 0.012], amp: [[0, 0], [0.03, 0.28 * gain], [len * 0.85, 0.3 * gain], [len, 0]] }); tone(o, { at, f: [[0, a * 2.51], [len, b * 2.51]], wave: "hollow", amp: [[0, 0], [0.03, 0.16 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, 2800], [len, 3600]], q: 1.2, amp: [[0, 0], [0.03, 0.16 * gain], [len * 0.9, 0.2 * gain], [len, 0]] }); };
export const chug = (o: Buf, r: Rng, at: number, gain = 1, f = 300) => { tone(o, { at, f: [[0, f * 1.3], [0.05, f]], wave: "saw", rise: 0.003, fall: 0.07, gain: 0.7 * gain }); hiss(o, r, { at, f: 900, q: 1, rise: 0.002, fall: 0.05, gain: 0.7 * gain }); };
/** A deep, kind growl, and his jaw moves with a hum of oil. */
export const dan = throat({ size: 0.8, rough: 0.42, breath: 0.12, vib: [7, 0.03] }, (o, r, l, len, at) => { const g = l.gain ?? 1; tone(o, { at, f: l.f.map(([t, v]) => [t, v * 3] as const), wave: "saw", vib: [31, 0.02], amp: [[0, 0], [0.03, 0.07 * g], [len * 0.8, 0.07 * g], [len, 0]] }); hiss(o, r, { at, f: 3000, q: 1, amp: [[0, 0], [0.03, 0.05 * g], [len, 0]] }); });
export const cabin = (o: Buf) => { filter(o, "band", 900, 0.9, 0.7, 0.5); drive(o, 1.7); walls(o, 0.16); };

export const bossSounds: Recipe[] = [
  ...bossLines("danny", dan, 186, { finish: cabin, gap: 0.035, long: [1.65, 1.2], vowels: { what: "oau", woozy: "uoaou" },
    laugh: [[1, 0.1, "a"], [1.1, 0.1, "o"], [1, 0.1, "a"], [1.1, 0.1, "o"], [1.35, 0.26, "oa"]], // ha-ho-ha-ho-hoaa
    chat: [[[1, 0.24, "a"], [1.25, 0.2, "m"], [1.1, 0.3, "am"]], [[0.9, 0.3, "ou"], [1.4, 0.3, "oa"]], [[1.3, 0.14, "u"], [1, 0.14, "u"], [1.5, 0.34, "ua"]]], // sand, yum yum
    tada: (o, r) => { for (let i = 0; i < 6; i++) chug(o, r, i * 0.09, 0.6, 280 + 24 * i); oil(o, r, 0.5, 0.3, 300, 560, 0.8); dan(o, r, { at: 0.74, f: [[0, 175], [0.25, 290], [0.8, 200]], say: "uaoa" }); } }), // tucka-tucka, wiiip, UAAHO
  // ------------------------------------------------ endless
  { name: "digger.stands", seconds: 1.1, lufs: -26.5, loop: true, make(o, r) { for (let i = 0; i < 8; i++) { chug(o, r, 0.004 + i * 0.125, i % 4 ? 0.7 : 1, i % 2 ? 290 : 320); if (i % 4 === 2) tin(o, r, 0.03 + i * 0.125, 900, 0.12, 0.5); } return o.slice(0, 24000); } }, // tucka-tucka
  { name: "digger.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { dan(o, r, { at: 0.04, f: [[0, 200], [0.35, 270], [0.72, 175]], say: "uoau" }); dan(o, r, { at: 0.92, f: [[0, 190], [0.35, 250], [0.72, 165]], say: "ouao" }); cabin(o); oil(o, r, 0.1, 0.5, 380, 520, 0.7); oil(o, r, 0.95, 0.5, 520, 360, 0.7); for (const t of [0.3, 0.75, 1.2, 1.62]) chug(o, r, t, 0.5); return o.slice(0, Math.round(1.76 * 24000)); } }, // his arm swings without him. Kick here
  // ------------------------------------------------ himself
  { name: "digger.comes", seconds: 1.6, lufs: -17, make(o, r) { for (let i = 0; i < 9; i++) { chug(o, r, 0.02 + i * 0.1, 0.9, 260 + 18 * i); wood(o, r, 0.05 + i * 0.1, 340, 0.4); } sand(o, r, 0, 0.9, 0.5); pat(o, r, 1, 1.9, 1.4); iron(o, r, 1, 300, 0.5, 0.4); sand(o, r, 1.02, 0.45, 0.8); hiss(o, r, { at: 1.1, f: 3400, q: 0.9, rise: 0.01, fall: 0.3, gain: 0.5 }); drive(o, 1.7); walls(o, 0.18); } }, // rattle, rattle, BOMM, pffff
  { name: "digger.hit", seconds: 1.3, lufs: -16, make(o, r) { pat(o, r, 0, 1.9, 1.6); iron(o, r, 0, 349, 1, 0.5); tin(o, r, 0, 560, 0.9, 1.3); boing(o, 0.004, 230, 0.4, 0.9); sand(o, r, 0.05, 0.7, 0.8); oil(o, r, 0.25, 0.5, 640, 300, 0.9); wood(o, r, 0.85, 420, 0.7); wood(o, r, 0.98, 500, 0.4); drive(o, 1.8); walls(o, 0.2); } }, // KLONNNG, wiuuu, and his hat falls off
  { name: "digger.rolls", seconds: 1.0, lufs: -19, make(o, r) { oil(o, r, 0, 0.45, 300, 620, 1); whoosh(o, r, 0.1, 0.45, 350, 1000, 0.6, 0.6); pat(o, r, 0.52, 1.7, 1.2); sand(o, r, 0.54, 0.35, 0.7); for (let i = 0; i < 4; i++) chug(o, r, 0.55 + i * 0.1, 0.7); drive(o, 1.6); walls(o, 0.18); } },
  { name: "digger.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { tin(o, r, 0, 430 + 40 * n, 1, 0.9); pat(o, r, 0, 1.2, 1); sand(o, r, 0.02, 0.18, 0.4); drive(o, 1.5); walls(o, 0.18); } }, // tonk. He only shakes the sand off
];
