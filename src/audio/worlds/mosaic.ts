import type { WorldSound } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune, type Mood } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

const waves = (m: Mood) => (m.wave ? 1 : 0), some = (n: number, wave = 1) => (m: Mood) => (m.wave >= wave && m.crooks >= n ? 1 : 0);

/** Sunlight through colored glass, under water. Two glass marimbas that fill each other's holes run like ripples, quick and straight, 141, and below them the tide only breathes twice in a bar. The spin turns once in four of its beats.
 * The harmony swings between C and D, so it always floats a little. The first wave is one crook with a lid and a riddle: there only one marimba plays, and the ear has time for him. */
export const mosaic: WorldSound = {
  pack: "world.mosaic",
  band: { lead: "flask", bell: "prism", brass: "conch", low: "conch", bass: "tide", pad: "bowed" },
  music: {
    id: "mosaic", bpm: 141, key: 4, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: ["C", "C F", "F G", "C"], tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "D", "C", "D", "Am", "F", "G", "G"], tunes: { ripple: tune("C5 .5 E5 .5 G5 .5 C6 1 G5 .5 E5 1 D5 .5 Gb5 .5 A5 .5 D6 1 A5 .5 Gb5 1 C5 .5 E5 .5 G5 .5 C6 1 B5 .5 G5 1 A5 .5 Gb5 .5 D5 .5 A4 1 D5 .5 Gb5 1 E5 .5 A5 .5 C6 .5 A5 1 E5 .5 C5 1 F5 .5 A5 .5 C6 .5 A5 1 F5 .5 C5 1 G5 .5 B5 .5 D6 .5 B5 1 G5 .5 D5 1 B5 .5 G5 .5 D5 .5 B4 1 D5 .5 G5 1") } }, // three, three, two: a stone skips over the water
      { bars: 8, chords: ["F", "C", "G", "Am", "F", "C", "G", "C"], tunes: { air: tune("A5 1.5 C6 1.5 A5 1 G5 1.5 E5 1.5 C5 1 B4 1.5 D5 1.5 G5 1 E5 3 - 1 A5 1.5 C6 1.5 D6 1 C6 1.5 G5 1.5 E5 1 D5 1.5 G5 1.5 B5 1 C6 3 - 1") } }, // somebody drifts by on his back
      { bars: 8, chords: ["Am", "D", "Am", "D", "F", "G", "C", "C"], tunes: { call: tune("A4 .5 C5 .5 E5 1.5 - 5.5 C5 .5 E5 .5 A5 1.5 - 5.5 F5 .5 A5 .5 C6 1.5 - 1.5 G5 .5 B5 .5 D6 1.5 - 1.5 E5 1 G5 1 C6 2 - 4"), echo: tune("- 4 Gb5 .5 A5 .5 D6 1.5 - 5.5 A5 .5 D6 .5 Gb6 1.5 - 13.5 C6 .5 G5 .5 E5 .5 G5 .5 C6 2") } }, // a shell calls, and the glass answers
      { bars: 2, chords: ["C", "D"] }, // a breath: only the ripples and the tide
      { bars: 4, rest: true, chords: ["C", "D", "F", "G"], tunes: { slow: tune("E5 2 G5 2 Gb5 2 A5 2 A5 2 C6 2 B5 4") } }, // the light goes over the floor
    ],
    layers: [
      { inst: "flask", gain: 1.05, lead: true, on: waves, play: sing("hero") }, { inst: "flask", gain: 1, lead: true, play: sing("air") }, { inst: "mallet", gain: 1.1, lead: true, play: sing("ripple") },
      { inst: "conch", gain: 0.75, lead: true, on: waves, play: sing("call") }, { inst: "prism", gain: 0.85, lead: true, on: waves, play: sing("echo") }, { inst: "bowed", gain: 1, rest: true, play: sing("slow") },
      { inst: "mallet", gain: 0.6, play: (b) => (b.phrase.tunes?.ripple ? figure("0..0..0.", 52, 0.6)(b) : figure("0.12.1.2", 64, 0.5)(b)) },
      { inst: "mallet", gain: 0.45, on: some(2), play: (b) => (b.phrase.tunes?.ripple ? figure("...1..1.", 64, 0.5)(b) : figure(".3..3.3.", 64, 0.5)(b)) }, // the other marimba stands in the holes of the first
      { inst: "prism", gain: 0.5, rest: true, play: (b) => (b.mood.wave === 0 || b.phrase.rest ? drops(0.2, 86, 7)(b) : []) },
      { inst: "tide", gain: 0.9, play: ground("0....0..", 1.6) },
      { inst: "drip", gain: 0.8, drum: true, rest: true, play: drum("..6....4", "...5..6.", ".4..6...") },
      { inst: "tile", gain: 0.8, drum: true, on: some(2), play: drum("..7...7.", "..7..47.") },
      { inst: "bowed", gain: 0.55, on: some(3), play: stab("6...", [64, 69], 3.7) },
      { inst: "pot", gain: 0.75, drum: true, on: some(3, 2), play: drum("8..6..5.", "8..6..5.", "8..6..5.", "8.68.688") },
      { inst: "surf", gain: 0.8, drum: true, on: some(4, 2), play: drum(".5.7.5.7") },
      { inst: "prism", gain: 0.42, on: some(4, 3), play: figure("0..2..1.", 84, 0.4) }, { inst: "conch", gain: 0.4, on: some(4, 3), play: stab("7..5....", [55, 64], 0.6) },
      { inst: "conch", gain: 0.5, on: (m) => m.danger, play: figure("0...a...", 50, 0.6) }, // something large swims under us
    ],
  },
  air(d) { d.bed("sea", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("sponge", "reward", { from: e.pos }); d.notes("prism", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    // The very first crook can only be hit from behind, after a switch. That is the riddle of the whole world, and its answer is a small gong: the big one hangs in the goal of the octopus.
    if (e.type === "ballHit" && s.phase === "wave" && s.wave === 1 && s.left === 1 && s.units.some((u) => u.id === e.unit && u.kind === "shield")) { d.hush(6, 0.8); d.notes("gong", [72], 0, { gain: 0.6, delay: 0.05, length: 1.6 }); d.notes("prism", [79, 84, 88, 91], 0.07, { gain: 0.8, delay: 0.12 }); }
    // Sprinkles that ring the gong are a shower on metal. The gong itself is told by the octopus.
    if (e.type === "bombBurst" && s.boss?.act === "bong") d.say("gong.sugar", "reward", { from: e.pos });
    return false;
  },
};
