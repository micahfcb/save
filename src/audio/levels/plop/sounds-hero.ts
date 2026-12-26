import { drive, hiss, ring, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { king, noble, prrt } from "./sounds-boss.ts";
import { copper, drop, slidehorn, squeak } from "./sounds-place.ts";

const small = (l: Parameters<typeof king>[2]) => ({ size: 1.14, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("plop", (o, r, l) => king(o, r, small(l)), 360, { finish: noble, say: { hup: "oa", ha: "oaa" },
    cheer: (o, r, n) => { king(o, r, small({ f: [[0, 370], [0.12, 400]], say: "u" })); king(o, r, small({ at: 0.16, f: [[0, 470], [0.18, 660 + 40 * n], [0.5, 520]], say: "uaaa", vib: [6, 0.05] })); prrt(o, r, 0.72, 0.16, 210, 0.7); }, // hu-RAAAY. Prrt
    hi: (o, r) => { plop(o, r, 0, 340, 1); king(o, r, small({ at: 0.1, f: [[0, 350], [0.13, 380]], say: "ma" })); king(o, r, small({ at: 0.28, f: [[0, 480], [0.14, 600], [0.42, 460]], say: "eao" })); } }), // plop, the king is here
  { name: "power.plop.start", seconds: 0.75, lufs: -20.5, make(o, r) { squelch(o, r, 0, 0.18, 420, 1700, 0.8); whoosh(o, r, 0.04, 0.55, 700, 2500, 0.9, 0.6); for (let i = 0; i < 9; i++) tone(o, { at: 0.06 + i * 0.052, f: [[0, 480 * 1.1 ** i], [0.05, 820 * 1.1 ** i]], rise: 0.002, fall: 0.06, gain: 0.5 }); squeak(o, r, 0.52, 0.1, 1250, 0.35); drive(o, 1.5); walls(o, 0.18); } }, // a road of foam, always farther
  { name: "power.plop.hit", seconds: 0.5, lufs: -17.5, takes: 2, make(o, r, n) { tone(o, { f: [[0, 620 + 50 * n], [0.13, 1750 + 90 * n]], wave: "hollow", amp: [[0, 0], [0.004, 0.7], [0.11, 0.6], [0.14, 0]] }); hiss(o, r, { f: [[0, 1100], [0.13, 2700]], q: 1.4, rise: 0.0008, fall: 0.14, gain: 0.8 }); pat(o, r, 0.15, 1.3, 1.2); boing(o, 0.155, 300, 0.2, 0.6); drop(o, r, 0.26, 700, 0.6); drop(o, r, 0.33, 900, 0.4); ring(o, 1900, [[1, 0.2, 0.05]]); drive(o, 1.6); walls(o, 0.18); } }, // fweep, and down he goes
  fanfare("plop", slidehorn, copper),
];
