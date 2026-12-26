import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, plop, squelch, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { captain, beak } from "./sounds-boss.ts";
import { vinyl, splat, vinylhorn, dropbell } from "./sounds-place.ts";

const small = (l: Parameters<typeof captain>[2]) => ({ size: 1.2, rough: 0.18, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("splash", (o, r, l) => captain(o, r, small(l)), 392, { finish: beak, say: { hup: "ea", ha: "aoi", oof: "ae" },
    cheer: (o, r, n) => { vinyl(o, 0, 0.12, 700, 1200, 0.6); captain(o, r, small({ at: 0.13, f: [[0, 400], [0.12, 470]], say: "a" })); captain(o, r, small({ at: 0.3, f: [[0, 500], [0.22, 690 + 40 * n], [0.5, 520]], say: "oi" })); }, // quiek, a-HOIII
    hi: (o, r) => { captain(o, r, small({ f: [[0, 400], [0.08, 460]], say: "a" })); captain(o, r, small({ at: 0.13, f: [[0, 460], [0.08, 400]], say: "a" })); captain(o, r, small({ at: 0.3, f: [[0, 400], [0.14, 520], [0.36, 420]], say: "ao" })); } }), // wak-wak, hallo
  { name: "power.splash.start", seconds: 0.9, lufs: -18.5, make(o, r) { [0, 0.13, 0.25].forEach((t, i) => { vinyl(o, t, 0.08, 520 + 90 * i, 900 + 120 * i, 0.7); whoosh(o, r, t + 0.02, 0.35, 500, 1700, 0.7, 0.4); plop(o, r, t, 420 + 80 * i, 0.8); }); pat(o, r, 0, 1.1, 0.8); drive(o, 1.6); walls(o, 0.16); } }, // flitsch, flitsch, flitsch: three balloons
  { name: "power.splash.hit", seconds: 0.55, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); squelch(o, r, 0, 0.16, 420, 1500, 1); splat(o, r, 0, 0.42, 1.2); plop(o, r, 0.003, 520 + 70 * n, 0.9); drive(o, 1.6); walls(o, 0.18); } }, // PLATSCH
  fanfare("splash", vinylhorn, dropbell),
];
