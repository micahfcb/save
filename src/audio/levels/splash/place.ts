import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The hottest day at the pool: a steel drum under an umbrella, a guitar that has just come out of the water, somebody slaps an air mattress. 118, and the weight always falls a little beside the beat. */
export const world: WorldSound = {
  pack: "world.pool",
  band: { lead: "sunpan", bell: "dropbell", brass: "vinylhorn", low: "vinylhorn", bass: "tubebass", pad: "mattressorgan" },
  music: {
    id: "pool", bpm: 118, key: 4, minor: false, swing: 0.54, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "F", "G", "C", "Am", "F", "G7", "C"], tunes: { pan: tune("E5 .5 G5 .5 - .5 C6 .5 - .5 G5 .5 E5 1 F5 .5 A5 .5 - .5 C6 .5 - .5 A5 .5 F5 1 D5 .5 G5 .5 - .5 B5 .5 - .5 D6 .5 B5 1 C6 1.5 G5 .5 E5 2 A5 .5 C6 .5 - .5 E6 .5 - .5 C6 .5 A5 1 F6 1 C6 .5 A5 .5 C6 2 B5 .5 D6 .5 - .5 F6 .5 - .5 D6 .5 B5 1 C6 1 G5 .5 E5 .5 C5 1 - 1") } }, // sun cream, and an ice cream that is too fast
      { bars: 8, chords: ["Am", "G", "F", "E7", "Am", "Dm", "D7", "G"], tunes: { surf: tune("A5 .5 E5 .5 C5 .5 E5 .5 A5 1 C6 1 B5 .5 G5 .5 D5 .5 G5 .5 B5 1 D6 1 C6 .5 A5 .5 F5 .5 A5 .5 C6 1 F6 1 E6 1 D6 1 B5 1 Ab5 1 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 C6 1 D6 1.5 A5 .5 F5 1 A5 1 Gb5 .5 A5 .5 C6 .5 A5 .5 D6 1 C6 1 B5 1 G5 1 D5 1 - 1") } }, // down the long slide
      { bars: 4, chords: ["F", "C", "Dm", "G"], tunes: { float: tune("A5 1.5 F5 .5 C6 2 G5 1.5 E5 .5 C6 2 F5 1 A5 1 D6 2 B5 1 D6 1 G5 1 - 1") } }, // on the back, looking at clouds
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: bongos and a ring
      { bars: 4, rest: true, chords: ["C", "Am", "F", "G"], tunes: { drip: tune("G5 .5 - 1 C6 .5 - 2 E6 .5 - 1 C6 .5 - 2 A5 .5 - 1 F6 .5 - 2 D6 .5 - 1 B5 .5 - 2") } }, // swimming trunks on a line
    ],
    layers: [
      { inst: "vinylhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "sunpan", gain: 1, lead: true, play: sing("pan") }, { inst: "wetguitar", gain: 1, lead: true, play: sing("surf") }, { inst: ["sunpan", "mattressorgan"], gain: 0.95, lead: true, on: waves, play: sing("float") }, { inst: "dropbell", gain: 0.85, rest: true, play: sing("drip") },
      { inst: "dropbell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "tubebass", gain: 1, play: (b) => ground(b.n % 2 ? "0..5..8." : "0..0..5.", 0.4)(b) }, { inst: "seashaker", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...5...")(b) : drum("6.5.6.5.")(b)) },
      { inst: "tilebongo", gain: 0.8, drum: true, on: waves, play: drum("7..6..5.", "7..6..57") }, { inst: "poolsnare", gain: 0.8, drum: true, on: some(2), play: drum("....7...", "....7..5") },
      { inst: "mattressorgan", gain: 0.4, on: some(2), play: stab("..6..6..", [60, 64, 67], 0.25) },
      { inst: "vinylhorn", gain: 0.38, on: some(3, 2), play: stab("7..7..6.", [55, 60, 64], 0.2) }, { inst: "seashaker", gain: 0.55, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "dropbell", gain: 0.36, on: some(4, 3), play: figure("0..1..2.", 81, 0.25) }, { inst: "tilebongo", gain: 0.5, drum: true, on: some(4, 3), play: drum("..5.5..5") },
      { inst: "tubebass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // something round comes flying
    ],
  },
  air(d, s) {
    d.bed("pool", 1);
    // The pumps are the same ones in the waves and at the boss. Both together: louder and faster.
    const on = (s.boss?.parts ?? s.idea?.parts ?? []).filter((p) => p.id.startsWith("pump") && p.act === "on"); d.bed("pump.goes", on.length ? 0.75 + 0.25 * (on.length - 1) : 0, on[0]?.pos, on.length > 1 ? 1.12 : 1, "world", true);
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && (!s.boss || ["pumpOn", "pumpOff", "stay"].includes(e.what))) {
      if (e.what === "pumpOff") d.say("pump.sighs", "action", { from: e.pos }); else if (e.what === "stay") { d.say("pump.stays", "reward", { from: e.pos }); d.notes("dropbell", [76, 84], 0.13, { gain: 0.6 }); } else if (e.what === "gush") { d.say("pool.gush", "reward", { from: e.pos }); d.notes("dropbell", [72, 76, 79, 84], 0.07, { gain: 0.8, delay: 0.1 }); }
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("float.bounce", "reward", { from: e.pos }); d.notes("dropbell", [71, 76, 83], 0.05, { gain: 0.8 }); return true;
  },
};
