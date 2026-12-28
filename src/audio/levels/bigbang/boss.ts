import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** He begins with one note, because he is only a dot. He says it again, and louder, and soon the note is a march and the march is an orchestra. Each stage brings more of it. */
export const boss: BossSound = {
  pack: "boss.bigbang",
  music: {
    id: "bigbang", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 2 : 0), bpm: (m) => (m.stage >= 3 ? 142 : m.stage === 2 ? 130 : 118), swing: 0.5,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E7"], tunes: { me: tune("A4 1 - 1 A4 1 - 1 A4 .5 A4 .5 C5 .5 C5 .5 E5 1 A5 1 D5 .5 F5 .5 A5 1 D6 1 A5 1 B5 .5 Ab5 .5 E5 .5 Ab5 .5 B5 1 - 1") } },
      { bars: 4, chords: ["F", "C", "G", "E7"], tunes: { huge: tune("F6 1 C6 1 A5 1 F5 1 E6 1 C6 1 G5 1 E5 1 D6 1 B5 1 G5 1 D5 1 E5 1 Ab5 1 B5 1 - 1") } }, // from the top of the sky to the floor
      { bars: 2, chords: ["Am", "E"], rest: true }, // he takes a breath
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "everyhorn", gain: 1, lead: true, play: sing("me") }, { inst: ["everychoir", "everyhorn"], gain: 1, lead: true, play: sing("huge") }, { inst: "everyhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "everybass", gain: 1.05, rest: true, play: ground("0.0.0.5.", 0.35) }, { inst: "everydrum", gain: 0.95, drum: true, rest: true, play: drum("8..68...", "8..68.77") },
      { inst: "everysnare", gain: 0.85, drum: true, on: from(1), play: drum("..7...7.", "..7..677") }, { inst: "pippip", gain: 0.75, drum: true, on: from(1), play: drum("5.5.5.5.") },
      { inst: "everystrings", gain: 0.42, on: from(2), play: stab("7.6.7.6.", [57, 60, 64], 0.2) }, { inst: "everydust", gain: 0.7, drum: true, on: from(2), play: drum("6.5.6.5.") },
      { inst: "everychoir", gain: 0.42, on: from(3), play: stab("7...7...", [57, 60, 64], 0.9) }, { inst: "birthbell", gain: 0.4, on: from(3), play: figure("0123210123210123", 81, 0.15) }, { inst: "everysnare", gain: 0.45, drum: true, on: from(3), play: drum("4444444444444444") },
      { inst: "birthbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.shout": 1.75, "warn.jump": 1.75 },
  warn: (b, w) => (w.id !== b.x.m0 ? null : w.shape.kind === "ring" ? "warn.jump" : "warn.shout"),
  air(d, b) { d.bed("bigbang.stands", b.act === "roam" || b.act === "still" ? 0.8 : 0, b.pos); d.bed("bigbang.pants", b.act === "huge" ? 1 : 0, b.pos, 0.82 + 0.09 * (4 - (b.x.air ?? 4))); d.bed("bigbang.sways", b.act === "stun" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 1.6 : 1); },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => { // the voice of a giant, also out of a dot, and it grows with him. The whole white nothing answers
      const rate = Math.max(0.82, 1.06 - 0.1 * b.size); d.say(`boom.${name}`, "voice", { from: b.pos, delay, rate }); if (name === "tada") d.say(`boom.${name}`, "crook", { delay: delay + 0.22, rate: rate * 0.98, gain: 0.3 });
    };
    /** Each bang opens a chord, and it is fuller each time. In the end the whole of it stays. */
    const chord = (n: number, delay: number, length: number) => { d.notes("everychoir", [60, 67, 76, 84].slice(0, n), 0.03, { gain: 0.6, delay, length }); d.notes("everyhorn", [48, 55, 64].slice(0, n - 1), 0.02, { gain: 0.6, delay, length }); };
    const lit = (kind: string) => (b.parts ?? []).filter((p) => p.id.startsWith(kind) && p.act === "lit").length;
    const bells = (up: number, last = false) => { d.notes("birthbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("everyhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (last) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); };
    if (act === "enter" || act === "rise") { if (d.seldom("bigbang.hops", 2)) own("bigbang.hops"); }
    else if (act === "dot") says("tada");
    else if (act === "burst") { own("bigbang.bursts"); d.hush(6, 1.4); chord(b.x.air ? 4 : Math.min(3, b.stage), 0.5, 1.2); }
    else if (act === "land") d.say("piece.lands", "action", { from: at });
    else if (act === "shout") own("bigbang.shouts");
    else if (act === "jump") own("bigbang.jumps");
    else if (act === "thud") own("bigbang.thuds");
    else if (act === "pose") { says("chat", 0.1); d.notes("birthbell", [79, 84], 0.09, { gain: 0.8 }); } // pull the tab now!
    else if (act === "laugh") says("haha", 0.1);
    else if (act === "lamp") good("lamp.lights", { rate: lit("lamp") > 1 ? 1.26 : 1 }); // the second one a third higher
    else if (act === "out") d.say("lamp.dies", "action", { from: at });
    else if (act === "sputter") d.say("lamp.sputters", "action", { from: at });
    else if (act === "tab") good("card.springs");
    else if (act === "snap") d.say("card.snaps", "action", { from: at });
    else if (act === "rub") d.say("scribble.rubs", "action", { from: at, rate: 0.9 + 0.08 * 5 * Math.max(b.x.rub0 % 1 || 0, b.x.rub1 % 1 || 0, b.x.rub2 % 1 || 0) });
    else if (act === "star") good("star.shines", { rate: [1, 1, 1.122, 1.26][lit("star")] ?? 1 }); // one step higher each
    else if (act === "caught") { d.hush(8, 1.2); good("bigbang.caught", { delay: 0.1 }); }
    else if (act === "stun") { d.notes("birthbell", [79, 84], 0.09, { gain: 0.8 }); says("ohno", 0.1); } // now!
    else if (act === "hurt") { d.hush(11, 1); good("bigbang.hit"); bells(3 * (Math.min(3, b.stage) - 1)); }
    else if (act === "free") own("bigbang.shakes");
    else if (act === "puff") { const n = 3 - (b.x.air ?? 0); d.hush(8, n >= 3 ? 1.9 : 0.8); if (n >= 3) good("bigbang.deflates"); else good("bigbang.puffs", { rate: 0.85 + 0.16 * n }); bells(2 * n, n >= 3); } // each breath that goes out is higher than the last one
    else if (act === "swell") own("bigbang.swells");
    else if (act === "full") d.say("boom.woozy", "voice", { from: b.pos, delay: 0.7, rate: 1.75 }); // a dot again, and now the voice fits
    else if (act === "wake") says("aha", 0.3);
    else if (act === "end") chord(4, 0.35, 1.8); // the whole chord of the four bangs
    else if (act === "chat" && b.act === "roam") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "boom.fly" : "boom.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.7 }); },
  open: (b) => ["caught", "stun", "hurt", "huge", "puff", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
