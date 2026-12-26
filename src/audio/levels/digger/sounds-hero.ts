import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, tin, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { cabin, chug, dan, oil } from "./sounds-boss.ts";
import { sand, scaffold, siteshorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof dan>[2]) => ({ size: 1.04, rough: 0.28, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("digger", (o, r, l) => dan(o, r, small(l)), 284, { finish: cabin, say: { hup: "oa", ha: "oaa", oof: "ou" },
    cheer: (o, r, n) => { for (let i = 0; i < 3; i++) chug(o, r, i * 0.07, 0.8, 330 + 40 * i); dan(o, r, small({ at: 0.22, f: [[0, 310], [0.1, 340]], say: "a" })); dan(o, r, small({ at: 0.36, f: [[0, 380], [0.22, 540 + 40 * n], [0.46, 420]], say: "uaoa" })); }, // tuck-tuck-tuck, ha-HOOO
    hi: (o, r) => { oil(o, r, 0, 0.2, 360, 620, 1); tin(o, r, 0.2, 760, 0.5, 0.6); dan(o, r, small({ at: 0.28, f: [[0, 290], [0.14, 410], [0.36, 330]], say: "ao" })); } }), // wiiip, klack, hallo
  { name: "power.digger.start", seconds: 0.6, lufs: -20, make(o, r) { pat(o, r, 0, 1.2, 0.8); sand(o, r, 0, 0.5, 1, 1700); for (let i = 0; i < 6; i++) chug(o, r, 0.02 + i * 0.07, 0.8, 270 + 26 * i); drive(o, 1.5); walls(o, 0.12); } }, // brrrrr, a hump of sand runs over the ground
  { name: "power.digger.land", seconds: 0.7, lufs: -18, make(o, r) { pat(o, r, 0, 1.6, 1.3); sand(o, r, 0, 0.35, 1.2); oil(o, r, 0.03, 0.45, 340, 760, 1); tin(o, r, 0, 520, 0.4, 0.6); drive(o, 1.6); walls(o, 0.16); } }, // KRRSCH, wiiiiip: up they go
  { name: "power.digger.hit", seconds: 0.7, lufs: -17.5, make(o, r) { for (const [t, f] of [[0, 560], [0.12, 490], [0.26, 430]] as const) { pat(o, r, t, 1.3, 1.1); wood(o, r, t, f, 0.9); } sand(o, r, 0.02, 0.45, 0.5); drive(o, 1.6); walls(o, 0.18); } }, // plopp, plopp, plopp, one beside the other
  fanfare("digger", siteshorn, scaffold),
];
