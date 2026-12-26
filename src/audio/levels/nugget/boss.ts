import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** A knight rides to the tournament on nobody: three proud notes, a clatter of cutlery, and crumbs behind him all the way. */
export const boss: BossSound = {
  pack: "boss.nugget",
  music: {
    id: "nugget", minor: false, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 4 : 2), bpm: (m) => (m.stage >= 3 ? 128 : m.stage === 2 ? 116 : 104), swing: 0.6,
    phrases: [
      { bars: 4, chords: ["C", "G", "Am", "G"], tunes: { knight: tune("C5 1 G5 1.5 E5 .5 C6 1 B5 1 G5 1 D5 2 C6 1 A5 .5 C6 .5 E6 1 C6 1 B5 .5 G5 .5 D5 .5 B4 .5 D5 1 - 1") } },
      { bars: 4, chords: ["Dm", "Am", "E7", "Am"], tunes: { lance: tune("A5 .5 D5 .5 F5 .5 A5 .5 D6 1 A5 1 E5 .5 A4 .5 C5 .5 E5 .5 A5 1 E5 1 B5 .5 E5 .5 Ab5 .5 B5 .5 D6 1 B5 1 C6 .5 A5 .5 E5 .5 C5 .5 A4 1 - 1") } }, // full gallop with a fork
      { bars: 2, chords: ["C", "G"], rest: true }, // only the crust
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "flaskhorn", gain: 1, lead: true, play: sing("knight") }, { inst: ["strawflute", "forkbell"], gain: 1, lead: true, play: sing("lance") }, { inst: "flaskhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "bandbass", gain: 1.05, rest: true, play: ground("0..05..5", 0.4) }, { inst: "lunchlid", gain: 0.9, drum: true, rest: true, play: drum("8..58.5.", "8..58.77") },
      { inst: "lunchspoons", gain: 0.8, drum: true, on: from(1), play: drum("..7..67.", "..7..677") }, { inst: "crunch", gain: 0.8, drum: true, on: from(1), play: drum("6.5.6.5.") },
      { inst: "jellyorgan", gain: 0.42, on: from(2), play: stab("..7..7..", [60, 64, 67], 0.2) }, { inst: "flaskhorn", gain: 0.38, on: from(2), play: stab("....7.6.", [52, 55, 60], 0.2) },
      { inst: "forkbell", gain: 0.42, on: from(3), play: figure("0.121.21", 81, 0.2) }, { inst: "crunch", gain: 0.6, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "forkbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.wheels": 1.6, "warn.fork": 1.6 },
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.act === "load" ? "warn.fork" : "warn.wheels"),
  air(d, b) { d.bed("nugget.stands", b.act === "trot" || b.act === "peek" ? 1 : 0, b.pos); d.bed("nugget.shivers", b.act === "bare" ? 1 : 0, b.pos); d.bed("nugget.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`nugg.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "ride" || act === "rise") { if (d.seldom("nugget.comes", 3)) own("nugget.comes"); if (act === "rise") says("tada", 0.9); }
    else if (act === "brake") own("nugget.brakes");
    else if (act === "proud") says("tada");
    else if (act === "tickle") own("nugget.sniffs");
    else if (act === "choo") own("nugget.sneezes");
    else if (act === "peek") says("uhoh", 0.3);
    else if (act === "charge") own("nugget.charges");
    else if (act === "stuck") { own("nugget.sticks"); says("what", 0.25); }
    else if (act === "lob") own("nugget.lobs");
    else if (act === "splat") own("nugget.splats");
    else if (act === "giggle") says("haha", 0.05);
    else if (act === "crumble") { d.hush(9, 1.6); good("nugget.crumbles"); }
    else if (act === "bare") { d.notes("forkbell", [79, 84], 0.09, { gain: 0.8 }); says("ohno", 0.15); } // now!
    else if (act === "pop") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("nugget.hit"); d.notes("forkbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("flaskhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "roll") { own("nugget.rolls"); says("aha", 1.1); }
    else if (act === "woozy") says("woozy", 0.1);
    else if (act === "pat") { own("nugget.pat"); if (d.seldom("nugg.laughs", 4)) says("haha", 0.15); }
    else if (act === "chat" && b.act === "trot") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "nugg.fly" : "nugg.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["crumble", "bare", "pop", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
