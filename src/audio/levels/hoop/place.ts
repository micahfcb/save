import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The street court: a ball is the big drum, soles are the hi-hat, friends clap along at the fence, and a guitar talks with its mouth full. Slow, lazy funk, 106, and every second sixteenth comes late. */
export const world: WorldSound = {
  pack: "world.court",
  band: { lead: "wahguitar", bell: "hubcap", brass: "stoophorn", low: "stoophorn", bass: "bouncebass", pad: "stoopchoir" },
  music: {
    id: "court", bpm: 106, key: 3, minor: false, swing: 0.56, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C7", "C7", "F7", "F7", "C7", "C7", "G7", "F7"], tunes: { cross: tune("G4 .5 C5 .5 - .5 Eb5 .25 E5 .25 G5 .5 E5 .5 C5 1 - .5 Bb5 .5 G5 .5 E5 .5 G5 .5 E5 .25 C5 .25 G4 1 A4 .5 C5 .5 - .5 Eb5 .5 F5 .5 Eb5 .5 C5 1 - .5 A5 .5 F5 .5 Eb5 .5 C5 2 G4 .5 C5 .5 - .5 Eb5 .25 E5 .25 G5 .5 Bb5 .5 C6 1 - .5 C6 .5 Bb5 .5 G5 .5 E5 .5 G5 .5 C5 1 D5 .5 F5 .5 G5 .5 B5 .5 D6 1 B5 1 C6 .5 A5 .5 F5 .5 Eb5 .5 C5 1 - 1") } }, // left hand, right hand, and through the legs
      { bars: 4, chords: ["Am", "D7", "Dm", "G7"], tunes: { roof: tune("E5 1.5 C5 .5 A4 2 Gb5 1.5 D5 .5 A4 2 F5 1.5 D5 .5 A5 1 F5 1 G5 1 F5 .5 D5 .5 B4 1 - 1") } }, // the sun goes down between two water towers
      { bars: 4, chords: ["C", "F7", "C", "G7"], tunes: { fast: tune("C5 .25 E5 .25 G5 .5 C6 .5 G5 .5 E5 1 C5 1 F5 .25 A5 .25 C6 .5 Eb6 .5 C6 .5 A5 1 F5 1 E5 .25 G5 .25 C6 .5 E6 .5 C6 .5 G5 1 E5 1 D6 .5 B5 .5 G5 .5 F5 .5 D5 1 - 1") } }, // all of them run to the other side
      { bars: 4, chords: ["C7", "F7", "C7", "G7"] }, // a breath: ball and bass
      { bars: 4, rest: true, chords: ["C", "F", "C", "G"], tunes: { bench: tune("G5 .5 C6 .5 - 2 E6 1 - 2 C6 .5 A5 .5 - 1 G5 1 - 2 E6 .5 C6 .5 D6 1 - 3") } }, // water break. Somebody still dribbles
    ],
    layers: [
      { inst: "stoophorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "wahguitar", gain: 1, lead: true, play: sing("cross") }, { inst: "stoopchoir", gain: 1, lead: true, play: sing("roof") }, { inst: ["wahguitar", "stoophorn"], gain: 0.95, lead: true, on: waves, play: sing("fast") }, { inst: "hubcap", gain: 0.9, rest: true, play: sing("bench") },
      { inst: "hubcap", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "bouncebass", gain: 0.95, play: (b) => ground(b.n % 2 ? "0..0...8..5.0.8." : "0..0..0...8.5...", 0.3)(b) },
      { inst: "dribble", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("7...5...7...5...", "7...5...7.5.3.2.")(b) : drum("8.....5.7..5....", "8.....5.7..5..5.")(b)) },
      { inst: "handclap", gain: 0.8, drum: true, on: waves, play: drum("....7.......7...", "....7.......7...", "....7.......7...", "....7..5....7.77") }, { inst: "soles", gain: 0.6, drum: true, on: some(2), play: drum("..5...5...5...6.", "..5...5.5.5...6.") },
      { inst: "wahguitar", gain: 0.36, on: some(2), play: stab("..6..5....6...5.", [60, 64, 70], 0.15) },
      { inst: "stoophorn", gain: 0.42, on: some(3, 2), play: stab("......7.......65", [55, 60, 64], 0.2) }, { inst: "stoopchoir", gain: 0.42, on: some(3, 2), play: stab("5.......5.......", [60, 64, 67], 1.6) },
      { inst: "hubcap", gain: 0.38, on: some(4, 3), play: figure("0.12.1.30.12.1.3", 81, 0.2) }, { inst: "handclap", gain: 0.45, drum: true, on: some(4, 3), play: drum(".......4.4......") },
      { inst: "bouncebass", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // heavy steps behind the fence
    ],
  },
  air(d) { d.bed("court", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && !s.boss) { // a blue ball that somebody throws: one step up for each head
      if (e.what === "throw") d.say("ball.throw", "action", { from: e.pos });
      else if (e.what === "bonk") { const p = s.idea?.parts ?? [], i = p.findIndex((q) => Math.hypot(q.pos[0] - e.pos[0], q.pos[2] - e.pos[2]) < 1.5), n = Math.max(1, Math.min(3, 3 - (s.idea?.x[`left${i + 1}`] ?? 2))); d.say("ball.bonk", "reward", { from: e.pos, rate: 0.86 + 0.14 * n }); d.notes("hubcap", [[72, 76], [76, 79], [79, 84, 88]][n - 1], 0.06, { gain: 0.8, delay: 0.03 }); }
      else if (e.what === "pop") d.say("ball.pop", "crook", { from: e.pos, gain: 0.8 });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("fence.bounce", "reward", { from: e.pos }); d.notes("hubcap", [72, 76, 82], 0.05, { gain: 0.8 }); return true;
  },
};
