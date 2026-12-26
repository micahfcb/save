import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** C D E F G A B C: the keys in the floor. The whole level stays in C, so they always fit. */
const SCALE = [60, 62, 64, 65, 67, 69, 71, 72];

/** The rock stage before the show: a guitar with too much current, a piano that wants to dance, lamps that hum, and one drummer who counts in all evening. 141, straight on. The middle of the bar stays free, because in this level the loud things are the speakers. */
export const world: WorldSound = {
  pack: "world.stage",
  band: { lead: "chromeguitar", bell: "keytooth", brass: "spothorn", low: "spothorn", bass: "chromebass", pad: "valveorgan" },
  music: {
    id: "stage", bpm: 141, key: 0, minor: false, swing: 0.5, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "C", "F", "C", "Am", "F", "G", "G"], tunes: { lamps: tune("C5 .5 E5 .5 G5 1 - 1 E5 1 G5 .5 A5 .5 G5 1 E5 2 A5 .5 C6 .5 A5 1 - 1 F5 1 G5 1 E5 1 C5 2 E5 .5 A5 .5 C6 1 - 1 A5 1 F5 .5 A5 .5 C6 1 A5 2 B5 .5 D6 .5 B5 1 - 1 G5 1 D5 1 B4 1 - 2") } }, // the lamps go on, one after the other
      { bars: 8, chords: ["Am", "F", "C", "G", "Am", "F", "D7", "G"], tunes: { cables: tune("E5 1 A5 1 E5 .5 C5 .5 A4 1 F5 1 C6 1 A5 2 G5 1 E5 1 C5 .5 E5 .5 G5 1 D5 1 B4 1 G4 2 C5 1 E5 1 A5 .5 C6 .5 E6 1 C6 1 A5 1 F5 2 Gb5 1 A5 1 D6 1 C6 1 B5 1 G5 1 D5 1 - 1") } }, // behind the curtain, with a torch
      { bars: 4, chords: ["F", "G", "Am", "G"], tunes: { run: tune("F5 .5 A5 .5 C6 .5 A5 .5 F5 1 C6 1 G5 .5 B5 .5 D6 .5 B5 .5 G5 1 D6 1 A5 .5 C6 .5 E6 .5 C6 .5 A5 1 E6 1 D6 1 B5 1 G5 1 - 1") } }, // five seconds to the start
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: drums
      { bars: 4, rest: true, chords: ["Am", "F", "C", "G"], tunes: { check: tune("A5 .5 E5 .5 - 3 C6 .5 A5 .5 - 3 G5 .5 E5 .5 - 3 D6 .5 B5 .5 - 3") } }, // one, two. One, two
    ],
    layers: [
      { inst: "spothorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "chromeguitar", gain: 0.95, lead: true, play: sing("lamps") }, { inst: "keytooth", gain: 1, lead: true, play: sing("cables") }, { inst: ["chromeguitar", "keytooth"], gain: 0.95, lead: true, on: waves, play: sing("run") }, { inst: "keytooth", gain: 0.8, rest: true, play: sing("check") },
      { inst: "keytooth", gain: 0.34, play: (b) => (b.mood.wave ? [] : drops(0.16, 84, 7)(b)) },
      { inst: "chromebass", gain: 0.95, play: (b) => ground(b.n % 2 ? "00.00.5." : "00.00.8.", 0.3)(b) }, { inst: "ridecup", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("6...5...")(b) : drum("6.5.6.5.")(b)) },
      { inst: "kicker", gain: 0.85, drum: true, on: waves, play: drum("8...87..", "8...8.7.") }, { inst: "cracker", gain: 0.8, drum: true, on: some(2), play: drum("..8...8.", "..8...8.", "..8...8.", "..8..688") },
      { inst: "valveorgan", gain: 0.4, on: some(2), play: stab("..6..6..", [60, 64, 67], 0.25) },
      { inst: "chromeguitar", gain: 0.34, on: some(3, 2), play: stab("66.66.6.", [48, 55, 60], 0.15) }, { inst: "rolltom", gain: 0.6, drum: true, on: some(3, 2), play: drum("......5.", ".....565") },
      { inst: "keytooth", gain: 0.38, on: some(4, 3), play: figure("01210121", 81, 0.2) }, { inst: "ridecup", gain: 0.45, drum: true, on: some(4, 3), play: drum(".4.4.4.4") },
      { inst: "chromebass", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // a cable lies in the way
    ],
  },
  air(d) { d.bed("stage", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && e.what === "key") { const m = SCALE[Math.max(0, Math.min(7, Math.round(e.pos[0] / 1.3 + 3.5)))]; d.say("keytooth.64", "reward", { from: e.pos, note: m, gain: 1.1 }); return true; } // the piano in the floor, always
    if (e.type === "boss" && !s.boss) { // the big box in the middle
      if (e.what === "turn") { d.say("speaker.click", "action", { from: e.pos }); d.say("chromeguitar.57", "action", { from: e.pos, note: 60, gain: 0.8, length: 0.5, fadeOut: 0.2 }); }
      else if (e.what === "wind") { d.say("speaker.booms", "reward", { from: e.pos }); [72, 76, 79, 84].slice(0, Math.min(4, s.idea?.x.hits ?? 0)).forEach((note, i) => d.say("keytooth.76", "reward", { note, delay: 0.12 + 0.09 * i, gain: 0.8 })); }
      else if (e.what === "locked") d.say("speaker.knock", "action", { from: e.pos });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("skin.bounce", "reward", { from: e.pos }); d.notes("keytooth", [72, 76, 81], 0.05, { gain: 0.8 }); return true;
  },
};
