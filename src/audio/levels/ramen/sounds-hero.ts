import { drive, hiss, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { china, soup } from "./sounds-boss.ts";
import { bowl, bowlchime, kettlehorn, slurp } from "./sounds-place.ts";

const small = (l: Parameters<typeof soup>[2]) => ({ size: 1.1, rough: 0.08, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("ramen", (o, r, l) => soup(o, r, small(l)), 304, { finish: china, say: { hup: "uo", ha: "uaa", oof: "ou", uhoh: "uou" },
    cheer: (o, r, n) => { slurp(o, r, 0, 0.16, 0.7); soup(o, r, small({ at: 0.22, f: [[0, 330], [0.1, 370]], say: "u" })); soup(o, r, small({ at: 0.37, f: [[0, 400], [0.2, 570 + 40 * n], [0.44, 440]], say: "uaua" })); }, // sllp, ju-HUUAA
    hi: (o, r) => { bowl(o, r, 0, 880, 0.8); bowl(o, r, 0.11, 1110, 0.7); soup(o, r, small({ at: 0.24, f: [[0, 310], [0.15, 440], [0.38, 350]], say: "ao" })); } }), // pling-pling, hallo
  { name: "power.ramen.start", seconds: 0.75, lufs: -19, make(o, r) { slurp(o, r, 0, 0.18, 0.5); whoosh(o, r, 0.08, 0.45, 700, 3000, 1, 0.6); hiss(o, r, { at: 0.42, f: [[0, 4200], [0.05, 2200]], q: 0.9, rise: 0.0006, fall: 0.06, gain: 1.1 }); boing(o, 0.42, 520, 0.2, 0.5); squelch(o, r, 0.02, 0.3, 400, 1400, 0.4); drive(o, 1.4); walls(o, 0.2); } }, // slrp, wiiiiu-TSCHAK: a whip of noodles
  { name: "power.ramen.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.2, 1.1); squelch(o, r, 0.003, 0.2, 400, 1500, 0.9); boing(o, 0.004, 360 + 40 * n, 0.2, 0.7); plop(o, r, 0.16, 520 + 60 * n, 0.8); drive(o, 1.6); walls(o, 0.18); } }, // flapp, all wrapped up
  { name: "power.ramen.land", seconds: 0.6, lufs: -18.5, make(o, r) { slurp(o, r, 0, 0.42, 1.2); squelch(o, r, 0.02, 0.36, 400, 1600, 0.6); pat(o, r, 0.42, 1.2, 0.9); plop(o, r, 0.43, 480, 0.7); walls(o, 0.18); } }, // SSSSLLLLP: all of them come back with it
  fanfare("ramen", kettlehorn, bowlchime),
];
