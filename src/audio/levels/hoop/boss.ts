import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** A giant plays against children: four heavy notes, each a step, and between them the soles of the others. He gets faster, but never light on his feet. */
export const boss: BossSound = {
  pack: "boss.hoop",
  music: {
    id: "hoop", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 5 : 3), bpm: (m) => (m.stage >= 3 ? 114 : m.stage === 2 ? 106 : 98), swing: 0.56,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E7"], tunes: { steps: tune("A4 1! C5 .5 D5 .5 Eb5 .5 D5 .5 C5 1 A4 1! C5 .5 D5 .5 E5 2 D5 1! F5 .5 G5 .5 Ab5 .5 G5 .5 F5 1 E5 .5 Ab5 .5 B5 1 D6 1 - 1") } },
      { bars: 4, chords: ["F", "G", "Am", "E7"], tunes: { slam: tune("C5 .5 F5 .5 A5 1 C6 2 D5 .5 G5 .5 B5 1 D6 2 C6 1 A5 1 E5 1 A5 1 D5 .5 E5 .5 Ab5 .5 B5 .5 E5 1 - 1") } }, // up, up, up, and down through the ring
      { bars: 2, chords: ["Am", "E"], rest: true }, // only the ball
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "stoophorn", gain: 1, lead: true, play: sing("steps") }, { inst: ["wahguitar", "stoophorn"], gain: 1, lead: true, on: from(1), play: sing("slam") }, { inst: "stoophorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "bouncebass", gain: 1, rest: true, play: ground("0...0.8...5.0...", 0.4) }, { inst: "dribble", gain: 0.9, drum: true, rest: true, play: drum("9...6...9...6.6.", "9...6...9.6.6666") },
      { inst: "handclap", gain: 0.85, drum: true, on: from(1), play: drum("....8.......8...", "....8.......8.88") }, { inst: "soles", gain: 0.6, drum: true, on: from(1), play: drum("..5...5...5...6.") },
      { inst: "wahguitar", gain: 0.4, on: from(2), play: stab("..6..6....6..6..", [57, 60, 64], 0.15) }, { inst: "stoopchoir", gain: 0.45, on: from(2), play: stab("6.......6.......", [60, 64, 69], 1.5) },
      { inst: "hubcap", gain: 0.42, on: from(3), play: figure("0123012301230123", 81, 0.2) }, { inst: "soles", gain: 0.5, drum: true, on: from(3), play: drum("4.4.4.4.4.4.4.4.") },
      { inst: "hubcap", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.stretch": 1.5 },
  warn: (b, w) => (w.id === b.x.m1 || w.id === b.x.m2 || w.id === b.x.m3 ? "warn.stretch" : null), // three rings, one throw
  air(d, b) {
    const big = b.parts?.[3], plays = b.act === "still" || b.act === "walk";
    d.bed("hoop.stands", plays ? 1 : 0, b.pos); d.bed("hoop.reaches", b.act === "bend" && !b.x.demo ? 1 : 0, b.pos); d.bed("hoop.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85);
    // He dribbles: the ball is on the ground every 0.62 s.
    if (big?.act === "held" && (plays || b.act === "proud" || b.act === "cross") && big.t % 0.62 < 0.06 && d.seldom("hoop.bomps", 0.4)) d.say("hoop.bomp", "crook", { from: big.pos });
  },
  turns: { slams: (b) => b.act === "dunk" && b.x.demo > 0 && b.t >= 0.7 }, // the first dunk, in his show
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`zilla.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") own("hoop.sleeps");
    else if (act === "burst") own("hoop.comes");
    else if (act === "proud") says("tada", 0.05);
    else if (act === "wind") says("haha", 0.05);
    else if (act === "throw") own("hoop.throws");
    else if (act === "bounce") own("hoop.lands", { rate: 1.18 - 0.09 * [b.x.m1, b.x.m2, b.x.m3].filter((m) => m).length }); // each a little higher
    else if (act === "roll") own("hoop.back");
    else if (act === "bend") { d.notes("hubcap", [79, 84], 0.09, { gain: 0.8 }); if (b.x.block) says("haha", 0.3); } // now!
    else if (act === "up") says("haha", 0.05);
    else if (act === "take") { d.say("ball.pop", "action", { from: at, rate: 1.15 }); d.notes("hubcap", [76, 79], 0.07, { gain: 0.6 }); }
    else if (act === "dribble") d.say("ball.taps", "action", { from: at, gain: 0.7 });
    else if (act === "lost") good("ball.lost");
    else if (act === "pass") { good("hoop.pass"); says("uhoh", 0.12); }
    else if (act === "slams") good("hoop.hit", { gain: 0.8 });
    else if (act === "hurt") { // each dunk is a step up, and the last ones have the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("hoop.hit"); d.notes("hubcap", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("stoophorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "burp") own("hoop.burps");
    else if (act === "cross") { own("hoop.shakes"); says("ohno", 0.3); }
    else if (act === "gold") good("hoop.gold");
    else if (act === "pop") d.say("ball.pop", "crook", { from: at, gain: 0.7 });
    else if (act === "laugh") says("haha", 0.1);
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") { own("hoop.pat"); if (d.seldom("zilla.what", 4)) says("what", 0.15); }
    else if (act === "chat" && b.act === "still") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "zilla.fly" : "zilla.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["bend", "dunk", "burp", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
