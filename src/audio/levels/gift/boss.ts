import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Which box? A sulky polka on a comb with paper, and as soon as the boxes dance, a hurried run on glass that goes round and round and never says where it stops. */
export const boss: BossSound = {
  pack: "boss.gift",
  music: {
    id: "gift", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 4 : 2), bpm: (m) => (m.stage >= 3 ? 141 : m.stage === 2 ? 129 : 118),
    phrases: [
      { bars: 4, chords: ["Am", "E", "Am", "E Am"], tunes: { sulk: tune("A4 .5 A4 .5 C5 .5 A4 .5 E4 1 - 1 Ab4 .5 Ab4 .5 B4 .5 Ab4 .5 E4 1 - 1 A4 .5 B4 .5 C5 .5 D5 .5 E5 1 C5 1 B4 .5 Ab4 .5 E4 .5 Ab4 .5 A4 1 - 1"), tut: tune("- 3 E5 .5 E5 .5 - 3 B4 .5 B4 .5 - 7 C6 .5 A5 .5") } }, // hm! hm! He is no present
      { bars: 4, chords: ["Dm", "Am", "E7", "Am"], tunes: { shuffle: tune("D5 .5 F5 .5 A5 .5 F5 .5 D6 .5 A5 .5 F5 .5 A5 .5 C5 .5 E5 .5 A5 .5 E5 .5 C6 .5 A5 .5 E5 .5 A5 .5 B4 .5 E5 .5 Ab5 .5 E5 .5 D6 .5 B5 .5 Ab5 .5 E5 .5 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 - 1") } }, // round and round
      { bars: 2, chords: ["Am", "E"], rest: true }, // tick, tack. Which one?
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "combkazoo", gain: 1.05, lead: true, play: sing("sulk") }, { inst: "toyhorn", gain: 0.65, lead: true, on: from(1), play: sing("tut") }, { inst: "flake", gain: 1, lead: true, play: sing("shuffle") }, { inst: "toyhorn", gain: 1, lead: true, on: from(1), play: sing("hero") },
      { inst: "nutbass", gain: 1, rest: true, play: ground("0.5.0.5.", 0.4) }, { inst: "sleighbells", gain: 0.8, drum: true, rest: true, play: drum("..7...7.", "..7...75") },
      { inst: "tamtoy", gain: 0.85, drum: true, on: from(1), play: drum("..6...6.", "..6..66.") }, { inst: "bigtoydrum", gain: 0.8, drum: true, on: from(1), play: drum("8...7...", "8...7..7") },
      { inst: "snowchoir", gain: 0.4, on: from(2), play: stab(".6.6.6.6", [57, 60, 64], 0.3) }, { inst: "combkazoo", gain: 0.42, on: from(2), play: stab("..6...6.", [64, 69], 0.25) },
      { inst: "flake", gain: 0.45, on: from(3), play: (b) => (b.phrase.tunes?.shuffle ? [] : figure("0121032101210321", 81, 0.25)(b)) }, { inst: "tamtoy", gain: 0.6, drum: true, on: from(3), play: drum("5355535553555355", "5355535557577577") },
      { inst: "icewhistle", gain: 0.5, on: open, play: figure("0..1..2.", 81, 0.8) },
    ],
  },
  cues: { "warn.wrap": 1.6, "warn.spring": 1.5 },
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.act === "fooled" || b.act === "guess" ? "warn.spring" : "warn.wrap"),
  air(d, b) { d.bed("gift.walk", b.act === "walk" ? 1 : 0, b.pos); d.bed("gift.sulk", b.act === "still" ? 1 : 0, b.pos); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0, gain = 1) => d.say(`grump.${name}`, "voice", { from: at, delay, gain });
    if (act === "enter") { if (b.stage < 2) says("tada", 0.25); else says("chat", 0.1); }
    else if (act === "call") own("box.whistle");
    else if (act === "drop") own("box.lands");
    else if (act === "shut") own("box.shut", { delay: 0.25 });
    else if (act === "swap") own("box.swap", { rate: b.x.demo ? 1.4 : 1.1 / Math.max(0.8, b.x.time || 1.1) });
    else if (act === "hop") own("box.over", { rate: 1.1 / Math.max(0.8, b.x.time || 1.1) });
    else if (act === "house") own("box.house");
    else if (act === "ready") { own("box.ready", { from: undefined }); d.notes("flake", [76, 81, 88], 0.09, { gain: 0.8, delay: 0.27 }); }
    else if (act === "titter") d.say("present.giggle", "crook", { from: b.parts?.[b.x.home]?.pos ?? at, rate: 0.8 }); // it comes from his box: a hint for the ear
    else if (act === "peep") own("box.peep");
    else if (act === "wrong") own("box.wrong");
    else if (act === "throw") own("snow.throw");
    else if (act === "snow") own("snow.lands");
    else if (act === "haha") says("haha", 0.05);
    else if (act === "found") { d.hush(6, 0.6); good("box.shut", { rate: 1.3 }); says(b.x.demo ? "what" : "ohno", 0.35); }
    else if (act === "rip") { // each layer is a step up, and the last one has the cymbal
      const up = 3 * (2 - Math.min(2, b.x.left)); d.hush(11, 1); good("gift.rip"); d.notes("flake", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("toyhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "leap") own("gift.leap");
    else if (act === "land") own("gift.land");
    else if (act === "bored") says("chat", 0.1);
    else if (act === "pat") own("gift.pat");
    else if (act === "full") { good("gift.full"); says("uhoh", 0.15); says("woozy", 0.85); }
    else if (act === "wake") { own("box.shut"); says("aha", 0.3); }
    else if (act === "chat" && (b.act === "still" || b.act === "walk")) says("chat");
  },
  turns: { titter: (b) => b.parts?.[b.x.home]?.act === "giggle" },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "grump.fly" : "grump.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => ["guess", "found", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
