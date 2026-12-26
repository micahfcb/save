import { drive, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { curd, coach, pads } from "./sounds-boss.ts";
import { boot, marchhorn, icebell } from "./sounds-place.ts";

const small = (l: Parameters<typeof coach>[2]) => ({ size: 1.02, rough: 0.24, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("cheese", (o, r, l) => coach(o, r, small(l)), 268, { finish: pads, say: { hup: "ua", ha: "eaa", oof: "uo" },
    cheer: (o, r, n) => { coach(o, r, small({ f: [[0, 270], [0.09, 310]], say: "a" })); coach(o, r, small({ at: 0.15, f: [[0, 290], [0.09, 330]], say: "a" })); coach(o, r, small({ at: 0.31, f: [[0, 370], [0.2, 530 + 40 * n], [0.5, 390]], say: "eaea" })); curd(o, 0.72, 0.1, 1000, 1400, 0.3); }, // hup, hup, HEEEYA
    hi: (o, r) => { curd(o, 0, 0.12, 900, 1400, 0.6); boot(o, r, 0.12, 0.1, 0.7); coach(o, r, small({ at: 0.25, f: [[0, 270], [0.14, 380], [0.38, 300]], say: "eo" })); } }), // iik, hey-o
  { name: "power.cheese.start", seconds: 0.9, lufs: -18.5, make(o, r) { [0, 0.09, 0.17, 0.245, 0.315, 0.38].forEach((t) => { pat(o, r, t, 1.2, 0.8); boot(o, r, t, 0.08, 0.9); }); whoosh(o, r, 0.05, 0.75, 450, 2000, 1.1, 0.6); coach(o, r, small({ at: 0.05, f: [[0, 260], [0.3, 380]], say: "ua", gain: 0.4 })); drive(o, 1.6); walls(o, 0.16); } }, // krsch-krsch-krsch, WUUUSCH, straight on
  { name: "power.cheese.hit", seconds: 0.45, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.7, 1.4); wood(o, r, 0, 400 + 50 * n, 0.8); boing(o, 0.004, 270 + 30 * n, 0.18, 0.7); boot(o, r, 0.02, 0.18, 0.7); drive(o, 1.6); walls(o, 0.18); } }, // wumms, into the snow
  { name: "power.cheese.land", seconds: 0.55, lufs: -19, make(o, r) { pat(o, r, 0, 1.6, 1.2); boot(o, r, 0.01, 0.4, 1.5); curd(o, 0.03, 0.35, 760, 1300, 0.8); drive(o, 1.5); walls(o, 0.18); } }, // on the belly: krrrsch, iiik
  fanfare("cheese", marchhorn, icebell),
];
