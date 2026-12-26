import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** The royal march of the bathroom: two horns under water, as proud as they can, a tuba that stumbles over its own feet, and the plunger claps. The court of bubbles answers "how true, how true". */
export const boss: BossSound = {
  pack: "boss.plop",
  music: {
    id: "plop", minor: false, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 0 : -2), bpm: (m) => (m.stage >= 3 ? 126 : m.stage === 2 ? 115 : 104),
    phrases: [
      { bars: 4, chords: ["C", "G7", "C", "D7 G"], tunes: { pomp: tune("C4 .75 C4 .25 E4 .5 C4 .5 G4 1.5 - .5 D4 .75 D4 .25 F4 .5 D4 .5 G4 1.5 - .5 E4 .75 E4 .25 G4 .5 E4 .5 C5 1.5 B4 .5 A4 .5 Gb4 .5 A4 .5 C5 .5 B4 1 G4 1"), court: tune("- 3 E5 .25 G5 .25 C6 .5 - 3 F5 .25 G5 .25 B5 .5 - 3 G5 .25 C6 .25 E6 .5 - 3 B5 .5 D6 .5") } },
      { bars: 4, chords: ["F", "C", "Dm", "G7"], tunes: { pomp: tune("A4 1.5 G4 .25 F4 .25 C5 2 G4 1.5 E4 .25 F4 .25 G4 2 F4 .5 A4 .5 D5 1 C5 .5 A4 .5 F4 1 G4 .5 B4 .5 D5 .5 F5 .5 D5 1 - 1"), court: tune("- 2 C6 .5 A5 .5 F5 1 - 2 G5 .5 E5 .5 C5 1 - 6 F5 .25 G5 .25 B5 .5 - 1") } },
      { bars: 2, chords: ["C", "G7"], rest: true }, // the tuba and a drip. Now he thinks
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "slidehorn", gain: 1.05, lead: true, play: sing("pomp") }, { inst: "bubble", gain: 0.85, lead: true, on: from(1), play: sing("court") }, { inst: "tenor", gain: 1.05, lead: true, on: from(1), play: sing("hero") },
      { inst: "tuba", gain: 1, rest: true, play: ground("0...5..5", 0.55) },
      { inst: "tapdrop", gain: 0.8, drum: true, rest: true, play: drum("...6..5.", "...6.5.7") }, { inst: "tilepat", gain: 0.85, drum: true, on: from(1), play: drum("9...7...", "9...7.66") },
      { inst: "pumpel", gain: 0.9, drum: true, on: from(1), play: drum("..8...8.", "..8..788") }, { inst: "toothbrush", gain: 0.85, drum: true, on: from(2), play: drum("57675767") }, { inst: "slidehorn", gain: 0.45, on: from(2), play: stab("..7...7.", [55, 59, 64], 0.25) },
      { inst: "bigPot", gain: 0.7, drum: true, on: from(3), play: drum("8.....6.", "8...6.66") }, { inst: "bubble", gain: 0.5, on: from(3), play: figure("01212321", 76, 0.25) },
      { inst: "copper", gain: 0.6, on: open, play: figure("012.321.", 82, 0.5) },
    ],
  },
  cues: { "warn.plop": 1.6 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.plop" : null),
  air(d, b) {
    d.bed("plop.waddle", b.act === "waddle" ? 1 : 0, b.pos, 1 + 0.12 * (4 - b.x.left)); d.bed("plop.soak", b.act === "bath" ? 1 : 0, b.pos); d.bed("plop.stuck", b.act === "corked" || b.act === "clog" ? 1 : 0, b.pos);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`king.${name}`, "voice", { from: b.pos, delay });
    if (act === "rise") { own("plop.gurgle"); if (b.dur > 1) { own("plop.burst", { delay: 0.5 }); says("tada", 0.9); } } // after a loss he comes out at once
    else if (act === "burst") { d.hush(9, 1.1); good("plop.burst"); own("plop.land", { delay: 0.92, gain: 0.8 }); }
    else if (act === "proud") { says("tada"); d.notes("slidehorn", [60, 64, 67], 0.012, { gain: 0.55, delay: 0.2, length: 0.5 }); }
    else if (act === "leap") own("plop.leap");
    else if (act === "plop") { if (b.act === "splat") d.hush(5, 0.4); own("plop.land"); }
    else if (act === "slip") { own("plop.slip"); says("uhoh", 0.12); }
    else if (act === "bath") { d.notes("copper", [79, 84], 0.09, { gain: 0.7 }); says("chat", 0.3); } // now! Pull
    else if (act === "flush") { d.hush(9, 1.5); good("plop.whirl", { delay: 0.12 }); d.notes("bubble", [84, 79, 76, 72, 67], 0.2, { gain: 0.8, delay: 0.2 }); }
    else if (act === "corked") { good("plop.cork"); if (!b.x.demo) d.notes("copper", [76, 81], 0.09, { gain: 0.7, delay: 0.2 }); }
    else if (act === "shot") { // each bath is a step up, and the last one has the cymbal
      const up = 3 * (3 - Math.min(3, b.x.left)); d.hush(11, 1); good("plop.shot", { from: undefined }); d.notes("copper", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("slidehorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("fly", 0.15);
    }
    else if (act === "out") { good("plop.shot", { gain: 0.6 }); says("haha", 0.5); }
    else if (act === "cross") { own("plop.shake"); }
    else if (act === "plug") { own("plug.in", { from: undefined }); own("plug.in", { from: undefined, delay: 0.2 }); says("haha", 0.45); }
    else if (act === "unplug") { good("plug.out"); d.notes("bubble", [76, 84], 0.07, { gain: 0.8, delay: 0.05 }); says("what", 0.25); }
    else if (act === "knot") { own("chain.knot"); says("haha", 0.6); }
    else if (act === "fooled") says("haha", 0.1);
    else if (act === "paper") { own("paper.out"); says("haha", 0.55); }
    else if (act === "tear") { d.hush(6, 0.8); good("paper.tear"); d.notes("copper", [76, 79, 84], 0.06, { gain: 0.8, delay: 0.3 }); says("ohno", 0.35); }
    else if (act === "climb") { own("plop.climb"); says("haha", 0.35); }
    else if (act === "pat") own("plop.pat");
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "chat" && (b.act === "still" || b.act === "waddle" || b.act === "bath")) says("chat");
  },
  /** A kick is heard in `shot`. */
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "king.fly" : "king.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => ["bath", "whirl", "clog", "sink", "corked", "shot", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
