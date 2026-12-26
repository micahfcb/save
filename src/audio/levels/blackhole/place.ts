import type { WorldSound } from "../../kinds.ts";
import { HERO } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** Out here the tune of the heroes takes its time. */
const HERO_WIDE = HERO.map((n) => ({ ...n, beat: 2 * n.beat, len: 2 * n.len }));

/** The Star Room: a dome at night. Something glides without wings, glass stars answer, and below it all a slow warm light. 141, but it breathes only at every second beat. */
export const world: WorldSound = {
  pack: "world.space",
  band: { lead: "glider", bell: "starglass", brass: "skyhorn", low: "skyhorn", bass: "deepsyn", pad: "widepad" },
  music: {
    id: "space", bpm: 141, key: 5, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 8, chords: ["C", "C", "C", "F", "F", "G", "C", "C"], tunes: { hero: HERO_WIDE } },
      { bars: 8, chords: ["C", "C", "D", "D", "F", "F", "C", "C"], tunes: { orbit: tune("E5 3 G5 1 C6 4 A5 3 Gb5 1 D5 4 C6 2 A5 2 F5 3 A5 1 G5 4 E5 2 - 2") } }, // round the first planet, and the next one comes into view
      { bars: 8, chords: ["Am", "Em", "F", "C", "Am", "Em", "F", "G"], tunes: { stars: tune("A5 1 C6 1 E6 2 B5 1 E6 1 G5 2 A5 1 C6 1 F6 2 E6 2 C6 2 A5 1 C6 1 E6 2 G5 1 B5 1 E6 2 A5 1 F5 1 C6 2 B5 2 D6 1 - 1") } }, // somebody turns the telescope
      { bars: 8, chords: ["Ab", "Bb", "C", "C", "Ab", "Bb", "C", "G"], tunes: { comet: tune("C5 2 Eb5 2 D5 2 F5 2 G5 3 E5 1 C5 4 Ab5 2 Eb5 2 Bb5 2 F5 2 C6 3 G5 1 D5 2 B4 1 - 1") } }, // and there it comes
      { bars: 4, chords: ["C", "Am", "F", "G"] }, // a breath
      { bars: 4, rest: true, chords: ["C", "D", "C", "G"], tunes: { far: tune("G5 1 - 2 E6 1 A5 1 - 2 Gb5 1 E6 1 G5 1 - 2 D6 1 - 2 B5 1") } }, // nothing, and nothing, and a star
    ],
    layers: [
      { inst: "skyhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "glider", gain: 1, lead: true, play: sing("orbit") }, { inst: "starglass", gain: 1, lead: true, play: sing("stars") }, { inst: ["skyhorn", "glider"], gain: 1, lead: true, on: waves, play: sing("comet") }, { inst: "starglass", gain: 0.9, rest: true, play: sing("far") },
      { inst: "starglass", gain: 0.42, play: (b) => (b.mood.wave ? [] : drops(0.16, 86, 8)(b)) },
      { inst: "widepad", gain: 0.42, play: stab("8.......", [60, 64, 67], 3.8) }, { inst: "deepsyn", gain: 0.9, play: (b) => ground(b.n % 2 ? "0.......5..." : "0...........", 1.6)(b) },
      { inst: "stardust", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("4.......")(b) : drum("6...4...", "6...4.4.")(b)) },
      { inst: "deepsyn", gain: 0.55, on: some(2), play: figure("..0...0.", 57, 0.5) },
      { inst: "moondrum", gain: 0.8, drum: true, on: some(2), play: drum("8.......", "8.....5.") }, { inst: "airclap", gain: 0.75, drum: true, on: some(3), play: drum("....7...", "....7..4") },
      { inst: "starglass", gain: 0.42, on: some(3, 2), play: figure("0.1.2.3.2.1.0.1.", 79, 0.4) }, { inst: "stardust", gain: 0.6, drum: true, on: some(4, 2), play: drum("..5.5.5.") },
      { inst: "glider", gain: 0.34, on: some(4, 3), play: figure("0...1...", 72, 1.8) }, { inst: "moondrum", gain: 0.6, drum: true, on: some(4, 3), play: drum("...6....", "...6..66") },
      { inst: "deepsyn", gain: 0.6, on: danger, play: figure("0.0.a.a.", 50, 0.4) }, // something large moves in front of the stars
    ],
  },
  air(d) { d.bed("space", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("drum.float", "reward", { from: e.pos }); d.notes("starglass", [76, 79, 86], 0.06, { gain: 0.9 }); return true; }
    // In the waves the little planets lie on their cups, and a kick sends them off.
    if (e.type === "propOff") { d.say("planet.kick", "action", { from: e.pos }); d.notes("starglass", [79, 84], 0.07, { gain: 0.7, delay: 0.06 }); return true; }
    if (e.type === "propOn") { d.say("planet.grown", "world", { from: e.pos }); return true; }
    if (e.type === "pepperSwing") { d.say("cup.empty", "world", { from: e.pos }); return true; }
    return false;
  },
};
