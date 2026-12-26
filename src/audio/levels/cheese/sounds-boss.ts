/** Big Cheese: a wedge of cheese with shoulders. He shouts numbers that nobody understands, and he squeaks between the teeth, as good cheese does. */
import { between, drive, filter, hiss, loop, ring, tone, walls, type Buf } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, sprinkles, tin, whoosh, wood } from "../../sounds/clay.ts";
import { bossLines, throat } from "../kit.ts";
import { boot } from "./sounds-place.ts";

/** Good cheese squeaks: iik. */
export const curd = (o: Buf, at: number, len: number, a: number, b: number, gain = 1) => tone(o, { at, f: [[0, a], [len, b]], wave: "hollow", vib: [57, 0.06], amp: [[0, 0], [len * 0.2, 0.5 * gain], [len * 0.8, 0.45 * gain], [len, 0]] });
/** A coach who has eaten a coach. */
export const coach = throat({ size: 0.78, rough: 0.36, breath: 0.18, vib: [6, 0.03] }, (o, r, l, len, at) => { const g = l.gain ?? 1; curd(o, at + len * 0.55, Math.max(0.05, len * 0.3), 900, 1150, 0.16 * g); hiss(o, r, { at, f: 1200, q: 0.9, amp: [[0, 0], [0.02, 0.14 * g], [len, 0]] }); });
export const pads = (o: Buf) => { filter(o, "band", 840, 0.9, 0.7, 0.5); drive(o, 1.7); walls(o, 0.2); };

export const bossSounds: Recipe[] = [
  ...bossLines("gouda", coach, 176, { finish: pads, gap: 0.04, long: [1.6, 1.25], vowels: { what: "uae", woozy: "oauoa", ohno: "oua" },
    laugh: [[1, 0.11, "a"], [1, 0.11, "a"], [1.2, 0.11, "a"], [1.35, 0.26, "oa"]], // har-har-har-hoaar
    chat: [[[1.2, 0.12, "a"], [1, 0.12, "o"], [1.2, 0.12, "a"], [1.5, 0.3, "ea"]], [[1.1, 0.24, "au"], [1.1, 0.24, "au"]], [[1, 0.3, "om"], [1.5, 0.24, "i"]]], // four, two, nine, HEY
    tada: (o, r) => { tone(o, { f: 2050, vib: [37, 0.03], amp: [[0, 0], [0.01, 0.4], [0.3, 0.4], [0.34, 0]] }); coach(o, r, { at: 0.42, f: [[0, 180], [0.12, 230]], say: "a" }); coach(o, r, { at: 0.6, f: [[0, 190], [0.12, 240]], say: "o" }); coach(o, r, { at: 0.8, f: [[0, 230], [0.2, 330], [0.65, 210]], say: "eaea" }); } }), // triiiil: hup, hup, HEEEYAA
  // ------------------------------------------------ endless
  { name: "cheese.stands", seconds: 1.55, lufs: -26, loop: true, make(o, r) { coach(o, r, { at: 0.03, f: [[0, 170], [0.5, 190]], say: "m", rough: 0.9, gain: 0.7 }); hiss(o, r, { at: 0.7, f: [[0, 1600], [0.4, 800]], q: 1.3, amp: [[0, 0], [0.05, 0.6], [0.42, 0]] }); boot(o, r, 1.05, 0.1, 0.6); boot(o, r, 1.2, 0.1, 0.6); return loop(o, 1.4); } }, // hrrrm. Pffff, a cloud of breath. Krsch, krsch
  { name: "cheese.sways", seconds: 1.9, lufs: -21.5, loop: true, make(o, r) { coach(o, r, { at: 0.04, f: [[0, 190], [0.35, 260], [0.72, 165]], say: "oau" }); coach(o, r, { at: 0.92, f: [[0, 180], [0.35, 245], [0.72, 155]], say: "uao" }); pads(o); curd(o, 0.3, 0.16, 900, 1300, 0.4); curd(o, 1.2, 0.16, 1300, 850, 0.4); boot(o, r, 0.75, 0.12, 0.5); return loop(o, 1.74); } }, // which way was the field? Kick here
  // ------------------------------------------------ himself
  { name: "cheese.comes", seconds: 1.5, lufs: -17.5, make(o, r) { [0, 0.17, 0.33, 0.48, 0.62].forEach((t, i) => { pat(o, r, t, 1.4, 0.8 + 0.1 * i); boot(o, r, t, 0.12, 1); }); pat(o, r, 0.82, 1.9, 1.5); wood(o, r, 0.82, 330, 0.8); boot(o, r, 0.83, 0.4, 1.4); curd(o, 1.15, 0.13, 900, 1250, 0.4); drive(o, 1.7); walls(o, 0.18); } }, // krsch-krsch-krsch-krsch, WUMMS, and iik
  // ------------------------------------------------ he throws
  { name: "cheese.winds", seconds: 0.95, lufs: -20, make(o, r) { curd(o, 0, 0.5, 520, 1250, 1); boot(o, r, 0.02, 0.2, 1); coach(o, r, { at: 0.12, f: [[0, 150], [0.6, 300]], say: "ue", gain: 0.8 }); whoosh(o, r, 0.2, 0.6, 400, 900, 0.4, 0.8); pads(o); } }, // iiiik, huuuuu
  { name: "cheese.throws", seconds: 0.6, lufs: -17.5, make(o, r) { coach(o, r, { at: 0, f: [[0, 260], [0.08, 390], [0.2, 240]], say: "a", gain: 1 }); pat(o, r, 0, 1.4, 1); whoosh(o, r, 0.01, 0.4, 600, 2600, 1.2, 0.3); pads(o); } }, // HUP
  // ------------------------------------------------ his biscuits
  // It scrapes with its foot, and crumbs fly.
  { name: "warn.biscuit", seconds: 1.4, lufs: -14, make(o, r) { for (let i = 0, t = 0.001; t < 1.18; i++) { for (let k = 0; k < 4; k++) hiss(o, r, { at: t + k * 0.012, f: between(r, 1700, 3000), q: 1.8, rise: 0.0006, fall: 0.035, gain: 1.3 }); wood(o, r, t, 780 + 30 * i, 0.9); pat(o, r, t, 0.5, 0.5); t += 0.24 - 0.13 * (t / 1.18); } tone(o, { f: [[0, 620], [1.22, 1180]], wave: "saw", vib: [41, 0.09], amp: [[0, 0], [0.01, 0.22], [1.15, 0.45], [1.25, 0]] }); drive(o, 1.6); walls(o, 0.14); } },
  { name: "biscuit.dives", seconds: 0.7, lufs: -18.5, make(o, r) { whoosh(o, r, 0, 0.3, 700, 2400, 1, 0.4); wood(o, r, 0, 700, 0.6); pat(o, r, 0.3, 1.5, 1.2); boot(o, r, 0.3, 0.26, 1.3); sprinkles(o, r, 0.32, 0.25, 9, 0.6); walls(o, 0.16); } }, // fuuiit, krrrsch, on its face
  { name: "biscuit.tackles", seconds: 0.55, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.8, 1.5); wood(o, r, 0, 520, 1); boot(o, r, 0.01, 0.25, 1.4); for (let i = 0; i < 6; i++) hiss(o, r, { at: 0.02 + i * 0.03, f: between(r, 1500, 3200), q: 1.6, rise: 0.0005, fall: 0.03, gain: 0.7 }); drive(o, 1.6); walls(o, 0.18); } }, // KRONTSCH, and both lie in the snow
  { name: "biscuit.conks", seconds: 1.05, lufs: -17.5, make(o, r) { wood(o, r, 0, 640, 1.5); pat(o, r, 0, 1.5, 1.2); boing(o, 0.004, 460, 0.35, 0.9); [0.2, 0.31, 0.41, 0.5, 0.58].forEach((t, i) => wood(o, r, t, 900 - 70 * i, 0.7)); pat(o, r, 0.68, 1.2, 0.9); boot(o, r, 0.68, 0.14, 1); sprinkles(o, r, 0.7, 0.2, 8, 0.5); drive(o, 1.9); walls(o, 0.2); } }, // TOCK, it spins like a plate, plomp
  // ------------------------------------------------ he comes himself
  // Fists on his belly, slowly, and he snorts between.
  { name: "warn.belly", seconds: 1.75, lufs: -13.5, make(o, r) { for (const t of [0.001, 0.42, 0.8, 1.14, 1.44]) { pat(o, r, t, 2, 1.6); tone(o, { at: t, f: [[0, 460], [0.05, 300], [0.18, 262]], wave: "saw", rise: 0.002, fall: 0.17, gain: 1 }); coach(o, r, { at: t + 0.13, f: [[0, 190 + 90 * t], [0.12, 240 + 90 * t]], say: "o", rough: 0.8, gain: 0.8 }); } filter(o, "band", 640, 0.8, 0.5, 0.9); drive(o, 2.8); walls(o, 0.14); } },
  { name: "cheese.slides", seconds: 0.95, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.6, 1.2); boot(o, r, 0.01, 0.7, 1.6); curd(o, 0.03, 0.62, 640, 1350, 1.1); coach(o, r, { at: 0.04, f: [[0, 300], [0.25, 420], [0.6, 300]], say: "ea", gain: 0.6 }); drive(o, 1.6); walls(o, 0.16); } }, // on his belly: krrrrrsch, iiiiik
  // He goes down like a spring that somebody winds up.
  { name: "warn.leap", seconds: 1.6, lufs: -13.5, make(o, r) { tone(o, { f: [[0, 700], [0.5, 640], [1.4, 1650]], wave: "saw", vib: [23, 0.05], amp: [[0, 0], [0.012, 0.6], [1.3, 1], [1.45, 0]] }); tone(o, { f: [[0, 1050], [0.5, 960], [1.4, 2475]], wave: "hollow", vib: [23, 0.05], amp: [[0, 0], [0.012, 0.4], [1.3, 0.7], [1.45, 0]] }); hiss(o, r, { f: [[0, 1100], [1.4, 2600]], q: 1.4, amp: [[0, 0], [0.012, 0.3], [1.35, 0.7], [1.45, 0]] }); drive(o, 1.8); walls(o, 0.14); } },
  { name: "cheese.thuds", seconds: 0.95, lufs: -16.5, make(o, r) { pat(o, r, 0, 2.2, 1.8); boot(o, r, 0.005, 0.4, 1.4); boing(o, 0.004, 245, 0.35, 0.8); coach(o, r, { at: 0.03, f: [[0, 330], [0.16, 210]], say: "uo", gain: 0.7 }); sprinkles(o, r, 0.25, 0.5, 10, 0.35); drive(o, 1.7); walls(o, 0.2); } }, // WUFF: the whole wedge
  { name: "cheese.kicks", seconds: 0.6, lufs: -23, loop: true, make(o, r) { for (const t of [0.004, 0.124, 0.244, 0.364]) { pat(o, r, t, 0.8, 0.6); boot(o, r, t, 0.06, 0.6); } return loop(o, 0.48); } }, // with both legs, like a little one
  // ------------------------------------------------ somebody has scored
  { name: "cheese.rages", seconds: 2.15, lufs: -17, make(o, r) { pat(o, r, 0, 2.2, 1.8); boot(o, r, 0, 0.35, 1.2); boing(o, 0.004, 262, 0.25, 0.7); for (let i = 0; i < 9; i++) pat(o, r, 0.42 + i * 0.16, 1.3 - 0.06 * i, 1.1); for (const [t, f] of [[0.4, 330], [0.86, 350], [1.32, 330]] as const) coach(o, r, { at: t, f: [[0, f], [0.1, f * 1.25], [0.34, f * 0.8]], say: "ae", gain: 0.85 }); drive(o, 1.7); walls(o, 0.2); } }, // WUFF. On his back: no! no! no!, and nine fists in the snow
  { name: "cheese.helmet", seconds: 0.85, lufs: -18.5, make(o, r) { boing(o, 0, 523, 0.14, 0.8); [0.1, 0.36, 0.55, 0.67].forEach((t, i) => { wood(o, r, t, 560 + 60 * i, 1.2 - 0.25 * i); tin(o, r, t, 760, 0.6 - 0.13 * i, 0.5); }); drive(o, 2.2); walls(o, 0.2); } }, // plopp, tonk, tonk, tonktonk
  { name: "cheese.pads", seconds: 0.75, lufs: -18.5, make(o, r) { hiss(o, r, { f: [[0, 1400], [0.16, 3600]], q: 2.2, amp: [[0, 0], [0.01, 1], [0.15, 0.9], [0.18, 0]] }); [0.24, 0.29, 0.46, 0.52].forEach((t, i) => { wood(o, r, t, 420 + 50 * (i % 2), 1 - 0.15 * i); pat(o, r, t, 1.1, 0.8); }); drive(o, 1.6); walls(o, 0.2); } }, // ratsch, klapperadapp
  { name: "cheese.shorts", seconds: 0.75, lufs: -18.5, make(o, r) { tone(o, { f: [[0, 1500], [0.38, 560]], amp: [[0, 0], [0.02, 0.7], [0.34, 0.6], [0.39, 0]] }); tone(o, { f: [[0, 750], [0.38, 280]], wave: "hollow", amp: [[0, 0], [0.02, 0.4], [0.39, 0]] }); boing(o, 0.4, 415, 0.2, 0.9); pat(o, r, 0.4, 1, 0.8); walls(o, 0.2); } }, // fiiiuuu, flitsch
  { name: "cheese.shield", seconds: 0.65, lufs: -18.5, make(o, r) { tone(o, { f: [[0, 330], [0.05, 900]], wave: "hollow", rise: 0.001, fall: 0.07, gain: 1.2 }); for (let i = 0; i < 7; i++) wood(o, r, 0.16 + i * 0.055, 1150 + 90 * (i % 2), 0.8 - 0.07 * i); walls(o, 0.2); } }, // plopp, and it chatters away over the ice
];
