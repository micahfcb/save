import { drive, hiss, ring, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { wired, zippy } from "./sounds-boss.ts";
import { buzz, crackle, glasstube, neonhorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof zippy>[2]) => ({ size: 1.42, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("zap", (o, r, l) => zippy(o, r, small(l)), 470, { finish: wired, say: { hup: "ia", ha: "iaa", oof: "eu", uhoh: "iou" },
    cheer: (o, r, n) => { [0, 0.09, 0.18].forEach((t, i) => zippy(o, r, small({ at: t, f: [[0, 480 * 1.12 ** i], [0.07, 560 * 1.12 ** i]], say: "i" }))); zippy(o, r, small({ at: 0.3, f: [[0, 640], [0.18, 940 + 60 * n], [0.45, 760]], say: "aiaa", vib: [15, 0.07] })); crackle(o, r, 0.3, 0.4, 0.3); }, // zizizi-YAAAA
    hi: (o, r) => { boing(o, 0, 420, 0.16, 0.6); buzz(o, 0.02, 0.12, 500, 1000, 0.5); zippy(o, r, small({ at: 0.18, f: [[0, 520], [0.1, 640]], say: "a" })); zippy(o, r, small({ at: 0.33, f: [[0, 620], [0.13, 860], [0.32, 700]], say: "iaa" })); } }),
  { name: "power.zap.start", seconds: 0.6, lufs: -19.5, make(o, r) { hiss(o, r, { f: 2900, q: 0.8, rise: 0.0005, fall: 0.03, gain: 1 }); buzz(o, 0, 0.22, 420, 1500, 1); whoosh(o, r, 0.02, 0.4, 900, 3200, 0.8, 0.4); crackle(o, r, 0.05, 0.4, 0.7); drive(o, 1.4); walls(o, 0.16); } }, // bzzzWIP
  { name: "power.zap.hit", seconds: 0.45, lufs: -18, takes: 2, make(o, r, n) { hiss(o, r, { f: 3000, q: 0.7, rise: 0.0005, fall: 0.035, gain: 1.3 }); pat(o, r, 0, 1, 0.9); buzz(o, 0.002, 0.14, 700 + 90 * n, 1500 + 90 * n, 0.9); ring(o, 1700 + 200 * n, [[1, 0.4, 0.16], [2.3, 0.2, 0.08]]); crackle(o, r, 0.02, 0.25, 0.6); drive(o, 1.5); walls(o, 0.16); } }, // tzak, and on to the next one
  fanfare("zap", neonhorn, glasstube),
];
