/** Copycat: polished glass, and a cat inside it. All that he says sounds a second time, smaller, because he copies himself too. */
import { drive, filter, hiss, loop, ring, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, squelch, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { glint } from "./sounds-place.ts";

/** A glass that is struck, and does not break: he only looks offended. */
export const pane = (o: Buf, at: number, f: number, gain = 1, long = 1) => ring(o, f, [[1, 0.7, 0.55 * long], [2.32, 0.5, 0.35 * long], [4.25, 0.3, 0.18 * long], [6.63, 0.15, 0.09 * long]], gain, at);
/** Miau, through the nose, and the glass sings along. */
export const cat = throat({ size: 1.16, rough: 0.12, breath: 0.1, vib: [7, 0.03] }, (o, _r, l, len, at) => { const top = l.f[Math.min(1, l.f.length - 1)][1], g = l.gain ?? 1; ring(o, top * 4, [[1, 0.1 * g, 0.3], [2.32, 0.05 * g, 0.14]], 1, at + len * 0.3); });
/** The echo from the mirror: later, thinner, softer. */
export const mirrored = (o: Buf) => { filter(o, "band", 1500, 0.9, 0.7, 0.5); drive(o, 1.4); const d = Math.round(0.115 * 24000); for (let i = o.length - 1; i >= d; i--) o[i] += 0.3 * o[i - d]; walls(o, 0.2); };
const purr = (o: Buf, r: Rng, at: number, len: number, gain = 1) => cat(o, r, { at, f: [[0, 235], [len * 0.5, 255], [len, 235]], say: "m", rough: 1, gain, vib: [25, 0.06] });

export const bossSounds: Recipe[] = [
  ...bossLines("mirr", cat, 322, { finish: mirrored, gap: 0.045, long: [1.7, 1.25], vowels: { what: "iau", woozy: "iauiau", ohno: "iao", aha: "iaa", fly: "iauie", small: "iau" },
    laugh: [[1.4, 0.1, "i"], [1.25, 0.1, "i"], [1.4, 0.1, "i"], [1.7, 0.24, "ia"]], // nji-hi-hi-hia
    chat: [[[1, 0.2, "ia"], [1, 0.2, "ia"]], [[1.3, 0.36, "iau"], [1.3, 0.3, "iau"]], [[0.9, 0.14, "o"], [1.4, 0.2, "a"], [0.9, 0.14, "o"], [1.4, 0.2, "a"]]], // everything he says, he says two times
    tada: (o, r) => { glint(o, 0, 8, 900, 3600, 0.8, 0.035); purr(o, r, 0.2, 0.45, 0.9); cat(o, r, { at: 0.72, f: [[0, 310], [0.2, 560], [0.72, 340]], say: "iaau" }); pane(o, 1.35, 1250, 0.5); } }), // glinggg, prrrr, MIAAAU
  // ------------------------------------------------ endless
  { name: "copycat.stands", seconds: 1.7, lufs: -26.5, loop: true, make(o, r) { purr(o, r, 0.02, 0.68, 1); purr(o, r, 0.84, 0.62, 0.7); filter(o, "band", 1000, 0.8, 0.6, 0.6); return o.slice(0, Math.round(1.6 * 24000)); } }, // prrrrr, prrrrr
  { name: "copycat.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { cat(o, r, { at: 0.04, f: [[0, 320], [0.35, 450], [0.7, 280]], say: "iau" }); cat(o, r, { at: 0.92, f: [[0, 300], [0.35, 420], [0.7, 265]], say: "uai" }); mirrored(o); glint(o, 0.1, 6, 1100, 2300, 0.4, 0.09); glint(o, 0.95, 6, 2300, 1100, 0.4, 0.09); return o.slice(0, Math.round(1.74 * 24000)); } }, // miauuu. uuuaim
  // ------------------------------------------------ himself
  { name: "copycat.comes", seconds: 1.5, lufs: -17.5, make(o, r) { glint(o, 0, 12, 700, 3400, 0.9, 0.05); whoosh(o, r, 0.05, 0.7, 700, 2400, 0.7, 0.8); pat(o, r, 0.72, 1.3, 1.1); pane(o, 0.72, 494, 1); glint(o, 0.8, 8, 3400, 900, 0.5, 0.04); drive(o, 1.4); walls(o, 0.24); } }, // out of the glass, as out of water
  { name: "copycat.hit", seconds: 1.3, lufs: -16, make(o, r) { pat(o, r, 0, 1.8, 1.5); pane(o, 0, 440, 1.2, 1.2); boing(o, 0.004, 270, 0.4, 0.9); cat(o, r, { at: 0.05, f: [[0, 480], [0.06, 820], [0.22, 520]], say: "ia", gain: 0.7 }); glint(o, 0.05, 10, 3600, 1300, 0.8, 0.045); pat(o, r, 0.62, 0.9, 0.6); pane(o, 0.62, 660, 0.5); pane(o, 0.8, 700, 0.3); drive(o, 1.6); walls(o, 0.24); } }, // GLONNNG, miau!, and his picture shakes for a long time
  { name: "copycat.spins", seconds: 1.2, lufs: -21.5, make(o, r) { for (let i = 0; i < 6; i++) { const t = i * 0.075 * (1 + i * 0.22); whoosh(o, r, t, 0.2, 700 - 40 * i, 2300 - 220 * i, 0.9 - 0.09 * i, 0.5); pane(o, t + 0.06, 1050 - 70 * i, 0.3, 0.3); } tone(o, { at: 0.3, f: [[0, 700], [0.2, 1500], [0.7, 520]], wave: "hollow", vib: [13, 0.05], amp: [[0, 0], [0.04, 0.4], [0.5, 0.3], [0.72, 0]] }); drive(o, 1.3); walls(o, 0.22); } }, // like a top, and one of his fine things sails away
  { name: "copycat.licks", seconds: 0.95, lufs: -20, make(o, r) { for (const [t, f] of [[0, 420], [0.27, 480], [0.54, 560]] as const) { squelch(o, r, t, 0.17, f, f * 3, 0.9); tone(o, { at: t, f: [[0, f], [0.17, f * 2.1]], wave: "hollow", vib: [31, 0.05], amp: [[0, 0], [0.03, 0.5], [0.14, 0.5], [0.18, 0]] }); } pane(o, 0.8, 1320, 0.7, 0.4); drive(o, 1.5); walls(o, 0.16); } }, // slurp, slurp, sluuurp. Tink: as good as new
  { name: "copycat.creamed", seconds: 1.75, lufs: -21.5, loop: true, make(o, r) { cat(o, r, { at: 0.04, f: [[0, 330], [0.3, 430], [0.62, 290]], say: "uau" }); cat(o, r, { at: 0.9, f: [[0, 300], [0.3, 400], [0.62, 260]], say: "uou" }); filter(o, "band", 760, 0.9, 0.3, 1); for (const t of [0.16, 0.42, 0.7, 1.05, 1.3]) plop(o, r, t, 330 + 260 * r(), 0.5); squelch(o, r, 0.66, 0.24, 300, 1000, 0.5); drive(o, 1.6); return loop(o, 1.6); } }, // mblmiaumbl. He sees nothing. Kick here
  // His steps are your steps, on glass and a little higher. The other way round they run down instead of up.
  ...([["copycat.tiptoes", 1], ["copycat.backwards", 0]] as const).map(([name, up]): Recipe => ({ name, seconds: 0.62, lufs: -25, loop: true, make(o, r) { [0.005, 0.135, 0.265, 0.395].forEach((t, i) => { const f = [880, 1109, 1319, 1661][up ? i : 3 - i]; pane(o, t, f, 0.7, 0.35); pat(o, r, t, 0.6, 0.5); }); walls(o, 0.12); return loop(o, 0.52); } })),
  // ------------------------------------------------ his mirrors
  // A hand mirror that finds you: two tones that rub against each other and climb, and a glint that comes round faster and faster.
  { name: "warn.mirror", seconds: 1.7, lufs: -13.5, make(o) { for (const [k, g] of [[1, 0.6], [1.013, 0.6], [2.01, 0.35]] as const) tone(o, { f: [[0, 620 * k], [1.2, 1240 * k], [1.6, 1480 * k]], wave: k > 2 ? "sine" : "hollow", amp: [[0, 0], [0.03, 0.4 * g], [1.2, g], [1.55, g], [1.62, 0]] }); for (let i = 0, t = 0.02, d = 0.3; t < 1.5; i++, t += d, d *= 0.82) { pane(o, t, 1480 + 90 * i, 1.1, 0.35); glint(o, t, 4, 1700, 3400, 0.7, 0.018); } drive(o, 1.8); walls(o, 0.1); } },
  { name: "copycat.flash", seconds: 0.55, lufs: -17.5, make(o, r) { pane(o, 0, 1480, 1, 0.5); hiss(o, r, { f: [[0, 4200], [0.3, 1100]], q: 0.9, rise: 0.001, fall: 0.3, gain: 1 }); tone(o, { f: [[0, 2300], [0.07, 900], [0.35, 420]], wave: "saw", amp: [[0, 0], [0.003, 0.7], [0.12, 0.4], [0.38, 0]] }); pat(o, r, 0, 1.1, 0.9); drive(o, 1.7); walls(o, 0.2); } }, // zinggg
  { name: "pane.rises", seconds: 0.95, lufs: -20, make(o, r) { glint(o, 0, 14, 600, 3600, 0.8, 0.045); whoosh(o, r, 0, 0.7, 500, 2600, 0.6, 0.8); tone(o, { f: [[0, 330], [0.65, 990]], amp: [[0, 0], [0.05, 0.3], [0.6, 0.4], [0.7, 0]] }); pane(o, 0.66, 988, 0.8, 0.6); walls(o, 0.22); } }, // up it comes, and stands: tinggg
  { name: "pane.sinks", seconds: 0.6, lufs: -22, make(o, r) { glint(o, 0, 9, 3600, 700, 0.8, 0.034); whoosh(o, r, 0, 0.32, 2200, 500, 0.6, 0.2); pat(o, r, 0.33, 0.9, 0.7); walls(o, 0.2); } },
  { name: "pane.clink", seconds: 0.75, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1, 0.9); pane(o, 0, 830 + 60 * n, 1.2, 0.9); pane(o, 0.115, 830 + 60 * n, 0.35, 0.7); drive(o, 1.4); walls(o, 0.2); } }, // dinggg: no
  { name: "pie.rolls", seconds: 1.0, lufs: -27, loop: true, make(o, r) { hiss(o, r, { f: 700, q: 1.5, rise: 0.001, hold: 2, gain: 0.25 }); for (let i = 0; i < 8; i++) wood(o, r, 0.01 + i * 0.112, 620 + 70 * (i % 3), i % 2 ? 0.3 : 0.5); tone(o, { at: 0.3, f: [[0, 1100], [0.12, 1350]], amp: [[0, 0], [0.03, 0.2], [0.12, 0]] }); return loop(o, 0.9); } }, // on little wheels, and one of them squeaks
];
