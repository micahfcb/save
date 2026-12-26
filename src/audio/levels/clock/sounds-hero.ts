import { drive, hiss, hz, ring, tone, walls } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { pat, tin, whoosh } from "../../sounds/clay.ts";
import { fanfare } from "../../sounds/heroes.ts";
import { heroLines } from "../kit.ts";
import { alarm, gent, tinBelly } from "./sounds-boss.ts";
import { gearbell, steamhorn, tooth } from "./sounds-place.ts";

const small = (l: Parameters<typeof gent>[2]) => ({ size: 1.18, rough: 0.08, ...l });
export const heroSounds: Recipe[] = [
  ...heroLines("clock", (o, r, l) => gent(o, r, small(l)), 330, { finish: tinBelly, say: { hup: "eo", ha: "oea", oof: "oe" },
    cheer: (o, r, n) => { alarm(o, r, 0, 0.16, 0.6, 1300); gent(o, r, small({ at: 0.2, f: [[0, 360], [0.1, 400]], say: "i" })); gent(o, r, small({ at: 0.35, f: [[0, 440], [0.2, 620 + 40 * n], [0.46, 480]], say: "eaa" })); }, // rring, hi-JAAA
    hi: (o, r) => { [0, 0.12].forEach((t, i) => tooth(o, r, t, i ? 1100 : 1500, 1.4)); gent(o, r, small({ at: 0.24, f: [[0, 340], [0.16, 470], [0.4, 370]], say: "oa" })); } }), // tick, tock, hallo
  { name: "power.clock.start", seconds: 0.95, lufs: -19, make(o, r) { pat(o, r, 0, 0.8, 0.6); [0.001, 0.09, 0.2, 0.34, 0.52].forEach((t, i) => tooth(o, r, t, 2000 - 260 * i, 1)); ring(o, hz(84), [[1, 0.5, 0.8], [2.76, 0.2, 0.3]], 1, 0.02); tone(o, { f: [[0, 1300], [0.6, 420]], vib: [9, 0.04], amp: [[0, 0], [0.02, 0.4], [0.5, 0.25], [0.65, 0]] }); hiss(o, r, { f: [[0, 3600], [0.6, 900]], q: 1, amp: [[0, 0], [0.02, 0.4], [0.6, 0]] }); drive(o, 1.4); walls(o, 0.2); } }, // tick tick tock... tock...... and time stands still
  { name: "power.clock.hit", seconds: 0.45, lufs: -18, make(o, r) { pat(o, r, 0, 1, 0.9); tin(o, r, 0, 720, 0.8, 0.7); ring(o, hz(84), [[1, 0.5, 0.3], [2.76, 0.25, 0.12]]); whoosh(o, r, 0.01, 0.2, 1800, 700, 0.4, 0.2); drive(o, 1.5); walls(o, 0.18); } }, // dnk: stopped
  { name: "power.clock.land", seconds: 0.6, lufs: -18.5, make(o, r) { alarm(o, r, 0, 0.34, 1, 1250); tin(o, r, 0, 660, 0.7, 0.9); pat(o, r, 0, 0.9, 0.8); drive(o, 1.5); walls(o, 0.2); } }, // rrring: time goes on, and all their heads spin
  fanfare("clock", steamhorn, gearbell),
];
