import { drive, hiss, ring, room, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { star, halo } from "./sounds-boss.ts";
import { cogs, beam, planetbell, nebulahorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof star>[2]) => ({ size: 1.16, rough: 0.08, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("quasar", (o, r, l) => star(o, r, small(l)), 338, { finish: halo, say: { hup: "ua", ha: "oea", oof: "ou" },
    cheer: (o, r, n) => { ring(o, 1319, [[1, 0.4, 0.2], [2.32, 0.2, 0.1]]); star(o, r, small({ at: 0.1, f: [[0, 340], [0.25, 560 + 40 * n], [0.6, 480]], say: "aea" })); ring(o, 2093, [[1, 0.3, 0.15], [2.32, 0.15, 0.08]], 1, 0.7); }, // bling, daaAAAA, bling
    hi: (o, r) => { ring(o, 1568, [[1, 0.5, 0.25], [2.32, 0.25, 0.12]]); star(o, r, small({ at: 0.14, f: [[0, 330], [0.18, 460], [0.5, 370]], say: "ao" })); } }), // bling, hallooo
  { name: "power.quasar.start", seconds: 1.0, lufs: -18.5, make(o, r) { beam(o, 0, 0.48, 294, 0.9); beam(o, 0.42, 0.52, 330, 0.9); whoosh(o, r, 0, 0.85, 500, 2600, 0.8, 0.5); ring(o, 1568, [[1, 0.4, 0.3], [2.32, 0.2, 0.15]]); cogs(o, r, 0, 0.7, 10, 0.5); pat(o, r, 0, 1, 0.7); drive(o, 1.6); room(o, 0.16, 0.7, 4800, 1.6); } }, // bling: wwWUMMM, once all around
  { name: "power.quasar.hit", seconds: 0.5, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); ring(o, 880 + 110 * n, [[1, 0.5, 0.3], [2.32, 0.3, 0.14]]); boing(o, 0.004, 330 + 40 * n, 0.2, 0.7); hiss(o, r, { f: 3300, q: 0.8, rise: 0.0006, fall: 0.06, gain: 0.6 }); drive(o, 1.6); walls(o, 0.2); } }, // zing
  fanfare("quasar", nebulahorn, planetbell),
];
