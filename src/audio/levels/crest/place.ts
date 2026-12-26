import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The woven castle: a dance for shawms and a plucked string, over one long note that never ends. Drums with skins of cloth, bells on the shoes. 106, and it hops, because all were stitched in the middle of a step. */
export const world: WorldSound = {
  pack: "world.tapestry",
  band: { lead: "shawm", bell: "cittern", brass: "herald", low: "herald", bass: "threadbass", pad: "bourdon" },
  music: {
    id: "tapestry", bpm: 106, key: 2, minor: true, swing: 0.66, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["Am", "G", "Am", "Em", "Am", "G", "C", "D"], tunes: { dance: tune("A4 1 C5 .5 D5 .5 E5 1 A5 1 G5 1 D5 .5 E5 .5 D5 1 B4 1 C5 .5 D5 .5 E5 .5 Gb5 .5 A5 1 E5 1 G5 .5 E5 .5 B4 .5 D5 .5 E5 2 A5 1 C6 .5 B5 .5 A5 1 E5 1 B5 .5 G5 .5 D5 .5 G5 .5 B5 1 D6 1 C6 .5 B5 .5 G5 .5 E5 .5 G5 1 C5 1 D5 .5 Gb5 .5 A5 1 D5 1 - 1") } }, // heel, toe, and the tassels fly
      { bars: 4, chords: ["C", "F", "G", "C"], tunes: { banner: tune("C5 .5 C5 .5 G5 1 C5 .5 E5 .5 G5 1 A5 .5 A5 .5 C6 1 F5 .5 A5 .5 C6 1 B5 .5 B5 .5 D6 1 G5 .5 B5 .5 D6 1 E6 .5 D6 .5 C6 .5 G5 .5 C6 1 - 1") } }, // up with the flags
      { bars: 8, chords: ["Am", "Em", "C", "G", "Am", "Em", "D", "E"], tunes: { thread: tune("A5 .5 E5 .5 C5 .5 E5 .5 A5 .5 C6 .5 B5 .5 A5 .5 G5 .5 E5 .5 B4 .5 E5 .5 G5 1 B5 1 G5 .5 E5 .5 C5 .5 E5 .5 G5 .5 C6 .5 B5 .5 G5 .5 D6 1 B5 1 G5 1 D5 1 C6 .5 A5 .5 E5 .5 A5 .5 C6 .5 E6 .5 D6 .5 C6 .5 B5 1 G5 1 E5 2 Gb5 .5 A5 .5 D6 .5 A5 .5 Gb5 1 D5 1 E5 1 Ab5 1 B5 1 - 1") } }, // over, under, over, under
      { bars: 4, chords: ["Am", "G", "Am", "Em"] }, // a breath: drum and drone
      { bars: 4, rest: true, chords: ["Am", "G", "Am", "E"], tunes: { needle: tune("E5 .5 A5 .5 - 2 C6 1 - 2 B5 .5 D6 .5 - 1 A5 1 - 2 E6 .5 C6 .5 B5 1 - 3") } }, // somebody mends a hole
    ],
    layers: [
      { inst: "herald", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "shawm", gain: 0.95, lead: true, play: sing("dance") }, { inst: "herald", gain: 1, lead: true, on: waves, play: sing("banner") }, { inst: "cittern", gain: 1.05, lead: true, play: sing("thread") }, { inst: "cittern", gain: 0.95, rest: true, play: sing("needle") },
      { inst: "cittern", gain: 0.42, play: (b) => (b.mood.wave ? [] : drops(0.2, 84, 7)(b)) },
      { inst: "bourdon", gain: 0.55, play: stab("7...6...", [57, 64], 1.8) }, { inst: "tabor", gain: 0.85, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("6.....4.", "6...4.44")(b) : drum("8..55.5.", "8..55.55")(b)) },
      { inst: "threadbass", gain: 1, on: waves, play: ground("0..0..5.", 0.5) }, { inst: "shoebells", gain: 0.65, drum: true, on: some(2), play: drum("..5...5.", "..5...55") },
      { inst: "cittern", gain: 0.42, on: some(2), play: (b) => (b.phrase.tunes?.thread ? [] : stab("6..56.5.", [57, 60, 64], 0.3)(b)) }, { inst: "nakers", gain: 0.75, drum: true, on: some(3, 2), play: drum("5.555.55", "5.555666") },
      { inst: "herald", gain: 0.38, on: some(3, 2), play: stab("......66", [52, 57, 64], 0.2) }, { inst: "shawm", gain: 0.36, on: some(4, 3), play: figure("0.......a.......", 69, 1.6) },
      { inst: "shoebells", gain: 0.45, drum: true, on: some(4, 3), play: drum("4.4.4.4.") },
      { inst: "threadbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the drum of the guard
    ],
  },
  air(d) { d.bed("tapestry", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // in the waves: somebody giggles behind a banner, and somebody pulls the cord
      if (e.what === "giggle") d.say("banner.giggle", "world", { from: e.pos });
      else { d.say("banner.up", "action", { from: e.pos }); if (e.what === "found") d.notes("cittern", [76, 79, 84], 0.06, { gain: 0.9, delay: 0.3 }); else d.notes("cittern", [64, 60], 0.12, { gain: 0.6, delay: 0.45 }); }
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("cloth.bounce", "reward", { from: e.pos }); d.notes("cittern", [72, 76, 81], 0.05, { gain: 0.9 }); return true;
  },
};
