import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** The dance of eight legs: a tango for a barrel organ, very dangerous, very elegant, and in the middle of each phrase his key squeaks. */
export const boss: BossSound = {
  pack: "boss.spider",
  music: {
    id: "spider", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? -2 : -4), bpm: (m) => (m.stage >= 3 ? 138 : m.stage === 2 ? 126 : 116),
    phrases: [
      { bars: 4, chords: ["Am", "Am", "E", "Am"], tunes: { creep: tune("A4 .5 B4 .25 C5 .25 B4 .5 A4 .5 E5 1 - 1 C5 .5 D5 .25 E5 .25 D5 .5 C5 .5 A5 1 - 1 Ab5 .5 F5 .25 E5 .25 D5 .5 B4 .5 Ab4 1 E4 1 A4 .5 C5 .5 E5 .5 C5 .5 A4 1 - 1"), iek: tune("- 3 E6 .25 A6 .25 - 3.5 C6 .25 E6 .25") } }, // look into my eyes. iek
      { bars: 4, chords: ["F", "G", "Am", "E7"], tunes: { clock: tune("A5 .25 C6 .25 F6 .5 C6 .5 A5 .5 F5 1 A5 1 B5 .25 D6 .25 G6 .5 D6 .5 B5 .5 G5 1 B5 1 C6 .25 E6 .25 A6 .5 E6 .5 C6 .5 A5 1 E5 1 Ab5 .5 B5 .5 D6 .5 B5 .5 E5 1 - 1") } }, // the works inside him
      { bars: 2, chords: ["Am", "E"], rest: true }, // tick, tock, tap
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "keyreed", gain: 1.05, lead: true, play: sing("creep") }, { inst: "nightbox", gain: 0.8, lead: true, on: from(1), play: sing("iek") }, { inst: "nightbox", gain: 1, lead: true, play: sing("clock") }, { inst: "yawnhorn", gain: 1, lead: true, on: from(1), play: sing("hero") },
      { inst: "tiptoebass", gain: 1.05, rest: true, play: ground("0..0..5.", 0.4) }, { inst: "clocktick", gain: 0.85, drum: true, rest: true, play: drum("6.4.6.4.", "6.4.6.67") },
      { inst: "slipper", gain: 0.9, drum: true, on: from(1), play: drum("8..6..7.", "8..6..77") }, { inst: "rattlebox", gain: 0.75, drum: true, on: from(1), play: drum("..5...5.", "..5..555") },
      { inst: "keyreed", gain: 0.42, on: from(2), play: stab("6..6..6.", [57, 60, 64], 0.25) }, { inst: "moonreed", gain: 0.5, on: from(2), play: figure("0...a...", 57, 0.8) },
      { inst: "nightbox", gain: 0.42, on: from(3), play: (b) => (b.phrase.tunes?.clock ? [] : figure("0121012101210121", 79, 0.25)(b)) }, { inst: "clocktick", gain: 0.65, drum: true, on: from(3), play: drum("3535353535353535") },
      { inst: "nightbox", gain: 0.6, on: open, play: figure("210.210.", 84, 0.4) },
    ],
  },
  cues: { "warn.key": 1.65 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.key" : null),
  air(d, b) { d.bed("spider.runs", b.act === "drive" ? 1 : 0, b.pos, (b.x.push ? 1.5 : 1) * (b.x.left === 1 ? 1.35 : 1)); d.bed("spider.ticks", b.act === "still" || b.act === "glare" || b.act === "puzzled" ? 1 : 0, b.pos); d.bed("spider.spins", b.act === "back" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.75 : 1); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`robo.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter") own("spider.thread", { delay: Math.max(0, (b.dur || 1.6) - 1.6) });
    else if (act === "land") says("tada", 0.1);
    else if (act === "hiccup") { good("spider.hiccup"); says("uhoh", 0.4); }
    else if (act === "step") { good("spider.obeys"); if (!b.x.demo) says("what", 0.2); }
    else if (act === "puzzled") says("chat", 0.2);
    else if (act === "bump") own("spider.bump");
    else if (act === "bonk") { d.hush(9, 0.7); good("spider.bonk"); }
    else if (act === "flip") good("spider.flips");
    else if (act === "back" && b.act === "back") { d.notes("nightbox", [79, 84], 0.09, { gain: 0.8 }); says("ohno", 0.15); } // now!
    else if (act === "back") { good("pad.back"); d.notes("nightbox", [76, 79, 84], 0.07, { gain: 0.8, delay: 0.1 }); } // the arrow is home again
    else if (act === "spring") { // each spring is a step up, and the last one has the cymbal
      const up = 2 * (3 - Math.min(3, b.x.left)); d.hush(11, 1); good("spider.spring"); d.notes("nightbox", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("yawnhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "unwind") good("spider.runsdown");
    else if (act === "roll") { own("spider.rolls"); says("haha", 0.4); }
    else if (act === "pounce") own("spider.pounce");
    else if (act === "thud") own("spider.thud");
    else if (act === "hop") own("spider.hop");
    else if (act === "steal") { own("pad.stolen"); says("haha", 0.3); }
    else if (act === "pat") own("spider.pat");
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") { own("spider.obeys", { rate: 0.8 }); says("aha", 0.2); }
    else if (act === "chat" && b.act === "still") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "robo.fly" : "robo.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.15 }); },
  open: (b) => ["flip", "back", "spring", "unwind", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
