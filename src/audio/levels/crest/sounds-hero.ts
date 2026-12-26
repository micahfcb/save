import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { beak, feathers, plumes } from "./sounds-boss.ts";
import { cittern, herald } from "./sounds-place.ts";

const small = (l: Parameters<typeof beak>[2]) => ({ size: 1.4, rough: 0.35, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("crest", (o, r, l) => beak(o, r, small(l)), 452, { finish: plumes, say: { hup: "ia", ha: "aea", oof: "ea" },
    cheer: (o, r, n) => { feathers(o, r, 0, 0.18, 0.8); beak(o, r, small({ at: 0.14, f: [[0, 470], [0.1, 540]], say: "o" })); beak(o, r, small({ at: 0.29, f: [[0, 560], [0.18, 820 + 40 * n], [0.44, 620]], say: "eaea" })); }, // frrt, o-KRAAAA
    hi: (o, r) => { feathers(o, r, 0, 0.16, 0.9); beak(o, r, small({ at: 0.16, f: [[0, 460], [0.12, 560]], say: "a" })); beak(o, r, small({ at: 0.34, f: [[0, 520], [0.1, 680], [0.26, 560]], say: "oa" })); } }), // frrt, hal-lo
  { name: "power.crest.start", seconds: 0.9, lufs: -19.5, make(o, r) { pat(o, r, 0, 0.8, 0.6); feathers(o, r, 0, 0.75, 1.3); whoosh(o, r, 0, 0.8, 700, 3000, 0.9, 0.5); beak(o, r, small({ at: 0.06, f: [[0, 520], [0.1, 760], [0.25, 700]], say: "ia", gain: 0.35 })); drive(o, 1.4); walls(o, 0.2); } }, // frrrrrrrr: where did he go?
  { name: "power.crest.hit", seconds: 0.5, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1, 1); boing(o, 0.003, 420 + 50 * n, 0.2, 0.7); feathers(o, r, 0.01, 0.35, 1.2); for (let i = 0; i < 3; i++) beak(o, r, small({ at: 0.06 + i * 0.09, f: [[0, 700 + 60 * i], [0.06, 820 + 60 * i]], say: "i", gain: 0.35 })); drive(o, 1.5); walls(o, 0.18); } }, // hi-hi-hi, that tickles
  { name: "power.crest.land", seconds: 0.55, lufs: -20, make(o, r) { feathers(o, r, 0, 0.3, 1.3); pat(o, r, 0.02, 1.1, 0.8); beak(o, r, small({ at: 0.12, f: [[0, 560], [0.1, 760], [0.2, 620]], say: "ea", gain: 0.6 })); drive(o, 1.4); walls(o, 0.2); } }, // frrt, kraa: here he is again
  fanfare("crest", herald, cittern),
];
