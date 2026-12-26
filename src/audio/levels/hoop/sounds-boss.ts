/** Hoopzilla: a pole for a body, a board for a forehead, a net for a beard, and all that he says comes down through the ring. */
import { drive, filter, tone, walls, type Buf } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, iron, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { ball, sole, swish, wire } from "./sounds-place.ts";

/** Big and hollow. The board hums with each word. */
export const giant = throat({ size: 0.76, rough: 0.32, breath: 0.16, vib: [5, 0.03] }, (o, r, l, len, at) => { for (const k of [2, 3]) tone(o, { at, f: l.f.map(([t, v]) => [t, v * k] as const), wave: "hollow", amp: [[0, 0], [0.03, 0.1 * (l.gain ?? 1)], [len * 0.7, 0.08 * (l.gain ?? 1)], [len, 0]] }); wire(o, r, at, len * 0.8, 0.1 * (l.gain ?? 1)); });
export const board = (o: Buf) => { filter(o, "band", 760, 0.9, 0.7, 0.55); drive(o, 1.6); walls(o, 0.22); };
/** The pole on the ground: a step. */
export const stomp = (o: Buf, r: Parameters<typeof pat>[1], at: number, gain = 1) => { pat(o, r, at, 2, 1.3 * gain); iron(o, r, at, 330, 0.4 * gain, 0.35); wire(o, r, at + 0.01, 0.2, 0.25 * gain); };

export const bossSounds: Recipe[] = [
  ...bossLines("zilla", giant, 168, { finish: board, gap: 0.04, long: [1.7, 1.25],
    laugh: [[1, 0.13, "o"], [1.15, 0.13, "o"], [0.95, 0.13, "o"], [1.3, 0.28, "oa"]], // ho, ho, ho, hoaa
    chat: [[[1, 0.18, "u"], [1.3, 0.16, "a"], [0.9, 0.34, "oa"]], [[1.5, 0.12, "a"], [1.5, 0.12, "a"], [1.1, 0.4, "au"]], [[0.9, 0.3, "ou"], [1.25, 0.3, "ua"]]],
    tada: (o, r) => { stomp(o, r, 0, 0.9); stomp(o, r, 0.32, 1); giant(o, r, { at: 0.55, f: [[0, 150], [0.25, 270], [0.9, 170]], say: "uaaoa" }); swish(o, r, 1.42, 0.5); } }), // bomm, bomm, UAAAOH. And his beard falls into place
  // ------------------------------------------------ endless
  { name: "hoop.stands", seconds: 1.32, lufs: -27, loop: true, make(o, r) { for (const t of [0.01, 0.31, 0.61, 0.91]) { tone(o, { at: t, f: [[0, 520], [0.14, 610], [0.26, 500]], wave: "hollow", vib: [9, 0.02], amp: [[0, 0], [0.05, 0.3], [0.2, 0.25], [0.28, 0]] }); wire(o, r, t + 0.05, 0.16, 0.5); } return o.slice(0, Math.round(1.2 * 24000)); } }, // squeaky joint, wire, squeaky joint
  { name: "hoop.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { giant(o, r, { at: 0.04, f: [[0, 180], [0.35, 240], [0.72, 160]], say: "uoau" }); giant(o, r, { at: 0.9, f: [[0, 170], [0.35, 225], [0.72, 150]], say: "ouau" }); board(o); for (const t of [0.05, 0.47, 0.9, 1.33]) { ball(o, r, t, 0.6, 380); wood(o, r, t + 0.2, 700, 0.3); } return o.slice(0, Math.round(1.72 * 24000)); } }, // uoooau. Kick here
  // ------------------------------------------------ himself
  { name: "hoop.comes", seconds: 1.6, lufs: -17, make(o, r) { whoosh(o, r, 0, 0.6, 300, 1200, 0.8, 0.8); stomp(o, r, 0.55, 1.3); boing(o, 0.56, 210, 0.45, 1); wire(o, r, 0.58, 0.8, 0.9); tin(o, r, 0.57, 420, 0.5, 1.3); ball(o, r, 0.95, 0.5); ball(o, r, 1.2, 0.35); ball(o, r, 1.36, 0.2); drive(o, 1.7); walls(o, 0.2); } }, // out of the sky, BOMM, tschrrr, and a ball rolls away
  { name: "hoop.hit", seconds: 1.3, lufs: -16, make(o, r) { ball(o, r, 0, 1.6, 300); iron(o, r, 0, 392, 1, 0.6); boing(o, 0.004, 240, 0.5, 1.1); wire(o, r, 0.01, 0.6, 1); swish(o, r, 0.3, 0.6); ball(o, r, 0.62, 0.7); ball(o, r, 0.86, 0.45); ball(o, r, 1.02, 0.25); drive(o, 1.8); walls(o, 0.2); } }, // DONGGG on the ring, and it wobbles
  { name: "hoop.rolls", seconds: 1.0, lufs: -19, make(o, r) { sole(o, r, 0, 900, 1300, 0.16, 0.7); whoosh(o, r, 0.08, 0.5, 350, 1100, 0.7, 0.6); stomp(o, r, 0.52, 0.9); stomp(o, r, 0.72, 0.6); drive(o, 1.6); walls(o, 0.2); } }, // he stands himself up again
  { name: "hoop.pat", seconds: 0.45, lufs: -21, takes: 2, make(o, r, n) { ball(o, r, 0, 1.1, 340 + 25 * n); tin(o, r, 0.002, 700 + 50 * n, 0.5, 0.8); wire(o, r, 0.005, 0.2, 0.4); drive(o, 1.5); walls(o, 0.18); } },
];
