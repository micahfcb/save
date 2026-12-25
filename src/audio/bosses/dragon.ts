import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** Seconds of the entrance as in the picture: the packet jumps open, and he toots. A short one is the same, only faster. */
const ENTER = { all: 3.4, open: 1.58, toot: 2.7 };
/** Parts of `slip`: here he begins to slide, and here he laughs. The sound of it begins with the slide. */
const SLIP = { from: 0.24, laugh: 0.6 };
/** How many flaps are folded in. */
const tucked = (b: Boss) => ["inL", "inR", "inF", "inT"].filter((k) => b.x[k] > 0).length;

/** A conga line with paper hats: one, two, three, and a KICK on four. That is the trick of this fight, too. Party blowers, hat boxes, and the harp that has to come along. */
export const dragon: BossSound = {
  pack: "boss.dragon",
  music: {
    id: "dragon", minor: false, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 3 : 1), bpm: (m) => (m.stage >= 3 ? 126 : m.stage === 2 ? 117 : 108),
    phrases: [
      { bars: 4, chords: ["C", "C", "G", "G7"], tunes: { line: tune("G4 .5 G4 .5 A4 .5 C5 .5 E5 .5 - .5 C5 .5 - .5 G4 .5 G4 .5 A4 .5 C5 .5 G5 .5 - .5 E5 .5 - .5 G4 .5 G4 .5 A4 .5 B4 .5 D5 .5 - .5 B4 .5 - .5 D5 .5 D5 .5 E5 .5 F5 .5 D5 .5 - .5 G5 .5") } },
      { bars: 4, chords: ["F", "C", "D", "G"], tunes: { hats: tune("A5 .25 C6 .25 A5 .5 F5 .5 A5 .5 C6 .5 - .5 A5 .5 - .5 G5 .25 C6 .25 G5 .5 E5 .5 G5 .5 C6 .5 - .5 G5 .5 - .5 Gb5 .25 A5 .25 Gb5 .5 D5 .5 Gb5 .5 A5 .5 - .5 Gb5 .5 - .5 G5 .25 B5 .25 G5 .5 D5 .5 G5 .5 B5 .5 - .5 D6 .5"), line: tune("- 14 G4 .5 - .5 G4 .5") } },
      { bars: 2, chords: ["C", "G"], rest: true }, // only the hat boxes. Which flap is it?
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "papertoot", gain: 0.9, lead: true, play: sing("line") }, { inst: "harp", gain: 1.1, lead: true, on: fight, play: sing("hats") }, { inst: "reedpipe", gain: 1.05, lead: true, on: fight, play: sing("hero") },
      { inst: "hatbox", gain: 0.95, drum: true, rest: true, play: drum("7.5.6.9.", "7.5.6.96") }, { inst: "leafbrush", gain: 0.8, drum: true, play: drum("4.6.4.6.4.6.4.66") },
      { inst: "deepbox", gain: 0.9, play: ground("0..05.8.", 0.45) },
      { inst: "harp", gain: 0.5, on: fight, play: stab("..7...7.", [60, 67], 0.35) }, { inst: "crease", gain: 0.8, drum: true, on: fight, play: drum(".5.5.5.8") },
      { inst: "pizz", gain: 0.7, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.12.121", 64, 0.35) }, { inst: "fingertap", gain: 0.75, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum(".5.55.8.") },
      { inst: "scroll", gain: 0.42, on: (m) => (m.stage > 2 ? 1 : 0), play: stab("..6...8.", [55, 64], 0.3) }, { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("8..58...", "8..58.66") },
      { inst: "dewbell", gain: 0.6, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 82, 0.5) },
    ],
  },
  // Each flap has its own sign, so a child who listens knows where to kick before the picture is read.
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.x.lift === 4 ? "warn.tail" : b.x.lift === 3 ? "warn.toot" : "warn.gust"),
  /** A flap that hangs open flutters: here! */
  air(d, b) { d.bed("dragon.flutter", b.act === "hang" ? 1 : 0, b.pos); },
  act(d, act, b, from) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more });
    if (act === "enter") { const k = (b.dur || ENTER.all) / ENTER.all; d.hush(8, 1.4 * k); good("dragon.fold", { rate: 1 / k }); good("dragon.open", { delay: ENTER.open * k }); d.notes("scroll", [60, 64, 67], 0.09, { gain: 0.6, delay: (ENTER.open + 0.1) * k, length: 0.4 }); good("dragon.toot", { delay: ENTER.toot * k }); }
    else if (act === "gust") own("dragon.gust");
    else if (act === "blow") own("dragon.blow");
    else if (act === "sweep") own("dragon.sweep");
    else if (act === "hang") { says("dragon.phew", 0.1); d.notes("dewbell", [79, 84], 0.1, { gain: 0.7 }); }
    else if (act === "fold") { // each flap that is in lifts the next notes, and the last one is the parcel
      const up = 5 * Math.max(0, tucked(b) - 1); d.hush(9, 0.7); good("dragon.tuck", { from: undefined }); d.notes("dewbell", [72, 76, 79].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.12 }); d.notes("scroll", [60, 67], 0.012, { gain: 0.5, delay: 0.14, length: 0.4 }); says("dragon.eep", 0.12);
    }
    else if (act === "rustle") { own("dragon.rustle"); says("dragon.hihi", 0.15); }
    else if (act === "unfold") { own("dragon.open", { gain: 0.8 }); says("dragon.haha", 0.45, { gain: 0.8 }); }
    else if (act === "pack") { d.hush(11, 1.3); good("dragon.pack", { from: undefined }); says("dragon.ohno", 0.2); d.notes("dewbell", [72, 76, 79, 84, 88], 0.07, { gain: 0.9, delay: 1.04 }); d.notes("scroll", [60, 64, 67, 72], 0.012, { gain: 0.75, delay: 1.06, length: 0.9 }); d.say("cymbal", "reward", { delay: 1.02, gain: 0.7 }); }
    else if (act === "feint") own("dragon.feint");
    else if (act === "glue") { good("dragon.glue", { delay: 0.1 }); d.notes("dewbell", [91], 0, { gain: 0.6, delay: 0.42 }); } // on top of "fold"
    else if (act === "parcel") { good("dragon.parcel"); says("dragon.woozy", 0.6); }
    else if (act === "wake") says("dragon.huh");
    else if (act === "slip") { const len = b.dur || 3; d.hush(8, 1.6); good("dragon.slip", { delay: SLIP.from * len, rate: 3 / len }); says("dragon.haha", SLIP.laugh * len); }
    else if (act === "chat" && b.act === "still") says("dragon.haha", 0, { gain: 0.6 });
  },
  voice(d, why, _id, _b, from) { if (why !== "hurt") d.say(why === "fly" ? "dragon.fly" : "dragon.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 }); }, // what a kick does to him he says in `fold` and `rustle`
  open: (b) => b.act === "hang" || b.act === "fold" || b.act === "pack" || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
