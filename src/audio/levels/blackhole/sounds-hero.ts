import { drive, ring, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, plop, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines, mouth } from "../kit.ts";
import { glutton } from "./sounds-boss.ts";
import { skyhorn, starglass, whirr } from "./sounds-place.ts";

const small = (l: Parameters<typeof glutton>[2]) => ({ size: 1.02, rough: 0.12, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("blackhole", (o, r, l) => glutton(o, r, small(l)), 265, { finish: mouth, say: { hup: "uo", ha: "oaa", oof: "um", uhoh: "oau" },
    cheer: (o, r, n) => { glutton(o, r, small({ f: [[0, 260], [0.12, 300]], say: "a" })); glutton(o, r, small({ at: 0.15, f: [[0, 280], [0.1, 250]], say: "m" })); glutton(o, r, small({ at: 0.3, f: [[0, 340], [0.2, 520 + 40 * n], [0.5, 400]], say: "aua", vib: [6, 0.05] })); ring(o, 1760, [[1, 0.15, 0.4]], 1, 0.4); }, // njam-YAUUU
    hi: (o, r) => { plop(o, r, 0, 300, 0.9); glutton(o, r, small({ at: 0.1, f: [[0, 250], [0.2, 310]], say: "um" })); glutton(o, r, small({ at: 0.36, f: [[0, 340], [0.12, 420], [0.32, 330]], say: "oa" })); } }), // hm? Hallo
  { name: "power.blackhole.start", seconds: 0.95, lufs: -19, make(o, r) { plop(o, r, 0, 240, 1); whirr(o, r, 0.02, 0.8, 380, 1500, 5, 1); whoosh(o, r, 0.02, 0.8, 500, 2900, 0.9, 0.85); drive(o, 1.4); walls(o, 0.16); } }, // plop, a small hole, and round and round they go
  { name: "power.blackhole.land", seconds: 0.6, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.6, 1.3); plop(o, r, 0.004, 220, 1.3); tone(o, { at: 0.02, f: [[0, 420], [0.08, 980]], rise: 0.002, fall: 0.12, gain: 0.7 }); [0.09, 0.17, 0.24].forEach((t, i) => { pat(o, r, t, 0.9, 0.6 - 0.1 * i); ring(o, 1500 * 1.19 ** i, [[1, 0.25, 0.14]], 1, t); }); drive(o, 1.6); walls(o, 0.18); } }, // shut! And a heap of bad guys
  fanfare("blackhole", skyhorn, starglass),
];
