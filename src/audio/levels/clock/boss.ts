import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** An alarm clock on parade: a gavotte with a straight back, and his hands turn faster in each stage, so the music does too. */
export const boss: BossSound = {
  pack: "boss.clock",
  music: {
    id: "clock", minor: false, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 3 : 1), bpm: (m) => (m.stage >= 3 ? 144 : m.stage === 2 ? 120 : 100),
    phrases: [
      { bars: 4, chords: ["C", "C", "G7", "C"], tunes: { parade: tune("G5 1 E5 .5 F5 .5 G5 1 C6 1 B5 .5 A5 .5 G5 .5 F5 .5 E5 1 C5 1 D5 1 B4 .5 C5 .5 D5 1 G5 1 F5 .5 E5 .5 D5 .5 B4 .5 C5 1 - 1") } },
      { bars: 4, chords: ["Am", "Dm", "E7", "Am"], tunes: { wound: tune("A4 .5 C5 .5 E5 .5 A5 .5 E5 1 C5 1 D5 .5 F5 .5 A5 .5 D6 .5 A5 1 F5 1 E5 .5 Ab5 .5 B5 .5 D6 .5 B5 1 Ab5 1 A5 1 E5 1 A4 1 - 1") } }, // somebody turns his key
      { bars: 2, chords: ["C", "G"], rest: true }, // tick, tock
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "brassfiddle", gain: 1, lead: true, play: sing("parade") }, { inst: "steamhorn", gain: 0.95, lead: true, on: from(1), play: sing("wound") }, { inst: "steamhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "pendulum", gain: 1, rest: true, play: ground("0...5...", 0.7) }, { inst: "escapement", gain: 0.9, drum: true, rest: true, play: drum("8.5.6.5.") },
      { inst: "bigwheel", gain: 0.9, drum: true, on: from(1), play: drum("8...7...", "8...7..7") }, { inst: "ratchets", gain: 0.75, drum: true, on: from(1), play: drum("..6...6.", "..6..666") },
      { inst: "regulator", gain: 0.45, on: from(2), play: stab("..7...7.", [60, 64, 67], 0.3) }, { inst: "cuckoopipe", gain: 0.5, on: from(2), play: figure("......10", 79, 0.3) },
      { inst: "gearbell", gain: 0.36, on: from(3), play: figure("0121012101210121", 81, 0.2) }, { inst: "escapement", gain: 0.55, drum: true, on: from(3), play: drum(".5.5.5.5.5.5.5.5") },
      { inst: "gearbell", gain: 0.55, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.snore": 1.6 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.snore" : null),
  air(d, b) {
    const red = b.act === "ring" || b.act === "peek";
    d.bed("clock.snores", b.act === "nap" || (b.act === "show" && b.t < 0.9) ? 1 : 0, b.pos); d.bed("clock.stirs", b.act === "stir" ? 1 : 0, b.pos, 1 + 0.5 * Math.min(1, b.t / (b.dur || 1.6)));
    d.bed("clock.stares", red && b.t > (b.act === "ring" ? 0.7 : 0.3) && !b.x.caught ? 1 : 0, b.pos); d.bed("clock.sways", b.act === "woozy" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.85 : 1);
    d.bed("plate.turns", Math.min(1, Math.max(0, b.x.spin / 0.42)), b.pos);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`tock.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("clock.comes", 2)) own("clock.comes"); }
    else if (act === "nap" && b.act === "nap") { if (b.x.naps > 1) d.notes("gearbell", [72, 79], 0.12, { gain: 0.6 }); } // run!
    else if (act === "ring") own("clock.rings");
    else if (act === "still") { if (b.act === "show") says("tada"); } // good morning, everybody
    else if (act === "peek") own("clock.peeks");
    else if (act === "caught") own("clock.roars");
    else if (act === "cog") own("clock.cog");
    else if (act === "tug") { const n = Math.max(1, Math.min(3, b.x.tugs)); good("key.tug", { rate: 0.9 + 0.12 * n }); d.notes("gearbell", [[72, 76], [76, 79], [79, 84]][n - 1], 0.07, { gain: 0.9, delay: 0.05 }); if (n === 2 && b.act !== "show") says("uhoh", 0.2); }
    else if (act === "full") { // each time is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(9, 0.9); good("key.out"); if (b.act !== "show") { d.notes("gearbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.8, delay: 0.2 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.2, gain: 0.7 }); } says("ohno", 0.3);
    }
    else if (act === "pop") { d.hush(11, 1); good("clock.hit"); d.notes("gearbell", [72, 76, 79, 84], 0.07, { gain: 0.8, delay: 0.1 }); d.notes("steamhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); says("what", 0.4); own("clock.winds", { delay: 0.75 }); }
    else if (act === "wake") { own("clock.winds"); says("aha", 0.25); }
    else if (act === "dizzy") says("woozy", 1);
    else if (act === "pat") { own("clock.pat"); if (d.seldom("tock.laughs", 4)) says("haha", 0.15); }
    else if (act === "chat" && b.act === "ring" && !b.x.caught) says("chat"); // you are late
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "tock.fly" : "tock.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["woozy", "pop", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
