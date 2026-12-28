/** Quasar: a star who knows it. He sings each word a little longer than needed, and light rings along behind him. */
import { drive, filter, hiss, loop, ring, room, tone, walls, type Buf } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, iron, pat, tin, whoosh } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { cogs, beam } from "./sounds-place.ts";

/** Velvet with glitter on it. */
export const star = throat({ size: 0.94, rough: 0.12, breath: 0.16, vib: [5.2, 0.045] }, (o, _r, l, len, at) => { const g = l.gain ?? 1; tone(o, { at, f: l.f.map(([t, f]) => [t, f * 3] as const), vib: [5.2, 0.02], amp: [[0, 0], [len * 0.4, 0.12 * g], [len, 0]] }); ring(o, 1760, [[1, 0.08 * g, 0.25], [2.32, 0.05 * g, 0.12]], 1, at + len * 0.6); });
export const halo = (o: Buf) => { filter(o, "band", 950, 1.1, 0.7, 0.5); drive(o, 1.5); room(o, 0.16, 0.7, 4600, 1.6); };

export const bossSounds: Recipe[] = [
  ...bossLines("glam", star, 236, { finish: halo, gap: 0.05, long: [1.7, 1.35], vowels: { what: "oau", woozy: "uoaou", ohno: "oua" },
    laugh: [[1.5, 0.12, "a"], [1.35, 0.12, "a"], [1.2, 0.12, "a"], [1, 0.34, "ao"]], // ha, ha, ha, haaao: down the stairs
    chat: [[[1, 0.24, "o"], [1.5, 0.46, "ae"]], [[1.4, 0.4, "ua"], [1, 0.3, "ou"]], [[1.2, 0.16, "i"], [1, 0.5, "oea"]]], // oh, daaarling
    tada: (o, r) => { beam(o, 0, 0.6, 262, 0.7); star(o, r, { at: 0.4, f: [[0, 230], [0.35, 420], [0.7, 380], [1, 470]], say: "aea" }); ring(o, 1568, [[1, 0.5, 0.3], [2.32, 0.25, 0.15]], 1, 1.35); } }), // wwwUMM: ta-daaaAAA. Bling
  // ------------------------------------------------ endless
  { name: "quasar.stands", seconds: 1.8, lufs: -26, loop: true, make(o, r) { beam(o, 0.02, 0.76, 330, 0.5); beam(o, 0.84, 0.76, 330, 0.5); cogs(o, r, 0.3, 0.2, 2, 0.3); ring(o, 2093, [[1, 0.3, 0.2]], 1, 1.1); return loop(o, 1.62); } }, // wumm. Wumm. The light goes round
  { name: "quasar.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { star(o, r, { at: 0.04, f: [[0, 250], [0.35, 340], [0.72, 200]], say: "uao" }); star(o, r, { at: 0.92, f: [[0, 235], [0.35, 320], [0.72, 190]], say: "oau" }); for (const t of [0.2, 0.5, 1.1, 1.4]) tone(o, { at: t, f: [[0, 1100], [0.18, 620]], vib: [21, 0.05], amp: [[0, 0], [0.02, 0.18], [0.2, 0]] }); halo(o); return loop(o, 1.74); } }, // his lamp goes on and off. Kick here
  // ------------------------------------------------ himself
  { name: "quasar.comes", seconds: 1.55, lufs: -17.5, make(o, r) { whoosh(o, r, 0, 0.7, 500, 3200, 0.9, 0.8); beam(o, 0, 0.85, 220, 0.7); pat(o, r, 0.76, 1.8, 1.3); boing(o, 0.764, 294, 0.35, 0.8); [0, 0.07, 0.14, 0.21].forEach((t, i) => ring(o, [1047, 1319, 1568, 2093][i], [[1, 0.4, 0.4], [2.32, 0.2, 0.2]], 1, 0.8 + t)); drive(o, 1.6); room(o, 0.18, 0.8, 4800, 1.8); } }, // fffWUMM: bling-bling-bling-bling
  { name: "quasar.hit", seconds: 1.35, lufs: -16, make(o, r) { pat(o, r, 0, 1.8, 1.5); iron(o, r, 0, 420, 0.7, 0.8); boing(o, 0.004, 262, 0.35, 0.9); star(o, r, { at: 0.05, f: [[0, 380], [0.07, 600], [0.3, 330]], say: "oa", gain: 0.6 }); tone(o, { at: 0.1, f: [[0, 1300], [0.8, 280]], wave: "saw", vib: [17, 0.06], amp: [[0, 0], [0.02, 0.35], [0.5, 0.22], [0.85, 0]] }); [0.7, 0.82, 0.91, 0.98].forEach((t, i) => tin(o, r, t, 900 + 90 * i, 0.6 - 0.13 * i, 0.5)); drive(o, 1.7); room(o, 0.16, 0.7, 4600, 1.6); } }, // DONNG, wuuuuuu goes the light, and his glasses clatter
  { name: "quasar.rolls", seconds: 1.05, lufs: -19, make(o, r) { cogs(o, r, 0, 0.5, 9, 1); whoosh(o, r, 0.02, 0.5, 400, 1700, 0.7, 0.7); pat(o, r, 0.54, 1.5, 1.2); beam(o, 0.5, 0.45, 294, 0.6); ring(o, 1568, [[1, 0.4, 0.25], [2.32, 0.2, 0.12]], 1, 0.62); drive(o, 1.6); walls(o, 0.2); } }, // the lamp goes on again
  { name: "warn.quasar.beam", seconds: 1.75, lufs: -17.5, make(o, r) {
    cogs(o, r, 0, 1.45, 8, 1);
    tone(o, { f: [[0, 260], [0.7, 350], [1.6, 545]], wave: "saw", amp: [[0, 0], [0.06, 0.25], [1.45, 0.75], [1.6, 0]] });
    filter(o, "low", 1750);
    walls(o, 0.15);
  } },
  { name: "warn.quasar.comet", seconds: 2.25, lufs: -17.5, make(o, r) {
    tone(o, { f: [[0, 1590], [1.1, 1140], [2.1, 225]], vib: [8, 0.03], amp: [[0, 0], [0.04, 0.27], [1.95, 0.72], [2.1, 0]] });
    whoosh(o, r, 0.2, 1.9, 2600, 600, 0.9, 0.6);
    walls(o, 0.14);
  } },
  { name: "quasar.beam", seconds: 1.2, lufs: -23.5, loop: true, make(o, r) {
    beam(o, 0, 1.03, 220, 1.1);
    cogs(o, r, 0.03, 0.94, 7, 0.45);
    return loop(o, 1.04);
  } },
  { name: "quasar.home", seconds: 1.3, lufs: -18.5, make(o, r) {
    pat(o, r, 0, 1.2, 0.95);
    ring(o, 784, [[1, 0.82, 0.78], [2.32, 0.42, 0.39], [4.25, 0.16, 0.18]], 1, 0.027);
    room(o, 0.22, 0.92, 4400, 1.5);
  } },
  { name: "quasar.dark", seconds: 1.9, lufs: -18, make(o, r) {
    tone(o, { f: [[0, 420], [0.6, 155], [1.4, 128]], wave: "hollow", amp: [[0, 0], [0.02, 0.73], [0.75, 0.42], [1.45, 0]] });
    ring(o, 240, [[1, 0.58, 0.9], [2.4, 0.28, 0.36]], 1, 0.13);
    room(o, 0.24, 1.3, 4200, 1.7);
  } },
  { name: "quasar.crash", seconds: 0.95, lufs: -16.5, make(o, r) {
    pat(o, r, 0, 1.9, 1.65);
    iron(o, r, 0, 290, 0.6, 1.02);
    cogs(o, r, 0.07, 0.52, 7, 0.85);
    hiss(o, r, { f: [[0, 4600], [0.5, 1100]], rise: 0.002, fall: 0.48, gain: 0.83 });
    walls(o, 0.2);
  } },
  { name: "quasar.whistle", seconds: 0.62, lufs: -20, make(o, r) {
    tone(o, { f: [[0, 1260], [0.12, 1600], [0.3, 1540], [0.47, 1210]], vib: [10, 0.025], rise: 0.012, fall: 0.46 });
    hiss(o, r, { f: 2200, rise: 0.002, fall: 0.14, gain: 0.2 });
    walls(o, 0.15);
  } },
  { name: "quasar.pat", seconds: 0.5, lufs: -21, takes: 2, make(o, r, n) { pat(o, r, 0, 1.2, 1); ring(o, 698 + 90 * n, [[1, 0.6, 0.3], [2.32, 0.3, 0.14]]); boing(o, 0.004, 349 + 40 * n, 0.12, 0.5); drive(o, 1.5); walls(o, 0.2); } }, // dong, and no scratch
];
