import type { WorldSound } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune, type Mood } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

const waves = (m: Mood) => (m.wave ? 1 : 0), some = (n: number, wave = 1) => (m: Mood) => (m.wave >= wave && m.crooks >= n ? 1 : 0);

/** The last place is home: a lazy swing in a kitchen in the evening, 106, so the spin turns once in three of its beats. A child at a small steel piano, somebody who hums at the stove, a mouth organ, and pencils where a band has brushes. */
export const crayon: WorldSound = {
  pack: "world.crayon",
  band: { lead: "tinypiano", bell: "tumbler", brass: "harmonica", low: "harmonica", bass: "bottle", pad: "croon" },
  music: {
    id: "crayon", bpm: 106, key: -1, minor: false, swing: 0.64, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: ["C", "C F", "F G", "C"], tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "A7", "Dm7", "G7", "C", "A7", "Dm7 G7", "C"], tunes: { table: tune("E5 .5 G5 .5 A5 .5 G5 .5 E5 1 C5 1 Db5 .5 E5 .5 G5 .5 E5 .5 A5 2 F5 .5 A5 .5 C6 .5 A5 .5 F5 1 D5 1 B4 .5 D5 .5 F5 .5 D5 .5 G5 2 E5 .5 G5 .5 A5 .5 G5 .5 C6 1 G5 1 E5 .5 G5 .5 Db6 .5 A5 .5 G5 1 E5 1 F5 .5 D5 .5 A5 1 F5 .5 D5 .5 B4 1 C5 1 E5 .5 G5 .5 C6 1 - 1") } }, // a house, a sun, a cat
      { bars: 8, chords: ["F", "C", "D7", "G7", "F", "C", "Dm7 G7", "C"], tunes: { stove: tune("A4 1.5 C5 .5 F5 2 E5 1.5 D5 .5 C5 2 D5 1.5 C5 .5 A4 2 B4 1 D5 1 G4 2 A4 1.5 C5 .5 F5 1 A5 1 G5 1.5 E5 .5 C5 2 D5 1 F5 1 D5 1 B4 1 C5 3 - 1") } }, // somebody hums, and does not know it
      { bars: 8, chords: ["Am", "E7", "Am", "D7", "F", "C", "D7", "G7"], tunes: { look: tune("A4 .5 C5 .5 E5 1.5 - 5.5 C5 .5 E5 .5 A5 1.5 - 5.5 A4 .5 C5 .5 F5 1.5 - 5.5 A4 .5 D5 .5 Gb5 1.5 - 1.5"), nice: tune("- 5 Ab5 .5 B5 .5 D6 .5 B5 .5 Ab5 1 - 5 Gb5 .5 A5 .5 C6 .5 A5 .5 Gb5 1 - 5 G5 .5 C6 .5 E6 .5 C6 .5 G5 1 - 5 F5 .5 G5 .5 B5 .5 D6 .5 B5 1") } }, // look! Oh, how nice
      { bars: 4, chords: ["C", "A7", "D7", "G7"] }, // a breath: only pencils and the bottle
      { bars: 4, rest: true, chords: ["C", "F", "C", "G7"], tunes: { slow: tune("E5 2 G5 2 A5 2 C6 2 G5 2 E5 2 D5 3 - 1") } }, // it gets dark behind the window
    ],
    layers: [
      { inst: "tinypiano", gain: 1.05, lead: true, on: waves, play: sing("hero") }, { inst: "tinypiano", gain: 1, lead: true, play: sing("table") }, { inst: "croon", gain: 1.05, lead: true, play: sing("stove") },
      { inst: "harmonica", gain: 0.85, lead: true, on: waves, play: sing("look") }, { inst: "tinypiano", gain: 0.95, lead: true, on: waves, play: sing("nice") }, { inst: "tumbler", gain: 0.9, rest: true, play: sing("slow") },
      { inst: "sketch", gain: 0.9, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...4...")(b) : drum("6.576.57", "6.576.56")(b)) },
      { inst: "bottle", gain: 0.9, play: ground("0..05..5", 0.7) },
      { inst: "croon", gain: 0.42, on: waves, play: (b) => (b.phrase.tunes?.stove ? [] : stab("6...", [64, 67], 3.6)(b)) },
      { inst: "pageflick", gain: 0.85, drum: true, on: some(2), play: drum("..7...7.", "..7...7.", "..7...7.", "..7..577") },
      { inst: "tinypiano", gain: 0.42, on: some(3), play: (b) => (b.phrase.tunes?.stove ? figure("0.12.1.2", 72, 0.4)(b) : figure("...1...1", 67, 0.3)(b)) },
      { inst: "tabletop", gain: 0.8, drum: true, on: some(3, 2), play: drum("8..58...", "8..58.5.") },
      { inst: "potlid", gain: 0.6, drum: true, on: some(4, 2), play: drum(".5.5.5.5", ".5.5.555") },
      { inst: "harmonica", gain: 0.4, on: some(4, 3), play: stab("...7..5.", [59, 64, 67], 0.35) }, { inst: "tumbler", gain: 0.36, on: some(4, 3), play: figure("..2...1.", 84, 0.4) },
      { inst: "harmonica", gain: 0.48, on: (m) => m.danger, play: figure("0...a...", 50, 0.6) }, // who is at the door?
    ],
  },
  air(d) { d.bed("kitchen", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("eraser.bounce", "reward", { from: e.pos }); d.notes("tumbler", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    return false;
  },
};
