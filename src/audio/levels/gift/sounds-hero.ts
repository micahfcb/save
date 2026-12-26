import { drive, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines, mouth } from "../kit.ts";
import { grump } from "./sounds-boss.ts";
import { toyhorn, crumple, flake, jingle, ribbon } from "./sounds-place.ts";

const small = (l: Parameters<typeof grump>[2]) => ({ size: 1.28, rough: 0.28, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("gift", (o, r, l) => grump(o, r, small(l)), 330, { finish: mouth, say: { hup: "ua", ha: "eaa", oof: "um" },
    cheer: (o, r, n) => { wood(o, r, 0, 520, 0.6); grump(o, r, small({ at: 0.05, f: [[0, 330], [0.12, 430]], say: "e" })); grump(o, r, small({ at: 0.24, f: [[0, 480], [0.18, 680 + 50 * n], [0.45, 560]], say: "eaaa", vib: [7, 0.05] })); jingle(o, r, 0.3, 0.6, 9); crumple(o, r, 0.3, 0.4, 0.4); }, // well... HOORAAAY
    hi: (o, r) => { wood(o, r, 0, 420, 0.8); wood(o, r, 0.12, 420, 0.8); ribbon(o, r, 0.2, 0.1, 800, 0.4); grump(o, r, small({ at: 0.32, f: [[0, 380], [0.12, 520], [0.35, 420]], say: "uaa" })); } }), // knock, knock. It is me!
  { name: "power.gift.start", seconds: 0.55, lufs: -20, make(o, r) { pat(o, r, 0, 0.8, 0.7); boing(o, 0, 420, 0.18, 0.6); whoosh(o, r, 0.02, 0.45, 700, 2500, 0.9, 0.5); tone(o, { at: 0.04, f: [[0, 700], [0.2, 1500], [0.4, 900]], vib: [12, 0.03], amp: [[0, 0], [0.03, 0.4], [0.3, 0.3], [0.42, 0]] }); jingle(o, r, 0.1, 0.4, 4); walls(o, 0.16); } }, // a small present flies, and it whistles
  { name: "power.gift.land", seconds: 0.6, lufs: -18, make(o, r) { tone(o, { f: [[0, 260], [0.06, 800]], wave: "hollow", rise: 0.002, fall: 0.12 }); pat(o, r, 0, 1.2, 1.1); wood(o, r, 0, 430, 0.8); crumple(o, r, 0.01, 0.2, 0.9); [0.05, 0.09, 0.13, 0.17].forEach((t, i) => ribbon(o, r, t, 0.14, 520 * 1.14 ** i, 0.5)); jingle(o, r, 0.03, 0.6, 8); drive(o, 1.6); walls(o, 0.18); } }, // pop, and four ribbons know where to go
  { name: "power.gift.hit", seconds: 0.45, lufs: -18.5, make(o, r) { pat(o, r, 0, 0.9, 1); wood(o, r, 0, 640, 0.5); ribbon(o, r, 0.03, 0.09, 900, 0.7); ribbon(o, r, 0.13, 0.08, 1200, 0.6); jingle(o, r, 0.21, 0.7, 6); drive(o, 1.5); walls(o, 0.18); } }, // got you: zwip, zwip, and a bow on top
  fanfare("gift", toyhorn, flake),
];
