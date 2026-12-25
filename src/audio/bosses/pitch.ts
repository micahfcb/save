import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** His parts that began this in the present frame. */
const young = (b: Boss, act: string) => (b.parts ?? []).filter((p) => p.act === act && p.t < 0.08);
/** Which part keeps its warning under which name. */
const FLAGS = ["m1", "m2", "m3", "m4"];

/** The field plays his own hymn on the tuba, far too slow and far too proud. The crowd has to clap. */
export const pitch: BossSound = {
  pack: "boss.pitch",
  music: {
    id: "pitch", minor: true, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? -1 : -3), bpm: (m) => (m.stage >= 3 ? 136 : m.stage === 2 ? 124 : 112),
    phrases: [
      { bars: 4, chords: ["Cm", "G", "Cm", "G"], tunes: { low: tune("C3 1 Eb3 .5 G3 .5 C4 1 - 1 D3 1 G3 .5 D3 .5 B2 1 - 1 C3 1 Eb3 .5 G3 .5 C4 .5 D4 .5 Eb4 1 D4 .5 B3 .5 G3 .5 F3 .5 G3 1 - 1") } },
      { bars: 4, chords: ["Ab", "Eb", "Fm", "G"], tunes: { brass: tune("C5 1 Eb5 .5 C5 .5 Ab4 1 - 1 Bb4 1 G4 .5 Bb4 .5 Eb5 1 - 1 Ab4 .5 C5 .5 F5 1 Eb5 .5 C5 .5 Ab4 1 B4 .5 D5 .5 G5 1 - 2") } },
      { bars: 2, chords: ["Cm", "G"], rest: true }, // the stadium holds its breath
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } }, // our side sings
    ],
    layers: [
      { inst: "tuba", gain: 1, lead: true, play: sing("low") }, { inst: "cornet", gain: 0.72, lead: true, on: fight, play: sing("brass") }, { inst: "cornet", gain: 0.85, lead: true, on: fight, play: sing("hero") },
      { inst: "clap", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("............4...")(b) : drum("............6.6.", "............6.6.", "........6.6.666.")(b)) }, // in the holes of his hymn
      { inst: "tuba", gain: 0.7, on: fight, play: (b) => (b.phrase.tunes?.low ? [] : ground("0...5...", 0.6)(b)) },
      { inst: "pot", gain: 0.85, drum: true, on: fight, play: drum("8...8.4.", "8...8.4.", "8.4.8.88") }, { inst: "flap", gain: 0.85, drum: true, on: fight, play: drum("..3.7..3..3.7.33", "..3.7..3..3.7.33", "..337.33..337777") },
      { inst: "concertina", gain: 0.4, on: fight, play: stab("..7...7.", [60, 67], 0.3) },
      { inst: "pizz", gain: 0.7, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.12.121", 64, 0.4) }, { inst: "snare", gain: 0.5, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("5.335.335.335.55") },
      { inst: "cornet", gain: 0.42, on: (m) => (m.stage > 2 ? 1 : 0), play: (b) => (b.phrase.tunes?.low ? stab("....6..6", [63, 67], 0.25)(b) : []) },
      { inst: "glock", gain: 0.7, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 78, 0.5) },
    ],
  },
  // x.m1 to m4 are the warnings of the flags, x.mb the one of the big ball. Two flags at once are one danger and one cue.
  warn: (b, w) => (w.id === b.x.mb ? "warn.shoot" : FLAGS.some((m) => b.x[m] === w.id) ? "warn.poke" : null),
  act(d, act, b, from) {
    const good = (name: string, more = {}) => d.say(name, "reward", { from, ...more });
    if (act === "rise") { d.hush(9, 1.9); good("pitch.up", { rate: 0.75 }); d.say("pitch.laugh", "voice", { from, delay: 1.65 }); }
    else if (act === "getup") d.say("pitch.up", "crook", { from, rate: 1.5, gain: 0.7 });
    else if (act === "poke") d.say("pitch.poke", "crook", { from });
    else if (act === "stick") { const f = young(b, "stuck")[0]; if (!f || (f.pos[0] === from[0] && f.pos[2] === from[2])) good("pitch.stuck", { gain: b.act === "aim" ? 0.4 : 1 }); } // two poles in one moment are one sound, and a small one when the next pair is already drawn back
    else if (act === "tug") d.say("pitch.tug", "voice", { from, delay: 0.5 });
    else if (act === "pull") { good(b.act === "fall" && !young(b, "pulled").length ? "stand.slap" : "pitch.pull"); d.notes("glock", [76, 79, 84], 0.06, { gain: 0.8, delay: 0.12 }); }
    else if (act === "fall") { d.hush(5, 0.9); good("pitch.fall"); d.say("pitch.fly", "voice", { from, length: 0.5, fadeOut: 0.1 }); }
    else if (act === "open") { d.say("pitch.open", "reward", { from }); d.notes("cornet", [67, 72], 0.14, { gain: 0.5, delay: 0.25, length: 0.4 }); } // now!
    else if (act === "shoot") d.say("pitch.shoot", "crook", { from });
    else if (act === "back") d.notes("glock", [72, 79, 84, 91], 0.05, { gain: 0.9, delay: 0.05 }); // the kick itself is heard as a hit. This is: right, back to him!
    else if (act === "gulp") { d.hush(6, 0.7); good("pitch.gulp"); d.notes("cornet", [64, 67, 72], 0.07, { gain: 0.7, delay: 0.1, length: 0.5 }); if (b.act === "getup") { d.say("crowd.ooh", "world", { delay: 0.45 }); d.say("pitch.laugh", "voice", { from, delay: 0.75 }); } else d.say("crowd.cheer", "world", { delay: 0.25 }); } // his last trick: he swallows it and gets up all the same
    else if (act === "clang") { d.say("pitch.clang", "crook", { from }); d.say("pitch.laugh", "voice", { from, delay: 0.25 }); }
    else if (act === "burp") { d.say("pitch.burp", "voice", { from }); d.say("crowd.ooh", "world", { delay: 0.6 }); }
    else if (act === "full") good("pitch.fold", { delay: 0.35 });
    else if (act === "wake") { d.say("wokeUp", "crook", { from }); d.say("pitch.laugh", "voice", { from, delay: 0.25 }); }
    else if (act === "slip") { d.hush(8, 1.2); d.say("pitch.up", "reward", { from, rate: 1.1 }); d.say("pitch.laugh", "voice", { from, delay: 0.9 }); }
    else if (act === "chat" && b.act === "drift") d.say("pitch.laugh", "voice", { from, gain: 0.55 });
  },
  // A ball that counts goes into his mouth, or is his own big one: then he swallows, and has no mouth free for an "ouch".
  voice(d, why, _id, _b, from) { if (why !== "hurt") d.say("pitch.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => b.x.mouth > 0.5 || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
