import type { WorldSound } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune, type Layer, type Mood } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

/** The beat is counted double here, so the hero tune takes two of these beats for each of its own. */
const HERO_WIDE = HERO.map((n) => ({ ...n, beat: 2 * n.beat, len: 2 * n.len }));

/** Who sings the tunes: the whistle, and in round 3 somebody by the lamp, on a clay flute. */
const day = (m: Mood) => (m.round < 3 ? 1 : 0), lamp = (m: Mood) => (m.round > 2 ? 1 : 0), waves = (m: Mood) => (m.wave ? 1 : 0);

/** A spring morning on somebody's sofa: a ukulele, a whistle, a comb with paper, hands that clap, and the sewing machine keeps the time. An easy stroll that is counted fast, 176, so one turn of the spin is five of its beats.
 * Round 2 is the candy shop: a step higher, and thimbles ring along with every tune. Round 3 is late in the day: lower, with a clay flute and neighbors who hum. */
export const felt: WorldSound = {
  pack: "world.felt",
  band: { lead: "whistler", bell: "thimble", brass: "kazoo", low: "bumble", bass: "gut", pad: "hum" },
  music: {
    id: "felt", bpm: 176, key: (m) => [5, 7, 2][m.round - 1], minor: false, opening: [1, 0, 3, 2, 4, 0, 5],
    phrases: [
      { bars: 8, chords: ["C", "C", "C", "F", "F", "G", "C", "C"], tunes: { hero: HERO_WIDE } },
      { bars: 8, chords: ["C", "C", "F", "F", "G", "G", "C", "C"], tunes: { air: tune("G4 1 C5 .5 E5 1 D5 .5 C5 1 E5 1.5 G5 1.5 - 1 A5 1 F5 .5 A5 1 G5 .5 F5 1 A5 1.5 C6 1.5 - 1 B5 1 G5 .5 D5 1 E5 .5 F5 1 G5 1.5 B5 1.5 A5 .5 B5 .5 C6 1 G5 .5 E5 1 D5 .5 E5 1 C5 2 - 2") } }, // hands in the pockets
      { bars: 8, chords: ["Am", "Em", "F", "C", "Am", "Em", "F", "G"], tunes: { pick: tune("A4 .5 C5 .5 E5 .5 A5 1 E5 .5 C5 1 G4 .5 B4 .5 E5 .5 G5 1 E5 .5 B4 1 A4 .5 C5 .5 F5 .5 A5 1 F5 .5 C5 1 G4 .5 C5 .5 E5 .5 G5 1 E5 .5 C5 1 A4 .5 C5 .5 E5 .5 A5 1 B5 .5 C6 1 B5 .5 G5 .5 E5 .5 B4 1 E5 .5 G5 1 A5 .5 F5 .5 C5 .5 A4 1 C5 .5 F5 1 B4 .5 D5 .5 G5 .5 B5 1 G5 .5 D5 1") } }, // between the knitted hills
      { bars: 8, chords: ["F", "F", "C", "C", "D", "D", "G", "G"], tunes: { call: tune("C5 .5 C5 .5 A4 1 F4 1 - 5 C5 .5 C5 .5 G4 1 E4 1 - 5 D5 .5 D5 .5 A4 1 Gb4 1 - 5 D5 .5 D5 .5 B4 1 G4 1 - 1"), answer: tune("- 4 F5 .5 A5 .5 C6 1 A5 1 - 5 E5 .5 G5 .5 C6 1 G5 1 - 5 Gb5 .5 A5 .5 D6 1 A5 1 - 5 G5 .5 B5 .5 D6 1 B5 1") } }, // one asks with the comb, one whistles back
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: only the machine, the tub and a few chords
      { bars: 5, rest: true, chords: ["C", "F", "C", "G", "C"], tunes: { slow: tune("G4 .5 C5 .5 E5 1 G5 2 F5 .5 A5 .5 C6 3") } }, // the thread is at its end. A new one goes through the eye, and the pedal starts again
    ],
    layers: [
      { inst: "whistler", gain: 1, lead: true, on: (m) => day(m) * waves(m), play: sing("hero") }, { inst: "whistler", gain: 0.95, lead: true, on: day, play: sing("air") }, { inst: "whistler", gain: 0.85, lead: true, on: (m) => day(m) * waves(m), play: sing("answer") },
      { inst: "ocarina", gain: 1.1, lead: true, on: (m) => lamp(m) * waves(m), play: sing("hero") }, { inst: "ocarina", gain: 1.05, lead: true, on: lamp, play: sing("air") }, { inst: "ocarina", gain: 0.95, lead: true, on: (m) => lamp(m) * waves(m), play: sing("answer") },
      ...["hero", "air", "answer"].map((part): Layer => ({ inst: "thimble", gain: 0.55, on: (m) => (m.round === 2 ? 1 : 0) * (part === "air" ? 1 : waves(m)), play: sing(part) })),
      { inst: "hum", gain: 0.36, on: lamp, play: (b) => (b.n % 2 ? [] : stab("6...", [60, 67], 3.6)(b)) },
      { inst: "kazoo", gain: 0.75, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("call") },
      { inst: "uke", gain: 1.15, lead: true, play: sing("pick") }, { inst: "uke", gain: 0.9, rest: true, play: sing("slow") },
      { inst: "stitch", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest ? (b.n === 4 ? drum("3...4.56")(b) : []) : drum("7.4.6.4.", "7.4.6.44")(b)) },
      { inst: "thimble", gain: 0.45, play: (b) => (b.mood.wave ? [] : drops(0.2, 84, 7)(b)) },
      { inst: "gut", gain: 0.85, play: ground("0..5..0.", 0.8) }, // three, three, two: that is the sway
      { inst: "uke", gain: 0.5, play: stab("..5...6.", [62, 67], 0.35) },
      { inst: "uke", gain: 0.42, on: (m) => (m.crooks > 1 ? 1 : 0), play: stab("7..46..6", [65, 72], 0.4) }, // down, up-down, up: the hole between them belongs to the other strum
      { inst: "hands", gain: 0.8, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("....8...", "....8...", "....8..6", "....8.68") },
      { inst: "beans", gain: 0.8, drum: true, on: (m) => (m.wave > 1 && m.crooks > 2 ? 1 : 0), play: drum("5.375.37") },
      { inst: "pizz", gain: 0.75, on: (m) => (m.crooks > 3 ? 1 : 0), play: (b) => (b.phrase.tunes?.pick ? [] : figure("0..1..2.", 67, 0.4)(b)) },
      { inst: "block", gain: 0.75, drum: true, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: drum("..6..6..", "..6..66.") },
      { inst: "hum", gain: 0.42, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: stab("7...", [64, 69], 3.4) },
      { inst: "bumble", gain: 0.5, on: (m) => m.danger, play: figure("0...a...", 50, 0.6) }, // somebody tiptoes, with very large feet
    ],
  },
  /** A pepper in the air is heard until it lands. */
  air(d, s) { d.bed("meadow", 1); const p = s.peppers?.[0]; d.bed("pepper.fly", p ? 1 : 0, p?.pos); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("cushion.bounce", "reward", { from: e.pos }); d.notes("thimble", [76, 79, 84], 0.05, { gain: 0.9 }); }
    else if (e.type === "propOff") { d.say("pepper.pick", "reward", { from: e.pos }); d.notes("thimble", [79, 86], 0.07, { gain: 0.8, delay: 0.1 }); }
    else if (e.type === "propOn") d.say("pepper.ripe", "crook", { from: e.pos });
    else if (e.type === "pepperSwing") d.say("pepper.swing", "action", { from: e.pos });
    else return false;
    return true;
  },
};
