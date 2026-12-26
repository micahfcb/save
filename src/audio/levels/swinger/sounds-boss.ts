/** Swing King: a monkey of ropes and tyres. He is always in the air, so everything he says goes by. */
import { drive, filter, hiss, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { chain, creak, leaves } from "./sounds-place.ts";

/** Uh uh, ah ah: loud lungs, and rope that creaks under his arms. */
export const ape = throat({ size: 0.98, rough: 0.26, breath: 0.24, vib: [6, 0.03] }, (o, r, l, len, at) => { const g = l.gain ?? 1; hiss(o, r, { at, f: 1300, q: 0.9, amp: [[0, 0], [0.02, 0.18 * g], [len, 0]] }); creak(o, r, at + len * 0.2, Math.max(0.06, len * 0.5), l.f[0][1] * 3, l.f[0][1] * 3.4, 0.16 * g); });
export const barrelChest = (o: Buf) => { filter(o, "band", 950, 0.9, 0.7, 0.5); drive(o, 1.6); walls(o, 0.15); };
/** Two fists on a chest of rubber. */
const drumChest = (o: Buf, r: Rng, at: number, n: number, gain = 1) => { for (let i = 0; i < n; i++) { pat(o, r, at + i * 0.085, 1.1, 0.9 * gain); boing(o, at + i * 0.085, i % 2 ? 300 : 250, 0.08, 0.5 * gain); } };

export const bossSounds: Recipe[] = [
  ...bossLines("oogie", ape, 246, { finish: barrelChest, gap: 0.035, long: [1.65, 1.2], vowels: { what: "uae", woozy: "uoauou", ohno: "uau" },
    laugh: [[1, 0.09, "u"], [1.1, 0.09, "u"], [1.45, 0.1, "a"], [1.55, 0.1, "a"], [1.75, 0.22, "ia"]], // uh-uh-ah-ah-IAA
    chat: [[[1, 0.13, "u"], [1, 0.13, "u"], [1.5, 0.3, "ua"]], [[1.5, 0.12, "i"], [1.2, 0.12, "a"], [0.9, 0.3, "ou"]], [[0.9, 0.3, "ou"], [1.3, 0.12, "a"], [1.3, 0.12, "a"]]],
    tada: (o, r) => { drumChest(o, r, 0, 6, 0.9); ape(o, r, { at: 0.5, f: [[0, 230], [0.18, 440], [0.34, 330], [0.5, 480], [0.95, 270]], say: "uaoau" }); } }), // bom-bom-bom-bom, UAAOAAAUH
  // ------------------------------------------------ endless
  { name: "swinger.stands", seconds: 2.1, lufs: -25.5, loop: true, make(o, r) { creak(o, r, 0.05, 0.42, 620, 860, 1); whoosh(o, r, 0.1, 0.8, 350, 900, 0.7, 0.5); creak(o, r, 1.05, 0.42, 820, 580, 0.9); whoosh(o, r, 1.1, 0.8, 320, 800, 0.6, 0.5); chain(o, r, 0.5, 0.15, 0.3); chain(o, r, 1.5, 0.15, 0.3); return o.slice(0, 48000); } }, // iiek... uuuk... to and fro
  { name: "swinger.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { ape(o, r, { at: 0.04, f: [[0, 250], [0.35, 340], [0.72, 215]], say: "uau" }); ape(o, r, { at: 0.92, f: [[0, 240], [0.35, 320], [0.72, 205]], say: "ouo" }); barrelChest(o); creak(o, r, 0.2, 0.4, 700, 900, 0.7); creak(o, r, 1.1, 0.4, 900, 660, 0.7); return o.slice(0, Math.round(1.74 * 24000)); } }, // uuaauu. Kick here
  // ------------------------------------------------ himself
  { name: "swinger.comes", seconds: 1.6, lufs: -17.5, make(o, r) { whoosh(o, r, 0, 0.55, 350, 1500, 0.9, 0.6); creak(o, r, 0.05, 0.4, 560, 940, 0.8); whoosh(o, r, 0.5, 0.55, 400, 1800, 1, 0.6); creak(o, r, 0.55, 0.4, 700, 1100, 0.8); pat(o, r, 1.08, 1.8, 1.4); boing(o, 1.08, 230, 0.35, 1); chain(o, r, 1.1, 0.35, 0.7); leaves(o, r, 1.1, 0.4, 0.7); drive(o, 1.6); walls(o, 0.16); } }, // wuuusch, wuuuSCH, BOMPF
  { name: "swinger.hit", seconds: 1.3, lufs: -16, make(o, r) { pat(o, r, 0, 1.9, 1.6); boing(o, 0.004, 220, 0.55, 1.4); chain(o, r, 0.02, 0.5, 0.9); ape(o, r, { at: 0.06, f: [[0, 380], [0.08, 620], [0.3, 360]], say: "ua", gain: 0.6 }); whoosh(o, r, 0.2, 0.5, 500, 1600, 0.6, 0.4); [0.7, 0.83, 0.94].forEach((t, i) => { wood(o, r, t, 420 + 50 * i, 0.8 - 0.2 * i); chain(o, r, t, 0.08, 0.5 - 0.12 * i); }); drive(o, 1.7); walls(o, 0.18); } }, // BOIOIOING, UAH, and round the bar: klack, klack, klack
  { name: "swinger.rolls", seconds: 1.0, lufs: -19, make(o, r) { creak(o, r, 0, 0.4, 500, 900, 1); whoosh(o, r, 0.05, 0.5, 400, 1300, 0.7, 0.6); pat(o, r, 0.52, 1.5, 1.2); chain(o, r, 0.53, 0.25, 0.6); drumChest(o, r, 0.68, 2, 0.6); drive(o, 1.6); walls(o, 0.16); } },
  { name: "swinger.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { pat(o, r, 0, 1.3, 1.1); boing(o, 0.003, 280 + 30 * n, 0.18, 0.8); chain(o, r, 0.02, 0.15, 0.4); drive(o, 1.5); walls(o, 0.16); } }, // bompf: only rubber
];
