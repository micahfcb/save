import type { WorldSound } from "../../kinds.ts";
import { HERO } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** Bubble Bath: somebody sings in the shower, as loud as only a shower allows, and thinks that nobody listens. A tuba waddles behind, a toothbrush keeps the time, taps drip between the beats. 124 with a limp. */
export const world: WorldSound = {
  pack: "world.bathroom",
  band: { lead: "tenor", bell: "copper", brass: "slidehorn", low: "slidehorn", bass: "tuba", pad: "tenor" },
  music: {
    id: "bathroom", bpm: 124, key: -2, minor: false, swing: 0.64, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: ["C", "C F", "F G", "C"], tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "Am", "Dm", "G7", "C", "E7", "F G", "C"], tunes: { shower: tune("G4 1.5 E5 .5 E5 1.5 C5 .5 A4 1 C5 1 E5 2 F5 1.5 E5 .5 D5 1 A4 1 B4 .5 D5 .5 F5 .5 D5 .5 G4 2 G4 1.5 E5 .5 G5 1.5 E5 .5 B4 1 E5 1 Ab5 2 A5 1 F5 1 D5 1 B4 1 C5 3 - 1") } }, // his song for the shower
      { bars: 8, chords: ["F", "C", "G7", "C", "F", "C", "D7", "G7"], tunes: { waddle: tune("C4 .5 F4 .5 A4 .5 F4 .5 C5 1 - 1 G4 .5 E4 .5 G4 .5 C5 .5 E4 1 - 1 D4 .5 F4 .5 B4 .5 F4 .5 D5 1 - 1 C5 .5 G4 .5 E4 .5 G4 .5 C4 1 - 1 C4 .5 F4 .5 A4 .5 F4 .5 C5 1 - 1 G4 .5 E4 .5 G4 .5 C5 .5 E5 1 - 1 D5 .5 C5 .5 A4 .5 Gb4 .5 D4 1 - 1 G4 1 B4 1 D5 1 - 1"), ducks: tune("- 3 A5 .5 C6 .5 - 3 G5 .5 E5 .5 - 3 B5 .5 D6 .5 - 3 C6 .5 G5 .5 - 3 A5 .5 C6 .5 - 3 G5 .5 C6 .5 - 3 Gb5 .5 A5 .5 - 3 B5 1") } }, // one duck behind the other
      { bars: 4, chords: ["Am", "E7", "F", "G7"], tunes: { steam: tune("C5 1.5 B4 .5 A4 2 Ab4 1.5 B4 .5 E5 2 C5 1.5 A4 .5 F5 2 D5 1.5 F5 .5 B4 2") } }, // steam on the mirror
      { bars: 4, chords: ["C", "A7", "D7", "G7"] }, // a breath: only the brush and the tuba
      { bars: 4, rest: true, chords: ["C", "F", "C", "G7"], tunes: { drops: tune("G5 1 - 1 E5 .5 - 1.5 A5 1 - 2.5 C6 .5 G5 1 - 1.5 E5 .5 - 1 D5 1 - 1 B5 .5 - 1.5") } }, // the tap
    ],
    layers: [
      { inst: "tenor", gain: 1.05, lead: true, on: waves, play: sing("hero") }, { inst: "tenor", gain: 1.05, lead: true, play: sing("shower") }, { inst: "slidehorn", gain: 0.95, lead: true, play: sing("waddle") }, { inst: "bubble", gain: 0.95, lead: true, on: waves, play: sing("ducks") },
      { inst: ["slidehorn", "tenor"], gain: 0.9, lead: true, on: waves, play: sing("steam") }, { inst: "bubble", gain: 0.9, rest: true, play: sing("drops") },
      { inst: "tuba", gain: 0.95, play: ground("0...5...", 0.7) },
      { inst: "toothbrush", gain: 0.9, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("....4.4.")(b) : drum("6.756.75", "6.756.77")(b)) },
      { inst: "tapdrop", gain: 0.8, drum: true, on: waves, play: drum("...6....", ".....5.6", "...6....", ".5.6.5.7") },
      { inst: "slidehorn", gain: 0.42, on: some(2), play: (b) => (b.phrase.tunes?.waddle ? [] : stab("..7...7.", [55, 60, 64], 0.3)(b)) },
      { inst: "tilepat", gain: 0.8, drum: true, on: some(3), play: drum("8...7...", "8..67...", "8...7...", "8..67.66") },
      { inst: "pumpel", gain: 0.75, drum: true, on: some(3, 2), play: drum("..7...7.", "..7...75") },
      { inst: "bubble", gain: 0.5, on: some(4, 2), play: figure(".1.2.3.2", 76, 0.3) },
      { inst: "copper", gain: 0.45, on: some(4, 3), play: figure("2..1..0.", 84, 0.5) }, { inst: "tuba", gain: 0.6, on: some(4, 3), play: ground("...0..0.", 0.3) },
      { inst: "slidehorn", gain: 0.5, on: danger, play: figure("0...a...", 48, 0.7) }, // something rumbles in the pipe
    ],
  },
  air(d) { d.bed("bathroom", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("duck.bounce", "reward", { from: e.pos }); d.notes("copper", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    if (e.type === "propOn") { d.say("chain.pull", "action", { from: e.pos }); d.say("flush", "reward", { from: e.pos, delay: 0.13 }); return true; }
    if (e.type === "propOff") { d.say("cistern.full", "world", { from: e.pos }); return true; }
    return false;
  },
  ready(d) { d.say("chain.call", "action"); },
};
