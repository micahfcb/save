import { drive, hiss, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, sprinkles, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { thunder, dome } from "./sounds-boss.ts";
import { pip, rush, everyhorn, birthbell } from "./sounds-place.ts";

const small = (l: Parameters<typeof thunder>[2]) => ({ size: 0.98, rough: 0.2, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("bigbang", (o, r, l) => thunder(o, r, small(l)), 258, { finish: dome, say: { hup: "ua", ha: "aoa", oof: "uo" },
    cheer: (o, r, n) => { pip(o, r, 0, 1200, 0.9); pip(o, r, 0.12, 1400, 0.9); thunder(o, r, small({ at: 0.26, f: [[0, 260], [0.22, 460 + 40 * n], [0.52, 340]], say: "aea" })); }, // pip-pip: YEAAAA
    hi: (o, r) => { pip(o, r, 0, 1200, 1); pip(o, r, 0.13, 1500, 1); thunder(o, r, small({ at: 0.27, f: [[0, 250], [0.14, 360], [0.38, 280]], say: "ao" })); } }), // pip-pip: HALLO
  { name: "power.bigbang.start", seconds: 0.65, lufs: -18, make(o, r) { pip(o, r, 0, 1200, 0.8); rush(o, r, 0.03, 0.5, 240, 560, 1); boing(o, 0.05, 220, 0.4, 0.6); drive(o, 1.7); walls(o, 0.22); } }, // pip-wuuUUU
  { name: "power.bigbang.hit", seconds: 0.5, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.8, 1.4); boing(o, 0.004, 277 + 30 * n, 0.24, 0.9); wood(o, r, 0, 440 + 40 * n, 1); sprinkles(o, r, 0.03, 0.25, 8, 0.6); drive(o, 1.6); walls(o, 0.2); } },
  { name: "power.bigbang.land", seconds: 0.7, lufs: -17.5, make(o, r) { pat(o, r, 0, 2.2, 1.7); boing(o, 0.004, 262, 0.25, 0.7); sprinkles(o, r, 0.02, 0.4, 14, 0.7); pip(o, r, 0.45, 1300, 0.8); wood(o, r, 0, 640, 0.9); hiss(o, r, { f: [[0, 2300], [0.2, 1100]], q: 0.7, rise: 0.001, fall: 0.18, gain: 0.7 }); drive(o, 1.8); walls(o, 0.2); } }, // BUMM, stars, pip: small again
  fanfare("bigbang", everyhorn, birthbell),
];
