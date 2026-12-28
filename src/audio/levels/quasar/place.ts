import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The planet park at night: a singing wire, brass wheels that carry glass planets round, a choir of coloured light. 112, minor, and every tune goes in circles. */
export const world: WorldSound = {
  pack: "world.orbits",
  band: { lead: "starwire", bell: "planetbell", brass: "nebulahorn", low: "nebulahorn", bass: "gravitybass", pad: "ringchoir" },
  music: {
    id: "orbits", bpm: 112, key: 3, minor: true, swing: 0.5, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["Am", "F", "C", "G", "Am", "F", "Dm", "E7"], tunes: { lake: tune("A5 2 E5 1 C5 1 F5 2 A5 1 C6 1 G5 2 E5 1 C5 1 D5 2 G5 1 B5 1 C6 2 A5 1 E5 1 A5 1 C6 1 F6 2 D6 2 A5 1 F5 1 E5 1 Ab5 1 B5 1 - 1") } }, // all the stars stand on their heads in it
      { bars: 8, chords: ["C", "G", "Am", "F", "C", "G", "F", "G"], tunes: { model: tune("E5 .5 G5 .5 C6 .5 G5 .5 E6 1 C6 1 D5 .5 G5 .5 B5 .5 G5 .5 D6 1 B5 1 C5 .5 E5 .5 A5 .5 E5 .5 C6 1 A5 1 F5 .5 A5 .5 C6 .5 A5 .5 F6 2 E6 .5 C6 .5 G5 .5 C6 .5 E5 1 G5 1 D6 .5 B5 .5 G5 .5 B5 .5 D5 1 G5 1 A5 .5 C6 .5 F5 .5 A5 .5 C6 1 A5 1 B5 1 G5 1 D6 1 - 1") } }, // the big wheel, the middle wheel, the small wheel
      { bars: 4, chords: ["F", "G", "Em", "Am"], tunes: { comet: tune("C6 .5 A5 .5 F5 1 F6 1 C6 1 B5 .5 G5 .5 D5 1 D6 1 B5 1 G5 .5 E5 .5 B4 1 B5 1 G5 1 A5 .5 E5 .5 C5 1 A5 1 - 1") } }, // who forgot to duck
      { bars: 4, chords: ["Am", "F", "C", "G"] }, // a breath: wheels and gravity
      { bars: 4, rest: true, chords: ["Am", "F", "C", "G"], tunes: { far: tune("E6 1 A5 .5 - 2.5 C6 1 F5 .5 - 2.5 G5 1 E6 .5 - 2.5 D6 1 B5 .5 - 2.5") } }, // two stars wink
    ],
    layers: [
      { inst: "nebulahorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "starwire", gain: 1, lead: true, play: sing("lake") }, { inst: "planetbell", gain: 1, lead: true, play: sing("model") }, { inst: ["starwire", "nebulahorn"], gain: 0.95, lead: true, on: waves, play: sing("comet") }, { inst: "planetbell", gain: 0.8, rest: true, play: sing("far") },
      { inst: "planetbell", gain: 0.36, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "gravitybass", gain: 1, play: (b) => ground(b.n % 2 ? "0..0..8." : "0..0..5.", 0.45)(b) }, { inst: "cogtick", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...4...")(b) : drum("6.4.5.4.")(b)) },
      { inst: "pulsekick", gain: 0.85, drum: true, on: waves, play: drum("8...8...", "8...8..6") }, { inst: "cometsnare", gain: 0.75, drum: true, on: some(2), play: drum("..7...7.") },
      { inst: "ringchoir", gain: 0.42, on: some(2), play: stab("7...6...", [57, 60, 64], 0.9) },
      { inst: "nebulahorn", gain: 0.36, on: some(3, 2), play: stab("..6..6..", [52, 57, 60], 0.2) }, { inst: "starhat", gain: 0.6, drum: true, on: some(3, 2), play: drum(".6.6.6.6") },
      { inst: "planetbell", gain: 0.36, on: some(4, 3), play: figure("01210121", 81, 0.2) }, { inst: "cogtick", gain: 0.5, drum: true, on: some(4, 3), play: drum(".5.5.5.5") },
      { inst: "gravitybass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // a light turns your way
    ],
  },
  air(d, s) {
    d.bed("orbits", 1);
    if (!s.boss) {
      const rolling = s.idea?.x.roll === 1, speed = Math.abs(s.idea?.x.v1 ?? 0);
      d.bed("orbit.rolling", rolling ? Math.min(0.75, speed / 5) : 0, s.idea?.parts[0]?.pos);
    }
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && e.stage === 0) {
      if (e.what === "roll") d.say("cogtick", "action", { from: e.pos });
      else if (e.what === "out") d.say("cometsnare", "action", { from: e.pos, rate: 0.7, gain: 0.65 });
      else if (e.what === "bowl") d.say("orbit.bounce", "reward", { from: e.pos, gain: 0.7 });
      else if (e.what === "chime") d.say("orbit.chime", "reward", { from: e.pos });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("orbit.bounce", "reward", { from: e.pos }); d.notes("planetbell", [72, 75, 79], 0.05, { gain: 0.8 }); return true;
  },
};
