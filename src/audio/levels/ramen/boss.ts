import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** A bowl on two thin legs that is much too full: it slops to the left, it slops to the right, and in between he reads the menu out loud. */
export const boss: BossSound = {
  pack: "boss.ramen",
  music: {
    id: "ramen", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 5 : 4), bpm: (m) => (m.stage >= 3 ? 140 : m.stage === 2 ? 128 : 116), swing: 0.6,
    phrases: [
      { bars: 4, chords: ["Am", "Dm", "E7", "Am"], tunes: { slosh: tune("A4 1 E5 1 C5 .5 D5 .5 E5 1 F5 1 D5 1 A4 .5 D5 .5 F5 1 E5 .5 Ab5 .5 B5 1 D6 .5 B5 .5 Ab5 1 A5 1 C5 .5 E5 .5 A4 1 - 1") } },
      { bars: 4, chords: ["C", "G", "D7", "G7"], tunes: { menu: tune("E5 .5 G5 .5 C6 .5 G5 .5 E5 1 G5 1 D5 .5 G5 .5 B5 .5 G5 .5 D5 1 B4 1 Gb5 .5 A5 .5 D6 .5 A5 .5 C6 1 A5 1 B5 .5 A5 .5 G5 .5 F5 .5 D5 1 - 1") } }, // one with egg, and one with egg
      { bars: 2, chords: ["Am", "E"], rest: true }, // only the pot
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "kettlehorn", gain: 1, lead: true, play: sing("slosh") }, { inst: "noodlestring", gain: 1.05, lead: true, play: sing("menu") }, { inst: "kettlehorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "brothbass", gain: 1.05, rest: true, play: ground("0...5...", 0.6) }, { inst: "bubblepot", gain: 0.85, drum: true, rest: true, play: drum("7.5.6.5.", "7.5.6666") },
      { inst: "soupdrum", gain: 0.9, drum: true, on: from(1), play: drum("8..58...", "8..58.6.") }, { inst: "boardknife", gain: 0.85, drum: true, on: from(1), play: drum("..8...8.", "..8..688") },
      { inst: "noodlestring", gain: 0.42, on: from(2), play: stab("..6..66.", [57, 60, 64], 0.2) }, { inst: "steamflute", gain: 0.45, on: from(2), play: figure("0.......", 69, 3) },
      { inst: "bowlchime", gain: 0.4, on: from(3), play: figure("0121012101210121", 81, 0.2) }, { inst: "chopsticks", gain: 0.6, drum: true, on: from(3), play: drum("5444544454445444") },
      { inst: "bowlchime", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.slosh": 1.6 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.slosh" : null),
  air(d, b) { d.bed("ramen.stands", b.act === "ask" || b.act === "still" || b.act === "order" ? 1 : 0, b.pos); d.bed("ramen.walks", b.act === "walk" ? 1 : 0, b.pos); d.bed("ramen.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`broth.${name}`, "voice", { from: b.pos, delay });
    const food = 0.9 + 0.07 * Math.max(0, b.x.last ?? 0); // each thing has its own height
    if (act === "enter" || act === "rise") { if (d.seldom("ramen.comes", 2)) { own("ramen.comes"); says("tada", 1.1); } }
    else if (act === "order") own("ramen.orders");
    else if (act === "drop") { if (d.seldom("food.lands", 0.07)) d.say("food.lands", "action", { from: at }); }
    else if (act === "pick") d.say("food.flies", "action", { from: at, rate: food });
    else if (act === "yum") { d.say("soup.gulps", "reward", { from: at, rate: 0.92 }); d.notes("bowlchime", [76, 79, 84], 0.07, { gain: 0.9, delay: 0.2 }); }
    else if (act === "yuck") { own("ramen.burps"); if (d.seldom("broth.ohno", 8)) says("ohno", 0.95); }
    else if (act === "mix") own("ramen.mixes");
    else if (act === "haha") says("haha", 0.1);
    else if (act === "slosh") own("ramen.sloshes");
    else if (act === "splash") own("ramen.splash");
    else if (act === "happy") { good("ramen.happy"); if (d.seldom("broth.chat", 12)) says("chat", 0.7); }
    else if (act === "hic") { // each stage is a step up, and the last one has the cymbal
      const n = Math.max(1, Math.min(3, 3 - (b.x.left ?? 2))), up = 3 * (n - 1); d.hush(11, 1); good("ramen.hics"); d.notes("bowlchime", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("kettlehorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (n >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 });
    }
    else if (act === "tip") { d.hush(7, 1); good("ramen.tips"); says("uhoh", 0.05); }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") { own("ramen.pat"); if (d.seldom("broth.what", 4)) says("what", 0.15); }
    else if (act === "chat" && b.act === "ask") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "broth.fly" : "broth.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["hic", "tip", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
