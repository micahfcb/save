import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** The Block Boss climbs on himself: the tune goes one step up in each bar, wobbles at the top, and has to begin again. Heavy feet, and a proud horn on the highest block. */
export const boss: BossSound = {
  pack: "boss.tower",
  music: {
    id: "tower", minor: false, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 2 : 0), bpm: (m) => (m.stage >= 3 ? 124 : m.stage === 2 ? 112 : 100), swing: 0.58,
    phrases: [
      { bars: 4, chords: ["C", "Dm", "Em", "F"], tunes: { stack: tune("C5 1 C5 .5 E5 .5 G5 1 C5 1 D5 1 D5 .5 F5 .5 A5 1 D5 1 E5 1 E5 .5 G5 .5 B5 1 E5 1 F5 1 A5 .5 C6 .5 F6 1 - 1") } },
      { bars: 4, chords: ["E7", "Am", "D7", "G7"], tunes: { lean: tune("E6 1 D6 .5 B5 .5 Ab5 1 E5 1 C6 1 B5 .5 A5 .5 E5 1 C5 1 D6 1 C6 .5 A5 .5 Gb5 1 D5 1 B5 1 G5 .5 F5 .5 D5 1 - 1") } }, // to the left, to the right, to the left
      { bars: 2, chords: ["C", "G"], rest: true }, // only blocks
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "parcelhorn", gain: 1, lead: true, play: sing("stack") }, { inst: ["toyflute", "lacquerbars"], gain: 1, lead: true, play: sing("lean") }, { inst: "parcelhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "boxbass", gain: 1.05, rest: true, play: ground("0.0.5.0.", 0.45) }, { inst: "cupdrum", gain: 0.9, drum: true, rest: true, play: drum("8...8.6.", "8...8.77") },
      { inst: "blockclack", gain: 0.85, drum: true, on: from(1), play: drum("..7...75", "..7..777") }, { inst: "marbles", gain: 0.7, drum: true, on: from(1), play: drum("5.5.5.5.") },
      { inst: "squeezebox", gain: 0.42, on: from(2), play: stab("..7...7.", [60, 64, 67], 0.25) }, { inst: "parcelhorn", gain: 0.38, on: from(2), play: stab("....6.6.", [52, 55, 60], 0.2) },
      { inst: "lacquerbars", gain: 0.42, on: from(3), play: figure("0123210123210123", 79, 0.15) }, { inst: "blockclack", gain: 0.5, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "beadbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.tower": 1.7 },
  warn: (b, w) => w.id === b.x.m0 ? "warn.tower" : null,
  air(d, b) {
    d.bed("tower.stands", b.act === "still" || b.act === "stand" ? 1 : 0, b.pos);
    d.bed("tower.sways", b.act === "bare" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.85 : 1);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`klotz.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("tower.comes", 2)) { own("tower.comes"); says("tada", 1.1); } }
    else if (act === "laugh") says("haha", 0.1);
    else if (act === "hurt") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("tower.hit"); d.notes("beadbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("parcelhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.45);
    }
    else if (act === "mend") own("tower.rolls");
    else if (act === "loose") good("tower.loose");
    else if (act === "out") good("tower.slides");
    else if (act === "block" || act === "hop" || act === "up") own("tower.pat", { gain: 0.72 });
    else if (act === "land") own("tower.falls", { gain: 0.6 });
    else if (act === "slam" && b.act === "lie") { d.hush(6, 0.8); own("tower.falls"); }
    else if (act === "twist") own("tower.slides", { rate: 0.78, gain: 0.6 });
    else if (act === "bare") { good("tower.loose", { rate: 1.35 }); says("uhoh", 0.15); }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "boing") own("tower.boing");
    else if (act === "chat" && ["stand", "still", "hop"].includes(b.act)) says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "klotz.fly" : "klotz.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["bare", "hurt", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
