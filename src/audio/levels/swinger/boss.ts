import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** A big band in the trees: old tyres are the drums, and the tune jumps from branch to branch. He is the king of this place, and kings do not walk. */
export const boss: BossSound = {
  pack: "boss.swinger",
  music: {
    id: "swinger", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 5 : 3), bpm: (m) => (m.stage >= 3 ? 158 : m.stage === 2 ? 146 : 134), swing: 0.67,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "Am"], tunes: { ook: tune("A4 .5 C5 .5 D5 .5 Eb5 .5 E5 1 A5 1 G5 .5 E5 .5 D5 .5 C5 .5 A4 1 E5 1 D5 .5 F5 .5 G5 .5 Ab5 .5 A5 1 D6 1 C6 .5 A5 .5 E5 .5 C5 .5 A4 1 - 1") } },
      { bars: 4, chords: ["F", "E7", "Am", "E7"], tunes: { vine: tune("C6 1.5 A5 .5 F5 1 C5 1 B5 1.5 Ab5 .5 E5 1 B4 1 C6 .5 E6 .5 C6 .5 A5 .5 E5 1 A5 1 Ab5 .5 B5 .5 D6 .5 B5 .5 E5 1 - 1") } }, // let go, fly, catch the next one
      { bars: 2, chords: ["Am", "E"], rest: true }, // only the tyres
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "gymhorn", gain: 1, lead: true, play: sing("ook") }, { inst: ["lipwhistle", "climbbars"], gain: 1, lead: true, play: sing("vine") }, { inst: "gymhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "ropebass", gain: 1.05, rest: true, play: ground("0.8.5.8.", 0.45) }, { inst: "tyredrum", gain: 0.9, drum: true, rest: true, play: drum("8.578.57", "8.578.77") },
      { inst: "slidesnare", gain: 0.85, drum: true, on: from(1), play: drum("..8...8.", "..8..688") }, { inst: "swingchain", gain: 0.75, drum: true, on: from(1), play: drum("7..57..5") },
      { inst: "gymhorn", gain: 0.4, on: from(2), play: stab("...7..6.", [57, 60, 64], 0.2) }, { inst: "seesaw", gain: 0.45, on: from(2), play: stab("..6...6.", [60, 64, 69], 0.3) },
      { inst: "climbbars", gain: 0.42, on: from(3), play: figure("0.121.210.121.21", 81, 0.2) }, { inst: "leafshaker", gain: 0.6, drum: true, on: from(3), play: drum("55555555") },
      { inst: "climbbars", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.rope": 1.9, "warn.chest": 2 },
  warn: (b, w) => (w.id === b.x.m0 ? (b.act === "look" ? "warn.chest" : "warn.rope") : null),
  air(d, b) { d.bed("swinger.stands", b.act === "hang" && !b.x.m0 ? 1 : 0, b.pos); d.bed("swinger.knotted", b.act === "knot" ? 1 : 0, b.pos); d.bed("swinger.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`oogie.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("swinger.comes", 2)) { own("swinger.comes"); says("tada", 1.2); } }
    else if (act === "push") { const n = Math.min(3, b.x.up); good("swinger.pushed", { rate: 0.92 + 0.08 * n }); d.notes("climbbars", [72, 76, 79].map((m) => m + 3 * (n - 1)), 0.07, { gain: 0.9, delay: 0.05 }); }
    else if (act === "whee") says("fly", 0.1);
    else if (act === "swoosh") own("swinger.swoosh");
    else if (act === "round") own("swinger.round");
    else if (act === "hop") own("swinger.hop");
    else if (act === "leap") own("swinger.leap");
    else if (act === "flop") own("swinger.flop");
    else if (act === "climb") own("swinger.climb");
    else if (act === "lower") says("haha", 0.2);
    else if (act === "against" || act === "early" || act === "pat") { own("swinger.pat"); if (d.seldom("oogie.laughs", 4)) says("haha", 0.15); }
    else if (act === "whirl") { own("swinger.whirl"); says("haha", 0.5); }
    else if (act === "over") { d.hush(9, 1.4); good("swinger.over"); }
    else if (act === "knot") { d.notes("climbbars", [79, 84], 0.09, { gain: 0.8 }); says("what", 0.1); } // now!
    else if (act === "hurt") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("swinger.hit"); d.notes("climbbars", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("gymhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.45);
    }
    else if (act === "free") says("aha", 0.1);
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("uhoh");
    else if (act === "chat" && b.act === "swoosh") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "oogie.fly" : "oogie.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["knot", "hit", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
