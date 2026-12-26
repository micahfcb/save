/** Grumpy Gift: paper outside, cardboard inside, and in there somebody small with a deep opinion. Whatever he says, his paper says too. */
import { between, drive, filter, hiss, hz, loop, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, plop, whoosh, wood } from "../../sounds/clay.ts";
import { note } from "../../sounds/orchestra.ts";
import { bossLines, throat } from "../kit.ts";
import { crumple, jingle, ribbon } from "./sounds-place.ts";

export const grump = throat({ size: 1.06, rough: 0.42, breath: 0.16, vib: [8, 0.03] }, (o, r, l, len, at) => { crumple(o, r, at, len, 0.16 * (l.gain ?? 1), 2800); });
/** Out of a box. */
export const boxed = (o: Buf) => { filter(o, "band", 640, 1, 0.8, 0.5); drive(o, 1.6); walls(o, 0.17); };
const tramp = (o: Buf, r: Rng, at: number, f: number, gain = 1) => { pat(o, r, at, 1.2, gain); wood(o, r, at, f, 0.6 * gain); crumple(o, r, at + 0.01, 0.07, 0.45 * gain); };
/** Paper on a comb: he plays it himself. */
const combkazoo = (m: number) => note("combkazoo", m, 0.85, -21, (o, r) => {
  const f = hz(m); tone(o, { f: [[0, f * 0.9], [0.04, f]], wave: "saw", vib: [6, 0.008], amp: [[0, 0], [0.02, 1], [0.35, 0.8], [0.7, 0]] }); drive(o, 3); filter(o, "band", 1500, 1.4, 0.35, 1); filter(o, "low", 4200, 0.8); hiss(o, r, { f: 3300, q: 1.5, amp: [[0, 0], [0.02, 0.35], [0.5, 0.15], [0.7, 0]] }); room(o, 0.16, 0.6, 4200); });

export const bossSounds: Recipe[] = [
  combkazoo(67), combkazoo(79),
  ...bossLines("grump", grump, 215, { finish: boxed, gap: 0.03, long: [1.05, 1.15],
    laugh: [[1.5, 0.09, "e"], [1.65, 0.09, "e"], [1.8, 0.09, "e"], [2, 0.26, "ea"]], // he-he-he-heaa
    chat: [[[1, 0.2, "um"], [0.9, 0.12, "a"], [1.15, 0.1, "e"], [0.85, 0.32, "oum"]], [[1.3, 0.12, "a"], [1, 0.1, "o"], [1.25, 0.12, "a"], [0.95, 0.1, "o"], [0.75, 0.3, "um"]], [[0.9, 0.34, "mum"], [1.4, 0.12, "e"], [1.1, 0.26, "ea"]]], // I am not a present, I said it twice already
    tada: (o, r) => { tramp(o, r, 0, 300); tramp(o, r, 0.17, 270); grump(o, r, { at: 0.3, f: [[0, 230], [0.12, 330], [0.4, 250], [0.55, 180]], say: "aoum", rough: 0.6 }); } }), // tramp, tramp, HARRUMPH
  // The knot of his ribbon is wound up in four pulls, always tighter, always sooner. Then nothing, and a whistle that falls from above.
  { name: "warn.wrap", seconds: 1.65, lufs: -13.5, make(o, r) { [0, 0.33, 0.6, 0.8].forEach((t, i) => { const f = 480 * 1.2 ** i, l = 0.2 - 0.025 * i; ribbon(o, r, t, l, f, 1); wood(o, r, t + l, f, 0.8); }); tone(o, { at: 1.06, f: [[0, 2100], [0.5, 620]], wave: "hollow", vib: [16, 0.02], amp: [[0, 0], [0.02, 0.8], [0.4, 0.9], [0.52, 0]] }); hiss(o, r, { at: 1.06, f: [[0, 2700], [0.5, 800]], q: 1.4, amp: [[0, 0], [0.03, 0.5], [0.5, 0]] }); drive(o, 1.7); walls(o, 0.1); } },
  // A spring that aims: doing, doing, doing-doing-doing, and bells that shiver.
  { name: "warn.spring", seconds: 1.6, lufs: -13.5, make(o, r) { let t = 0; for (let i = 0; i < 11; i++) { const l = 0.24 * 0.88 ** i, f = 700 * 1.07 ** i; tone(o, { at: t, f: [[0, f], [l * 0.3, f * 1.5], [l * 0.7, f * 0.9], [l, f * 1.25]], wave: "hollow", amp: [[0, 0], [0.004, 1], [l * 0.8, 0.45], [l, 0]] }); ring(o, 2200 * 1.04 ** i, [[1, 0.4, 0.1], [1.5, 0.25, 0.07]], 0.8, t); t += l; } drive(o, 1.7); walls(o, 0.1); } },
  // ------------------------------------------------ endless
  { name: "gift.walk", seconds: 0.62, lufs: -21.5, loop: true, make(o, r) { tramp(o, r, 0.004, 310); tramp(o, r, 0.26, 270, 0.85); return loop(o, 0.52); } },
  { name: "gift.sulk", seconds: 2.3, lufs: -25, loop: true, make(o, r) { grump(o, r, { at: 0.1, f: [[0, 170], [0.25, 200], [0.6, 160]], say: "mum" }); wood(o, r, 0.95, 430, 0.5); wood(o, r, 1.2, 430, 0.5); wood(o, r, 1.45, 430, 0.5); grump(o, r, { at: 1.62, f: [[0, 220], [0.28, 165]], say: "mu", gain: 0.7 }); boxed(o); return loop(o, 2); } }, // hmmm. A foot taps
  // ------------------------------------------------ the boxes
  { name: "box.whistle", seconds: 0.7, lufs: -19.5, make(o, r) { tone(o, { f: [[0, 1100], [0.12, 1900], [0.2, 1500]], amp: [[0, 0], [0.02, 0.9], [0.18, 0.8], [0.21, 0]] }); tone(o, { at: 0.26, f: [[0, 1400], [0.2, 2500], [0.33, 2300]], amp: [[0, 0], [0.02, 0.9], [0.28, 0.9], [0.34, 0]] }); hiss(o, r, { f: 2400, q: 1, amp: [[0, 0], [0.03, 0.2], [0.6, 0]] }); walls(o, 0.25); } }, // fweet-fweeet!
  { name: "box.lands", seconds: 0.5, lufs: -19, takes: 3, make(o, r, n) { pat(o, r, 0, 1.5, 1.1); wood(o, r, 0, 260 + 35 * n, 1); crumple(o, r, 0.01, 0.14, 0.7); hiss(o, r, { at: 0.01, f: [[0, 1800], [0.2, 700]], q: 0.7, rise: 0.003, fall: 0.2, gain: 0.6 }); jingle(o, r, 0.05, 0.3, 3); drive(o, 1.6); walls(o, 0.2); } }, // a present falls into the snow
  { name: "box.shut", seconds: 0.6, lufs: -18.5, make(o, r) { ribbon(o, r, 0, 0.13, 620, 0.5); wood(o, r, 0.17, 240, 1.3); pat(o, r, 0.17, 1.3, 1.1); crumple(o, r, 0.18, 0.12, 0.5); wood(o, r, 0.36, 520, 0.4); wood(o, r, 0.42, 560, 0.3); drive(o, 1.7); walls(o, 0.2); } }, // clap. Now look very closely
  { name: "box.swap", seconds: 1.1, lufs: -20.5, takes: 2, make(o, r, n) { whoosh(o, r, 0, 1, 500, 1500 + 200 * n, 0.8, 0.5); [0, 0.33, 0.66].forEach((t, i) => { wood(o, r, 0.03 + t, 330 * 1.09 ** i, 0.8); pat(o, r, 0.03 + t, 0.9, 0.6); wood(o, r, 0.1 + t, 410 * 1.09 ** i, 0.4); }); crumple(o, r, 0.02, 0.9, 0.3); walls(o, 0.2); } }, // hop, hop, hop, round each other
  { name: "box.over", seconds: 1.2, lufs: -19, make(o, r) { boing(o, 0, 330, 0.3, 0.9); whoosh(o, r, 0.03, 1, 600, 2500, 0.9, 0.45); tone(o, { at: 0.05, f: [[0, 600], [0.45, 1500], [0.95, 560]], vib: [9, 0.02], amp: [[0, 0], [0.1, 0.35], [0.8, 0.3], [0.97, 0]] }); pat(o, r, 1.02, 1.4, 1.2); wood(o, r, 1.02, 270, 0.9); drive(o, 1.5); walls(o, 0.18); } }, // one flies over the other
  { name: "box.house", seconds: 1.45, lufs: -18.5, make(o, r) { wood(o, r, 0, 520, 0.8); boing(o, 0.05, 420, 0.3, 0.9); grump(o, r, { at: 0.12, f: [[0, 330], [0.3, 620], [0.75, 480]], say: "uia", vib: [11, 0.05], gain: 0.9 }); whoosh(o, r, 0.1, 1, 600, 2100, 0.7, 0.5); wood(o, r, 1.12, 420, 0.8); pat(o, r, 1.14, 1.2, 1); wood(o, r, 1.27, 250, 1.2); drive(o, 1.5); walls(o, 0.2); } }, // lid up, hui!, and into the house next door
  { name: "box.ready", seconds: 0.55, lufs: -20, make(o, r) { [0, 0.09, 0.18].forEach((t, i) => { tone(o, { at: t, f: [[0, 430], [0.04, 320]], rise: 0.001, fall: 0.1, gain: 0.5 + 0.25 * i }); hiss(o, r, { at: t, f: 2500, q: 0.6, rise: 0.0005, fall: 0.05, gain: 0.35 + 0.15 * i }); }); pat(o, r, 0.27, 1.5, 1.2); wood(o, r, 0.27, 300, 0.8); jingle(o, r, 0.28, 0.4, 5); drive(o, 1.5); walls(o, 0.2); } }, // tarara-DAM. Everybody stands. And now you
  { name: "box.wrong", seconds: 1.0, lufs: -17.5, make(o, r) { wood(o, r, 0, 330, 0.8); crumple(o, r, 0, 0.12, 0.6); boing(o, 0.02, 230, 0.85, 1.2); tone(o, { at: 0.02, f: [[0, 300], [0.12, 950]], wave: "hollow", rise: 0.003, fall: 0.16, gain: 0.7 }); jingle(o, r, 0.04, 0.5, 6); drive(o, 1.6); walls(o, 0.2); } }, // Jack? No. A spring, with a snowball on top
  { name: "box.peep", seconds: 0.5, lufs: -22, make(o, r) { tone(o, { f: [[0, 700], [0.1, 1000], [0.17, 880]], wave: "hollow", vib: [45, 0.05], amp: [[0, 0], [0.02, 0.6], [0.15, 0.5], [0.18, 0]] }); grump(o, r, { at: 0.2, f: [[0, 300], [0.2, 410]], say: "um" }); boxed(o); } }, // eek. "Hm?"
  { name: "snow.throw", seconds: 0.45, lufs: -18.5, make(o, r) { boing(o, 0, 420, 0.16, 1); whoosh(o, r, 0.01, 0.38, 700, 2600, 1, 0.3); pat(o, r, 0, 0.8, 0.5); walls(o, 0.16); } },
  { name: "snow.lands", seconds: 0.7, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.6, 1.3); hiss(o, r, { f: [[0, 2700], [0.25, 1100]], q: 0.6, rise: 0.0008, fall: 0.26, gain: 1.4 }); for (let i = 0; i < 12; i++) hiss(o, r, { at: 0.08 + 0.035 * i, f: between(r, 2200, 4600), q: 1.4, rise: 0.0005, fall: 0.015, gain: 0.5 - 0.03 * i }); drive(o, 1.7); walls(o, 0.15); } }, // FLUMP, and it trickles
  // ------------------------------------------------ himself
  { name: "gift.leap", seconds: 0.55, lufs: -19.5, make(o, r) { boing(o, 0, 240, 0.34, 1); crumple(o, r, 0, 0.18, 0.7); whoosh(o, r, 0.02, 0.45, 500, 1700, 0.8, 0.5); drive(o, 1.5); walls(o, 0.18); } },
  { name: "gift.land", seconds: 0.75, lufs: -16.5, make(o, r) { pat(o, r, 0, 2, 1.5); wood(o, r, 0, 190, 1.3); crumple(o, r, 0.005, 0.3, 1); hiss(o, r, { f: [[0, 2200], [0.3, 700]], q: 0.6, rise: 0.002, fall: 0.3, gain: 1 }); jingle(o, r, 0.06, 0.4, 6); drive(o, 1.8); walls(o, 0.2); } }, // WUMP
  { name: "gift.rip", seconds: 1.35, lufs: -16, make(o, r) { pat(o, r, 0, 1.8, 1.3); for (let i = 0; i < 16; i++) hiss(o, r, { at: 0.03 + i * 0.024, f: 1200 + 150 * i, q: 0.8, rise: 0.001, fall: 0.03, gain: 1.2 - 0.03 * i }); tone(o, { at: 0.03, f: [[0, 300], [0.36, 1300]], wave: "hollow", amp: [[0, 0], [0.02, 0.5], [0.34, 0.6], [0.4, 0]] }); crumple(o, r, 0.42, 0.75, 0.6, 3000); jingle(o, r, 0.44, 0.8, 9); drive(o, 1.8); walls(o, 0.2); } }, // RRRITSCH, and one layer of paper snows down
  { name: "gift.pat", seconds: 0.4, lufs: -21, takes: 2, make(o, r, n) { wood(o, r, 0, 280 + 30 * n, 1); pat(o, r, 0, 1, 0.9); crumple(o, r, 0.01, 0.12, 0.6); drive(o, 1.5); walls(o, 0.2); } }, // a ball on cardboard
  { name: "gift.full", seconds: 0.8, lufs: -19, make(o, r) { plop(o, r, 0, 260, 1); wood(o, r, 0.02, 480, 0.6); [0.16, 0.27, 0.4, 0.55].forEach((t, i) => wood(o, r, t, 620 - 70 * i, 0.6 - 0.08 * i)); jingle(o, r, 0.1, 0.5, 6); walls(o, 0.2); } }, // only a small box is left, and it wobbles
];
