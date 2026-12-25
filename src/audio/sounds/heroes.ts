/**
 * The bosses as heroes. Each one keeps his own throat, but smaller and brighter: he has said sorry, and now he is having fun.
 * For each: hup, ha, cheer, oof, uhoh (as the two children have), hi (he joins, or it is his turn), his power, and a fanfare by the band of his world.
 */
import { add, between, buf, drive, hiss, level, ring, tone, walls, type Buf, type Rng } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { boing, pat, plop, squelch, tin, whoosh, wood } from "./clay.ts";
import { trumpets, vibes } from "./comic.ts";
import { kazoo, thimble } from "./felt.ts";
import { conch, prism } from "./mosaic.ts";
import { call as snob, nose, smack } from "./octopus.ts";
import { celesta, horn } from "./orchestra.ts";
import { talk as field } from "./pitch.ts";
import { cornet, flutter, glock } from "./popup.ts";
import { glorp, talk as robot } from "./robot.ts";
import { call as wooly, slide, wool } from "./sock.ts";
import { air, call as thin, laugh } from "./throats.ts";
import { musicbox, ratchet, tinhorn } from "./tin.ts";
import { letterB, letterO, letterS } from "./word.ts";

/** Seconds and loudness of the lines, as for the two children. */
const LINES = { hup: [0.3, -26], ha: [0.5, -21], cheer: [0.95, -19], oof: [0.45, -22], uhoh: [0.6, -21], hi: [0.8, -20] } as const;
const lines = (who: string, make: Record<keyof typeof LINES, Recipe["make"]>): Recipe[] => (Object.keys(LINES) as (keyof typeof LINES)[]).map((k) => ({ name: `${who}.${k}`, seconds: LINES[k][0], lufs: LINES[k][1], takes: k === "cheer" ? 2 : 1, make: make[k] }));
/** Finished notes on one tape: [recipe, seconds, level]. */
const tape = (o: Buf, r: Rng, list: readonly (readonly [Recipe, number, number])[]) => { for (const [x, at, gain] of list) { const b = buf(x.seconds); x.make(b, r, 0); add(o, level(b), gain, at); } };
type Player = (midi: number) => Recipe;
/** Ta-ta-ta TAAA, in C: a call of his brass, and a run of bells on top. The director moves it to the key of the moment. */
const fanfare = (who: string, brass: Player, bell: Player): Recipe => ({ name: `${who}.fanfare`, seconds: 1.75, lufs: -17, make(o, r) {
  tape(o, r, [[brass(67), 0, 0.8], [brass(72), 0.15, 0.85], [brass(76), 0.3, 0.9], [brass(64), 0.46, 0.6], [brass(72), 0.46, 0.7], [brass(79), 0.46, 1], ...[84, 88, 91, 96].map((m, i) => [bell(m), 0.5 + 0.075 * i, 0.55] as const)]); drive(o, 1.3); } });
const letter = (m: number) => (m > 80 ? letterS(m) : m > 60 ? letterO(m) : letterB(m));
const letters = (o: Buf, r: Rng, list: readonly (readonly [number, number, number])[]) => tape(o, r, list.map(([m, at, gain]) => [letter(m), at, gain] as const));

export const ghostHero: Recipe[] = [
  ...lines("ghost", {
    hup: (o, r) => thin(o, r, 0, 0.2, [560, 760], "ui", air), ha: (o, r) => thin(o, r, 0, 0.4, [560, 900, 820, 640], "uaa", { ...air, breath: 0.2 }),
    cheer: (o, r, n) => { thin(o, r, 0, 0.42, n ? [700, 620, 940] : [560, 780, 1040], "uuu", { ...air, breath: 0.2 }); laugh(o, r, 0.46, 3, 820, 1.08, 0.12, "ui", air, 0.9); }, // wuuu-hihihi
    oof: (o, r) => thin(o, r, 0, 0.34, [860, 620, 430], "uou", air), uhoh: (o, r) => { thin(o, r, 0, 0.13, [900, 880], "u", air); thin(o, r, 0.2, 0.3, [710, 690, 600], "uu", air); }, hi: (o, r) => { thin(o, r, 0, 0.22, [560, 640], "uu", air); thin(o, r, 0.27, 0.42, [840, 980, 760], "uiu", { ...air, breath: 0.2 }); },
  }),
  { name: "power.ghost.start", seconds: 0.5, lufs: -21, make(o, r) { whoosh(o, r, 0, 0.42, 700, 2500, 1, 0.6); for (let i = 0; i < 5; i++) ring(o, 1250 * 1.17 ** i, [[1, 0.35, 0.16], [2.7, 0.12, 0.06]], 0.6, i * 0.055); } }, // he is glass, and gone
  { name: "power.ghost.land", seconds: 0.85, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.1, 0.8); thin(o, r, 0, 0.6, [520, 700, 640, 420], "uuuu", { ...air, breath: 0.14 }, 1.2); hiss(o, r, { f: [[0, 700], [0.12, 1900], [0.6, 700]], q: 1, amp: [[0, 0], [0.02, 0.9], [0.55, 0]] }); drive(o, 1.7); walls(o, 0.18); } }, // BOOO! But a friendly one
  fanfare("ghost", horn, celesta),
];
export const wordHero: Recipe[] = [
  ...lines("word", {
    hup: (o, r) => letters(o, r, [[55, 0, 1]]), ha: (o, r) => letters(o, r, [[55, 0, 1], [67, 0.09, 1]]), cheer: (o, r, n) => letters(o, r, n ? [[55, 0, 1], [67, 0.12, 0.9], [76, 0.24, 0.9], [84, 0.36, 0.8]] : [[55, 0, 0.8], [64, 0.02, 0.8], [67, 0.3, 0.9], [84, 0.3, 0.7], [59, 0.3, 0.7]]),
    oof: (o, r) => { letters(o, r, [[66, 0, 0.8], [54, 0.07, 1]]); wood(o, r, 0.08, 320, 0.4); }, uhoh: (o, r) => letters(o, r, [[63, 0, 0.9], [59, 0.22, 1]]), hi: (o, r) => letters(o, r, [[55, 0, 1], [64, 0.11, 0.9], [82, 0.22, 0.75], [86, 0.33, 0.75]]), // B, O, S, S: that is his name
  }),
  { name: "power.word.start", seconds: 1.05, lufs: -20.5, make(o, r) { pat(o, r, 0, 1.3, 1); wood(o, r, 0, 240, 0.7); for (let i = 0; i < 9; i++) { const t = 0.1 + i * 0.095; pat(o, r, t, 0.9, 0.6 - 0.045 * i); wood(o, r, t, i % 2 ? 300 : 350, 0.4 - 0.03 * i); } hiss(o, r, { f: 640, q: 1, amp: [[0, 0], [0.05, 0.5], [0.95, 0]] }); drive(o, 1.6); } }, // a heavy letter rolls, over its corners
  { name: "power.word.hit", seconds: 0.55, lufs: -17.5, takes: 2, make(o, r, n) { pat(o, r, 0, 1, 1); for (let i = 0; i < 6; i++) wood(o, r, i ? 0.02 + 0.055 * i + r() * 0.02 : 0, between(r, 620, 1050) + 40 * n, i ? 0.7 - 0.08 * i : 1); drive(o, 1.7); walls(o, 0.2); } }, // ninepins
  { name: "power.word.land", seconds: 0.35, lufs: -23, make(o, r) { plop(o, r, 0, 360, 1); hiss(o, r, { f: [[0, 1700], [0.2, 600]], q: 0.7, rise: 0.001, fall: 0.22, gain: 0.9 }); } },
  fanfare("word", trumpets, vibes),
];
export const pitchHero: Recipe[] = [
  ...lines("pitch", {
    hup: (o, r) => field(o, r, 0.2, [250, 330], "oa", 0.92, 0.2), ha: (o, r) => field(o, r, 0.4, [270, 400, 330], "oaa", 0.92, 0.2), oof: (o, r) => field(o, r, 0.34, [350, 270, 190], "auu", 0.92, 0.2), uhoh: (o, r) => { field(o, r, 0.14, [380, 370], "a", 0.92, 0.2); field(o, r, 0.28, [300, 290, 250], "ou", 0.92, 0.2, 0.21); },
    cheer: (o, r, n) => field(o, r, 0.72, n ? [330, 300, 420, 460, 380] : [260, 420, 440, 430, 340], n ? "oeaaa" : "ooooo", 0.92, 0.2), // gooool!
    hi: (o, r) => { field(o, r, 0.2, [300, 280], "oa", 0.92, 0.2); field(o, r, 0.36, [330, 430, 340], "oaa", 0.92, 0.2, 0.26); },
  }),
  { name: "power.pitch.start", seconds: 0.55, lufs: -20, make(o, r) { flutter(o, r, 0, 0.14, 9, 1300, 2300, 0.7); [0, 0.07, 0.14].forEach((t, i) => { plop(o, r, t, 330 + 60 * i, 1); pat(o, r, t, 0.9, 0.9); whoosh(o, r, t, 0.3, 700, 2100, 0.4, 0.3); }); drive(o, 1.6); walls(o, 0.16); } }, // foomp-foomp-foomp out of the net
  { name: "power.pitch.hit", seconds: 0.35, lufs: -19.5, takes: 3, make(o, r, n) { pat(o, r, 0, 0.9, 1.2); boing(o, 0.005, 420 + 60 * n, 0.24, 0.5); ring(o, 620 + 90 * n, [[1, 0.6, 0.07], [2.3, 0.3, 0.04]]); drive(o, 1.6); walls(o, 0.18); } },
  fanfare("pitch", cornet, glock),
];
export const robotHero: Recipe[] = [
  ...lines("robot", {
    hup: (o, r) => robot(o, r, [{ at: 0, len: 0.11, midi: 67, say: "a" }], 1.12), ha: (o, r) => robot(o, r, [{ at: 0, len: 0.1, midi: 64, say: "a" }, { at: 0.13, len: 0.26, midi: 71, say: "a" }], 1.12), oof: (o, r) => robot(o, r, [{ at: 0, len: 0.3, midi: 67, to: 57, say: "ou" }], 1.12), uhoh: (o, r) => robot(o, r, [{ at: 0, len: 0.13, midi: 68, say: "a" }, { at: 0.21, len: 0.28, midi: 64, say: "ou" }], 1.12),
    cheer: (o, r, n) => robot(o, r, (n ? [64, 67, 71, 76] : [71, 67, 71, 76]).map((midi, i) => ({ at: i * 0.14, len: i > 2 ? 0.36 : 0.11, midi, say: i > 2 ? "aa" : "i" })), 1.12), hi: (o, r) => { robot(o, r, [{ at: 0.1, len: 0.12, midi: 64, say: "a" }, { at: 0.27, len: 0.34, midi: 71, say: "oa" }], 1.12); ratchet(o, r, 0, 0.1, [0.02, 0.02], [1000, 1300], 0.4); },
  }),
  { name: "power.robot.start", seconds: 0.75, lufs: -20.5, make(o, r) { plop(o, r, 0, 300, 1.3); tin(o, r, 0, 760, 0.5, 0.6); pat(o, r, 0, 1, 0.8); tone(o, { at: 0.04, f: [[0, 900], [0.2, 1350], [0.5, 760]], amp: [[0, 0], [0.05, 0.45], [0.4, 0.4], [0.5, 0]], vib: [9, 0.01] }); drive(o, 1.5); } }, // foop, up it goes, and down
  { name: "power.robot.land", seconds: 0.8, lufs: -17.5, make(o, r) { glorp(o, r, 0, 1.5); squelch(o, r, 0.02, 0.34, 380, 1500, 1); [0.12, 0.2, 0.27, 0.36, 0.46].forEach((t, i) => plop(o, r, t, 420 + 70 * i, 0.6 - 0.07 * i)); drive(o, 1.7); walls(o, 0.16); } }, // splosh: porridge for everybody
  fanfare("robot", tinhorn, musicbox),
];
export const sockHero: Recipe[] = [
  ...lines("sock", {
    hup: (o, r) => { wooly(o, r, { f: [[0, 260], [0.17, 350]], say: "uo", size: 1.02, rough: 0.1 }); wool(o); }, ha: (o, r) => { wooly(o, r, { f: [[0, 280], [0.16, 430], [0.38, 340]], say: "uaa", size: 1.02, rough: 0.1 }); wool(o); }, oof: (o, r) => { wooly(o, r, { f: [[0, 370], [0.32, 200]], say: "ou", size: 1.02, rough: 0.1 }); wool(o); }, uhoh: (o, r) => { wooly(o, r, { f: [[0, 380], [0.13, 370]], say: "aa", size: 1.02, rough: 0.1 }); wooly(o, r, { at: 0.21, f: [[0, 300], [0.28, 250]], say: "ou", size: 1.02, rough: 0.1 }); wool(o); },
    cheer: (o, r, n) => { wooly(o, r, { f: [[0, 290], [0.2, 420 + 30 * n]], say: "ua", size: 1.02, rough: 0.1 }); wooly(o, r, { at: 0.24, f: [[0, 400], [0.18, 540 + 30 * n], [0.5, 380]], say: "uaau", size: 1.02, rough: 0.1 }); wool(o); }, // wah-WAAAH
    hi: (o, r) => { wooly(o, r, { f: [[0, 250], [0.14, 330]], say: "oa", size: 1.02, rough: 0.1 }); wooly(o, r, { at: 0.2, f: [[0, 340], [0.12, 440], [0.4, 330]], say: "uoa", size: 1.02, rough: 0.1 }); wool(o); },
  }),
  { name: "power.sock.start", seconds: 0.55, lufs: -20.5, make(o, r) { boing(o, 0, 330, 0.4, 0.8); slide(o, r, 0, 0.28, 420, 1500, 0.9); whoosh(o, r, 0, 0.3, 600, 1900, 0.7, 0.7); pat(o, r, 0, 0.8, 0.7); drive(o, 1.5); } }, // he gets long: fweeep
  { name: "power.sock.hit", seconds: 0.65, lufs: -17.5, make(o, r) { pat(o, r, 0, 1.2, 1.1); plop(o, r, 0, 300, 1.2); slide(o, r, 0.06, 0.26, 1300, 420, 0.7); squelch(o, r, 0.05, 0.12, 320, 900, 0.5); plop(o, r, 0.36, 230, 1.3); drive(o, 1.7); walls(o, 0.16); } }, // hap! And back with him
  fanfare("sock", kazoo, thimble),
];
export const octopusHero: Recipe[] = [
  ...lines("octopus", {
    hup: (o, r) => { snob(o, r, { f: [[0, 380], [0.17, 470]], say: "ea", size: 1.12 }); nose(o); }, ha: (o, r) => { snob(o, r, { f: [[0, 400], [0.15, 580], [0.38, 470]], say: "eaa", size: 1.12 }); nose(o); }, oof: (o, r) => { snob(o, r, { f: [[0, 520], [0.32, 280]], say: "ou", size: 1.12 }); nose(o); }, uhoh: (o, r) => { snob(o, r, { f: [[0, 520], [0.13, 505]], say: "aa", size: 1.12 }); snob(o, r, { at: 0.21, f: [[0, 410], [0.28, 340]], say: "ou", size: 1.12 }); nose(o); },
    cheer: (o, r, n) => { snob(o, r, { f: [[0, 420], [0.12, 460]], say: "ia", size: 1.12 }); snob(o, r, { at: 0.17, f: [[0, 500 + 30 * n], [0.2, 700 + 30 * n], [0.58, 520]], say: "aaaa", size: 1.12, vib: [6, 0.05] }); nose(o); }, // bra-VOOO
    hi: (o, r) => { snob(o, r, { f: [[0, 380], [0.13, 420]], say: "oa", size: 1.12 }); snob(o, r, { at: 0.2, f: [[0, 520], [0.14, 610], [0.42, 460]], say: "aoa", size: 1.12 }); nose(o); },
  }),
  { name: "power.octopus.start", seconds: 0.4, lufs: -21, make(o, r) { [0, 0.04, 0.08, 0.12].forEach((t, i) => { tone(o, { at: t, f: [[0, 480 * 1.16 ** i], [0.05, 980 * 1.16 ** i]], rise: 0.002, fall: 0.08, gain: 0.7 }); whoosh(o, r, t, 0.2, 700, 2000, 0.5, 0.6); }); drive(o, 1.4); } }, // four arms, one after the other, like a fan
  { name: "power.octopus.hit", seconds: 0.4, lufs: -17.5, make(o, r) { [0, 0.035, 0.07, 0.11].forEach((t, i) => { smack(o, r, t, 0.9 - 0.08 * i, 1 - 0.1 * i); ring(o, 520 * 1.2 ** i, [[1, 0.6, 0.08], [2.4, 0.3, 0.04]], 0.8, t); }); drive(o, 1.7); walls(o, 0.18); } }, // bonk-onk-onk-onk
  fanfare("octopus", conch, prism),
];
