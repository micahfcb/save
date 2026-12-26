/** A stage at night: chrome, valves that glow, skins, velvet, and a hall behind it that answers. */
import { between, drive, filter, hiss, hz, level, loop, pluck, ring, room, tone, walls, type Buf, type Rng } from "../../render/dsp.ts";
import type { Recipe } from "../../render/recipe.ts";
import { boing, pat, tin, whoosh, wood } from "../../sounds/clay.ts";
import { note, section } from "../../sounds/orchestra.ts";

/** Too much current: a note, its fifth, and a small box that cannot take it. */
export const amp = (o: Buf, r: Rng, at: number, len: number, a: number, b: number, gain = 1) => { for (const [k, g] of [[1, 0.8], [1.498, 0.6], [2, 0.5], [3, 0.24]] as const) tone(o, { at, f: [[0, a * k], [Math.min(0.06, len * 0.3), b * k], [len, b * k]], wave: "saw", amp: [[0, 0], [0.005, g * gain], [len * 0.7, 0.7 * g * gain], [len, 0]] }); hiss(o, r, { at, f: 1500, q: 1, rise: 0.001, fall: 0.03, gain: 0.4 * gain }); };
/** A microphone hears itself: piiip. */
export const feedback = (o: Buf, at: number, len: number, a: number, b: number, gain = 1) => tone(o, { at, f: [[0, a], [len, b]], vib: [6, 0.008], amp: [[0, 0], [len * 0.4, 0.5 * gain], [len * 0.85, 0.6 * gain], [len, 0]] });
const chromebass = (m: number) => note("chromebass", m, 0.62, -21, (o, r) => { // with a pick, close to the bridge
  const f = hz(m); tone(o, { f: [[0, f * 0.98], [0.02, f]], wave: "saw", amp: [[0, 0], [0.004, 1], [0.3, 0.7], [0.52, 0]] }); tone(o, { f: f * 2, wave: "saw", amp: [[0, 0], [0.004, 0.4], [0.4, 0]] }); drive(o, 2.6); filter(o, "low", [[0, 2600], [0.1, 1400], [0.5, 900]], 1.1); filter(o, "band", 720, 0.8, 0.5, 1); hiss(o, r, { f: 2100, q: 1, rise: 0.0005, fall: 0.01, gain: 0.3 }); walls(o, 0.1); });
const chromeguitar = (m: number) => note("chromeguitar", m, 1.05, -22, (o, r) => { // it grins
  const f = hz(m); pluck(o, r, f, 0.7, 0.993); level(o); tone(o, { f, wave: "saw", vib: [5.4, 0.005], amp: [[0, 0], [0.004, 0.7], [0.5, 0.55], [0.9, 0]] }); tone(o, { f: f * 1.498, wave: "saw", amp: [[0, 0], [0.004, 0.25], [0.6, 0]] }); drive(o, 3); filter(o, "band", 1350, 0.8, 0.35, 1); filter(o, "low", 3600 + f, 0.8); room(o, 0.2, 0.9, 4200, 1.4); });
export const keytooth = (m: number) => note("keytooth", m, 1, -23, (o, r) => { // a piano with all its teeth
  const f = hz(m); ring(o, f, [[1, 0.9, 0.75], [2.002, 0.5, 0.5], [3.01, 0.3, 0.3], [4.03, 0.18, 0.16]]); tone(o, { f: f * 1.003, wave: "saw", amp: [[0, 0], [0.002, 0.3], [0.2, 0.1], [0.6, 0]] }); wood(o, r, 0, 900, 0.2); hiss(o, r, { f: 2800, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.18, 0.8, 5200, 1.3); });
export const spothorn = (m: number) => note("spothorn", m, 0.92, -20.5, (o, r) => { // three in white shoes
  const f = hz(m); section(o, r, m, 3); drive(o, 1.7); filter(o, "low", [[0, 900 + f], [0.03, 3900 + f], [0.2, 2457 + f], [0.72, 1100 + f]], 0.9); filter(o, "band", 1150, 1, 0.62, 0.65); hiss(o, r, { f: f * 2, q: 1.5, rise: 0.002, fall: 0.028, gain: 0.15 }); for (let i = 0; i < o.length; i++) { const t = i / 24000; o[i] *= t < 0.011 ? t / 0.011 : t < 0.3 ? 1 - 0.38 * (t / 0.3) : Math.max(0, 0.62 * (1 - (t - 0.3) / 0.42)); } room(o, 0.24, 1, 4400, 1.6); });
const valveorgan = (m: number) => note("valveorgan", m, 1, -24, (o, r) => { // valves, and a fan in front of them
  const f = hz(m); for (const [k, g] of [[1, 0.8], [2, 0.5], [3, 0.35], [4, 0.2]] as const) tone(o, { f: f * k, vib: [6.6, 0.007], amp: [[0, 0], [0.008, g], [0.6, g * 0.9], [0.85, 0]] }); drive(o, 1.7); hiss(o, r, { f: 2400, q: 1, rise: 0.0005, fall: 0.012, gain: 0.3 }); room(o, 0.18, 0.8, 4200, 1.3); });

export const placeSounds: Recipe[] = [
  chromebass(46), chromebass(58), chromeguitar(57), chromeguitar(69), chromeguitar(80), keytooth(64), keytooth(76), keytooth(88), spothorn(56), spothorn(68), spothorn(80), valveorgan(62), valveorgan(74),
  { name: "kicker", seconds: 0.3, lufs: -21.5, make(o, r) { tone(o, { f: [[0, 520], [0.03, 270], [0.16, 215]], wave: "hollow", rise: 0.001, fall: 0.18, drive: 2.2 }); pat(o, r, 0, 1.3, 0.9); hiss(o, r, { f: 3000, q: 1, rise: 0.0004, fall: 0.008, gain: 0.5 }); drive(o, 1.8); walls(o, 0.12); } }, // BOMP
  { name: "cracker", seconds: 0.36, lufs: -23, takes: 2, make(o, r, n) { hiss(o, r, { f: [[0, 3300], [0.15, 2100]], q: 0.6, rise: 0.0005, fall: 0.16, gain: 1.1 }); tone(o, { f: [[0, 520 + 20 * n], [0.04, 350]], rise: 0.001, fall: 0.08, gain: 0.9 }); tin(o, r, 0.001, 900, 0.15, 0.6); drive(o, 1.5); room(o, 0.16, 0.5, 4600, 1.2); } }, // KA
  { name: "ridecup", seconds: 0.4, lufs: -27, takes: 2, make(o, r, n) { ring(o, 2350 + 90 * n, [[1, 0.4, 0.28], [1.51, 0.3, 0.22], [2.21, 0.2, 0.14]]); hiss(o, r, { f: 5200, q: 0.7, rise: 0.0005, fall: 0.07, gain: 0.6 }); } },
  { name: "rolltom", seconds: 0.34, lufs: -23, takes: 2, make(o, r, n) { tone(o, { f: [[0, 520 - 110 * n], [0.05, 350 - 70 * n], [0.22, 300 - 60 * n]], wave: "hollow", rise: 0.001, fall: 0.24, drive: 1.6 }); pat(o, r, 0, 1, 0.6); walls(o, 0.2); } },
  // ------------------------------------------------ the big box, in the waves and at the boss
  { name: "speaker.click", seconds: 0.5, lufs: -18.5, make(o, r) { pat(o, r, 0, 1.4, 1.1); for (let i = 0; i < 5; i++) wood(o, r, i * 0.035, 520 + 40 * i, 0.8 - 0.08 * i); tin(o, r, 0.2, 520, 0.8, 0.5); pat(o, r, 0.2, 1.5, 1); drive(o, 1.6); walls(o, 0.2); } }, // krrrk-KLACK, a quarter
  { name: "speaker.knock", seconds: 0.3, lufs: -22, make(o, r) { pat(o, r, 0, 1.4, 1.2); wood(o, r, 0, 300, 0.9); tone(o, { f: [[0, 420], [0.05, 290]], wave: "hollow", rise: 0.001, fall: 0.12, gain: 0.8 }); drive(o, 1.6); walls(o, 0.24); } }, // tock: hollow
  { name: "speaker.booms", seconds: 1.0, lufs: -16.5, make(o, r) { pat(o, r, 0, 2.1, 1.7); tone(o, { f: [[0, 520], [0.06, 290], [0.5, 262]], wave: "saw", amp: [[0, 0], [0.004, 1], [0.35, 0.5], [0.6, 0]] }); tone(o, { f: [[0, 780], [0.06, 440], [0.5, 392]], wave: "saw", amp: [[0, 0], [0.004, 0.5], [0.5, 0]] }); whoosh(o, r, 0.01, 0.75, 500, 2000, 1.3, 0.25); drive(o, 2); walls(o, 0.2); } }, // BUMMM: all that stand before it
  // The air: lamps that hum, a hall full of whispers, somebody tests a microphone, a cable crackles.
  { name: "stage", seconds: 8.4, lufs: -40, loop: true, make(o, r) {
    for (const [f, g] of [[196, 0.05], [392, 0.03], [588, 0.02]] as const) tone(o, { f, wave: "saw", amp: [[0, g], [8.4, g]] }); hiss(o, r, { f: [[0, 700], [3.5, 1000], [8.4, 700]], q: 0.6, rise: 0.001, hold: 9, gain: 0.12 }); for (let i = 0; i < 16; i++) hiss(o, r, { at: 0.2 + i * 0.5, f: between(r, 900, 1800), q: 2, rise: 0.04, fall: 0.2, gain: 0.07 }); feedback(o, 2.2, 0.5, 1180, 1240, 0.05); for (const t of [4.8, 5.1]) { pat(o, r, t, 0.7, 0.08); } for (const t of [6.3, 6.38, 6.6]) hiss(o, r, { at: t, f: 3200, q: 1, rise: 0.0005, fall: 0.02, gain: 0.12 }); return loop(o, 8); } },
  { name: "skin.bounce", seconds: 0.75, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1.6, 1.4); tone(o, { f: [[0, 620], [0.05, 330 + 30 * n], [0.4, 270 + 25 * n]], wave: "hollow", rise: 0.001, fall: 0.42, gain: 1.1 }); boing(o, 0.004, 300 + 25 * n, 0.35, 0.8); ring(o, 2300, [[1, 0.2, 0.35], [1.51, 0.12, 0.25]], 1, 0.01); drive(o, 1.7); room(o, 0.16, 0.6, 4200, 1.4); } }, // DOMMM: off the big drum
];
