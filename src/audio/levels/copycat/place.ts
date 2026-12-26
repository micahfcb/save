import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS, later } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** A question of two beats, and a hole of two beats behind it. In the hole the mirror answers. */
const CALL = tune("A5 .5 C6 .5 B5 .5 A5 .5 - 2 E5 2 - 2 D5 .5 F5 .5 E5 .5 D5 .5 - 2 A5 2 - 2 B5 .5 D6 .5 C6 .5 B5 .5 - 2 Ab5 2 - 2 A5 .5 E5 .5 C5 .5 E5 .5 - 2 A4 2 - 2");

/** The hall of mirrors: a small steam organ outside, glass inside. Every tune comes back from the other side: first as an echo, then, in the twins, really as a mirror image, one up and the other down. 106. */
export const world: WorldSound = {
  pack: "world.mirrors",
  band: { lead: "wetglass", bell: "bulbchime", brass: "fairhorn", low: "fairhorn", bass: "velvetbass", pad: "steamorgan" },
  music: {
    id: "mirrors", bpm: 106, key: -1, minor: true, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["Am", "Am", "Dm", "Dm", "E7", "E7", "Am", "Am"], tunes: { call: CALL, answer: later(CALL, 2, 0, 32) } }, // who is there? Who is there
      { bars: 8, chords: ["F", "C", "F", "C", "Dm", "Am", "B7", "E7"], tunes: { fair: tune("A5 1.5 F5 .5 C5 1 F5 1 G5 1.5 E5 .5 C5 2 A5 1 C6 1 F6 1 C6 1 G5 2 E5 2 F5 1.5 A5 .5 D6 1 A5 1 E5 2 C6 2 B5 1 A5 .5 Gb5 .5 Eb5 1 Gb5 1 E5 1 Ab5 1 B5 1 - 1") } }, // outside the wheel turns, and all its lamps
      { bars: 4, chords: ["Am", "Dm", "E7", "Am"], tunes: { up: tune("A4 .5 C5 .5 E5 .5 A5 .5 C6 1 A5 1 D5 .5 F5 .5 A5 .5 D6 .5 F6 1 D6 1 E5 .5 Ab5 .5 B5 .5 D6 .5 E6 1 B5 1 A5 1 E6 1 A5 1 - 1"), down: tune("C6 .5 A5 .5 E5 .5 C5 .5 A4 1 C5 1 D6 .5 A5 .5 F5 .5 D5 .5 A4 1 D5 1 E6 .5 B5 .5 Ab5 .5 E5 .5 B4 1 E5 1 C5 1 A4 1 C5 1 - 1") } }, // the twins
      { bars: 4, chords: ["Am", "F", "Am", "E"] }, // a breath: fingers and velvet
      { bars: 4, rest: true, chords: ["Am", "F", "C", "E"], tunes: { one: tune("E6 .5 C6 .5 - 7 G5 .5 E6 .5 - 7"), two: tune("- 4 C6 .5 A5 .5 - 7 B5 .5 Ab5 .5 - 3") } }, // two lamps blink at each other
    ],
    layers: [
      { inst: "fairhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "wetglass", gain: 1, lead: true, play: sing("call") }, { inst: "bulbchime", gain: 0.85, play: sing("answer") }, { inst: "steamorgan", gain: 1, lead: true, play: sing("fair") }, { inst: "wetglass", gain: 0.95, lead: true, on: waves, play: sing("up") }, { inst: "bulbchime", gain: 0.85, on: waves, play: sing("down") },
      { inst: "bulbchime", gain: 0.9, rest: true, play: sing("one") }, { inst: "wetglass", gain: 0.6, rest: true, play: sing("two") },
      { inst: "bulbchime", gain: 0.36, play: (b) => (b.mood.wave ? [] : drops(0.16, 86, 7)(b)) },
      { inst: "velvetbass", gain: 1, play: (b) => ground(b.n % 2 ? "0..5..8." : "0..0..5.", 0.5)(b) }, { inst: "fingersnap", gain: 0.75, drum: true, rest: true, play: drum("..5...5.") },
      { inst: "brushes", gain: 0.75, drum: true, on: waves, play: drum("5.645.64", "5.645.66") }, { inst: "velvetdrum", gain: 0.85, drum: true, on: some(2), play: drum("8..5..6.", "8..5.66.") },
      { inst: "steamorgan", gain: 0.36, on: some(3), play: stab("..6...6.", [57, 60, 64], 0.25) },
      { inst: "wetglass", gain: 0.36, on: some(3, 2), play: (b) => (b.phrase.tunes?.call ? [] : figure("0.......1.......", 76, 1.6)(b)) }, { inst: "splinters", gain: 0.6, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "bulbchime", gain: 0.36, on: some(4, 3), play: (b) => (b.phrase.tunes?.call ? [] : figure("0123321001233210", 81, 0.2)(b)) }, { inst: "fairhorn", gain: 0.36, on: some(4, 3), play: stab("......66", [52, 57, 64], 0.2) },
      { inst: "velvetbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // somebody stands behind you
    ],
  },
  air(d) { d.bed("mirrors", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // in the waves
      if (e.what === "splat") { d.say("pie.splat", "reward", { from: e.pos, gain: 0.8, rate: 1.1 }); d.notes("bulbchime", [84, 79], 0.08, { gain: 0.7, delay: 0.1 }); } else if (e.what === "pie") d.say("pie.comes", "world", { from: e.pos });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("glass.bounce", "reward", { from: e.pos }); d.notes("bulbchime", [72, 76, 81], 0.05, { gain: 0.8 }); d.notes("bulbchime", [81, 76, 72], 0.05, { gain: 0.4, delay: 0.25 }); return true;
  },
};
