import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The block town on the play mat: each tune is built like a tower, one block on the other, and in the end somebody pushes it over. Bars of painted wood, a toy flute, a box with one string, marbles. 106, with a small hop. */
export const world: WorldSound = {
  pack: "world.blocks",
  band: { lead: "lacquerbars", bell: "beadbell", brass: "parcelhorn", low: "parcelhorn", bass: "boxbass", pad: "squeezebox" },
  music: {
    id: "blocks", bpm: 106, key: 0, minor: false, swing: 0.58, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "C", "G", "G", "Am", "F", "G7", "C"], tunes: { build: tune("C5 1 E5 1 C5 1 E5 1 G5 1 E5 1 C5 2 D5 1 G5 1 D5 1 G5 1 B5 1 G5 1 D5 2 E5 .5 A5 .5 C6 1 A5 1 E5 1 F5 .5 A5 .5 C6 1 F6 1 C6 1 D6 .5 B5 .5 G5 .5 F5 .5 D5 .5 B4 .5 G4 1 C5 1 C6 1 - 2") } }, // one block, two blocks, three. Oh
      { bars: 8, chords: ["F", "C", "G", "Am", "F", "C", "D7", "G"], tunes: { town: tune("A5 1.5 F5 .5 C5 1 F5 1 G5 1.5 E5 .5 C5 2 B4 1 D5 1 G5 1 D5 1 C5 1 E5 1 A5 2 C6 1.5 A5 .5 F5 1 A5 1 G5 1 C6 1 E6 1 C6 1 Gb5 1 A5 1 D6 1 C6 1 B5 1 G5 1 D5 1 - 1") } }, // through the streets, with a wooden car
      { bars: 4, chords: ["Am", "Dm", "G7", "C"], tunes: { trucks: tune("A5 .5 E5 .5 C5 .5 E5 .5 A5 1 C6 1 D6 .5 A5 .5 F5 .5 A5 .5 D6 1 F5 1 G5 .5 B5 .5 D6 .5 B5 .5 F5 1 D5 1 E5 .5 G5 .5 C6 .5 G5 .5 E5 1 - 1") } }, // more wood!
      { bars: 4, chords: ["C", "F", "G", "C"] }, // a breath: string and marbles
      { bars: 4, rest: true, chords: ["C", "Am", "F", "G"], tunes: { hold: tune("G5 .5 - 1.5 C6 .5 - 1.5 A5 .5 - 1.5 E5 .5 - 1.5 F5 .5 - 1.5 C6 .5 - 1.5 D5 .5 - 1.5 G5 .5 - 1.5") } }, // hold your breath, it leans
    ],
    layers: [
      { inst: "parcelhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "lacquerbars", gain: 1, lead: true, play: sing("build") }, { inst: "toyflute", gain: 0.95, lead: true, play: sing("town") }, { inst: ["lacquerbars", "parcelhorn"], gain: 0.95, lead: true, on: waves, play: sing("trucks") }, { inst: "beadbell", gain: 0.9, rest: true, play: sing("hold") },
      { inst: "beadbell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "boxbass", gain: 1, play: (b) => ground(b.n % 2 ? "0...5.5." : "0...8...", 0.45)(b) }, { inst: "marbles", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("....5...")(b) : drum("..5...5.", "..5.4.5.")(b)) },
      { inst: "blockclack", gain: 0.8, drum: true, on: waves, play: drum("7.5.7.55", "7.5.7577") }, { inst: "cupdrum", gain: 0.85, drum: true, on: some(2), play: drum("8..5..7.", "8..5.77.") },
      { inst: "squeezebox", gain: 0.4, on: some(2), play: stab("..6...6.", [60, 64, 67], 0.3) },
      { inst: "parcelhorn", gain: 0.38, on: some(3, 2), play: stab("6...6.6.", [55, 60, 64], 0.2) }, { inst: "marbles", gain: 0.55, drum: true, on: some(3, 2), play: drum("4.4.4.4.") },
      { inst: "beadbell", gain: 0.36, on: some(4, 3), play: figure("0.1.2.3.", 81, 0.25) }, { inst: "blockclack", gain: 0.5, drum: true, on: some(4, 3), play: drum(".4.4.4.4") },
      { inst: "boxbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // it leans to your side
    ],
  },
  air(d) { d.bed("blocks", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && e.stage === 0) {
      if (e.what === "tick" || e.what === "rise") d.say("blockclack", "action", { from: e.pos, rate: e.what === "rise" ? 1.25 : 1 });
      else if (e.what === "topple" || e.what === "caught") {
        d.say("mat.bounce", e.what === "caught" ? "reward" : "action", { from: e.pos, gain: 0.72 });
        if (e.what === "caught") d.say("marbles", "reward", { from: e.pos, delay: 0.15 });
      }
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("mat.bounce", "reward", { from: e.pos }); d.notes("beadbell", [72, 79, 84], 0.05, { gain: 0.8 }); return true;
  },
};
