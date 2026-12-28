import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** One step of the scale for each layer. */
const LAYERS = [0, 2, 4, 5, 7, 9, 11, 12];

/** Professor Print dictates: short proud notes that go to and fro like his own head, and at the end of each line a small climb, one layer higher. */
export const boss: BossSound = {
  pack: "boss.printer",
  music: {
    id: "printer", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 2 : 0), bpm: (m) => (m.stage >= 3 ? 136 : m.stage === 2 ? 124 : 112), swing: 0.5,
    phrases: [
      { bars: 4, chords: ["Am", "Dm", "E7", "Am"], tunes: { lecture: tune("A4 .5 C5 .5 E5 .5 A5 .5 E5 1 C5 1 D5 .5 F5 .5 A5 .5 D6 .5 A5 1 F5 1 E5 .5 Ab5 .5 B5 .5 D6 .5 B5 1 Ab5 1 A5 1 E5 .5 C5 .5 A4 1 - 1") } },
      { bars: 4, chords: ["F", "C", "G", "E7"], tunes: { proud: tune("C6 1.5 A5 .5 F5 1 A5 1 E6 1.5 C6 .5 G5 1 C6 1 D6 1.5 B5 .5 G5 1 D5 1 E5 .5 Ab5 .5 B5 1 D6 1 - 1") } }, // look what I have made
      { bars: 2, chords: ["Am", "E"], rest: true }, // only his motors
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "steplead", gain: 1, lead: true, play: sing("lecture") }, { inst: ["nozzlehorn", "steplead"], gain: 1, lead: true, play: sing("proud") }, { inst: "nozzlehorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "motorbass", gain: 1.05, rest: true, play: ground("0.0.5.0.", 0.35) }, { inst: "ticker", gain: 0.9, drum: true, rest: true, play: drum("7.5.6.5.", "7.5.6.66") },
      { inst: "platekick", gain: 0.95, drum: true, on: from(1), play: drum("8...8...", "8...8.6.") }, { inst: "clipsnare", gain: 0.85, drum: true, on: from(1), play: drum("..7...7.", "..7..677") },
      { inst: "threadharp", gain: 0.45, on: from(2), play: stab("..6.66..", [57, 60, 64], 0.2) }, { inst: "neonpad", gain: 0.42, on: from(2), play: stab("7.......", [57, 60, 64], 1.2) },
      { inst: "steplead", gain: 0.36, on: from(3), play: figure("0121012101210121", 81, 0.12) }, { inst: "ticker", gain: 0.55, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "neonbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.ribbon": 1.5 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.ribbon" : null),
  turns: { shoots: (b) => b.act === "ribbon" && !b.x.m0 }, // the line is gone, and the band flies
  air(d, b) {
    // Eight layers, and each one is a step higher. When it goes wrong, the same tune wobbles.
    const k = Math.min(7, Math.floor((8 * b.t) / (b.dur || 4))), print = b.act === "print" ? 0.75 * 2 ** (LAYERS[Math.max(0, k)] / 12) : 1.35 + 0.28 * Math.sin(b.t * 9);
    d.bed("printer.prints", b.act === "print" || b.act === "spag" ? 1 : 0, b.pos, print);
    d.bed("printer.stands", b.act === "still" ? 1 : 0, b.pos); d.bed("printer.walks", b.act === "walk" ? 1 : 0, b.pos); d.bed("printer.struggles", b.act === "noodle" ? 1 : 0, b.pos); d.bed("printer.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`prof.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("printer.comes", 2)) own("printer.comes"); }
    else if (act === "pop") { own("printer.pops"); if (d.seldom("prof.tada", 20)) says("tada", 0.35); }
    else if (act === "made") d.say("helper.lands", "crook", { from: at });
    else if (act === "toy") d.say("duck.quacks", "action", { from: b.pos });
    else if (act === "shoots") own("ribbon.shoots");
    else if (act === "pat") { own("printer.pat"); if (d.seldom("prof.haha", 5)) says("haha", 0.15); }
    else if (act === "clack") own("lid.clacks");
    else if (act === "lid") good("lid.opens");
    else if (act === "shut") own("lid.shuts");
    else if (act === "yum") own("printer.yums");
    else if (act === "spag") { d.hush(6, 1.2); says("what", 0.35); } // his tune goes wrong
    else if (act === "noodle") { d.hush(9, 1); good("printer.noodled"); d.notes("neonbell", [79, 84], 0.09, { gain: 0.8, delay: 0.7 }); } // now!
    else if (act === "hurt") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("printer.hurt"); d.notes("neonbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("nozzlehorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.5);
    }
    else if (act === "free") own("printer.slurps");
    else if (act === "rev") own("printer.reloads");
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "chat" && (b.act === "still" || b.act === "walk")) says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "prof.fly" : "prof.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["spag", "noodle", "hurt", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
