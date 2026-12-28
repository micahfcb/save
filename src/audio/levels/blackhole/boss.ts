import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Hungry! A horn with a stomach marches from planet to planet, and a run of glass falls round and round into the middle, and never arrives. */
export const boss: BossSound = {
  pack: "boss.blackhole",
  music: {
    id: "blackhole", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 5 : 3), bpm: (m) => (m.stage >= 3 ? 124 : m.stage === 2 ? 114 : 106),
    phrases: [
      { bars: 4, chords: ["Am", "F", "Dm", "E"], tunes: { hunger: tune("A4 1.5 C5 .5 E5 1 C5 1 A4 1.5 F4 .5 C5 2 D5 1.5 F5 .5 A5 1 F5 1 E5 1 B4 1 Ab4 1 - 1") } }, // haps, haps, haps
      { bars: 4, chords: ["Am", "G", "F", "E"], tunes: { spiral: tune("E6 .5 C6 .5 A5 .5 E5 .5 C6 .5 A5 .5 E5 .5 C5 .5 D6 .5 B5 .5 G5 .5 D5 .5 B5 .5 G5 .5 D5 .5 B4 .5 C6 .5 A5 .5 F5 .5 C5 .5 A5 .5 F5 .5 C5 .5 A4 .5 B5 .5 Ab5 .5 E5 .5 B4 .5 E5 1 - 1") } }, // round, and down
      { bars: 2, chords: ["Am", "E"], rest: true }, // his stomach
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "bellyhorn", gain: 1.05, lead: true, play: sing("hunger") }, { inst: "starglass", gain: 1, lead: true, play: sing("spiral") }, { inst: "skyhorn", gain: 1, lead: true, on: from(1), play: sing("hero") },
      { inst: "deepsyn", gain: 1, rest: true, play: ground("0..0..5.", 0.7) }, { inst: "stardust", gain: 0.8, drum: true, rest: true, play: drum("..6...6.", "..6...66") },
      { inst: "moondrum", gain: 0.9, drum: true, on: from(1), play: drum("8..5....", "8..5..5.") }, { inst: "airclap", gain: 0.8, drum: true, on: from(1), play: drum("....8...", "....8..5") },
      { inst: "widepad", gain: 0.38, on: from(2), play: stab("7.......", [60, 64, 69], 3.6) }, { inst: "bellyhorn", gain: 0.5, on: from(2), play: stab("..6...6.", [52, 57], 0.3) },
      { inst: "starglass", gain: 0.42, on: from(3), play: (b) => (b.phrase.tunes?.spiral ? [] : figure("3210321032103210", 81, 0.3)(b)) }, { inst: "moondrum", gain: 0.6, drum: true, on: from(3), play: drum("..5...5.5.5...5.", "..5...5.5.5.6677") },
      { inst: "glider", gain: 0.5, on: open, play: figure("0...1...", 74, 1.6) },
    ],
  },
  cues: { "warn.breath": 1.85, "warn.crumbs": 1.65, "warn.hot": 1.7 },
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.act === "breathe" ? "warn.breath" : b.act === "hot" ? "warn.hot" : "warn.crumbs"),
  air(d, b) { d.bed("hole.pull", b.act === "hungry" || b.act === "feast" || b.act === "rest" ? 0.6 + 0.4 * (b.x.pull ?? 0) : 0, b.pos, 1 + 0.14 * (b.x.fed ?? 0)); d.bed("hole.sways", b.act === "woozy" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 1.4 : 1); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`maw.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter") { own("hole.sucks", { rate: 0.85 }); if (b.stage < 2) says("tada", 0.5); }
    else if (act === "kicked") { d.say("planet.kick", "action", { from: at }); if (b.act !== "feast") d.notes("starglass", [79, 84], 0.07, { gain: 0.7, delay: 0.06 }); }
    else if (act === "loose") own("planet.rolls");
    else if (act === "shell") good("moon.cracks");
    else if (act === "orbit") good("planet.orbit");
    else if (act === "taste") { good("hole.gulp", { rate: 1 + 0.08 * (b.x.fed - 1) }); if (b.act !== "feast") d.notes("starglass", [72, 76, 79].slice(0, Math.max(1, b.x.fed)).map((m) => m + 12), 0.08, { gain: 0.8, delay: 0.15 }); } // one star for each planet in his belly
    else if (act === "ouch") { own("hole.ouch"); says("what", 0.8); }
    else if (act === "gulp") own("hole.sucks", { rate: 1.3 });
    else if (act === "spit") own("hole.spits");
    else if (act === "ball") { own("hole.eatsball"); }
    else if (act === "melt") own("planet.rolls", { rate: 0.8 });
    else if (act === "full") { own("hole.swells"); says("uhoh", 0.25); }
    else if (act === "burp") { d.hush(9, 0.9); good("hole.burp"); }
    else if (act === "woozy") { d.notes("starglass", [79, 84], 0.09, { gain: 0.8 }); if (b.act === "dizzy") { good("hole.shrinks"); says("woozy", 0.7); } } // now!
    else if (act === "pop") { // each belt is a step up, and the last one has the cymbal
      const up = 3 * (2 - Math.min(2, b.x.belts)); d.hush(11, 1); good("hole.belt"); d.notes("starglass", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("skyhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.belts <= 1) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.4);
    }
    else if (act === "rest") says("chat", 0.3);
    else if (act === "wake") says(b.x.fed ? "haha" : "aha");
    else if (act === "pat") own("hole.pat");
    else if (act === "unwind") d.notes("starglass", [[72, 76, 79, 84][b.x.stars - 1]], 0.1, { gain: 0.85 });
    else if (act === "grown") d.say("planet.grown", "world", { from: at });
    else if (act === "chat" && b.act === "hungry") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "maw.fly" : "maw.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.35 }); }, // he is small now
  open: (b) => ["burp", "woozy", "pop", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
