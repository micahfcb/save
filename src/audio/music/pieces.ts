import { HERO_SLOW, HERO_SLOW_CHORDS } from "./motif.ts";
import { drops, drum, figure, ground, hold, sing, tune, type Score } from "./score.ts";

/** The pieces that belong to the whole game. Worlds and bosses bring their own. */

/** A small room with pictures at night. Somebody hums in the workshop next door. Half of it is silence. */
export const museum: Score = {
  id: "museum", bpm: 86, key: -4, minor: false, opening: [0, 1, 2, 3],
  phrases: [
    { bars: 4, chords: ["C", "D", "Em G", "C"], tunes: { lead: tune("- .5 E5 .5 G5 .5 C6 1.5 B5 1 A5 .5 Gb5 .5 A5 .5 D6 1.5 - 1 B5 .5 G5 .5 E5 1 G5 1.5 D5 .5 E5 2 - 2"), dots: tune("- 14 G5 .5 C6 .5 - 1") } },
    { bars: 4, chords: ["C", "C", "Am", "F G"], tunes: { dots: tune("E5 .5 - 1 G5 .5 - 2 E5 .5 - 1 C5 .5 - 2 C5 .5 - 1 E5 .5 - 2 A5 .5 - 1.5 B5 .5 - 1.5") } },
    { bars: 4, chords: HERO_SLOW_CHORDS, tunes: { lead: HERO_SLOW } },
    { bars: 4, chords: ["Am", "D", "F", "G"], tunes: { dots: tune("- 2 E5 .5 A5 .5 C6 1 - 2 Gb5 .5 A5 .5 D6 1 - 2 F5 .5 A5 .5 C6 1 - 4") } },
    { bars: 4, chords: ["F", "Em", "D", "G"], tunes: { lead: tune("A5 1 C6 .5 A5 .5 F5 2 G5 1 B5 .5 G5 .5 E5 2 Gb5 1 A5 .5 Gb5 .5 D5 2 G5 3 - 1") } },
    { bars: 2, rest: true, chords: ["C"] },
  ],
  layers: [
    { inst: "ocarina", gain: 1.1, lead: true, play: sing("lead") },
    { inst: "kalimba", gain: 0.95, play: sing("dots") },
    { inst: "pizz", gain: 0.9, play: (b) => figure(b.phrase.tunes?.lead ? "a..1..0." : "a.....0.", 60, 0.8)(b) },
    { inst: "kalimba", gain: 0.55, on: (m) => (m.rest ? 0 : 1), play: figure("..2.1.2.", 64, 0.8) },
    { inst: "tray", gain: 0.6, drum: true, on: (m) => (m.rest ? 0 : 1), play: drum("..3...2.", "..3...2.", "..3.2.3.") },
    { inst: "pot", gain: 0.5, drum: true, on: (m) => (m.rest ? 0 : 1), play: drum("5.....2.", "5...2...") },
  ],
};

/**
 * The bolt is open. They run out on tiptoe, stop, say sorry (a hole, so that one hears it), and are with us.
 * One bar of 1.8 s that begins 0.3 s after the last slam: beat 1.5 is their "sorry", and the last run leads into what comes next at 2.1 s.
 */
export const release: Score = {
  id: "release", bpm: 133.3, key: 3, minor: false, once: true,
  phrases: [{ bars: 1, chords: ["F C"], tunes: { shy: tune("A4 .25 C5 .25 A4 .25 C5 .25 D5 .25 F5 .25"), lead: tune("- 3 C5 .25 D5 .25 E5 .25 G5 .25") } }],
  layers: [
    { inst: "pizz", gain: 1, lead: true, play: sing("shy") }, { inst: "bass", gain: 0.6, play: ground("0.0.....", 0.4) },
    { inst: "pot", gain: 0.6, drum: true, play: drum("53535.........46") }, { inst: "tray", gain: 0.6, drum: true, play: drum("............3456") },
    { inst: "ocarina", gain: 1, lead: true, play: sing("lead") }, { inst: "bell", gain: 0.6, play: sing("lead", 12) },
  ],
};

/** The whole tale at once, and one big chord. */
export const win: Score = {
  id: "win", bpm: 116, key: 3, minor: false, once: true,
  phrases: [{ bars: 3, chords: ["C G", "C", "C"], tunes: {
    lead: tune("C5 .5 G4 .25 C5 .25 D5 .25 E5 .25 D5 .25 E5 .25 G5 1! A5 .5 B5 .5 C6 4!"), low: tune("E4 1 C4 1 D4 1 F4 .5 G4 .5 E4 4"), high: tune("- 4 C6 .25 E6 .25 G6 .25 C7 .25 - .5 G6 .25 C7 2") } }],
  layers: [
    { inst: "brass", gain: 1.15, lead: true, play: sing("lead") }, { inst: "brass", gain: 0.8, play: sing("low") }, { inst: "bell", gain: 0.9, lead: true, play: sing("high") },
    { inst: "pad", gain: 1.2, play: (b) => (b.n === 1 ? [{ beat: 0, midi: 60, len: 5, vel: 1 }] : []) },
    { inst: "bigPot", gain: 1, drum: true, play: (b) => (b.n === 0 ? [0, 2, 3, 3.5] : b.n === 1 ? [0] : []).map((beat) => ({ beat, midi: 0, len: 1, vel: beat ? 0.7 : 1 })) },
    { inst: "snare", gain: 0.8, drum: true, play: (b) => (b.n === 0 ? [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ beat: 2 + i / 4, midi: 0, len: 1, vel: 0.25 + i * 0.09 })) : []) },
    { inst: "cymbal", gain: 1, drum: true, play: (b) => (b.n === 1 ? [{ beat: 0, midi: 0, len: 1, vel: 1 }] : []) },
  ],
};

/** The spin runs out: round, round, down, and it sits. Short, soft and a little funny. */
export const loss: Score = {
  id: "loss", bpm: 96, key: 3, minor: false, once: true,
  phrases: [{ bars: 2, chords: ["C Fm", "C"], tunes: { lead: tune("A5 .5 G5 .25 E5 .25 G5 .5 E5 .5 F5 .75 Eb5 .25 C5 1 G4 .5 A4 .5 C5 1.5"), plop: tune("- 4 E4 .5 - 1.5 G4 .25 C5 .25") } }],
  layers: [{ inst: "ocarina", gain: 1.2, lead: true, play: sing("lead") }, { inst: "pizz", gain: 1, play: sing("plop") }, { inst: "pizz", gain: 0.8, play: (b) => (b.n ? [] : figure("0.0.a.a.", 60, 0.5)(b)) }, { inst: "pot", gain: 0.8, drum: true, play: drum("5.......", "5.....7.") }],
};

/** After a result: hardly anything, so that a family can talk. */
export const after: Score = {
  id: "after", bpm: 80, key: 3, minor: false,
  phrases: [{ bars: 4, chords: ["C", "F", "C", "G"] }, { bars: 4, chords: ["Am", "F", "C", "G"] }, { bars: 3, chords: ["C"], rest: true }],
  layers: [{ inst: "kalimba", gain: 0.8, play: drops(0.28, 72, 8) }, { inst: "pizz", gain: 0.7, play: figure("a.......", 60, 1) }, { inst: "pad", gain: 0.45, on: () => 1, play: (b) => (b.n % 2 ? [] : hold(false)(b)) }],
};
