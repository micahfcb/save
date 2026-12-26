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
  cues: {},
  warn: () => null, // his dangers follow with his rules
  air(d, b) { d.bed("clock.stands", b.act === "still" ? 1 : 0, b.pos); d.bed("clock.sways", b.act === "woozy" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.85 : 1); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`tock.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("clock.comes", 2)) { own("clock.comes"); says("tada", 1.2); } }
    else if (act === "laugh") says("haha", 0.1);
    else if (act === "hurt") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("clock.hit"); d.notes("gearbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.8, delay: 0.1 }); d.notes("steamhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.45);
    }
    else if (act === "roll") own("clock.rolls");
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") { own("clock.pat"); if (d.seldom("tock.what", 4)) says("what", 0.15); }
    else if (act === "chat") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "tock.fly" : "tock.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["woozy", "hit", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
