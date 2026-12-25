/** The word BOSS. The four letters are heavy as print, and each has a throat of its own. */
import { between, drive, hiss, hz, loop, room, samples, tone, voice, walls } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, squelch, tin, whoosh, wood } from "./clay.ts";
import { note } from "./orchestra.ts";

/**
 * They are instruments: they sing in the music and call out in the game, always on a tone of the chord. B barks at the bottom,
 * O is one round vowel, and the two S are twins of teeth and air. All four at once are the word, and a chord.
 */
export const letterB = (m: number) => note("letterB", m, 0.62, -19, (o, r) => { const f = hz(m); pat(o, r, 0, 1.1, 0.8); voice(o, r, { f: [[0, f * 1.12], [0.07, f]], amp: [[0, 0], [0.012, 1.3], [0.16, 1], [0.38, 0.7], [0.52, 0]], say: [[0, "m"], [0.03, "a"], [0.5, "o"]], size: 0.78, rough: 0.12, breath: 0.1, vib: [5, 0.004] }); tone(o, { f, wave: "saw", rise: 0.005, hold: 0.2, fall: 0.3, gain: 0.5 }); drive(o, 2); walls(o, 0.16); });
export const letterO = (m: number) => note("letterO", m, 0.8, -20, (o, r) => { const f = hz(m); voice(o, r, { f: [[0, f * 0.93], [0.08, f]], amp: [[0, 0], [0.05, 0.8], [0.3, 1], [0.5, 0.8], [0.7, 0]], say: [[0, "u"], [0.12, "o"], [0.5, "o"], [0.7, "u"]], size: 1.02, breath: 0.08, vib: [5.2, 0.005] }); tone(o, { f: f * 2, amp: [[0, 0], [0.06, 0.4], [0.7, 0]] }); tone(o, { f: f * 3, amp: [[0, 0], [0.06, 0.2], [0.6, 0]] }); drive(o, 1.4); room(o, 0.18, 0.7, 3500); });
export const letterS = (m: number) => note("letterS", m, 0.6, -21, (o, r) => { const f = hz(m); hiss(o, r, { f: 5000, q: 1.6, amp: [[0, 0], [0.02, 0.5], [0.09, 0.15], [0.3, 0.2], [0.5, 0]] }); voice(o, r, { at: 0.02, f, amp: [[0, 0], [0.03, 1], [0.25, 0.8], [0.46, 0]], say: [[0, "i"], [0.2, "e"], [0.46, "i"]], size: 1.3, breath: 0.2, vib: [6, 0.006] }); tone(o, { f, amp: [[0, 0], [0.04, 0.4], [0.46, 0]] }); walls(o, 0.18); });

export const wordSounds: Recipe[] = [
  letterB(43), letterB(53), letterO(56), letterO(66), letterS(69), letterS(80),
  // ------------------------------------------------ dangers: the rhythm of each one is the way in which it moves
  { name: "warn.stamp", seconds: 1.75, lufs: -14.5, make(o, r) { // four steps up, each letter on its toes, then a hole
    for (const [i, t] of [0, 0.34, 0.68, 1.02].entries()) { const f = 294 * 1.26 ** i; tone(o, { at: t, f: [[0, f * 0.9], [0.08, f]], wave: "saw", amp: [[0, 0], [0.03, 0.9], [0.28, 0.5], [1.42 - t, 0.5], [1.5 - t, 0]], gain: 0.45 }); pat(o, r, t, 1.3, 0.9 + 0.15 * i); wood(o, r, t, 380 + 90 * i, 0.5); }
    drive(o, 1.9); walls(o, 0.16); } },
  { name: "warn.drops", seconds: 1.75, lufs: -14.5, make(o, r) { // ink that hangs and drips: tock, tock, always deeper and always sooner
    let t = 0, f = 1500; while (t < 1.55) { plop(o, r, t, f * 0.5, 1); tone(o, { at: t, f: [[0, f * 1.25], [0.1, f * 0.7]], rise: 0.003, fall: 0.13, gain: 0.7 }); t += 0.27 - 0.13 * (t / 1.6); f *= 0.89; } room(o, 0.2, 0.5, 4500); drive(o, 1.6); } },
  { name: "warn.charge", seconds: 1.55, lufs: -14.5, make(o, r) { // B scrapes his foot three times, then a snort: a bull
    for (const [i, t] of [0, 0.42, 0.84].entries()) { hiss(o, r, { at: t, f: [[0, 500], [0.26, 1300 + 150 * i]], q: 1.6, amp: [[0, 0], [0.18, 1 + 0.2 * i], [0.27, 0]] }); pat(o, r, t + 0.27, 1.1, 1 + 0.15 * i); }
    voice(o, r, { at: 1.14, f: [[0, 150], [0.34, 330]], amp: [[0, 0], [0.1, 1], [0.32, 1.5], [0.36, 0]], say: [[0, "m"], [0.2, "u"], [0.36, "o"]], size: 0.8, rough: 0.7, breath: 0.4 }); drive(o, 2); walls(o, 0.16); } },
  { name: "warn.whip", seconds: 1.55, lufs: -14, make(o, r) { // S pulls back with a rattle like a snake, a short hole, and then the lash
    for (let t = 0; t < 1.16; t += 0.05 - 0.022 * (t / 1.16)) hiss(o, r, { at: t, f: 3300 + 700 * t, q: 1.4, rise: 0.002, fall: 0.026, gain: 0.3 + 0.7 * t });
    tone(o, { f: [[0, 700], [1.16, 1500]], vib: [13, 0.05], amp: [[0, 0], [0.2, 0.2], [1.12, 0.6], [1.18, 0]] }); whoosh(o, r, 1.27, 0.24, 900, 3300, 1.4, 0.8); walls(o, 0.16); } },
  // ------------------------------------------------ together
  { name: "word.land", seconds: 0.45, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1.7, 1.3); wood(o, r, 0.002, 300 + 25 * n, 0.8); hiss(o, r, { f: 1400, q: 0.7, rise: 0.0008, fall: 0.09, gain: 1 }); drive(o, 2); } }, // a ton of print
  { name: "word.stamp", seconds: 1, lufs: -14, make(o, r) { for (const [i, t] of [0, 0.02, 0.045, 0.06].entries()) { pat(o, r, t, 2 - 0.2 * i, 1.2); wood(o, r, t, 260 + 60 * i, 0.7); } hiss(o, r, { f: [[0, 2200], [0.3, 500]], q: 0.7, rise: 0.001, fall: 0.4, gain: 1.4 }); squelch(o, r, 0.06, 0.3, 300, 1200, 0.5); room(o, 0.2, 0.8, 3200, 1.3); drive(o, 2.2); } },
  { name: "word.shake", seconds: 0.95, lufs: -16, make(o, r) { for (let i = 0; i < 9; i++) { plop(o, r, i * 0.05 + r() * 0.02, between(r, 260, 560), 0.9); hiss(o, r, { at: 0.05 + i * 0.05, f: [[0, 2600], [0.08, 900]], q: 0.9, fall: 0.1, gain: 0.5 }); } walls(o, 0.2); drive(o, 1.8); } }, // the ink comes down
  { name: "word.sneeze", seconds: 2.1, lufs: -17, make(o, r) { // a, aa, AAA-tschi, by everybody at once. The nose is the place. At 0.7 s they fly apart, at 1.8 s they are the word again
    for (const [t, f, len] of [[0, 330, 0.15], [0.2, 420, 0.17], [0.42, 540, 0.26]] as const) voice(o, r, { at: t, f: [[0, f * 0.85], [len, f * 1.2]], amp: [[0, 0], [0.04, 0.6], [len * 0.8, 0.8], [len, 0]], say: [[0, "a"], [len, "e"]], size: 1.05, breath: 0.5 });
    hiss(o, r, { at: 0.7, f: [[0, 3600], [0.12, 2600], [0.4, 900]], q: 0.8, amp: [[0, 0], [0.02, 1.7], [0.1, 1], [0.42, 0]] }); voice(o, r, { at: 0.74, f: [[0, 560], [0.35, 300]], amp: [[0, 0], [0.02, 1.4], [0.3, 0]], say: [[0, "i"], [0.35, "u"]], size: 1.05, breath: 0.4 });
    for (let i = 0; i < 4; i++) { boing(o, 0.86 + i * 0.05, 330 * 1.22 ** i, 0.3, 0.3); pat(o, r, 1.62 + i * 0.06, 0.8, 0.8); } walls(o, 0.18); } },
  { name: "word.apart", seconds: 0.9, lufs: -15.5, make(o, r) { for (const [i, f] of [300, 390, 520, 640].entries()) { plop(o, r, i * 0.11, f, 1); pat(o, r, i * 0.11, 0.7, 0.8); boing(o, i * 0.11 + 0.01, f * 0.8, 0.3, 0.35); } walls(o, 0.18); drive(o, 1.6); } }, // four pops
  { name: "word.join", seconds: 0.95, lufs: -17, make(o, r) { whoosh(o, r, 0, 0.5, 500, 2300, 0.8, 0.85); for (let i = 0; i < 4; i++) { squelch(o, r, 0.36 + i * 0.07, 0.07, 350 + 80 * i, 1200, 0.7); pat(o, r, 0.4 + i * 0.07, 0.8 + 0.2 * i, 0.9); } tin(o, r, 0.62, 520, 0.3, 1); walls(o, 0.18); drive(o, 1.6); } }, // and together again, one after the other
  // ------------------------------------------------ on their own
  { name: "word.rush", seconds: 0.7, lufs: -18, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.6, 380, 1700 + 200 * n, 1.2, 0.3); for (let i = 0; i < 6; i++) pat(o, r, 0.03 + i * between(r, 0.075, 0.09), 0.8, 0.5); } },
  { name: "word.crash", seconds: 1, lufs: -14.5, make(o, r) { pat(o, r, 0, 1.9, 1.5); wood(o, r, 0, 240, 1.1); tin(o, r, 0.01, 330, 0.5, 1.5); hiss(o, r, { f: [[0, 2600], [0.2, 700]], q: 0.7, rise: 0.0008, fall: 0.25, gain: 1.5 }); boing(o, 0.05, 210, 0.7, 0.7); for (let i = 0; i < 4; i++) wood(o, r, 0.4 + i * 0.1, 500 - 40 * i, 0.2); walls(o, 0.18); drive(o, 2.2); } }, // his head is in the wall
  { name: "word.belly", seconds: 0.7, lufs: -18, takes: 2, make(o, r, n) { pat(o, r, 0, 1.4, 0.9); boing(o, 0.004, 330 + 30 * n, 0.5, 1.2); squelch(o, r, 0.02, 0.1, 260, 700, 0.5); walls(o, 0.18); drive(o, 1.8); } }, // a kick against the belly of B
  { name: "word.skid", seconds: 0.8, lufs: -19, takes: 2, make(o, r, n) { tone(o, { f: [[0, 1250], [0.25, 980 + 40 * n], [0.6, 720]], wave: "hollow", vib: [23, 0.05], amp: [[0, 0], [0.03, 0.5], [0.35, 0.4], [0.62, 0]] }); hiss(o, r, { f: [[0, 2200], [0.6, 900]], q: 1.2, amp: [[0, 0], [0.03, 0.9], [0.62, 0]] }); pat(o, r, 0.6, 0.8, 0.6); walls(o, 0.16); } }, // rubber on glossy paper
  { name: "word.lash", seconds: 0.45, lufs: -17, takes: 2, make(o, r, n) { whoosh(o, r, 0, 0.2, 900, 3300 + 200 * n, 1, 0.8); hiss(o, r, { at: 0.16, f: 2700, q: 0.8, rise: 0.0005, fall: 0.05, gain: 1.8 }); pat(o, r, 0.16, 0.6, 0.6); walls(o, 0.18); drive(o, 2); } },
  { name: "word.knot", seconds: 0.9, lufs: -16, make(o, r) { for (let i = 0; i < 7; i++) { squelch(o, r, i * 0.07, 0.06, 420 * 1.1 ** i, 1500, 0.7); tone(o, { at: i * 0.07, f: [[0, 520 * 1.13 ** i], [0.06, 640 * 1.13 ** i]], rise: 0.004, fall: 0.07, gain: 0.5 }); } pat(o, r, 0.52, 1, 1); boing(o, 0.53, 420, 0.3, 0.6); walls(o, 0.18); drive(o, 1.6); } }, // round and round, and pulled tight
  { name: "word.sign", seconds: 0.8, lufs: -18, make(o, r) { tin(o, r, 0, 620, 0.7, 1.6); wood(o, r, 0, 480, 0.6); for (let i = 0; i < 5; i++) hiss(o, r, { at: 0.03 + i * i * 0.012, f: 2600, q: 2, rise: 0.001, fall: 0.03, gain: 0.5 }); walls(o, 0.18); drive(o, 2.4); } }, // a lamp in the sign over the jail
  // Not me! A soft bump instead of the slam, and then he shakes his head: down, up, down, between the tones of any chord. No metal and no bars: those belong to the right one.
  ...([["b", 98, 0.78, "o"], ["o", 262, 1.02, "u"], ["s", 440, 1.3, "e"]] as const).map(([id, f, size, vowel]): Recipe => ({ name: `word.no.${id}`, seconds: 0.85, lufs: -18.5, make(o, r) {
    pat(o, r, 0, 1, 0.7); squelch(o, r, 0.01, 0.08, 260, 700, 0.4);
    for (const [t, len, from, to] of [[0.12, 0.11, 1, 0.93], [0.27, 0.12, 1.3, 1.36], [0.43, 0.25, 0.97, 0.72]] as const) {
      if (id === "s") hiss(o, r, { at: t, f: 4300, q: 1.6, rise: 0.006, fall: 0.07, gain: 0.45 });
      voice(o, r, { at: t, f: [[0, f * from], [len, f * to]], amp: [[0, 0], [0.018, 1], [len * 0.75, 0.8], [len, 0]], say: [[0, "m"], [0.035, vowel], [len, "m"]], size, breath: 0.12, rough: id === "b" ? 0.1 : 0 });
    }
    walls(o, 0.16); drive(o, 1.8); } })),
  { name: "word.hop", seconds: 0.7, lufs: -21, takes: 2, make(o, r, n) { squelch(o, r, 0, 0.07, 300, 1100, 0.7); boing(o, 0.03, 250 + 30 * n, 0.4, 0.9); whoosh(o, r, 0.05, 0.45, 500, 1500, 1, 0.4); walls(o, 0.16); drive(o, 1.6); } }, // out of the open door
  { name: "word.rolls", seconds: 1.7, lufs: -27, loop: true, make(o, r) { // a wheel with one flat place
    hiss(o, r, { f: 420, q: 1, rise: 0.001, hold: 9, gain: 1 }); hiss(o, r, { f: 900, q: 1, rise: 0.001, hold: 9, gain: 0.4 }); const x = loop(o, 1.4); for (let i = 0; i < x.length; i++) x[i] *= 0.45 + 0.55 * Math.sin((Math.PI * 4 * i) / x.length) ** 2; for (let i = 0; i < 4; i++) pat(x, r, 0.03 + i * 0.35, 0.8, 0.35); return x; } },
];
