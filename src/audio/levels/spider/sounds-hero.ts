import { drive, hiss, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { clockwork, speaker } from "./sounds-boss.ts";
import { nightbox, ratchet, yawnhorn } from "./sounds-place.ts";

const small = (l: Parameters<typeof clockwork>[2]) => ({ size: 1.18, rough: 0.35, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("spider", (o, r, l) => clockwork(o, r, small(l)), 340, { finish: speaker, say: { hup: "ie", ha: "iaa", oof: "eu" },
    cheer: (o, r, n) => { ratchet(o, r, 0, 0.18, 9, 900, 1600, 0.8); clockwork(o, r, small({ at: 0.16, f: [[0, 380], [0.12, 440]], say: "i" })); clockwork(o, r, small({ at: 0.32, f: [[0, 460], [0.2, 700 + 50 * n], [0.46, 560]], say: "eaaa" })); }, // trrrt, ji-HAAA
    hi: (o, r) => { [0, 0.05, 0.1, 0.15].forEach((t, i) => wood(o, r, t, 520 + 80 * i, 0.7)); clockwork(o, r, small({ at: 0.24, f: [[0, 400], [0.1, 480]], say: "a" })); clockwork(o, r, small({ at: 0.42, f: [[0, 460], [0.1, 620], [0.3, 500]], say: "iu" })); } }), // tap-tap-tap-tap. Ha-iu
  { name: "power.spider.start", seconds: 0.6, lufs: -19.5, make(o, r) { hiss(o, r, { f: [[0, 3200], [0.12, 1600]], q: 0.8, rise: 0.0006, fall: 0.12, gain: 1 }); pat(o, r, 0, 0.8, 0.6); tone(o, { at: 0.01, f: [[0, 600], [0.4, 1700]], vib: [31, 0.06], amp: [[0, 0], [0.03, 0.5], [0.35, 0.4], [0.42, 0]] }); whoosh(o, r, 0.02, 0.45, 800, 2600, 0.9, 0.5); ratchet(o, r, 0, 0.36, 16, 1200, 2000, 0.4); walls(o, 0.16); } }, // pfft-srrrrr: a net flies, and it grows
  { name: "power.spider.land", seconds: 0.6, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.4, 1.2); boing(o, 0.004, 300, 0.25, 0.7); [0.05, 0.12, 0.18].forEach((t, i) => tone(o, { at: t, f: [[0, 700 + 160 * i], [0.06, 1200 + 260 * i]], wave: "hollow", amp: [[0, 0], [0.01, 0.6], [0.055, 0.5], [0.065, 0]] })); tin(o, r, 0.27, 1500, 0.4, 0.8); drive(o, 1.6); walls(o, 0.18); } }, // whump, zip, zip, zip: one parcel
  fanfare("spider", yawnhorn, nightbox),
];
