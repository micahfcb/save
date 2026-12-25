import type { WorldSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune, type Mood } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

const waves = (m: Mood) => (m.wave ? 1 : 0), some = (n: number, wave = 1) => (m: Mood) => (m.wave >= wave && m.crooks >= n ? 1 : 0);

/** The first light over mountains of paper. The calmest of all places: a harp in sixteenths like a stream, a reed, long horns far away. 88, so one turn of the spin is two beats and a half. The thumbnail on the fold keeps the time. */
export const origami: WorldSound = {
  pack: "world.origami",
  band: { lead: "reedpipe", bell: "dewbell", brass: "scroll", low: "scroll", bass: "deepbox", pad: "mist" },
  music: {
    id: "origami", bpm: 88, key: -3, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 4, chords: ["Am", "F", "C", "G"], tunes: { ridge: tune("E5 1.5 A5 .5 G5 1 E5 1 F5 1.5 A5 .5 C6 2 G5 1.5 C6 .5 B5 1 G5 1 D5 3 - 1") } }, // one blue mountain behind the other
      { bars: 4, chords: ["F", "G", "Em", "Am"], tunes: { stream: tune("A4 .25 C5 .25 F5 .25 A5 .25 C6 .5 A5 .5 F5 .25 A5 .25 C6 .5 A5 1 B4 .25 D5 .25 G5 .25 B5 .25 D6 .5 B5 .5 G5 .25 B5 .25 D6 .5 B5 1 B4 .25 E5 .25 G5 .25 B5 .25 B5 .5 G5 .5 E5 .25 G5 .25 B5 .5 G5 1 C5 .25 E5 .25 A5 .25 C6 .25 E5 .5 A5 .5 C6 2") } },
      { bars: 4, chords: ["C", "D", "F", "C"], tunes: { call: tune("G4 .5 C5 .5 E5 2 - 5 F4 .5 A4 .5 C5 2"), answer: tune("- 4 Gb5 .5 A5 .5 D6 2 - 5 E5 .5 G5 .5 C6 2") } }, // the horn, and what the valley makes of it
      { bars: 2, chords: ["Dm", "G"] }, // a breath: only the harp and the box
      { bars: 3, rest: true, chords: ["C", "F", "G"], tunes: { slow: tune("G5 1 E5 1 C6 2 A5 1 F5 1 C6 2 B5 3") } }, // a drop, and another drop
    ],
    layers: [
      { inst: "reedpipe", gain: 1, lead: true, on: waves, play: sing("hero") }, { inst: "reedpipe", gain: 1, lead: true, play: sing("ridge") }, { inst: "reedpipe", gain: 0.85, lead: true, on: waves, play: sing("answer") },
      { inst: "scroll", gain: 0.85, lead: true, on: waves, play: sing("call") }, { inst: "harp", gain: 1.05, lead: true, play: sing("stream") }, { inst: "dewbell", gain: 0.8, rest: true, play: sing("slow") },
      { inst: "harp", gain: 0.6, play: (b) => (b.phrase.tunes?.stream ? [] : figure("0.12.121.012.1.2", 60, 0.6)(b)) },
      { inst: "deepbox", gain: 0.9, play: ground("0..0.5..", 1.1) },
      { inst: "crease", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("....5...")(b) : drum("..6...6.", "..6...64")(b)) },
      { inst: "dewbell", gain: 0.45, play: (b) => (b.mood.wave ? [] : drops(0.16, 86, 6)(b)) },
      { inst: "leafbrush", gain: 0.8, drum: true, on: some(2), play: drum("3.5.3.5.3.5.3.55") },
      { inst: "mist", gain: 0.5, on: some(3), play: stab("6...", [64, 69], 3.8) },
      { inst: "fingertap", gain: 0.8, drum: true, on: some(3, 2), play: drum("8..5..6.", "8..5..66") },
      { inst: "harp", gain: 0.42, on: some(4, 2), play: figure(".2.3.2.1.2.3.2.1", 72, 0.4) },
      { inst: "dewbell", gain: 0.4, on: some(4, 3), play: figure("2...1.3.", 86, 0.5) }, { inst: "pot", gain: 0.7, drum: true, on: some(4, 3), play: drum("8..6.4..", "8..6.466") },
      { inst: "scroll", gain: 0.5, on: (m) => m.danger, play: figure("0...a...", 50, 0.6) }, // a long shadow on the snow
    ],
  },
  air(d) { d.bed("dawn", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type !== "bounce") return false;
    d.say("spring.bounce", "reward", { from: e.pos }); d.notes("dewbell", [76, 79, 84], 0.06, { gain: 0.9 }); return true;
  },
};
