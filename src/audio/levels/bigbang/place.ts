import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** Before there was anything: a dot, and then everything at once. The tune of the heroes stands in the middle, with strings, brass, a choir and a toy piano, because all of them are here for the last time. 134. */
export const world: WorldSound = {
  pack: "world.bang",
  band: { lead: "dotpiano", bell: "birthbell", brass: "everyhorn", low: "everyhorn", bass: "everybass", pad: "everystrings" },
  music: {
    id: "bang", bpm: 134, key: 0, minor: false, swing: 0.5, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "C", "F", "G", "Am", "F", "G7", "C"], tunes: { first: tune("C5 .5 - .5 C5 .5 - .5 E5 .5 - .5 E5 .5 - .5 G5 .5 G5 .5 C6 .5 C6 .5 E6 1 C6 1 A5 .5 C6 .5 A5 .5 F5 .5 A5 1 C6 1 B5 .5 D6 .5 B5 .5 G5 .5 D6 2 A5 1 C6 1 E6 1 C6 1 F6 1.5 C6 .5 A5 2 D6 .5 B5 .5 G5 .5 B5 .5 D6 1 F6 1 E6 1 C6 1 G5 1 - 1") } }, // one dot, two dots, and then all the stars
      { bars: 8, chords: ["C", "Em", "F", "C", "Dm", "Am", "D7", "G"], tunes: { worlds: tune("E5 1 G5 1 C6 2 B5 1 G5 1 E5 2 A5 1 C6 1 F5 2 G5 1 E5 1 C5 2 F5 1 A5 1 D6 2 C6 1 A5 1 E5 2 Gb5 1 A5 1 C6 1 D6 1 B5 1 G5 1 D5 1 - 1") } }, // each piece flies past once more
      { bars: 4, chords: ["F", "G", "Am", "G"], tunes: { all: tune("F5 .5 A5 .5 C6 .5 A5 .5 F6 1 C6 1 G5 .5 B5 .5 D6 .5 B5 .5 G5 1 D6 1 A5 .5 C6 .5 E6 .5 C6 .5 A5 1 E6 1 D6 1 B5 1 G5 1 - 1") } }, // all together
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: strings and stardust
      { bars: 4, rest: true, chords: ["C", "Am", "F", "G"], tunes: { dot: tune("C6 .5 - 1.5 C6 .5 - 1.5 E6 .5 - 1.5 C6 .5 - 1.5 A5 .5 - 1.5 C6 .5 - 1.5 D6 .5 - 1.5 G5 .5 - 1.5") } }, // pip. Pip. Pip
    ],
    layers: [
      { inst: ["everyhorn", "everystrings"], gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "dotpiano", gain: 1, lead: true, play: sing("first") }, { inst: "everychoir", gain: 1, lead: true, play: sing("worlds") }, { inst: ["everystrings", "everyhorn"], gain: 0.95, lead: true, on: waves, play: sing("all") }, { inst: "dotpiano", gain: 0.85, rest: true, play: sing("dot") },
      { inst: "birthbell", gain: 0.36, play: (b) => (b.mood.wave ? [] : drops(0.2, 86, 7)(b)) },
      { inst: "everybass", gain: 1, play: (b) => ground(b.n % 2 ? "0.0.5.5." : "0.0.8.5.", 0.35)(b) }, { inst: "everydust", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("..5...5.")(b) : drum("6.5.6.5.")(b)) },
      { inst: "everydrum", gain: 0.85, drum: true, on: waves, play: drum("8...7...", "8...7.6.") }, { inst: "everysnare", gain: 0.75, drum: true, on: some(2), play: drum("..7...7.", "..7..577") },
      { inst: "everystrings", gain: 0.36, on: some(2), play: stab("5.5.5.5.", [60, 64, 67], 0.2) },
      { inst: "everyhorn", gain: 0.36, on: some(3, 2), play: stab("7..6..6.", [55, 60, 64], 0.2) }, { inst: "pippip", gain: 0.6, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "birthbell", gain: 0.36, on: some(4, 3), play: figure("01210121", 81, 0.2) }, { inst: "everysnare", gain: 0.42, drum: true, on: some(4, 3), play: drum("4444444444444444") },
      { inst: "everybass", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the white grows thin
    ],
  },
  air(d) { d.bed("bang", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // the seeds on the white floor
      if (e.what === "seed") d.say("seed.swells", "action", { from: e.pos });
      else if (e.what === "pop") { d.say("seed.pops", "reward", { from: e.pos }); d.notes("birthbell", [76, 79, 84], 0.06, { gain: 0.8, delay: 0.1 }); }
      else if (e.what === "tumble" && d.seldom("seed.tumbles", 0.05)) d.say("seed.tumbles", "action", { from: e.pos, delay: 0.1 });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("piece.bounce", "reward", { from: e.pos }); d.notes("birthbell", [72, 79, 84], 0.05, { gain: 0.8 }); return true;
  },
};
