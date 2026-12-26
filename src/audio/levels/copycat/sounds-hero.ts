import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { cat, mirrored, pane } from "./sounds-boss.ts";
import { bulbchime, fairhorn, glint } from "./sounds-place.ts";

const small = (l: Parameters<typeof cat>[2]) => ({ size: 1.36, rough: 0.06, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("copycat", (o, r, l) => cat(o, r, small(l)), 428, { finish: mirrored, say: { hup: "ia", ha: "iaa", oof: "au", uhoh: "iau" },
    cheer: (o, r, n) => { cat(o, r, small({ f: [[0, 460], [0.12, 540]], say: "i" })); cat(o, r, small({ at: 0.2, f: [[0, 540], [0.2, 780 + 40 * n], [0.5, 560]], say: "iaau" })); glint(o, 0.3, 6, 1500, 3400, 0.5); }, // i-MIAAAU
    hi: (o, r) => { glint(o, 0, 5, 1300, 2700, 0.6); cat(o, r, small({ at: 0.14, f: [[0, 430], [0.12, 560], [0.24, 500]], say: "ia" })); cat(o, r, small({ at: 0.42, f: [[0, 430], [0.1, 560], [0.2, 500]], say: "ia", gain: 0.45 })); } }), // mia! ...mia
  { name: "power.copycat.start", seconds: 0.75, lufs: -19, make(o, r) { pane(o, 0, 880, 0.7); glint(o, 0, 10, 900, 3600, 0.9, 0.035); whoosh(o, r, 0.05, 0.4, 700, 2200, 0.6, 0.7); pat(o, r, 0.33, 0.9, 0.7); pat(o, r, 0.45, 0.9, 0.5); drive(o, 1.4); walls(o, 0.24); } }, // glinggg: one steps out of the mirror, and there are two
  { name: "power.copycat.hit", seconds: 0.5, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1.2, 1.1); pane(o, 0, 990 + 90 * n, 0.8, 0.6); boing(o, 0.004, 430 + 40 * n, 0.16, 0.5); drive(o, 1.5); walls(o, 0.18); } }, // a paw: tap, tinggg
  { name: "power.copycat.land", seconds: 0.65, lufs: -20.5, make(o, r) { whoosh(o, r, 0, 0.3, 900, 2600, 0.7, 0.3); glint(o, 0, 14, 3600, 1200, 0.9, 0.035); glint(o, 0.05, 8, 1400, 3000, 0.4, 0.05); walls(o, 0.26); } }, // poof: only glitter is left
  fanfare("copycat", fairhorn, bulbchime),
];
