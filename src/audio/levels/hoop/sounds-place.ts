/** The street court: rubber on asphalt, a fence of wire, a hubcap that somebody lost, voices from the stairs. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, voice, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** A basketball on the ground: the skin, and the air in it that sings for a moment. */
export function ball(o: Buf, r: Rng, at: number, gain = 1, f = 330) { pat(o, r, at, 1, 0.8 * gain); tone(o, { at, f: [[0, f * 1.5], [0.03, f], [0.2, f * 0.94]], wave: "hollow", rise: 0.001, fall: 0.17, gain: 0.8 * gain }); ring(o, f * 2.9, [[1, 0.14 * gain, 0.12], [1.9, 0.06 * gain, 0.06]], 1, at); }
/** A sole that stops: ieek. */
export const sole = (o: Buf, r: Rng, at: number, a: number, b: number, len = 0.09, gain = 1) => { tone(o, { at, f: [[0, a], [len, b]], wave: "hollow", vib: [70, 0.05], amp: [[0, 0], [0.008, 0.5 * gain], [len * 0.7, 0.4 * gain], [len, 0]] }); hiss(o, r, { at, f: [[0, a * 1.6], [len, b * 1.6]], q: 2, amp: [[0, 0], [0.006, 0.4 * gain], [len, 0]] }); };
/** Wire that is shaken. */
export const wire = (o: Buf, r: Rng, at: number, len: number, gain = 1) => { const n = Math.round(len * 45); for (let i = 0; i < n; i++) ring(o, between(r, 1500, 4300), [[1, 0.3, between(r, 0.03, 0.09)], [1.7, 0.15, 0.03]], gain * between(r, 0.3, 1) * (1 - (0.8 * i) / n), at + len * ((i + r()) / n)); };
/** Three strings of a net, or a whole net: swisch. */
export const swish = (o: Buf, r: Rng, at: number, gain = 1) => { hiss(o, r, { at, f: [[0, 3600], [0.1, 2100], [0.26, 1500]], q: 0.8, amp: [[0, 0], [0.02, gain], [0.09, 0.6 * gain], [0.26, 0]] }); for (let i = 0; i < 7; i++) hiss(o, r, { at: at + i * 0.028, f: between(r, 1300, 2600), q: 2, rise: 0.001, fall: 0.03, gain: 0.5 * gain }); };

const bouncebass = (m: number) => note("bouncebass", m, 0.65, -21.5, (o, r) => { // round, with a bend in the knee
  const f = hz(m); tone(o, { f: [[0, f * 0.96], [0.03, f]], wave: "saw", amp: [[0, 0], [0.006, 1], [0.22, 0.7], [0.55, 0]] }); tone(o, { f: f * 2, wave: "hollow", amp: [[0, 0], [0.006, 0.5], [0.45, 0]] }); drive(o, 2.2); filter(o, "low", [[0, 700], [0.05, 2600], [0.2, 1100], [0.55, 700]], 2.2); filter(o, "band", 650, 0.8, 0.5, 1); hiss(o, r, { f: 1500, q: 1, rise: 0.0006, fall: 0.012, gain: 0.2 }); });
const wahguitar = (m: number) => note("wahguitar", m, 0.8, -22.5, (o, r) => { // waka
  const f = hz(m); pluck(o, r, f, 0.6, 0.991); level(o); tone(o, { f, wave: "saw", amp: [[0, 0], [0.004, 0.5], [0.3, 0.35], [0.65, 0]] }); drive(o, 1.8); filter(o, "band", [[0, 700 + f * 0.4], [0.07, 2100 + f], [0.25, 1000 + f * 0.6], [0.7, 700 + f * 0.4]], 2, 0.3, 1.1); room(o, 0.16, 0.6, 4600, 1); });
export const stoophorn = (m: number) => note("stoophorn", m, 0.85, -21, (o, r) => { // two friends on the stairs, one trumpet has a bump
  const f = hz(m); section(o, r, m, 2); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 4000 + f], [0.15, 2500 + f], [0.7, 1100 + f]], 1); filter(o, "band", 1300, 1, 0.6, 0.6); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.025, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.01 ? t / 0.01 : t < 0.3 ? 1 - 0.4 * (t / 0.3) : Math.max(0, 0.6 * (1 - (t - 0.3) / 0.38)); } room(o, 0.2, 0.7, 4400, 1.1); });
export const hubcap = (m: number) => note("hubcap", m, 0.95, -23, (o, r) => { // it still knows all roads
  const f = hz(m); ring(o, f, [[1, 0.9, 0.7], [2.41, 0.35, 0.3], [3.93, 0.25, 0.16], [6.1, 0.12, 0.07]]); hiss(o, r, { f: 3900, q: 1, rise: 0.0004, fall: 0.012, gain: 0.3 }); room(o, 0.22, 0.8, 5600, 1.1); });
const stoopchoir = (m: number) => note("stoopchoir", m, 1.3, -23, (o, r) => { // doo
  const f = hz(m); for (const [d, s, at] of [[1, 1.02, 0], [1.005, 0.92, 0.008], [0.996, 1.14, 0.014]] as const) voice(o, r, { at, f: [[0, f * d * 0.97], [0.04, f * d], [1.1, f * d]], amp: [[0, 0], [0.02, 0.9], [0.3, 1], [0.8, 0.6], [1.1, 0]], say: [[0, "u"], [0.12, "o"], [1, "u"]], size: s, breath: 0.08, vib: [5 + d, 0.007], gain: 0.5 }); tone(o, { f, amp: [[0, 0], [0.02, 0.4], [0.7, 0.3], [1.05, 0]], gain: 0.5 }); room(o, 0.24, 0.9, 4200, 1.3); });

export const placeSounds: Recipe[] = [
  bouncebass(45), bouncebass(57), wahguitar(64), wahguitar(76), wahguitar(86), stoophorn(55), stoophorn(67), stoophorn(79), hubcap(77), hubcap(88), stoopchoir(62), stoopchoir(74),
  { name: "dribble", seconds: 0.3, lufs: -21.5, takes: 2, make(o, r, n) { ball(o, r, 0, 1, 300 + 14 * n); drive(o, 1.7); walls(o, 0.16); } }, // pomm
  { name: "handclap", seconds: 0.3, lufs: -23.5, takes: 3, make(o, r, n) { for (let i = 0; i < 4; i++) hiss(o, r, { at: i * 0.009 + 0.002 * n * i, f: between(r, 1100, 1900), q: 1.5, rise: 0.0005, fall: i === 3 ? 0.09 : 0.012, gain: 0.7 + 0.1 * i }); walls(o, 0.3); } },
  { name: "soles", seconds: 0.13, lufs: -27.5, takes: 3, make(o, r, n) { sole(o, r, 0, 1700 + 260 * n, 2100 + 200 * n, 0.05); hiss(o, r, { f: 3800, q: 0.9, rise: 0.0005, fall: 0.03, gain: 0.8 }); } }, // iek
  // The air: a warm street, a train on a bridge, pigeons, somebody practises two blocks away, an ice cream van that has no tune left.
  { name: "court", seconds: 8.4, lufs: -40.5, loop: true, make(o, r) {
    hiss(o, r, { f: [[0, 500], [4, 700], [8.4, 500]], q: 0.5, rise: 0.001, hold: 9, gain: 0.14 }); for (const [t, g] of [[0.6, 0.12], [1.15, 0.12], [1.7, 0.1], [2.1, 0.07], [2.4, 0.05]] as const) ball(o, r, t, g, 360); for (let i = 0; i < 12; i++) for (const k of [0, 0.11]) hiss(o, r, { at: 3.4 + i * 0.3 + k, f: 620, q: 1.2, rise: 0.004, fall: 0.05, gain: 0.12 * Math.sin((Math.PI * (i + 1)) / 13) });
    for (const [t, f] of [[5.4, 420], [5.75, 390], [6.9, 430]] as const) voice(o, r, { at: t, f: [[0, f * 0.9], [0.1, f], [0.26, f * 0.8]], amp: [[0, 0], [0.05, 0.07], [0.26, 0]], say: [[0, "u"], [0.26, "u"]], size: 1.2, vib: [24, 0.05] }); return loop(o, 8); } },
  { name: "fence.bounce", seconds: 0.85, lufs: -17, takes: 2, make(o, r, n) { pat(o, r, 0, 1.5, 1.3); boing(o, 0.004, 290 + 25 * n, 0.45, 1); wire(o, r, 0.004, 0.55, 0.9); tin(o, r, 0.01, 600 + 30 * n, 0.4, 1); drive(o, 1.6); walls(o, 0.18); } }, // tschrrring: the wire throws everybody back
  // ------------------------------------------------ the blue balls, in the waves and at the boss
  { name: "ball.throw", seconds: 0.5, lufs: -19.5, make(o, r) { ball(o, r, 0, 0.9, 370); whoosh(o, r, 0.01, 0.34, 600, 2100, 1, 0.6); boing(o, 0.004, 392, 0.14, 0.6); drive(o, 1.5); walls(o, 0.16); } },
  { name: "ball.bonk", seconds: 0.5, lufs: -17, make(o, r) { ball(o, r, 0, 1.5, 340); pat(o, r, 0, 1.4, 0.9); boing(o, 0.004, 330, 0.3, 1); ring(o, 1240, [[1, 0.3, 0.12], [2.3, 0.12, 0.06]], 1, 0.001); drive(o, 1.7); walls(o, 0.18); } }, // bonk, on a head
  { name: "ball.pop", seconds: 0.4, lufs: -21.5, make(o, r) { ball(o, r, 0, 0.9, 392); boing(o, 0.004, 440, 0.16, 0.6); walls(o, 0.18); } }, // bop, here is another one
  { name: "ball.taps", seconds: 0.2, lufs: -26, takes: 2, make(o, r, n) { ball(o, r, 0, 1, 400 + 20 * n); walls(o, 0.16); } }, // beside the hero, all the time
];
