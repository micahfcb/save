import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** A friendly workshop at night: small motors that have learned a tune, a bass that goes to and fro, and glass bells for the neon. 126, exact to the hair, because a machine is proud of that. */
export const world: WorldSound = {
  pack: "world.printlab",
  band: { lead: "steplead", bell: "neonbell", brass: "nozzlehorn", low: "nozzlehorn", bass: "motorbass", pad: "neonpad" },
  music: {
    id: "printlab", bpm: 126, key: 2, minor: false, swing: 0.5, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "Am", "F", "G", "C", "Em", "F", "G"], tunes: { zigzag: tune("C5 .5 E5 .5 G5 .5 E5 .5 C6 1 G5 1 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 E5 1 F5 .5 A5 .5 C6 .5 A5 .5 F6 1 C6 1 D6 .5 B5 .5 G5 .5 B5 .5 D6 2 E6 .5 C6 .5 G5 .5 C6 .5 E6 1 C6 1 B5 .5 G5 .5 E5 .5 G5 .5 B5 1 G5 1 A5 1 C6 .5 A5 .5 F5 1 A5 1 G5 1 B5 .5 D6 .5 G5 1 - 1") } }, // to and fro, and one layer higher each time
      { bars: 8, chords: ["Am", "F", "C", "G", "Dm", "Am", "F", "G"], tunes: { neon: tune("C6 1.5 B5 .5 A5 1 E5 1 A5 1.5 G5 .5 F5 1 C5 1 E5 1 G5 1 C6 2 B5 1.5 A5 .5 G5 1 D5 1 F5 1 A5 1 D6 1 A5 1 C6 1 A5 1 E5 2 F5 1 A5 1 C6 1 F6 1 D6 1 B5 1 G5 1 - 1") } }, // the lab at night, and something grows in the light
      { bars: 4, chords: ["F", "G", "Am", "G"], tunes: { rapid: tune("C6 .5 A5 .5 F5 .5 A5 .5 C6 .5 A5 .5 F6 1 D6 .5 B5 .5 G5 .5 B5 .5 D6 .5 B5 .5 G5 1 C6 .5 A5 .5 E5 .5 A5 .5 C6 .5 A5 .5 E6 1 D6 1 B5 1 G5 1 - 1") } }, // the fast setting
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: only the machines
      { bars: 4, rest: true, chords: ["C", "Am", "F", "G"], tunes: { ready: tune("G5 .5 E5 .5 - 1 C6 .5 - 1.5 E5 .5 C5 .5 - 1 A5 .5 - 1.5 A5 .5 F5 .5 - 1 C6 .5 - 1.5 B5 .5 G5 .5 - 1 D6 .5 - 1.5") } }, // tik, a layer is ready
    ],
    layers: [
      { inst: "nozzlehorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "steplead", gain: 1, lead: true, play: sing("zigzag") }, { inst: "neonpad", gain: 1, lead: true, play: sing("neon") }, { inst: ["steplead", "nozzlehorn"], gain: 0.95, lead: true, on: waves, play: sing("rapid") }, { inst: "neonbell", gain: 0.85, rest: true, play: sing("ready") },
      { inst: "neonbell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "motorbass", gain: 1, play: (b) => ground(b.n % 2 ? "0.0.5.5." : "0.0.0.8.", 0.35)(b) }, { inst: "ticker", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...5...")(b) : drum("6.5.6.5.")(b)) },
      { inst: "platekick", gain: 0.85, drum: true, on: waves, play: drum("8...7...", "8...7.6.") }, { inst: "clipsnare", gain: 0.8, drum: true, on: some(2), play: drum("..7...7.", "..7...7.", "..7...7.", "..7..677") },
      { inst: "threadharp", gain: 0.42, on: some(2), play: stab("..6..6..", [60, 64, 67], 0.2) },
      { inst: "nozzlehorn", gain: 0.36, on: some(3, 2), play: stab("6..6..6.", [55, 60, 64], 0.2) }, { inst: "ticker", gain: 0.55, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "steplead", gain: 0.34, on: some(4, 3), play: figure("0121012101210121", 79, 0.12) }, { inst: "clipsnare", gain: 0.45, drum: true, on: some(4, 3), play: drum("....5..5") },
      { inst: "motorbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the thread runs out
    ],
  },
  air(d) { d.bed("printlab", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss") { // the spools are the same ones in the waves and at the boss
      const say = (name: string) => { d.say(name, "action", { from: e.pos }); return true; };
      if (e.what === "deal") return say("spool.comes");
      if (e.what === "spool") return say("spool.up");
      if (e.what === "slip") return say("spool.slips");
      if (e.what === "load") return say("spool.loads");
      if (e.what === "duck") return say("duck.quacks");
      if (e.what === "noodles") { d.say("noodles.burst", "reward", { from: e.pos }); d.notes("neonbell", [76, 79, 84], 0.07, { gain: 0.9, delay: 0.25 }); return true; }
      return !s.boss;
    }
    if (e.type !== "bounce") return false;
    d.say("pad.bounce", "reward", { from: e.pos }); d.notes("neonbell", [74, 78, 81], 0.05, { gain: 0.8 }); return true;
  },
};
