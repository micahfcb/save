import { drive, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { stack, attic } from "./sounds-boss.ts";
import { block, tumble, beadbell, parcelhorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof stack>[2]) => ({ size: 1.12, rough: 0.16, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("tower", (o, r, l) => stack(o, r, small(l)), 296, { finish: attic, say: { hup: "oa", ha: "aoa", oof: "ou" },
    cheer: (o, r, n) => { [0, 0.07, 0.14].forEach((t, i) => block(o, r, t, 430 * 1.18 ** i, 0.9)); stack(o, r, small({ at: 0.22, f: [[0, 320], [0.12, 370]], say: "u" })); stack(o, r, small({ at: 0.4, f: [[0, 400], [0.2, 570 + 40 * n], [0.48, 430]], say: "aea" })); }, // tock-tock-tock, hu-RAAA
    hi: (o, r) => { block(o, r, 0, 430, 1); block(o, r, 0.12, 540, 1); stack(o, r, small({ at: 0.26, f: [[0, 300], [0.14, 420], [0.38, 340]], say: "ao" })); } }), // tock-tock: hallo
  { name: "power.tower.start", seconds: 0.69, lufs: -18.5, make(o, r) {
    for (const [i, t] of [0, 0.07, 0.13, 0.18, 0.225, 0.265].entries()) block(o, r, t, 380 * 1.1 ** i, 1.1);
    tone(o, { at: 0.3, f: [[0, 520], [0.34, 340]], wave: "saw", vib: [33, 0.03], amp: [[0, 0], [0.05, 0.25], [0.3, 0.2], [0.35, 0]] });
    drive(o, 1.7);
    walls(o, 0.18);
  } },
  { name: "power.tower.land", seconds: 0.45, lufs: -17.5, make(o, r) {
    pat(o, r, 0, 1.8, 1.3);
    tumble(o, r, 0, 0.28, 6, 1);
    drive(o, 1.7);
    walls(o, 0.18);
  } },
  { name: "power.tower.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 1.2); block(o, r, 0, 450 + 60 * n, 1.2); boing(o, 0.004, 300 + 30 * n, 0.14, 0.5); drive(o, 1.6); walls(o, 0.18); } },
  fanfare("tower", parcelhorn, beadbell),
];
