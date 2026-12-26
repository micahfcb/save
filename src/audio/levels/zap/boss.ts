import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Tag, you are it! Sneakers on a wet roof, a bass that runs away from its own echo, and a hook that sticks out its tongue. */
export const boss: BossSound = {
  pack: "boss.zap",
  music: {
    id: "zap", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 0 : -2), bpm: (m) => (m.stage >= 3 ? 152 : m.stage === 2 ? 144 : 136),
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E"], tunes: { hook: tune("E5 .25 E5 .25 - .5 A5 .5 E5 .5 C5 .5 E5 .5 A4 1 E5 .25 E5 .25 - .5 A5 .5 C6 .5 A5 .5 E5 .5 C5 1 D5 .25 D5 .25 - .5 F5 .5 A5 .5 D6 .5 A5 .5 F5 1 E5 .25 E5 .25 - .5 Ab5 .5 B5 .5 E6 1 - 1") } },
      { bars: 4, chords: ["F", "G", "Am", "E"], tunes: { chase: tune("C5 .5 F5 .5 A5 .5 C6 .5 A5 1 F5 1 D5 .5 G5 .5 B5 .5 D6 .5 B5 1 G5 1 C6 .5 B5 .5 A5 .5 E5 .5 C5 1 E5 1 Ab5 .5 B5 .5 Ab5 .5 E5 .5 B4 1 - 1") } },
      { bars: 2, chords: ["Am", "E"], rest: true }, // only his soles
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "neonlead", gain: 1, lead: true, play: sing("hook") }, { inst: "neonhorn", gain: 0.9, lead: true, on: from(1), play: sing("chase") }, { inst: "neonhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "buzzbass", gain: 0.95, rest: true, play: ground("0.8.0.8.0.8.5.8.", 0.2) }, { inst: "zaphat", gain: 0.8, drum: true, rest: true, play: drum("..7...7...7...7.", "..7...7...7.5777") },
      { inst: "zapkick", gain: 0.85, drum: true, on: from(1), play: drum("8.8.8.8.") }, { inst: "zapsnare", gain: 0.8, drum: true, on: from(1), play: drum("..8...8.", "..8...88") },
      { inst: "tubehum", gain: 0.4, on: from(2), play: stab("..6..6..", [60, 64, 69], 0.4) }, { inst: "glasstube", gain: 0.42, on: from(2), play: figure("0121012101210121", 81, 0.2) },
      { inst: "buzzbass", gain: 0.5, on: from(3), play: figure("..0...0...0...1.", 57, 0.15) }, { inst: "zaphat", gain: 0.6, drum: true, on: from(3), play: drum("5355535553555355") },
      { inst: "glasstube", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.cloud": 1.7 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.cloud" : null),
  air(d, b) { d.bed("zap.run", b.act === "tag" ? 1 : 0, b.pos, 1 + 0.06 * Math.min(4, b.t)); d.bed("zap.hops", b.act === "tease" || b.act === "still" ? 1 : 0, b.pos); d.bed("zap.flicker", b.act === "empty" || b.act === "dizzy" ? 1 : 0, b.pos); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`volt.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter") { own("zap.falls", { delay: 0.12 }); if (b.dur > 1.45) says("tada", 0.95); }
    else if (act === "land") own("zap.lands");
    else if (act === "ready") own("zap.paws");
    else if (act === "run") says("chat");
    else if (act === "laugh") says("haha", 0.15);
    else if (act === "took") own("zap.took");
    else if (act === "pout") says(b.stage % 2 ? "what" : "haha", 0.1);
    else if (act === "bolt") { d.hush(6, 0.5); own("zap.bolt"); }
    else if (act === "ouch") { good("zap.shrinks", { delay: 0.1 }); says("ohno", 0.35); }
    else if (act === "empty") { good("zap.empty"); d.notes("glasstube", [79, 84], 0.09, { gain: 0.8, delay: 0.75 }); } // now!
    else if (act === "hurt") { // each round is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("zap.hit"); d.notes("glasstube", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("neonhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "refill") own("zap.drinks", { rate: b.x.back ? 1.3 : 1 });
    else if (act === "pat") own("zap.pat");
    else if (act === "full") { says("uhoh", 0.1); says("woozy", 0.8); }
    else if (act === "wake") says("aha");
    else if (act === "chat" && (b.act === "still" || b.act === "tease")) says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "volt.fly" : "volt.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => ["empty", "hurt", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
