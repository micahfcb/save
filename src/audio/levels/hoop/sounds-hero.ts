import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { board, giant } from "./sounds-boss.ts";
import { ball, hubcap, sole, stoophorn, swish } from "./sounds-place.ts";

const small = (l: Parameters<typeof giant>[2]) => ({ size: 0.98, rough: 0.2, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("hoop", (o, r, l) => giant(o, r, small(l)), 262, { finish: board, say: { hup: "ua", ha: "uaa", oof: "ou" },
    cheer: (o, r, n) => { ball(o, r, 0, 0.8); ball(o, r, 0.13, 0.8); giant(o, r, small({ at: 0.24, f: [[0, 300], [0.12, 350]], say: "a" })); giant(o, r, small({ at: 0.4, f: [[0, 380], [0.2, 520 + 40 * n], [0.44, 400]], say: "aoa" })); }, // bomp, bomp, ha-HAOA
    hi: (o, r) => { sole(o, r, 0, 1300, 1800, 0.09, 0.8); sole(o, r, 0.12, 1500, 2100, 0.09, 0.8); giant(o, r, small({ at: 0.28, f: [[0, 270], [0.14, 390], [0.36, 310]], say: "eo" })); } }), // iek-iek, yo
  { name: "power.hoop.start", seconds: 0.8, lufs: -19, make(o, r) { giant(o, r, small({ f: [[0, 260], [0.12, 420], [0.22, 380]], say: "ua", gain: 0.5 })); whoosh(o, r, 0.02, 0.6, 700, 2400, 0.9, 0.5); [0.02, 0.12, 0.22].forEach((t, i) => { pat(o, r, t, 0.8, 0.6); swish(o, r, t + 0.02, 0.4); boing(o, t, 380 + 60 * i, 0.14, 0.4); }); drive(o, 1.5); walls(o, 0.18); } }, // hup: three balls at once
  { name: "power.hoop.hit", seconds: 0.4, lufs: -17.5, takes: 3, make(o, r, n) { ball(o, r, 0, 1.4, 330 + 45 * n); boing(o, 0.004, 330 + 40 * n, 0.2, 0.7); wood(o, r, 0, 700, 0.3); drive(o, 1.7); walls(o, 0.18); } }, // bopp, on to the next head
  fanfare("hoop", stoophorn, hubcap),
];
