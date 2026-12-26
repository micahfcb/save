import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { knight, helmet } from "./sounds-boss.ts";
import { crust, fork, forkbell, flaskhorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof knight>[2]) => ({ size: 1.28, rough: 0.12, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("nugget", (o, r, l) => knight(o, r, small(l)), 372, { finish: helmet, say: { hup: "ea", ha: "oaa", oof: "oa" },
    cheer: (o, r, n) => { fork(o, r, 0, 1760, 0.8); knight(o, r, small({ at: 0.12, f: [[0, 390], [0.12, 450]], say: "a" })); knight(o, r, small({ at: 0.3, f: [[0, 480], [0.2, 690 + 40 * n], [0.5, 520]], say: "eao" })); crust(o, r, 0.5, 0.15, 0.6); }, // ting! Ha-HEEEO
    hi: (o, r) => { crust(o, r, 0, 0.1, 1); fork(o, r, 0.08, 1980, 0.6); knight(o, r, small({ at: 0.22, f: [[0, 380], [0.14, 520], [0.4, 410]], say: "ao" })); } }), // krk, ting, hallo
  { name: "power.nugget.start", seconds: 0.85, lufs: -19, make(o, r) { crust(o, r, 0, 0.6, 1.3); for (let i = 0; i < 7; i++) wood(o, r, 0.02 + i * 0.09 - i * i * 0.003, 330 + 26 * i, 0.7); whoosh(o, r, 0.1, 0.6, 350, 1200, 0.8, 0.6); pat(o, r, 0, 1.2, 0.8); drive(o, 1.6); walls(o, 0.16); } }, // krrrrumpel-rumpel: a ball of crumbs
  { name: "power.nugget.hit", seconds: 0.5, lufs: -17.5, takes: 2, make(o, r, n) { wood(o, r, 0, 520 + 60 * n, 1.3); wood(o, r, 0.03, 640 + 60 * n, 0.8); pat(o, r, 0, 1.4, 1.2); crust(o, r, 0.01, 0.2, 1); drive(o, 1.6); walls(o, 0.2); } }, // klack: strike
  { name: "power.nugget.land", seconds: 0.55, lufs: -19, make(o, r) { crust(o, r, 0, 0.25, 2); wood(o, r, 0, 620, 1); wood(o, r, 0.05, 520, 0.6); fork(o, r, 0.1, 1760, 0.7); knight(o, r, small({ at: 0.1, f: [[0, 420], [0.2, 600]], say: "a", gain: 0.5 })); drive(o, 1.5); walls(o, 0.18); } }, // knack, ta-da, there he is
  fanfare("nugget", flaskhorn, forkbell),
];
