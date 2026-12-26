import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** What happens with crumbs and cups. */
const CUPS = new Set(["land", "take", "lost", "throw", "fits", "wrong", "spit", "up", "hop"]);

/** The lunch box at noon: two pan pipes made of drinking straws, a fork on a glass, a horn that is a flask, and somebody eats crisps in time. 124, with a skip in its step. */
export const world: WorldSound = {
  pack: "world.lunchbox",
  band: { lead: "strawflute", bell: "forkbell", brass: "flaskhorn", low: "flaskhorn", bass: "bandbass", pad: "jellyorgan" },
  music: {
    id: "lunchbox", bpm: 124, key: 2, minor: false, swing: 0.62, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "Am", "F", "G", "C", "Am", "Dm", "G"], tunes: { picnic: tune("E5 .5 G5 .5 C6 1 G5 .5 E5 .5 G5 1 A5 1 E5 1 C5 2 F5 .5 A5 .5 C6 1 A5 1 F5 1 G5 1.5 D5 .5 B4 2 E5 .5 G5 .5 C6 1 E6 1 C6 1 A5 .5 C6 .5 A5 1 E5 2 D5 .5 F5 .5 A5 1 F5 1 D5 1 G5 1 B4 1 - 2") } }, // the cloth lies on the grass
      { bars: 4, chords: ["Am", "Em", "F", "G"], tunes: { bread: tune("C6 1.5 A5 .5 E5 2 B5 1.5 G5 .5 E5 2 A5 1 F5 1 C5 2 D5 1 G5 1 B5 1 - 1") } }, // lying in the soft hills
      { bars: 4, chords: ["C", "G7", "F", "G"], tunes: { ants: tune("G5 .5 E5 .5 C5 .5 E5 .5 G5 1 C6 1 B5 .5 G5 .5 D5 .5 F5 .5 G5 1 D6 1 C6 .5 A5 .5 F5 .5 A5 .5 C6 1 F6 1 D6 .5 B5 .5 G5 .5 B5 .5 D6 1 - 1") } }, // they march off with a whole biscuit
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: crisps and rubber band
      { bars: 4, rest: true, chords: ["C", "F", "C", "G"], tunes: { drip: tune("- 1 C6 .5 G5 .5 - 2 - 1 A5 .5 C6 .5 - 2 - 1 E6 .5 C6 .5 - 2 - 1 B5 .5 D6 .5 - 2") } }, // the lemonade tells a joke
    ],
    layers: [
      { inst: "flaskhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "strawflute", gain: 1, lead: true, play: sing("picnic") }, { inst: "jellyorgan", gain: 1, lead: true, play: sing("bread") }, { inst: ["strawflute", "forkbell"], gain: 0.95, lead: true, on: waves, play: sing("ants") }, { inst: "forkbell", gain: 0.85, rest: true, play: sing("drip") },
      { inst: "forkbell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "bandbass", gain: 1, play: (b) => ground(b.n % 2 ? "0...5.8." : "0..05...", 0.4)(b) }, { inst: "crunch", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("..5...5.")(b) : drum("..6.4.6.", "..6.4.66")(b)) },
      { inst: "lunchlid", gain: 0.85, drum: true, on: some(2), play: drum("8...7...", "8...7.5.") }, { inst: "lunchspoons", gain: 0.7, drum: true, on: waves, play: drum("..6..56.", "..6..566") },
      { inst: "jellyorgan", gain: 0.4, on: some(2), play: stab("..6...6.", [60, 64, 67], 0.25) },
      { inst: "flaskhorn", gain: 0.38, on: some(3, 2), play: stab("......65", [55, 60, 64], 0.2) }, { inst: "crunch", gain: 0.5, drum: true, on: some(3, 2), play: drum("5.5.5.5.") },
      { inst: "forkbell", gain: 0.36, on: some(4, 3), play: figure("0.12.1.2", 81, 0.25) }, { inst: "lunchspoons", gain: 0.45, drum: true, on: some(4, 3), play: drum(".4.4.4.4") },
      { inst: "bandbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the lid closes a little
    ],
  },
  air(d) { d.bed("lunchbox", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && CUPS.has(e.what)) { // crumbs and cups are the same ones in the waves and at the boss
      if (e.what === "land") d.say("crumb.lands", "action", { from: e.pos }); else if (e.what === "take") d.say("crumb.up", "action", { from: e.pos }); else if (e.what === "lost") d.say("crumb.falls", "reward", { from: e.pos }); else if (e.what === "throw") d.say("crumb.flies", "action", { from: e.pos });
      else if (e.what === "fits") { const n = s.boss ? Math.max(1, Math.min(4, s.boss.x.done)) : 2; d.say("cup.gulps", "reward", { from: e.pos }); d.notes("forkbell", [72, 76, 79].map((m) => m + 3 * (n - 1)), 0.08, { gain: 0.9, delay: 0.12 }); } // each one of a stage a step higher
      else if (e.what === "wrong") d.say("cup.chews", "reward", { from: e.pos }); else if (e.what === "spit") d.say("cup.spits", "reward", { from: e.pos }); else if (d.seldom("cup.hops", 0.3)) d.say("cup.hops", "crook", { from: e.pos });
      return true;
    }
    if (e.type === "boss" && !s.boss) { if (e.what === "peas") d.say("cup.peas", "reward", { from: e.pos }); else if (e.what === "bonk") { d.say("pea.bonks", "reward", { from: e.pos }); d.notes("forkbell", [79], 0, { gain: 0.6 }); } return true; }
    if (e.type !== "bounce") return false;
    d.say("jelly.bounce", "reward", { from: e.pos }); d.notes("forkbell", [72, 76, 81], 0.05, { gain: 0.8 }); return true;
  },
};
