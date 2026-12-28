import { drive, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { pilot, cap } from "./sounds-boss.ts";
import { sheet, crease, gust, airmailhorn, pinbell } from "./sounds-place.ts";

const small = (l: Parameters<typeof pilot>[2]) => ({ size: 1.12, rough: 0.08, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("glider", (o, r, l) => pilot(o, r, small(l)), 330, { finish: cap, say: { hup: "oi", ha: "aoi", oof: "ou" },
    cheer: (o, r, n) => { crease(o, r, 0, 780, 0.8); pilot(o, r, small({ at: 0.14, f: [[0, 340], [0.1, 400]], say: "a" })); pilot(o, r, small({ at: 0.28, f: [[0, 420], [0.22, 600 + 40 * n], [0.5, 450]], say: "oi" })); }, // zzt, a-HOIII
    hi: (o, r) => { sheet(o, r, 0, 0.18, 1); pilot(o, r, small({ at: 0.2, f: [[0, 330], [0.14, 470], [0.4, 360]], say: "ao" })); } }), // frrp, hallo
  { name: "power.glider.start", seconds: 0.9, lufs: -18.5, make(o, r) { [0, 0.11, 0.22].forEach((t, i) => { crease(o, r, t, 660 + 140 * i, 0.6); gust(o, r, t + 0.05, 0.5, 900 + 200 * i, 2400 + 300 * i, 0.8); tone(o, { at: t + 0.06, f: [[0, 700 + 130 * i], [0.4, 1150 + 180 * i]], wave: "hollow", vib: [15, 0.03], amp: [[0, 0], [0.03, 0.3], [0.4, 0]] }); }); pat(o, r, 0, 1, 0.7); walls(o, 0.16); } }, // wisch, wisch, wisch: three planes
  { name: "power.glider.hit", seconds: 0.4, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.3); wood(o, r, 0, 620 + 80 * n, 1.1); boing(o, 0.004, 440 + 50 * n, 0.14, 0.7); sheet(o, r, 0.02, 0.2, 0.7); drive(o, 1.7); walls(o, 0.18); } }, // tock, with the nose
  fanfare("glider", airmailhorn, pinbell),
];
