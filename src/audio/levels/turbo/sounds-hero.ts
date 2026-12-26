import { drive, hiss, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { helmet, racer } from "./sounds-boss.ts";
import { motor, spanner, squeal, tailpipe } from "./sounds-place.ts";

const small = (l: Parameters<typeof racer>[2]) => ({ size: 1.24, rough: 0.35, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("turbo", (o, r, l) => racer(o, r, small(l)), 375, { finish: helmet, say: { hup: "ei", ha: "iea", oof: "ue", uhoh: "eue" },
    cheer: (o, r, n) => { motor(o, r, 0, [[0, 420], [0.12, 760], [0.22, 520]], 0.5); racer(o, r, small({ at: 0.2, f: [[0, 400], [0.1, 480]], say: "i" })); racer(o, r, small({ at: 0.33, f: [[0, 500], [0.2, 760 + 50 * n], [0.46, 600]], say: "iaa" })); }, // brumm, ji-HAAA
    hi: (o, r) => { motor(o, r, 0, [[0, 380], [0.09, 640], [0.18, 420]], 0.6); motor(o, r, 0.19, [[0, 400], [0.09, 720], [0.18, 460]], 0.6); racer(o, r, small({ at: 0.4, f: [[0, 420], [0.1, 640], [0.28, 520]], say: "ie" })); } }), // brm-brm, hi!
  { name: "power.turbo.start", seconds: 0.95, lufs: -18.5, make(o, r) { hiss(o, r, { f: 2600, q: 0.7, rise: 0.0006, fall: 0.04, gain: 1 }); squeal(o, r, 0, 0.16, 1200, 1700, 0.8); motor(o, r, 0.02, [[0, 520], [0.22, 980], [0.27, 700], [0.5, 1080], [0.55, 780], [0.85, 1150]], 0.9); whoosh(o, r, 0.02, 0.85, 700, 2700, 0.8, 0.4); drive(o, 1.6); walls(o, 0.16); } }, // iik, brrrumm, zack, zack: one gear for each corner
  { name: "power.turbo.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.3, 1.1); wood(o, r, 0, 560 + 80 * n, 1.2); wood(o, r, 0.07, 820 + 60 * n, 0.6); wood(o, r, 0.13, 700, 0.35); boing(o, 0.004, 330 + 30 * n, 0.18, 0.6); drive(o, 1.6); walls(o, 0.18); } }, // a strike
  { name: "power.turbo.land", seconds: 0.6, lufs: -19.5, make(o, r) { squeal(o, r, 0, 0.3, 1450, 950, 1); pat(o, r, 0.31, 1, 0.8); tin(o, r, 0.31, 760, 0.3, 0.6); motor(o, r, 0.02, [[0, 600], [0.35, 330]], 0.35); walls(o, 0.16); } }, // iiiiik, parked
  fanfare("turbo", tailpipe, spanner),
];
