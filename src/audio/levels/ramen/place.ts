import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/**
 * The street of noodle bars, at night, in the rain: warm steps on wet boards. Strings that are plucked and then bent like a noodle, bowls that ring, steam that whistles a tune.
 * Its scale is its own: a major scale whose fourth note is half a step too high, so everything seems to lean over the pot. 141, and it strolls.
 */
export const world: WorldSound = {
  pack: "world.noodlebar",
  band: { lead: "noodlestring", bell: "bowlchime", brass: "kettlehorn", low: "kettlehorn", bass: "brothbass", pad: "steamflute" },
  music: {
    id: "noodlebar", bpm: 141, key: 4, minor: false, swing: 0.6, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "D7", "C", "Em", "C", "D7", "G7", "C"], tunes: { broth: tune("E5 1 G5 .5 Gb5 .5 E5 1 C5 1 Gb5 1.5 E5 .5 D5 1 A4 1 E5 .5 G5 .5 B5 1 A5 .5 G5 .5 E5 1 B5 1.5 G5 .5 E5 2 C6 1 B5 .5 A5 .5 G5 1 E5 1 D5 .5 Gb5 .5 A5 1 C6 1 A5 1 B5 .5 G5 .5 F5 .5 D5 .5 G5 1 B4 1 C5 2 - 2") } }, // it has cooked since this morning
      { bars: 8, chords: ["Am", "Am", "D7", "D7", "Em", "Em", "F", "G7"], tunes: { steam: tune("E5 3 D5 1 C5 2 A4 2 Gb5 3 E5 1 D5 2 A5 2 G5 3 Gb5 1 E5 2 B4 2 A5 2 F5 2 D5 1 G5 1 B5 1 - 1") } }, // steam goes up past the lanterns
      { bars: 4, chords: ["C", "D", "Em", "G"], tunes: { chop: tune("C6 .5 G5 .5 E5 .5 G5 .5 C6 .5 D6 .5 E6 1 D6 .5 A5 .5 Gb5 .5 A5 .5 D6 1 A5 1 B5 .5 G5 .5 E5 .5 G5 .5 B5 .5 D6 .5 E6 1 D6 .5 B5 .5 G5 .5 D5 .5 G5 1 - 1") } }, // green onions, very fast
      { bars: 4, chords: ["C", "D", "C", "G"] }, // a breath: pots and bass
      { bars: 4, rest: true, chords: ["C", "D", "C", "G"], tunes: { drip: tune("E6 .5 C6 .5 - 2 G5 1 - 2 A5 .5 D6 .5 - 1 E5 1 - 2 C6 .5 G5 .5 B5 1 - 3") } }, // everybody eats. The rain counts
    ],
    layers: [
      { inst: "kettlehorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "noodlestring", gain: 1.05, lead: true, play: sing("broth") }, { inst: "steamflute", gain: 1, lead: true, play: sing("steam") }, { inst: ["noodlestring", "bowlchime"], gain: 1, lead: true, on: waves, play: sing("chop") }, { inst: "bowlchime", gain: 0.9, rest: true, play: sing("drip") },
      { inst: "bowlchime", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.2, 86, 7)(b)) },
      { inst: "brothbass", gain: 1, play: (b) => ground(b.n % 2 ? "0..5..8." : "0...5...", 0.6)(b) }, { inst: "chopsticks", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...4...", "5...4.44")(b) : drum("6.546.54", "6.546.55")(b)) },
      { inst: "boardknife", gain: 0.8, drum: true, on: waves, play: drum("..7...7.", "..7...7.", "..7...7.", "..7.5677") }, { inst: "soupdrum", gain: 0.85, drum: true, on: some(2), play: drum("8.....6.", "8..5..6.") },
      { inst: "noodlestring", gain: 0.36, on: some(2), play: stab("...6...6", [57, 60, 64], 0.2) },
      { inst: "steamflute", gain: 0.4, on: some(3, 2), play: figure("0.......", 67, 3) }, { inst: "bowlchime", gain: 0.38, on: some(3, 2), play: figure("..0.1.2.", 81, 0.3) },
      { inst: "bubblepot", gain: 0.55, drum: true, on: some(4, 3), play: drum("4.5.4.56") }, { inst: "kettlehorn", gain: 0.34, on: some(4, 3), play: stab(".5.5.5.5", [52, 55, 60], 0.15) },
      { inst: "brothbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // it boils over
    ],
  },
  air(d) { d.bed("noodlebar", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // the pot in the middle
      const say = (name: string, more = {}) => d.say(name, "action", { from: e.pos, ...more });
      if (e.what === "order") { say("bubblepot", { gain: 1.6 }); d.notes("bowlchime", [76, 81], 0.14, { gain: 0.6, delay: 0.1 }); }
      else if (e.what === "pick") say("food.flies");
      else if (e.what === "drop") { if (d.seldom("food.lands", 0.07)) say("food.lands"); }
      else if (e.what === "yum") { d.say("soup.gulps", "reward", { from: e.pos }); d.notes("bowlchime", [76, 79, 84], 0.07, { gain: 0.9, delay: 0.2 }); }
      else if (e.what === "yuck") say("soup.burps");
      else if (e.what === "noodles") d.say("noodles.shoot", "reward", { from: e.pos });
      else if (e.what === "steal") say("food.stolen");
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("awn.bounce", "reward", { from: e.pos }); d.notes("bowlchime", [72, 76, 83], 0.05, { gain: 0.8 }); return true;
  },
};
