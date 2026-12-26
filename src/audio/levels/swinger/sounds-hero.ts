import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { ape, barrelChest } from "./sounds-boss.ts";
import { chain, climbbars, creak, gymhorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof ape>[2]) => ({ size: 1.2, rough: 0.14, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("swinger", (o, r, l) => ape(o, r, small(l)), 352, { finish: barrelChest, say: { hup: "ua", ha: "uaa", oof: "uo", uhoh: "uau" },
    cheer: (o, r, n) => { [0, 0.1].forEach((t) => ape(o, r, small({ at: t, f: [[0, 350], [0.07, 370]], say: "u" }))); ape(o, r, small({ at: 0.21, f: [[0, 480], [0.07, 520]], say: "a" })); ape(o, r, small({ at: 0.32, f: [[0, 500], [0.18, 700 + 40 * n], [0.46, 520]], say: "aia" })); }, // uh-uh-ah-AAIIAA
    hi: (o, r) => { creak(o, r, 0, 0.2, 700, 1050, 1); chain(o, r, 0.1, 0.1, 0.5); ape(o, r, small({ at: 0.24, f: [[0, 340], [0.08, 380]], say: "u" })); ape(o, r, small({ at: 0.38, f: [[0, 400], [0.12, 520], [0.28, 440]], say: "ua" })); } }), // iek, uh-UAH
  { name: "power.swinger.start", seconds: 0.95, lufs: -18.5, make(o, r) { creak(o, r, 0, 0.3, 600, 1100, 0.8); chain(o, r, 0.02, 0.2, 0.4); whoosh(o, r, 0.05, 0.42, 500, 2100, 1, 0.55); whoosh(o, r, 0.42, 0.42, 600, 2400, 0.9, 0.5); pat(o, r, 0, 0.8, 0.5); drive(o, 1.5); walls(o, 0.18); } }, // iek, wuuusch, wuuusch: once all round
  { name: "power.swinger.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); boing(o, 0.004, 290 + 35 * n, 0.22, 0.9); wood(o, r, 0, 480 + 50 * n, 0.7); chain(o, r, 0.02, 0.12, 0.3); drive(o, 1.6); walls(o, 0.16); } }, // bompf, swept away
  { name: "power.swinger.land", seconds: 0.5, lufs: -20, make(o, r) { pat(o, r, 0, 1.2, 1); creak(o, r, 0.04, 0.2, 800, 1300, 0.8); chain(o, r, 0.05, 0.25, 0.6); drive(o, 1.4); walls(o, 0.16); } }, // bomp, and the rope flies up again
  fanfare("swinger", gymhorn, climbbars),
];
