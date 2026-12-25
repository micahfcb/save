import type { BossSound } from "../kinds.ts";
import { drops, drum, figure, ground, hold, sing, tune, type Note } from "../music/score.ts";

const GLASS = tune("G5 2 Ab5 1 G5 1 Eb5 2 F5 2 G5 1 D5 3 Eb5 2 C6 1 Ab5 1 F5 2 G5 1 F5 1 D5 1 C5 2 - 1");
const GLASS_CHORDS = ["Cm", "Cm", "Fm", "G", "Ab", "Fm", "G", "Cm"];
/** The hero tune, squeezed into his waltz. */
const HERO3: Note[] = tune("C5 1 D5 .5 E5 .5 D5 .5 C5 .5 A5 2! G5 1 E5 1 F5 .5 G5 .5 F5 .5 E5 .5 C6 2! B5 1");

/** A ghost asks for a dance: a waltz on wet glasses, with a grumpy reed for his feet. In lantern light the sun comes out for a moment. */
export const ghost: BossSound = {
  pack: "boss.ghost",
  music: {
    id: "ghost", beats: 3, minor: true, opening: [0, 1, 2, 3],
    bpm: (m) => (m.stage >= 3 ? 158 : m.stage === 2 ? 146 : 134), key: (m) => (m.stage >= 3 ? 2 : 0),
    phrases: [
      { bars: 8, chords: GLASS_CHORDS, tunes: { lead: GLASS } },
      { bars: 8, chords: ["Eb", "Bb", "Cm", "G", "Ab", "Eb", "G", "G"], tunes: { reed: tune("Bb4 2 G4 1 F4 3 Eb4 1 F4 1 G4 1 D4 3 C5 1 Eb5 1 Ab4 1 G4 2 Eb4 1 F4 1 D4 1 B3 1 G4 2 - 1"), high: tune("- 9 G5 1 B5 1 D6 1 - 9 G5 .5 Ab5 .5 B5 .5 D6 .5 F6 1") } },
      { bars: 4, chords: ["Cm", "Fm", "Cm", "G"], rest: true }, // he holds his breath, and so do we
      { bars: 4, chords: ["C", "C", "C F", "F G"], tunes: { hero: HERO3 } }, // we are still here
    ],
    layers: [
      { inst: "padMin", gain: 0.6, play: hold(true) }, { inst: "padMaj", gain: 0.6, play: hold(false) },
      { inst: "glass", gain: 0.95, lead: true, play: sing("lead") }, { inst: "glass", gain: 0.8, play: sing("high") },
      { inst: "glass", gain: 0.5, rest: true, play: (b) => (b.mood.stage < 0 || b.phrase.rest ? drops(0.18, 78, 8)(b) : []) },
      { inst: "bass", gain: 0.75, on: (m) => (m.stage > 0 ? 1 : 0), play: ground("0..", 1) },
      { inst: "pizz", gain: 0.85, on: (m) => (m.stage > 0 ? 1 : 0), play: figure(".11", 62, 0.5) }, { inst: "pizz", gain: 0.6, on: (m) => (m.stage > 0 ? 1 : 0), play: figure(".22", 62, 0.5) },
      { inst: "reed", gain: 0.75, lead: true, on: (m) => (m.stage > 0 ? 1 : 0), play: sing("reed") }, { inst: "horn", gain: 0.75, lead: true, on: (m) => (m.stage > 0 ? 1 : 0), play: sing("hero") },
      { inst: "pot", gain: 0.8, drum: true, on: (m) => (m.stage > 0 ? 1 : 0), play: drum("7..3..", "7..3..", "7.4434") },
      { inst: "tray", gain: 0.7, drum: true, rest: true, on: (m) => (m.stage > 0 ? 1 : 0), play: drum("..4.4.") },
      { inst: "spicc", gain: 0.6, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.1.2.", 60, 0.3) }, { inst: "brush", gain: 0.9, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("5.3.3.", "5.3344") },
      { inst: "spicc", gain: 0.55, on: (m) => (m.stage > 2 ? 1 : 0), play: figure("a10101", 72, 0.2) }, { inst: "snare", gain: 0.55, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("..5.5.", "..5.55") },
      { inst: "celesta", gain: 0.75, on: (m) => (m.open ? 1 : 0), play: figure("012321", 76, 0.6) },
    ],
  },
  // x.mark is the warning that he made. The ring of the breath lies at a lantern, far from him.
  warn: (b, w) => (w.id === b.x.mark ? { aim: "warn.swoop", draw: "warn.boo", inhale: "warn.inhale" }[b.act] ?? null : null),
  act(d, act, b, from) {
    if (act === "rise") { d.hush(9, 1.6); d.say("ghost.thin", "reward", { from, rate: 0.7 }); d.say("ghost.woo", "voice", { from, delay: 0.25 }); }
    else if (act === "startled") d.say("ghost.ouch", "voice", { from, delay: 0.1 });
    else if (act === "hurt") d.say("ghost.shrink", "reward", { from, delay: 0.1, length: 0.42, fadeOut: 0.08 }); // half of the way down: one more kick
    else if (act === "stuck") { d.say("stick", "reward", { from }); d.say("ghost.ouch", "voice", { from, delay: 0.1 }); }
    else if (act === "wake") { d.say("wokeUp", "crook", { from }); d.say("ghost.giggle", "voice", { from, delay: 0.25 }); }
    else if (act === "hang") { d.say("lanternOn", "reward", { delay: 1.1 }); d.notes("celesta", [72, 79, 84], 0.09, { delay: 1.2, gain: 0.8 }); } // the lantern in the jail
    else if (act === "swoop") d.say("ghost.swoop", "crook", { from });
    else if (act === "boo") { d.hush(6, 0.6); d.say("ghost.boo", "action", { from }); }
    else if (act === "blow") d.say("ghost.blow", "crook", { from });
    else if (act === "dizzy" && b.size > 0.5) { d.say("ghost.shrink", "reward", { from, delay: 0.12 }); d.say("dizzy", "crook", { from, delay: 0.6 }); }
    else if (act === "slip") { d.hush(8, 1.2); d.say("ghost.slip", "reward", { from }); d.say("ghost.giggle", "voice", { from, delay: 0.8, rate: 1.15 }); }
    else if (act === "chat" && b.act === "drift") d.say("ghost.woo", "voice", { from, gain: 0.55 });
  },
  solid(d, on, b) { d.say(on ? "ghost.solid" : "ghost.thin", on ? "reward" : "crook", { from: b.pos }); if (on) { d.say("ghost.tiny", "voice", { from: b.pos, delay: 0.35 }); d.notes("horn", [67, 72], 0.14, { gain: 0.5, delay: 0.3, length: 0.4 }); } },
  voice(d, why, _id, _b, from) { d.say(why === "hurt" ? "ghost.ouch" : "ghost.tiny", "voice", { from, delay: why === "hurt" ? 0.05 : why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => b.solid > 0.5 || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
