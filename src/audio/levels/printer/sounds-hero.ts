import { drive, hiss, ring, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { professor, shell } from "./sounds-boss.ts";
import { zip, reel, nozzlehorn, neonbell } from "./sounds-place.ts";

const small = (l: Parameters<typeof professor>[2]) => ({ size: 1.12, rough: 0.1, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("printer", (o, r, l) => professor(o, r, small(l)), 340, { finish: shell, say: { hup: "ea", ha: "aea", oof: "eu" },
    cheer: (o, r, n) => { [659, 784, 1047].forEach((f, i) => zip(o, r, i * 0.06, f, 0.055, 0.7)); professor(o, r, small({ at: 0.22, f: [[0, 350], [0.2, 560 + 40 * n], [0.48, 430]], say: "eae" })); }, // zipzupzip: heeeyaaa
    hi: (o, r) => { zip(o, r, 0, 784, 0.07, 0.8); zip(o, r, 0.1, 1047, 0.07, 0.8); professor(o, r, small({ at: 0.24, f: [[0, 340], [0.14, 470], [0.38, 370]], say: "ao" })); } }), // zip-zup, hallo
  { name: "power.printer.start", seconds: 0.6, lufs: -19, make(o, r) { [523, 659, 587, 740, 659, 831, 784, 988].forEach((f, i) => zip(o, r, i * 0.052, f, 0.05, 1)); hiss(o, r, { f: [[0, 1200], [0.42, 2600]], q: 1.2, amp: [[0, 0], [0.02, 0.4], [0.4, 0.6], [0.45, 0]] }); walls(o, 0.16); } }, // zipzupzipzupzipzup: up it grows
  { name: "power.printer.land", seconds: 0.5, lufs: -19, make(o, r) { reel(o, r, 0, 440, 1.4); pat(o, r, 0, 1.6, 1.3); ring(o, 1175, [[1, 0.5, 0.3], [2.62, 0.2, 0.15]], 1, 0.01); drive(o, 1.4); walls(o, 0.2); } }, // clonk: there stands a wall
  { name: "power.printer.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.7, 1.3); reel(o, r, 0, 520 + 60 * n, 1.3); boing(o, 0.004, 330 + 40 * n, 0.18, 0.8); drive(o, 2); walls(o, 0.2); } }, // bonk
  fanfare("printer", nozzlehorn, neonbell),
];
