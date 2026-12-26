import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** A wedge of cheese runs with the ball: short, fat notes with shoulder pads, and the whole stand stamps twice and claps once. */
export const boss: BossSound = {
  pack: "boss.cheese",
  music: {
    id: "cheese", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 3 : 1), bpm: (m) => (m.stage >= 3 ? 130 : m.stage === 2 ? 118 : 108), swing: 0.6,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E7"], tunes: { rush: tune("A4 .5 A4 .5 C5 .5 A4 .5 E5 1 C5 1 A5 .5 A5 .5 G5 .5 E5 .5 C5 1 A4 1 D5 .5 D5 .5 F5 .5 D5 .5 A5 1 F5 1 E5 .5 Ab5 .5 B5 .5 Ab5 .5 E5 1 - 1") } },
      { bars: 4, chords: ["F", "C", "G", "E7"], tunes: { long: tune("C6 2 A5 1 F5 1 G5 2 E5 1 C5 1 D6 2 B5 1 G5 1 B5 1 Ab5 1 E5 1 - 1") } }, // the ball flies, and flies, and flies
      { bars: 2, chords: ["Am", "E"], rest: true }, // stamp, stamp, clap
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "marchhorn", gain: 1, lead: true, play: sing("rush") }, { inst: ["standorgan", "marchhorn"], gain: 1, lead: true, play: sing("long") }, { inst: "marchhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "fieldtuba", gain: 1.05, rest: true, play: ground("0.0.5...", 0.45) }, { inst: "fielddrum", gain: 0.95, drum: true, rest: true, play: drum("8.8.....", "8.8...55") },
      { inst: "marchsnare", gain: 0.9, drum: true, on: from(1), play: drum("....8...", "....8.77") }, { inst: "boots", gain: 0.85, drum: true, on: from(1), play: drum("7.7..6.6") },
      { inst: "mittenchoir", gain: 0.5, on: from(2), play: stab("....7...", [57, 60, 64], 0.4) }, { inst: "standorgan", gain: 0.36, on: from(2), play: stab("..6...6.", [60, 64, 69], 0.2) },
      { inst: "icebell", gain: 0.42, on: from(3), play: figure("0.121.21", 81, 0.2) }, { inst: "marchsnare", gain: 0.45, drum: true, on: from(3), play: drum("4444444444444444") },
      { inst: "icebell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.biscuit": 1.25, "warn.belly": 1.6, "warn.leap": 1.45 },
  warn: (b, w) => (w.id === b.x.m0 ? (w.shape.kind === "ring" ? "warn.leap" : "warn.belly") : [b.x.m1, b.x.m2, b.x.m3].includes(w.id) ? "warn.biscuit" : null),
  air(d, b) { d.bed("cheese.stands", b.act === "watch" ? 0.7 : 0, b.pos); d.bed("cheese.kicks", b.act === "flat" ? 1 : 0, b.pos); d.bed("cheese.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`gouda.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("cheese.comes", 2)) own("cheese.comes"); }
    else if (act === "wind") own("cheese.winds");
    else if (act === "throw") own("cheese.throws");
    else if (act === "dive") own("biscuit.dives");
    else if (act === "tackle") { own("biscuit.tackles"); if (d.seldom("gouda.haha", 6)) says("haha", 0.4); }
    else if (act === "conk") good("biscuit.conks");
    else if (act === "slide") own("cheese.slides");
    else if (act === "thud") own("cheese.thuds");
    else if (act === "rage") { // each thing that he loses is a step up, and the last one has the cymbal. In the show he keeps them all
      const n = 4 - (b.x.left ?? 4), up = [0, 0, 2, 4, 7][n]; own("cheese.rages", { delay: 0.12 });
      if (n > 0) { d.hush(11, 1.4); good(["cheese.helmet", "cheese.pads", "cheese.shorts", "cheese.shield"][n - 1], { delay: 0.5 }); d.notes("icebell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.15 }); d.notes("marchhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.17, length: 0.6 }); if (n >= 4) d.say("cymbal", "reward", { delay: 0.15, gain: 0.7 }); }
    }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "shove") says("what");
    else if (act === "strut") { if (d.seldom("gouda.tada", 30)) says("tada", 0.2); }
    else if (act === "chat" && b.act === "watch") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "gouda.fly" : "gouda.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["rage", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
