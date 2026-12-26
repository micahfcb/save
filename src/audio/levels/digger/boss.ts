import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** His arm goes up, half a tone at a time, and then the shovel falls. A march for somebody who has caterpillar tracks, and who thinks of dessert. */
export const boss: BossSound = {
  pack: "boss.digger",
  music: {
    id: "digger", minor: false, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 1 : -1), bpm: (m) => (m.stage >= 3 ? 126 : m.stage === 2 ? 116 : 106),
    phrases: [
      { bars: 4, chords: ["C", "C", "G7", "C"], tunes: { arm: tune("C5 .5 Db5 .5 D5 .5 Eb5 .5 E5 1 G5 1 E5 .5 F5 .5 Gb5 .5 G5 .5 C6 1 G5 1 B5 .5 Bb5 .5 A5 .5 Ab5 .5 G5 1 D5 1 E5 1 G4 1 C5 1 - 1") } },
      { bars: 4, chords: ["F", "C", "D7", "G7"], tunes: { sweet: tune("A5 1 F5 1 C6 2 G5 1 E5 1 C5 2 Gb5 1 A5 1 D6 1 C6 1 B5 .5 G5 .5 D5 .5 F5 .5 G5 1 - 1") } }, // sand with sugar
      { bars: 2, chords: ["C", "G"], rest: true }, // only the engine
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "siteshorn", gain: 1, lead: true, play: sing("arm") }, { inst: "singingsaw", gain: 1, lead: true, play: sing("sweet") }, { inst: "siteshorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "plankbass", gain: 1, rest: true, play: ground("0.0.5.0.", 0.5) }, { inst: "barrel", gain: 0.85, drum: true, rest: true, play: drum("8.5.7.5.", "8.5.7577") },
      { inst: "hammer", gain: 0.75, drum: true, on: from(1), play: drum("..8...8.", "..8...88") }, { inst: "shovel", gain: 0.8, drum: true, on: from(1), play: drum("....7...", "7...7...") },
      { inst: "crew", gain: 0.5, on: from(2), play: stab("..7...7.", [55, 60, 64], 0.35) }, { inst: "siteshorn", gain: 0.36, on: from(2), play: stab(".6.6.6.6", [52, 55, 60], 0.2) },
      { inst: "scaffold", gain: 0.42, on: from(3), play: figure("0121012101210121", 81, 0.2) }, { inst: "hammer", gain: 0.45, drum: true, on: from(3), play: drum("4444444444444444") },
      { inst: "scaffold", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.shovel": 1.6, "warn.load": 1.6 },
  turns: { digs: (b) => b.act === "scoop" && !b.x.m0 }, // the ring is full, and the shovel falls
  warn: (b, w) => (w.id === b.x.m0 ? (b.act === "dump" ? "warn.load" : "warn.shovel") : null),
  air(d, b) {
    const m = b.parts?.[0]?.act, held = m === "feel" || m === "drop";
    d.bed("digger.stands", b.act === "still" || b.act === "bare" ? 1 : 0, b.pos); d.bed("digger.drives", b.act === "drive" ? 1 : 0, b.pos, held ? 0.7 : 1 + 0.06 * (b.stage - 1)); // the magnet pulls at him
    d.bed("digger.dangles", b.act === "held" ? 1 : 0, b.pos); d.bed("digger.sways", b.act === "bonk" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.85 : 1);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`danny.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("digger.comes", 2)) { own("digger.comes"); says("tada", 1.1); } }
    else if (act === "digs") own("digger.scoops");
    else if (act === "splat") own("digger.splat");
    else if (act === "munch") own("digger.munches");
    else if (act === "hang") says("what", 0.15);
    else if (act === "hurt") { // each stage is a step up, and the last one has the cymbal
      const up = 3 * (Math.min(3, b.stage) - 1); d.hush(11, 1); good("digger.hit"); d.notes("scaffold", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("siteshorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.stage >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.45);
    }
    else if (act === "loose") { own("digger.slips"); says("uhoh", 0.05); }
    else if (act === "thud") own("digger.thuds");
    else if (act === "bonk") { good("digger.bonks"); says("what", 0.4); }
    else if (act === "hat") { good("digger.hat"); d.notes("scaffold", [76, 79, 84], 0.07, { gain: 0.9, delay: 0.12 }); says("ohno", 0.35); }
    else if (act === "rev") { own("digger.revs"); says("haha", 0.6); }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") { own("digger.pat"); if (d.seldom("danny.laughs", 4)) says("haha", 0.15); }
    else if (act === "chat" && b.act === "drive") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "danny.fly" : "danny.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["held", "hurt", "bonk", "bare", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
