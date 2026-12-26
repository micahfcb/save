import { drive, hz, ring, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { cowbell, grille, honk, moo } from "./sounds-boss.ts";
import { bandhorn, sugarbell } from "./sounds-place.ts";

const small = (l: Parameters<typeof moo>[2]) => ({ size: 1.1, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("lacabaca", (o, r, l) => moo(o, r, small(l)), 310, { finish: grille, say: { hup: "ua", ha: "uaa", oof: "mu", uhoh: "auu" },
    cheer: (o, r, n) => { [0, 0.11, 0.22].forEach((t, i) => moo(o, r, small({ at: t, f: [[0, 320 * 1.15 ** i], [0.09, 340 * 1.15 ** i]], say: "a" }))); moo(o, r, small({ at: 0.35, f: [[0, 460], [0.18, 640 + 50 * n], [0.45, 500]], say: "aua" })); cowbell(o, r, 0.36, 0.6); }, // la-ca-ba-KAAA
    hi: (o, r) => { honk(o, 0, 0.08, 520, 0.7); honk(o, 0.12, 0.1, 520, 0.7); moo(o, r, small({ at: 0.28, f: [[0, 300], [0.16, 430], [0.4, 330]], say: "mu" })); } }), // toot-toot, muh!
  { name: "power.lacabaca.start", seconds: 0.95, lufs: -19, make(o, r) { honk(o, 0, 0.12, 466, 0.9); whoosh(o, r, 0.05, 0.75, 600, 2300, 0.8, 0.6); for (let i = 0; i < 8; i++) { ring(o, hz([72, 76, 79, 84, 79, 84, 88, 91][i]), [[1, 0.4, 0.22], [2.756, 0.12, 0.07]], 1, 0.08 + i * 0.08); wood(o, r, 0.08 + i * 0.08, 520 + 40 * i, 0.4); } drive(o, 1.4); walls(o, 0.16); } }, // toot! And a road of notes rolls out
  { name: "power.lacabaca.land", seconds: 0.55, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.4, 1.2); boing(o, 0.004, 280, 0.2, 0.7); [0.08, 0.16, 0.25].forEach((t, i) => { pat(o, r, t, 1, 0.7 - 0.12 * i); wood(o, r, t, 600 - 60 * i, 0.4); }); cowbell(o, r, 0.02, 0.6); drive(o, 1.6); walls(o, 0.18); } }, // last stop, everybody out: bump, bump, bump
  fanfare("lacabaca", bandhorn, sugarbell),
];
