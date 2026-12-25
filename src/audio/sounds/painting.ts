/** The painted town at blue hour: a lane at night, a fountain, lanterns, and the ghost who lives in the picture. */
import { between, drive, filter, hiss, hz, loop, ring, room, samples, tone, voice, walls } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { pat, plop, squelch, whoosh } from "./clay.ts";
import { ghostThroats } from "./throats.ts";

export const paintingSounds: Recipe[] = [
  { name: "night", seconds: 4.6, lufs: -38, loop: true, make(o, r) { // a slow draft between houses, and two crickets of oil paint far away
    hiss(o, r, { f: [[0, 420], [1.6, 620], [3, 380], [4.6, 500]], q: 1.1, rise: 0.001, hold: 9, gain: 0.7 }); hiss(o, r, { f: 1500, q: 0.7, rise: 0.001, hold: 9, gain: 0.1 });
    const x = loop(o, 4);
    for (const [f, start, step, n] of [[3150, 0.3, 0.052, 5], [3150, 1.5, 0.052, 5], [2780, 2.2, 0.061, 4], [3150, 2.9, 0.052, 5]] as const) for (let i = 0; i < n; i++) tone(x, { at: start + i * step, f, amp: [[0, 0], [0.012, 0.11], [0.034, 0]] });
    return x; } },
  { name: "fountain", seconds: 2.9, lufs: -30, loop: true, make(o, r) {
    hiss(o, r, { f: 1500, q: 0.6, rise: 0.001, hold: 9, gain: 0.16 });
    for (let t = 0; t < 2.88; t += between(r, 0.012, 0.045)) { const f = 520 * 5 ** r(), d = 0.02 + 14 / f; tone(o, { at: t, f: [[0, f], [d, f * between(r, 1.15, 1.7)]], rise: 0.0015, fall: d * 1.6, gain: between(r, 0.12, 0.5) * (520 / f) ** 0.4 }); }
    return loop(o, 2.6); } },
  { name: "lanternOn", seconds: 1.1, lufs: -17, takes: 2, make(o, r, n) { // struck, caught, and warm
    ring(o, 1480 + 60 * n, [[1, 0.7, 0.12], [1.51, 0.6, 0.1], [2.7, 0.4, 0.07]]); pat(o, r, 0, 0.6, 0.6);
    hiss(o, r, { at: 0.07, f: [[0, 380], [0.12, 1100], [0.5, 500]], q: 0.8, amp: [[0, 0], [0.07, 1.4], [0.2, 0.6], [0.6, 0]] }); tone(o, { at: 0.08, f: [[0, 280], [0.14, 460], [0.4, 390]], amp: [[0, 0], [0.06, 0.6], [0.45, 0]], drive: 1.6 }); room(o, 0.15, 0.7, 4200); } },
  { name: "lanternCall", seconds: 0.6, lufs: -21, takes: 2, make(o, r, n) { // two strokes of a flint and a drop of glass: light me!
    for (const t of [0, 0.13]) hiss(o, r, { at: t, f: [[0, 2600], [0.05, 4200]], q: 1.4, rise: 0.006, fall: 0.05, gain: 0.9 }); tone(o, { at: 0.24, f: 1480 + 60 * n, rise: 0.003, fall: 0.28, gain: 0.6 }); tone(o, { at: 0.24, f: 2220 + 90 * n, rise: 0.003, fall: 0.2, gain: 0.3 }); walls(o, 0.18); } },
  { name: "lanternOff", seconds: 0.7, lufs: -23, takes: 2, make(o, r) { hiss(o, r, { f: [[0, 1700], [0.25, 420]], q: 1.2, rise: 0.02, fall: 0.3, gain: 1 }); tone(o, { at: 0.02, f: [[0, 560], [0.28, 260]], rise: 0.01, fall: 0.28, gain: 0.4 }); walls(o, 0.18); } },
  { name: "lanternLow", seconds: 0.3, lufs: -28, takes: 3, make(o, r) { for (let i = 0; i < 3; i++) hiss(o, r, { at: i * 0.06, f: [[0, 900], [0.05, 500]], q: 1, rise: 0.008, fall: 0.05, gain: 0.8 - 0.2 * i }); } }, // it flickers: almost empty
];

/** A thin wet finger on glass: his instrument. */
const glass = (m: number): Recipe => ({ name: `glass.${m}`, note: m, seconds: 1.7, lufs: -24, make(o, r) { const f = hz(m), amp = [[0, 0], [0.14, 0.8], [0.6, 1], [1.5, 0]] as const; tone(o, { f: [[0, f * 0.97], [0.16, f]], vib: [5.8, 0.013], amp }); tone(o, { f: f * 2.004, vib: [5.8, 0.013], amp, gain: 0.16 }); tone(o, { f: f * 1.004, amp, gain: 0.35 }); hiss(o, r, { f: f * 2, q: 5, amp, gain: 0.12 }); room(o, 0.35, 1.5, 4200, 1.5); } });

export const ghostSounds: Recipe[] = [
  ...ghostThroats, glass(70), glass(81),
  // Three dangers, three shapes. The swoop slides, the boo beats, the breath pulls.
  { name: "warn.swoop", seconds: 1.72, lufs: -14.5, make(o, r) { const f = [[0, 980], [0.45, 560], [1.55, 1650]] as const; tone(o, { f, wave: "hollow", vib: [7, 0.03], amp: [[0, 0], [0.06, 0.85], [0.5, 0.65], [1.5, 0.9], [1.6, 0]] }); tone(o, { f: f.map(([t, v]) => [t, v * 1.06] as const), vib: [7, 0.03], amp: [[0, 0], [0.1, 0.4], [1.5, 0.6], [1.6, 0]] }); hiss(o, r, { f: [[0, 900], [0.45, 600], [1.55, 2600]], q: 1.4, amp: [[0, 0], [0.5, 0.2], [1.5, 1], [1.6, 0]] }); filter(o, "low", 3800); room(o, 0.2, 0.7, 4200, 1.3); } },
  { name: "warn.boo", seconds: 2.1, lufs: -15.5, make(o, r) { // the skin of a big drum, two and two, louder each time
    for (const [i, t] of [0, 0.17, 0.58, 0.75, 1.12, 1.27, 1.56, 1.7].entries()) { const g = 0.4 + i * 0.09; tone(o, { at: t, f: [[0, i % 2 ? 520 : 440], [0.09, i % 2 ? 330 : 280]], rise: 0.002, fall: 0.24, drive: 3, gain: g }); hiss(o, r, { at: t, f: 850, fall: 0.07, gain: g }); }
    tone(o, { f: [[0, 370], [1.95, 523]], wave: "hollow", vib: [9, 0.04], amp: [[0, 0], [1.88, 0.45], [1.98, 0]] }); room(o, 0.2, 0.8, 3000, 1.4); } },
  { name: "warn.inhale", seconds: 2.45, lufs: -15, make(o, r) { // hhhhHHH! up and up, then a hole
    hiss(o, r, { f: [[0, 480], [2.25, 3600]], q: 2.6, amp: [[0, 0], [0.08, 0.95], [0.5, 0.75], [1.3, 0.85], [2.2, 1.4], [2.3, 0]] }); hiss(o, r, { f: [[0, 240], [2.25, 1300]], q: 5, amp: [[0, 0], [0.1, 0.9], [2.2, 1.2], [2.3, 0]] });
    const n = o.length; for (let i = 0; i < n; i++) o[i] *= 0.72 + 0.28 * Math.sin((i / samples(1)) * 2 * Math.PI * (7 + (8 * i) / n)); } },
  { name: "ghost.swoop", seconds: 0.9, lufs: -17, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.85, 420, 2300 + 200 * n, 1.3, 0.3); tone(o, { f: [[0, 1250], [0.8, 520]], vib: [8, 0.03], amp: [[0, 0], [0.06, 0.35], [0.8, 0]] }); room(o, 0.18, 0.6, 4000); } },
  { name: "ghost.boo", seconds: 1.1, lufs: -14, make(o, r) { tone(o, { f: [[0, 520], [0.2, 260]], rise: 0.004, fall: 0.6, drive: 2.6, gain: 0.8 }); hiss(o, r, { f: [[0, 700], [0.5, 2200]], q: 1, rise: 0.01, fall: 0.6, gain: 1 }); voice(o, r, { f: [[0, 300], [0.1, 420], [0.7, 250]], amp: [[0, 0], [0.02, 1.4], [0.5, 1], [0.78, 0]], say: [[0, "m"], [0.05, "u"], [0.7, "u"]], breath: 0.3, rough: 0.25, vib: [7, 0.04] }); room(o, 0.25, 1, 3500, 1.5); } },
  { name: "ghost.blow", seconds: 0.9, lufs: -18, make(o, r) { hiss(o, r, { f: [[0, 2600], [0.8, 700]], q: 1, amp: [[0, 0], [0.04, 1], [0.4, 0.6], [0.85, 0]] }); } },
  { name: "ghost.solid", seconds: 0.8, lufs: -16, takes: 2, make(o, r) { // the draft becomes clay, and one can hear that a kick would count now
    hiss(o, r, { f: [[0, 2600], [0.22, 600]], q: 2, amp: [[0, 0], [0.05, 0.6], [0.24, 0]] }); squelch(o, r, 0.1, 0.24, 300, 1100, 1); pat(o, r, 0.3, 1.2, 1); ring(o, 1046, [[1, 0.3, 0.35], [2.76, 0.15, 0.2]], 1, 0.3); walls(o, 0.18); drive(o, 1.8); } },
  { name: "ghost.thin", seconds: 0.7, lufs: -23, takes: 2, make(o, r) { squelch(o, r, 0, 0.16, 400, 1100, 0.6); hiss(o, r, { at: 0.08, f: [[0, 600], [0.45, 2800]], q: 2, amp: [[0, 0], [0.2, 0.7], [0.5, 0]] }); } },
  { name: "ghost.shrink", seconds: 1.2, lufs: -17, make(o, r) { tone(o, { f: [[0, 420], [0.2, 700], [0.4, 560], [0.6, 980], [0.78, 800], [1, 1500]], vib: [14, 0.04], amp: [[0, 0], [0.05, 0.6], [0.8, 0.5], [1.05, 0]] }); for (let i = 0; i < 9; i++) plop(o, r, i * 0.1, 300 * 1.14 ** i, 0.4); walls(o, 0.18); } },
  { name: "ghost.slip", seconds: 1.3, lufs: -17, make(o, r) { // sshhhlupp between the bars, bar by bar
    for (let i = 0; i < 4; i++) { ring(o, 520 + 70 * i, [[1, 0.5, 0.3], [2.09, 0.5, 0.22], [3.4, 0.3, 0.15]], 0.5, i * 0.13); plop(o, r, i * 0.13 + 0.03, 420 + 60 * i, 0.4); }
    tone(o, { at: 0.1, f: [[0, 400], [0.55, 1500], [0.9, 1150]], vib: [9, 0.05], amp: [[0, 0], [0.3, 0.5], [0.95, 0]] }); whoosh(o, r, 0.2, 0.8, 600, 2600, 0.7, 0.5); room(o, 0.2, 0.7, 4200); } },
];
