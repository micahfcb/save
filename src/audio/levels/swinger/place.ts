import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The playground in autumn: somebody whistles on the way home. A tyre on a rope is the bass, climbing bars are the bells, a chain is the hi-hat, and each beat hangs in the air for a moment before it falls. 141, with a big swing. */
export const world: WorldSound = {
  pack: "world.playground",
  band: { lead: "lipwhistle", bell: "climbbars", brass: "gymhorn", low: "gymhorn", bass: "ropebass", pad: "seesaw" },
  music: {
    id: "playground", bpm: 141, key: 5, minor: false, swing: 0.67, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "Am", "F", "G", "C", "Am", "Dm", "G"], tunes: { home: tune("G5 1.5 E5 .5 G5 .5 A5 .5 G5 1 E5 1 C5 .5 E5 .5 A5 2 A5 1.5 F5 .5 A5 .5 C6 .5 A5 1 G5 .5 A5 .5 B5 .5 A5 .5 G5 1 D5 1 C6 1.5 G5 .5 E5 .5 G5 .5 C6 1 A5 1 E5 .5 C5 .5 E5 2 F5 .5 A5 .5 D6 1 C6 .5 A5 .5 F5 1 G5 1 B4 1 - 2") } }, // hands in the pockets, leaves under the shoes
      { bars: 8, chords: ["C", "G7", "C", "G7", "F", "C", "D7", "G7"], tunes: { swing: tune("C5 .5 E5 .5 G5 .5 C6 .5 E6 1 - 1 D6 .5 B5 .5 G5 .5 F5 .5 D5 1 - 1 E5 .5 G5 .5 C6 .5 E6 .5 G6 1 - 1 F6 .5 D6 .5 B5 .5 G5 .5 D5 1 - 1 F5 .5 A5 .5 C6 .5 A5 .5 F5 1 C5 1 E5 .5 G5 .5 C6 .5 G5 .5 E5 1 C5 1 Gb5 .5 A5 .5 D6 .5 C6 .5 A5 1 Gb5 1 G5 1 D5 1 B4 1 - 1") } }, // up... and back... and higher... and back
      { bars: 4, chords: ["Am", "Em", "F", "G"], tunes: { leaves: tune("C6 1 A5 1 E5 2 B5 1 G5 1 E5 2 A5 1 F5 1 C5 2 D5 1 G5 1 B5 1 - 1") } }, // they fall without any hurry
      { bars: 4, chords: ["C", "Am", "F", "G"] }, // a breath: chain and rope
      { bars: 4, rest: true, chords: ["C", "G", "F", "G"], tunes: { empty: tune("E5 .5 G5 .5 - 2 E5 .5 G5 .5 - 3 D5 .5 G5 .5 - 2 F5 .5 A5 .5 - 3 D5 .5 G5 .5") } }, // an empty swing: iek-ook, iek-ook
    ],
    layers: [
      { inst: "gymhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "lipwhistle", gain: 1, lead: true, play: sing("home") }, { inst: "climbbars", gain: 0.95, lead: true, play: sing("swing") }, { inst: "lipwhistle", gain: 0.95, lead: true, on: waves, play: sing("leaves") }, { inst: "climbbars", gain: 0.85, rest: true, play: sing("empty") },
      { inst: "climbbars", gain: 0.36, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "ropebass", gain: 1, play: (b) => ground(b.n % 2 ? "0.8.5.8." : "0...5.8.", 0.5)(b) }, { inst: "swingchain", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...4...")(b) : drum("6..56..5", "6..56.55")(b)) },
      { inst: "tyredrum", gain: 0.85, drum: true, on: some(2), play: drum("8...7...", "8...7..6") }, { inst: "slidesnare", gain: 0.8, drum: true, on: waves, play: drum("..7...7.", "..7...7.", "..7...7.", "..7..577") },
      { inst: "seesaw", gain: 0.42, on: some(2), play: stab("...6...6", [60, 64, 67], 0.25) },
      { inst: "gymhorn", gain: 0.38, on: some(3, 2), play: stab("..6....6", [55, 60, 64], 0.2) }, { inst: "leafshaker", gain: 0.65, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "climbbars", gain: 0.38, on: some(4, 3), play: (b) => (b.phrase.tunes?.swing ? [] : figure("0.121.21", 81, 0.25)(b)) }, { inst: "tyredrum", gain: 0.5, drum: true, on: some(4, 3), play: drum("..4..44.") },
      { inst: "ropebass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the rope is pulled tight
    ],
  },
  air(d) { d.bed("playground", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // the empty tyre in the waves
      if (e.what === "push") { d.say("tyre.pushed", "reward", { from: e.pos }); d.notes("climbbars", [72, 76, 79], 0.07, { gain: 0.8, delay: 0.05 }); } else if (e.what === "early") d.say("tyre.wobbles", "action", { from: e.pos }); else d.say("tyre.bounce", "reward", { from: e.pos, gain: 0.7 });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("tyre.bounce", "reward", { from: e.pos }); d.notes("climbbars", [72, 76, 84], 0.05, { gain: 0.8 }); return true;
  },
};
