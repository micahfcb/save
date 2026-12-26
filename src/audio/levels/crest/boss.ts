import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** The king walks past his own pictures. First the strut, with the chest out, and then on tiptoe, because he hides, and he thinks that a king has no feet. */
export const boss: BossSound = {
  pack: "boss.crest",
  music: {
    id: "crest", minor: false, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 4 : 2), bpm: (m) => (m.stage >= 3 ? 134 : m.stage === 2 ? 122 : 110), swing: 0.62,
    phrases: [
      { bars: 4, chords: ["C", "C", "F", "G"], tunes: { strut: tune("C6 1 G5 .5 A5 .5 G5 1 E5 1 C6 1 G5 .5 A5 .5 G5 2 A5 .5 C6 .5 A5 .5 F5 .5 C5 1 F5 1 D5 .5 G5 .5 B5 .5 D6 .5 G5 1 - 1") } },
      { bars: 4, chords: ["Am", "E7", "Am", "E7"], tunes: { hide: tune("A4 .5 - .5 E5 .5 - .5 C5 .5 - .5 A4 .5 - .5 Ab4 .5 - .5 D5 .5 - .5 B4 .5 - .5 E5 1 A5 .5 - .5 E5 .5 - .5 C6 .5 - .5 A5 .5 - .5 B5 1 Ab5 1 E5 1 - 1") } }, // nobody can see me
      { bars: 2, chords: ["C", "G"], rest: true }, // only the drum of the guard
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "herald", gain: 1, lead: true, play: sing("strut") }, { inst: "shawm", gain: 0.95, lead: true, play: sing("hide") }, { inst: "herald", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "threadbass", gain: 1, rest: true, play: ground("0...5...", 0.5) }, { inst: "tabor", gain: 0.9, drum: true, rest: true, play: drum("8..56.5.", "8..56.66") },
      { inst: "nakers", gain: 0.85, drum: true, on: from(1), play: drum("7...7.66", "7...7777") }, { inst: "shoebells", gain: 0.7, drum: true, on: from(1), play: drum("..6...6.") },
      { inst: "bourdon", gain: 0.5, on: from(2), play: stab("7...6...", [55, 60], 1.6) }, { inst: "cittern", gain: 0.42, on: from(2), play: stab("..6..56.", [60, 64, 67], 0.25) },
      { inst: "cittern", gain: 0.45, on: from(3), play: figure("0123012301230123", 79, 0.2) }, { inst: "shoebells", gain: 0.5, drum: true, on: from(3), play: drum("5.5.5.5.") },
      { inst: "cittern", gain: 0.7, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.kraa": 1.6 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.kraa" : null),
  air(d, b) {
    const hid = b.act === "hid", tired = hid && !!b.x.pants;
    d.bed("crest.tiptoes", b.act === "sneak" || b.act === "dash" ? 1 : 0, b.pos, b.act === "dash" ? 1.45 : 1); d.bed("crest.pants", tired ? 1 : 0, b.pos);
    d.bed("crest.stands", hid && !tired && !b.x.clue ? 0.6 : 0, b.pos); d.bed("crest.taps", hid && !tired && b.x.clue === 1 ? 1 : 0, b.pos); d.bed("crest.chuckles", hid && !tired && b.x.clue === 2 ? 1 : 0, b.pos);
    d.bed("crest.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`kraa.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("crest.comes", 2)) own("crest.comes"); }
    else if (act === "tada") says("tada");
    else if (act === "twirl") own("crest.twirls");
    else if (act === "gone") own("crest.gone");
    else if (act === "dash") { if (d.seldom("kraa.what", 3)) says("what"); }
    else if (act === "pants") says("uhoh");
    else if (act === "found") { good("banner.up"); d.notes("cittern", [79, 84], 0.09, { gain: 0.8, delay: 0.1 }); says("what", 0.25); } // now!
    else if (act === "empty") { d.say("banner.up", "action", { from: at }); says("haha", 0.45); }
    else if (act === "decoy") { d.say("banner.up", "action", { from: at }); d.notes("cittern", [76, 79, 84], 0.06, { gain: 0.8, delay: 0.3 }); }
    else if (act === "feather" || act === "bare") { // each feather is a step up, and the last one has the cymbal
      const up = 3 * (2 - Math.max(0, Math.min(2, b.x.left))); d.hush(11, 1); good("crest.hit"); d.notes("cittern", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("herald", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.55);
    }
    else if (act === "huff") own("crest.huffs");
    else if (act === "charge") own("crest.charge");
    else if (act === "skid") { own("crest.skid"); says("haha", 0.45); }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") { own("crest.pat"); if (d.seldom("kraa.laughs", 3)) says("haha", 0.2); }
    else if (act === "chat" && (b.act === "hid" || b.act === "sneak") && b.stage < 3) says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "kraa.fly" : "kraa.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.2 }); },
  open: (b) => ["found", "ruffled", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
