import { drive, ring, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { larry, cabinet } from "./sounds-boss.ts";
import { amp, keytooth, spothorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof larry>[2]) => ({ size: 1.2, rough: 0.3, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("rocker", (o, r, l) => larry(o, r, small(l)), 348, { finish: cabinet, say: { hup: "ea", ha: "eaa", oof: "ao" },
    cheer: (o, r, n) => { amp(o, r, 0, 0.16, 262, 330, 0.5); larry(o, r, small({ at: 0.16, f: [[0, 400], [0.14, 560], [0.3, 500], [0.62, 640 + 40 * n]], say: "eaea" })); }, // djing, YEAAAH
    hi: (o, r) => { ring(o, 392, [[1, 0.5, 0.2], [2.01, 0.3, 0.14]]); ring(o, 523, [[1, 0.5, 0.2], [2.01, 0.3, 0.14]], 1, 0.1); wood(o, r, 0, 700, 0.3); larry(o, r, small({ at: 0.24, f: [[0, 360], [0.14, 480], [0.38, 400]], say: "eo" })); } }), // pling-plong, hey-o
  { name: "power.rocker.start", seconds: 0.95, lufs: -18.5, make(o, r) { amp(o, r, 0, 0.55, 247, 330, 1); pat(o, r, 0, 1.2, 0.9); whoosh(o, r, 0.02, 0.7, 500, 2300, 1, 0.3); ring(o, 2350, [[1, 0.25, 0.4], [1.51, 0.18, 0.3]], 1, 0.01); drive(o, 1.7); walls(o, 0.24); } }, // DJUMMMM: a ring of sound runs out
  { name: "power.rocker.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); amp(o, r, 0, 0.14, 392 + 50 * n, 392 + 50 * n, 0.6); boing(o, 0.004, 330 + 40 * n, 0.16, 0.6); drive(o, 1.6); walls(o, 0.2); } },
  { name: "power.rocker.land", seconds: 0.6, lufs: -18, make(o, r) { pat(o, r, 0, 2, 1.5); ring(o, 2350, [[1, 0.3, 0.3], [1.51, 0.2, 0.22], [2.21, 0.15, 0.15]], 1, 0.004); [0.08, 0.16, 0.24, 0.31].forEach((t, i) => boing(o, t, 392 * 1.15 ** i, 0.12, 0.7)); drive(o, 1.7); walls(o, 0.2); } }, // BUMM-tsch: all on one heap, iek iek iek iek
  fanfare("rocker", spothorn, keytooth),
];
