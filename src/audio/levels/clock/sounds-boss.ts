/** Tick Tock: a fat alarm clock with good manners. Between two words he always ticks, and he cannot help it. */
import { drive, filter, hiss, ring, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { tooth, turning } from "./sounds-place.ts";

/** His two bells and the hammer between them. */
export const alarm = (o: Buf, r: Rng, at: number, len: number, gain = 1, f = 1080) => { const n = Math.round(len * 26); for (let i = 0; i < n; i++) ring(o, i % 2 ? f * 1.19 : f, [[1, 0.5 * gain, 0.13], [2.76, 0.3 * gain, 0.07], [5.2, 0.12 * gain, 0.03]], 1, at + i / 26); hiss(o, r, { at, f: 4200, q: 1, amp: [[0, 0], [0.01, 0.12 * gain], [len, 0]] }); };
/** A gentleman with a belly of tin: through the nose, and it rings after him. */
export const gent = throat({ size: 0.94, rough: 0.12, breath: 0.08, vib: [6, 0.03] }, (o, r, l, len, at) => { const g = l.gain ?? 1; tone(o, { at, f: l.f.map(([t, v]) => [t, v * 2] as const), wave: "hollow", amp: [[0, 0], [0.02, 0.12 * g], [len * 0.7, 0.1 * g], [len, 0]] }); tooth(o, r, at + len * 0.5, 1500, 0.25 * g); });
export const tinBelly = (o: Buf) => { filter(o, "band", 1150, 1.4, 0.65, 0.6); drive(o, 1.5); walls(o, 0.18); };

export const bossSounds: Recipe[] = [
  ...bossLines("tock", gent, 226, { finish: tinBelly, gap: 0.05, long: [1.6, 1.2], vowels: { what: "eoe", woozy: "eoaoe", ohno: "oeu" },
    laugh: [[1.2, 0.09, "e"], [1, 0.09, "o"], [1.2, 0.09, "e"], [1, 0.09, "o"], [1.5, 0.24, "ea"]], // he-ho-he-ho-hea
    chat: [[[1.2, 0.1, "i"], [0.9, 0.12, "o"], [1.2, 0.1, "i"], [0.9, 0.12, "o"], [1.3, 0.3, "ea"]], [[1, 0.22, "e"], [1.35, 0.14, "e"], [0.9, 0.3, "om"]], [[0.9, 0.16, "m"], [1.1, 0.16, "m"], [1.5, 0.34, "oe"]]], // tick, tock, tick, tock, late!
    tada: (o, r) => { alarm(o, r, 0, 0.5, 0.9); gent(o, r, { at: 0.6, f: [[0, 230], [0.2, 330], [0.4, 300]], say: "oa" }); gent(o, r, { at: 1.02, f: [[0, 340], [0.18, 380], [0.45, 250]], say: "eao" }); } }), // rrrring! Good morning, everybody
  // ------------------------------------------------ endless
  { name: "clock.stands", seconds: 1.06, lufs: -25.5, loop: true, make(o, r) { for (const [t, f] of [[0.004, 1250], [0.504, 980]] as const) { tooth(o, r, t, f, 1.2); wood(o, r, t, f * 0.42, 0.7); tooth(o, r, t + 0.07, f * 1.6, 0.3); } return o.slice(0, 24000); } }, // tick, tock
  { name: "clock.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { gent(o, r, { at: 0.04, f: [[0, 230], [0.35, 310], [0.72, 200]], say: "oeo" }); gent(o, r, { at: 0.92, f: [[0, 220], [0.35, 290], [0.72, 190]], say: "eoe" }); tinBelly(o); [0.02, 0.21, 0.5, 0.62, 0.9, 1.24, 1.33, 1.6].forEach((t, i) => tooth(o, r, t, 900 + 170 * (i % 4), 0.8)); boing(o, 0.7, 340, 0.3, 0.4); return o.slice(0, Math.round(1.74 * 24000)); } }, // tick, ti-tock, tock... Kick here
  // ------------------------------------------------ himself
  { name: "clock.comes", seconds: 1.6, lufs: -17.5, make(o, r) { turning(o, r, 0, 0.75, 18, 1100, 2300, 0.7); whoosh(o, r, 0.1, 0.7, 300, 1000, 0.6, 0.8); pat(o, r, 0.78, 1.9, 1.4); tin(o, r, 0.78, 380, 0.8, 1.4); boing(o, 0.79, 250, 0.5, 0.8); alarm(o, r, 0.82, 0.18, 0.5); tooth(o, r, 1.3, 1250, 1); tooth(o, r, 1.48, 980, 1); drive(o, 1.6); walls(o, 0.2); } }, // rrrrrt, DONK, and he is on time
  { name: "clock.hit", seconds: 1.3, lufs: -16, make(o, r) { pat(o, r, 0, 1.8, 1.5); tin(o, r, 0, 466, 1.1, 1.6); alarm(o, r, 0.02, 0.4, 0.8, 1240); boing(o, 0.25, 300, 0.6, 1.2); [0.6, 0.74, 0.85, 0.94, 1.02].forEach((t, i) => tooth(o, r, t, 1800 + 260 * i, 0.9 - 0.13 * i)); drive(o, 1.8); walls(o, 0.2); } }, // KLANG-rrring, boi-oing, and small wheels roll away
  { name: "clock.rolls", seconds: 1.0, lufs: -19, make(o, r) { turning(o, r, 0, 0.45, 12, 900, 1700, 0.7); whoosh(o, r, 0.05, 0.45, 350, 1100, 0.6, 0.6); pat(o, r, 0.5, 1.6, 1.2); tin(o, r, 0.5, 420, 0.5, 0.9); tooth(o, r, 0.68, 1250, 1); tooth(o, r, 0.86, 980, 1); drive(o, 1.6); walls(o, 0.18); } },
  { name: "clock.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { tin(o, r, 0, 560 + 45 * n, 1, 1); pat(o, r, 0, 1, 0.9); tooth(o, r, 0.12, 1500, 0.6); drive(o, 1.5); walls(o, 0.18); } }, // tink. That is my belly, please
];
