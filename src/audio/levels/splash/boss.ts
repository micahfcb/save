import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Captain Splash sings a song of the sea and has never left the shallow end: a rolling tune for a deck full of ducks, with a squeak where the anchor should be. */
export const boss: BossSound = {
  pack: "boss.splash",
  music: {
    id: "splash", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 3 : 1), bpm: (m) => (m.stage >= 3 ? 132 : m.stage === 2 ? 120 : 108), swing: 0.64,
    phrases: [
      { bars: 4, chords: ["Am", "C", "G", "E7"], tunes: { anchor: tune("A4 1 A4 .5 C5 .5 E5 1 A5 1 G5 .5 E5 .5 C5 .5 E5 .5 G5 2 D5 1 D5 .5 G5 .5 B5 1 G5 1 Ab5 .5 B5 .5 Ab5 .5 E5 .5 B4 1 - 1") } },
      { bars: 4, chords: ["F", "C", "Dm", "E7"], tunes: { sail: tune("A5 1 C6 1 F6 1 C6 1 G5 1 E5 1 C6 2 F5 .5 A5 .5 D6 1 A5 1 F5 1 E5 .5 Ab5 .5 B5 1 D6 1 - 1") } }, // full speed to the ladder
      { bars: 2, chords: ["Am", "E"], rest: true }, // boots on the diving board
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "vinylhorn", gain: 1, lead: true, play: sing("anchor") }, { inst: ["mattressorgan", "sunpan"], gain: 1, lead: true, play: sing("sail") }, { inst: "vinylhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "tubebass", gain: 1.05, rest: true, play: ground("0..05..5", 0.4) }, { inst: "tilebongo", gain: 0.9, drum: true, rest: true, play: drum("8..57..5", "8..57.66") },
      { inst: "poolsnare", gain: 0.85, drum: true, on: from(1), play: drum("..7...7.", "..7...77") }, { inst: "seashaker", gain: 0.75, drum: true, on: from(1), play: drum("6.5.6.5.") },
      { inst: "mattressorgan", gain: 0.42, on: from(2), play: stab("..7...7.", [57, 60, 64], 0.25) }, { inst: "vinylhorn", gain: 0.38, on: from(2), play: stab("....7.6.", [52, 57, 60], 0.2) },
      { inst: "sunpan", gain: 0.42, on: from(3), play: figure("0.121.21", 79, 0.2) }, { inst: "seashaker", gain: 0.5, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "dropbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.gurgle": 1.6, "warn.balloons": 1.8 },
  warn: (b, w) => (b.act === "lob" && [b.x.m0, b.x.m1, b.x.m2].includes(w.id) ? "warn.balloons" : w.id === b.x.m0 ? "warn.gurgle" : null),
  air(d, b) {
    const air = b.x.air ?? 0;
    d.bed("splash.stands", b.act === "still" || b.act === "waddle" ? 1 : 0, b.pos); d.bed("splash.swells", b.act === "gulp" ? 0.6 + 0.4 * air : 0, b.pos, 0.8 + 0.6 * air);
    d.bed("splash.bubbles", b.act === "flop" ? 1 : 0, b.pos); d.bed("splash.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`quack.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { own("splash.comes"); if (!b.x.demo) says("tada", 0.4); }
    else if (act === "proud") { own("splash.toots"); says("tada", 0.1); }
    else if (act === "gulp") { if (d.seldom("quack.gulps", 4)) says("haha", 0.15); }
    else if (act === "full") { own("splash.bursts"); says("uhoh", 0.45); }
    else if (act === "fly") good("splash.whizzes", b.x.demo ? { length: 1.45, fadeOut: 0.15 } : {});
    else if (act === "flop") { own("splash.flops"); d.notes("dropbell", [79, 84], 0.09, { gain: 0.8, delay: 0.15 }); } // now!
    else if (act === "hurt") { // each round is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("splash.hit"); d.notes("dropbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("vinylhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.45);
    }
    else if (act === "puff") own("splash.puffs");
    else if (act === "boing" && b.act !== "boing") { own("splash.pat"); if (d.seldom("quack.what", 4)) says(d.seldom("quack.laughs", 9) ? "haha" : "what", 0.15); } // a ball in vain
    else if (act === "squirt") own("splash.squirts");
    else if (act === "wet") own("splash.wets", { delay: 0.05 });
    else if (act === "burst") { if (d.seldom("balloon.bursts", 0.3)) own("balloon.bursts"); }
    else if (act === "whistle") own("splash.pipes");
    else if (act === "shove") own("splash.shoves");
    else if (act === "ready") says("woozy", 0.1);
    else if (act === "wake") says("aha", 0.1);
    else if (act === "chat" && (b.act === "still" || b.act === "waddle")) says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "quack.fly" : "quack.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["full", "fly", "flop", "boing", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
