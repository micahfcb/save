import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The race track on a table: a thumb slaps the bass, a guitar with a loose string, spanners as bells, and four pistons are the drums. 141, straight on. */
export const world: WorldSound = {
  pack: "world.racetrack",
  band: { lead: "twang", bell: "spanner", brass: "tailpipe", low: "tailpipe", bass: "slapbass", pad: "garageorgan" },
  music: {
    id: "racetrack", bpm: 141, key: -3, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "C", "F", "F", "C", "C", "G7", "C"], tunes: { grid: tune("G4 .5 G4 .5 C5 .5 E5 .5 G5 1 E5 1 A5 .5 G5 .5 E5 .5 C5 .5 E5 2 A4 .5 A4 .5 C5 .5 F5 .5 A5 1 F5 1 C6 .5 A5 .5 F5 .5 A5 .5 C5 2 E5 .5 E5 .5 G5 .5 C6 .5 E6 1 C6 1 D6 .5 C6 .5 A5 .5 G5 .5 E5 2 D5 .5 G5 .5 B5 .5 D6 .5 B5 1 G5 1 C6 .5 G5 .5 E5 .5 G5 .5 C5 1 - 1") } }, // engines on
      { bars: 8, chords: ["Am", "F", "C", "G", "Am", "F", "G", "G7"], tunes: { straight: tune("A5 1.5 B5 .5 C6 1 A5 1 A5 1.5 G5 .5 F5 2 G5 1.5 A5 .5 G5 1 E5 1 D5 1 G5 1 B5 2 C6 1.5 B5 .5 A5 1 E5 1 F5 1 A5 1 C6 2 B5 .5 D6 .5 B5 .5 G5 .5 D5 1 G5 1 F5 1 D5 1 G5 1 - 1") } }, // the long straight, with the sun in the mirror
      { bars: 4, chords: ["Dm", "G7", "Em", "A7"], tunes: { curves: tune("D5 .5 F5 .5 A5 .5 D6 .5 A5 1 F5 1 B5 .5 G5 .5 F5 .5 D5 .5 G5 1 B5 1 E5 .5 G5 .5 B5 .5 E6 .5 B5 1 G5 1 Db6 .5 A5 .5 G5 .5 E5 .5 A5 1 - 1") } }, // left, right, left
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: thumb and pistons
      { bars: 4, rest: true, chords: ["C", "G7", "F", "G7"], tunes: { pit: tune("G5 .5 E5 .5 - 2 C6 1 - 2 B5 .5 D6 .5 - 1 A5 1 - 2 C6 1 - 1 D6 1 - 2") } }, // a stop at the box. Somebody drops a spanner
    ],
    layers: [
      { inst: "tailpipe", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "twang", gain: 1, lead: true, play: sing("grid") }, { inst: "tailpipe", gain: 0.95, lead: true, play: sing("straight") }, { inst: ["twang", "tailpipe"], gain: 0.9, lead: true, on: waves, play: sing("curves") }, { inst: "spanner", gain: 0.9, rest: true, play: sing("pit") },
      { inst: "spanner", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.2, 86, 7)(b)) },
      { inst: "slapbass", gain: 0.95, play: (b) => ground(b.n % 2 ? "0.080.0.5.0850.8" : "0.080.0.0.085.8.", 0.2)(b) },
      { inst: "pistons", gain: 0.65, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...3...4...3...")(b) : drum("7.5.6.5.7.5.6.55")(b)) },
      { inst: "bonnetsnare", gain: 0.8, drum: true, on: waves, play: drum("..7...7.", "..7...7.", "..7...7.", "..7..577") }, { inst: "gaspedal", gain: 0.85, drum: true, on: some(2), play: drum("8...8...", "8...8.6.") },
      { inst: "garageorgan", gain: 0.38, on: some(2), play: stab(".6.6.6.6", [60, 64, 67], 0.25) },
      { inst: "twang", gain: 0.42, on: some(3, 2), play: figure("0.0.1.0.2.0.1.0.", 57, 0.18) }, { inst: "tailpipe", gain: 0.4, on: some(3, 2), play: stab("......75", [55, 60, 64], 0.2) },
      { inst: "spanner", gain: 0.4, on: some(4, 3), play: figure("0123012301230123", 81, 0.15) }, { inst: "pistons", gain: 0.5, drum: true, on: some(4, 3), play: drum(".4.4.4.4.4.4.4.4") },
      { inst: "slapbass", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // something big changes gear
    ],
  },
  air(d, s) {
    d.bed("racetrack", 1);
    const parts = s.boss ? s.boss.parts : s.idea?.parts, now = parts?.find((p) => p.id.startsWith("switch") && p.act === "now"), cart = s.boss ? undefined : s.idea?.parts?.find((p) => p.id === "cart");
    d.bed("switch.now", now ? 1 : 0, now?.pos, 1, "world", true); // it burns: a kick counts
    d.bed("cart.purrs", cart && cart.act !== "boing" ? 1 : 0, cart?.pos, cart?.act === "side" ? 1.45 : cart?.act === "back" ? 0.8 : 1);
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("tires.bounce", "reward", { from: e.pos }); d.notes("spanner", [72, 76, 84], 0.05, { gain: 0.8 }); return true; }
    if (e.type !== "boss" || s.boss) return false;
    if (e.what === "set") { d.say("switch.set", "action", { from: e.pos }); d.notes("spanner", [79, 84], 0.07, { gain: 0.8, delay: 0.08 }); }
    else if (e.what === "early") d.say("switch.twang", "crook", { from: e.pos });
    else if (e.what === "cart") d.say("cart.knocks", "reward", { from: e.pos });
    else if (e.what === "boing") { d.hush(5, 0.6); d.say("cart.flips", "reward", { from: e.pos }); }
    return true;
  },
};
