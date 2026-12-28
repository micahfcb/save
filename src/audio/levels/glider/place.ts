import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** A windy day on a high meadow: somebody whistles, an accordion breathes with the wind, brushes on paper. 132, and the tune always takes off, sails, and lands softly. */
export const world: WorldSound = {
  pack: "world.papersky",
  band: { lead: "windwhistle", bell: "pinbell", brass: "airmailhorn", low: "airmailhorn", bass: "kitebass", pad: "skyaccordion" },
  music: {
    id: "papersky", bpm: 132, key: 5, minor: false, swing: 0.6, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "F", "G", "C", "Am", "F", "G", "C"], tunes: { soar: tune("G5 1.5 C6 .5 E6 2 D6 .5 C6 .5 A5 1 F5 2 D6 1.5 B5 .5 G5 1 B5 1 C6 1.5 G5 .5 E5 2 E6 1.5 C6 .5 A5 1 C6 1 F6 1.5 E6 .5 C6 1 A5 1 D6 .5 E6 .5 D6 .5 B5 .5 G5 2 C6 3 - 1") } }, // it leaves the hand, and it flies, and it flies
      { bars: 8, chords: ["F", "C", "Dm", "Am", "F", "G7", "C", "G"], tunes: { meadow: tune("A5 1 C6 1 A5 .5 F5 .5 C5 1 E5 1 G5 1 C6 2 D6 1 A5 1 F5 .5 A5 .5 D6 1 C6 1 E5 1 A5 2 F5 .5 A5 .5 C6 .5 F6 .5 C6 1 A5 1 B5 1 D6 1 F6 1 D6 1 E6 1.5 C6 .5 G5 2 D5 .5 G5 .5 B5 .5 D6 .5 G5 1 - 1") } }, // far below there is a meadow
      { bars: 4, chords: ["Am", "F", "C", "G"], tunes: { looping: tune("A5 .5 C6 .5 E6 .5 C6 .5 A5 .5 C6 .5 E6 1 F6 .5 C6 .5 A5 .5 C6 .5 F5 1 C6 1 E6 .5 C6 .5 G5 .5 C6 .5 E6 1 G5 1 D6 1 B5 1 G5 1 - 1") } }, // once upside down
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: only the wind in the string
      { bars: 4, rest: true, chords: ["C", "F", "Am", "G"], tunes: { sail: tune("E6 1 - 1 C6 1 - 1 C6 1 - 1 A5 1 - 1 E6 1 - 1 A5 1 - 1 D6 1 - 1 B5 1 - 1") } }, // no wind at all
    ],
    layers: [
      { inst: "airmailhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") },
      { inst: "windwhistle", gain: 1, lead: true, play: sing("soar") },
      { inst: "skyaccordion", gain: 1, lead: true, play: sing("meadow") },
      { inst: ["windwhistle", "pinbell"], gain: 1, lead: true, on: waves, play: sing("looping") },
      { inst: "pinbell", gain: 0.85, rest: true, play: sing("sail") },
      { inst: "pinbell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "kitebass", gain: 1, play: (b) => ground(b.n % 2 ? "0..05.8." : "0...5...", 0.4)(b) },
      { inst: "pagetick", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...5...")(b) : drum("6.4.5.4.")(b)) },
      { inst: "mapdrum", gain: 0.85, drum: true, on: waves, play: drum("8...7...", "8..67.6.") },
      { inst: "papersnare", gain: 0.8, drum: true, on: some(2), play: drum("..6..6.5", "..6..6.5", "..6..6.5", "..6.5677") },
      { inst: "stringharp", gain: 0.4, on: some(2), play: stab("..5..5..", [60, 64, 67], 0.25) },
      { inst: "airmailhorn", gain: 0.36, on: some(3, 2), play: stab("5....5..", [55, 60, 64], 0.2) },
      { inst: "pagetick", gain: 0.55, drum: true, on: some(3, 2), play: drum(".5.5.5.5") },
      { inst: "stringharp", gain: 0.36, on: some(4, 3), play: figure("0.1.2.1.", 69, 0.2) },
      { inst: "papersnare", gain: 0.42, drum: true, on: some(4, 3), play: drum("....5..5") },
      { inst: "kitebass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the hum comes nearer
    ],
  },
  air(d, s) { d.bed("papersky", 1); d.bed("fan.blows", 0.8 * Math.min(1, Math.max(0, ...(s.props ?? []).filter((p) => p.id.startsWith("fan-")).map((p) => p.left ?? 0)))); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss") { // fans, wind and cork are the same ones in the waves and at the boss
      const say = (name: string, more = {}) => d.say(name, "action", { from: e.pos, ...more });
      if (e.what === "click" || e.what === "aimed") { say("fan.turns"); if (e.what === "aimed") { d.say("wind.takes", "reward", { from: e.pos, delay: 0.3, gain: 0.7 }); d.notes("pinbell", [77, 81, 84], 0.07, { gain: 0.9, delay: 0.3 }); } return true; }
      if (e.what === "whoosh") { if (d.seldom("wind.takes", 0.25)) d.say("wind.takes", "reward", { from: e.pos }); return true; }
      if (e.what === "splat") { d.say("cork.sticks", "reward", { from: e.pos }); d.notes("pinbell", [81], 0, { gain: 0.5 }); return true; }
      if (!s.boss) return true;
    }
    if (e.type !== "bounce") return false;
    d.say("cloud.bounce", "reward", { from: e.pos }); d.notes("pinbell", [72, 77, 84], 0.05, { gain: 0.8 }); return true;
  },
};
