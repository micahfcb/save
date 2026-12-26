import type { WorldSound } from "../../kinds.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The tune of the heroes in rounds of three beats, four bars of it. */
const HERO_THREE = tune("C5 .5 G4 .25 C5 .25 D5 .25 E5 .25 A5 1! G5 .5 E5 .5 C5 .25 E5 .25 F5 .25 G5 .25 C6 1! B5 .5 A5 .5 F5 .25 A5 .25 C6 .5 B5 .5 G5 .25 D5 .25 G5 .5 E5 .25 D5 .25 C5 1! G4 .5 C5 .5 - .5");

/** Inside the clock tower: a waltz of brass, and the wheels are the band. The great wheel has the one, the small ones all that is between. 106, exactly one round for each turn of the hero. */
export const world: WorldSound = {
  pack: "world.clockwork",
  band: { lead: "brassfiddle", bell: "gearbell", brass: "steamhorn", low: "steamhorn", bass: "pendulum", pad: "regulator" },
  music: {
    id: "clockwork", beats: 3, bpm: 106, key: 1, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: ["C", "C F", "F G", "C"], tunes: { hero: HERO_THREE } },
      { bars: 8, chords: ["C", "G7", "C", "F", "C", "Am", "G7", "C"], tunes: { waltz: tune("E5 2 G5 1 F5 1 D5 1 B4 1 E5 2 C6 1 A5 2 F5 1 G5 1 E5 1 C5 1 E5 1 C5 1 A4 1 B4 1 D5 1 F5 1 E5 1 C5 1 - 1") } }, // the hands bow to each other
      { bars: 8, chords: ["Am", "E7", "Am", "E7", "F", "C", "D7", "G7"], tunes: { wheels: tune("A5 .5 C6 .5 A5 .5 E5 .5 C5 .5 E5 .5 Ab5 .5 B5 .5 Ab5 .5 E5 .5 D5 .5 E5 .5 A5 .5 C6 .5 E6 .5 C6 .5 A5 .5 E5 .5 D6 .5 B5 .5 Ab5 .5 E5 .5 B4 1 A5 .5 F5 .5 C5 .5 F5 .5 A5 .5 C6 .5 G5 .5 E5 .5 C5 .5 E5 .5 G5 .5 C6 .5 Gb5 .5 A5 .5 D6 .5 C6 .5 A5 .5 Gb5 .5 G5 1 B4 1 - 1") } }, // a small wheel turns a smaller one
      { bars: 4, chords: ["C", "G", "C", "G"], tunes: { cuckoo: tune("G5 .5 E5 .5 - 2 G5 .5 D5 .5 - 2 C6 .5 G5 .5 - 1 G5 .5 E5 .5 D5 1 B4 1 - 1") } }, // somebody lives behind the small door
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: wheels and pendulum
      { bars: 6, rest: true, chords: ["C", "G"], tunes: { strike: tune("C5 3 - 3 C5 3 - 3 C5 3 - 3") } }, // the tower strikes three
    ],
    layers: [
      { inst: "steamhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "brassfiddle", gain: 1, lead: true, play: sing("waltz") }, { inst: "gearbell", gain: 0.9, lead: true, play: sing("wheels") }, { inst: "cuckoopipe", gain: 1.05, lead: true, play: sing("cuckoo") }, { inst: "gearbell", gain: 1.1, rest: true, play: sing("strike") },
      { inst: "gearbell", gain: 0.36, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "pendulum", gain: 1, play: (b) => ground(b.n % 2 ? "5....." : "0.....", 1)(b) }, { inst: "escapement", gain: 0.75, drum: true, rest: true, play: (b) => drum(b.phrase.rest ? "6.3.4.3.4.3." : "7.4.5.4.5.4.")(b) },
      { inst: "regulator", gain: 0.42, on: some(2), play: stab("..6.6.", [60, 64, 67], 0.35) }, { inst: "bigwheel", gain: 0.85, drum: true, on: some(2), play: drum("8.....", "7.....") },
      { inst: "ratchets", gain: 0.6, drum: true, on: some(3, 2), play: drum("..5.5.", "..5.56") }, { inst: "steamhorn", gain: 0.36, on: some(3, 2), play: stab("..6.6.", [52, 55, 60], 0.2) },
      { inst: "gearbell", gain: 0.36, on: some(4, 3), play: (b) => (b.phrase.tunes?.wheels ? [] : figure("012321", 81, 0.25)(b)) }, { inst: "escapement", gain: 0.4, drum: true, on: some(4, 3), play: drum(".3.3.3.3.3.3") },
      { inst: "pendulum", gain: 0.7, on: danger, play: figure("0.a.0.", 48, 0.3) }, // a chain runs too fast
    ],
  },
  air(d) { d.bed("clockwork", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { if (e.what === "alarm") { d.say("alarm.rings", "reward", { from: e.pos }); d.notes("gearbell", [76, 79, 84], 0.06, { gain: 0.8, delay: 0.1 }); } return true; }
    if (e.type !== "bounce") return false;
    d.say("mainspring.bounce", "reward", { from: e.pos }); d.notes("gearbell", [72, 76, 84], 0.05, { gain: 0.8 }); return true;
  },
};
