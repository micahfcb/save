import type { WorldSound } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drops, drum, figure, sing, stab, tune, walk } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

/** The printed comic is a chase at night: a bass that walks, fingers that snap, a trumpet with a rubber cup, and a brass section that jumps out from behind a corner. 141 beats per minute, so one turn of the spin is four beats. */
export const comic: WorldSound = {
  pack: "world.comic",
  band: { lead: "mute", bell: "vibes", brass: "trumpets", low: "sax", bass: "upright", pad: "vibes" },
  music: {
    id: "comic", bpm: 141, swing: 0.64, key: -2, minor: false, opening: [1, 0, 2, 3, 0, 4, 5],
    phrases: [
      { bars: 4, chords: ["C", "C7 F7", "F7 G7", "C"], tunes: { lead: HERO } },
      { bars: 4, chords: ["Am7", "D7", "Am7", "E7"], tunes: { lead: tune("A5 .5 C6 .5 A5 .5 G5 .5 E5 1 - 1 Gb5 .5 A5 .5 C6 .5 A5 .5 D5 1 - 1 A5 .5 C6 .5 A5 .5 G5 .5 E5 .5 G5 .5 A5 1 Ab5 1 B5 .5 Ab5 .5 E5 1 - 1") } }, // round the corner
      { bars: 4, chords: ["F7", "C7", "G7", "C7"], tunes: { brass: tune("F5 1.5 Eb5 .5 C5 1 - 1 E5 1 G5 .5 E5 .5 C5 1 - 1 D5 .5 F5 .5 G5 .5 B5 .5 A5 .5 G5 .5 F5 .5 D5 .5 C5 1 E5 .5 G5 .5 C6 1 - 1") } }, // they jump out
      { bars: 4, chords: ["Am7", "Am7", "D7", "E7"], tunes: { echo: tune("- 1.5 E6 .5 C6 .5 A5 .5 - 5.5 Gb5 .5 A5 .5 C6 1 - 2.5 B5 .5 Ab5 .5 E5 .5") } }, // flat against the wall
      { bars: 4, chords: ["C7", "C7", "F7", "G7"], tunes: { low: tune("C3 1 E3 .5 G3 .5 A3 .5 Bb3 .5 A3 .5 G3 .5 C3 .5 - .5 C3 .5 E3 .5 G3 1 - 1 F3 1 A3 .5 C4 .5 D4 .5 Eb4 .5 D4 .5 C4 .5 G3 .5 - .5 G3 .5 B3 .5 D4 1 - 1") } }, // the big one on tiptoe
      { bars: 3, rest: true, chords: ["Am7", "D7", "Am7"] }, // nobody here. Only fingers, and then not even those
    ],
    layers: [
      { inst: "upright", gain: 0.95, play: (b) => (b.mood.wave ? walk()(b) : walk()(b).filter((n) => n.beat % 2 === 0)) },
      { inst: "snap", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest && b.n === 2 ? [] : drum("..7...7.", "..7...7.", "..7...76")(b)) }, // with one crook left, only the bass, the fingers and the tune stay
      { inst: "mute", gain: 0.95, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("lead") },
      { inst: "trumpets", gain: 0.72, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("brass") },
      { inst: "sax", gain: 0.85, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("low") },
      { inst: "vibes", gain: 0.85, play: sing("echo") },
      { inst: "vibes", gain: 0.5, rest: true, play: (b) => (b.mood.wave && !b.phrase.rest ? [] : drops(0.2, 77, 7)(b)) },
      { inst: "ride", gain: 0.85, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("7.757.75") },
      { inst: "pot", gain: 0.6, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("6...4...", "6..34...", "6.4.6.56") },
      { inst: "vibes", gain: 0.5, on: (m) => (m.wave > 1 && m.crooks > 2 ? 1 : 0), play: stab("...5..4.", [66, 70, 74], 0.4) },
      { inst: "trumpets", gain: 0.5, on: (m) => (m.crooks > 3 ? 1 : 0), play: (b) => (b.phrase.tunes?.brass ? [] : b.n % 2 ? stab("...9..7.", [57, 62, 67], 0.35)(b) : []) }, // the big stabs, in the holes of the tune
      { inst: "sax", gain: 0.5, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: (b) => (b.phrase.tunes?.low ? [] : figure("0..1.0..", 50, 0.35)(b)) },
      { inst: "snare", gain: 0.5, drum: true, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: drum("..5...5.", "..5.2.5.", "..5.4567") },
      { inst: "sax", gain: 0.45, on: (m) => m.danger, play: figure("0.0.a.a.", 46, 0.3) }, // somebody in heavy boots
    ],
  },
  air(d) { d.bed("press", 1); },
  tell(d, e, s) {
    if (e.type === "squashed" && inCrowd(e, s)) return true;
    if (e.type === "propOn") { d.say("panel.shut", "reward", { from: e.pos }); d.notes("vibes", [72, 79], 0.08, { gain: 0.8, delay: 0.24 }); return true; }
    if (e.type === "propOff") { d.say("panel.open", "reward", { from: e.pos }); d.notes("vibes", [79, 84], 0.08, { gain: 0.7, delay: 0.24 }); return true; }
    if (e.type === "bounce") { d.say("panel.bounce", "reward", { from: e.pos }); d.notes("vibes", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    // The belly of B is no pot lid. He finds it funny.
    if (e.type === "ballBlocked" && e.why === "shield" && s.boss) { d.say("word.belly", "crook", { from: e.pos }); d.notes("letterB", [55, 55], 0.17, { gain: 0.7, delay: 0.22, length: 0.13, group: "voice" }); return true; }
    return false;
  },
};
