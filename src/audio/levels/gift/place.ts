import type { WorldSound } from "../../kinds.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The tune of the heroes in rounds of three beats, four bars of it, for places that dance. */
const HERO_THREE = tune("C5 .5 G4 .25 C5 .25 D5 .25 E5 .25 A5 1! G5 .5 E5 .5 C5 .25 E5 .25 F5 .25 G5 .25 C6 1! B5 .5 A5 .5 F5 .25 A5 .25 C6 .5 B5 .5 G5 .25 D5 .25 G5 .5 E5 .25 D5 .25 C5 1! G4 .5 C5 .5 - .5");
const HERO_THREE_CHORDS = ["C", "C F", "F G", "C"];

/** The Snow Globe: somebody has shaken it, and all flakes dance. Glass bells, a whistle of ice, a small choir that breathes clouds, and toy drums. A waltz of 106, one bar is one turn of the spin. */
export const world: WorldSound = {
  pack: "world.snowglobe",
  band: { lead: "snowchoir", bell: "flake", brass: "toyhorn", low: "toyhorn", bass: "nutbass", pad: "snowchoir" },
  music: {
    id: "snowglobe", beats: 3, bpm: 106, key: 2, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_THREE_CHORDS, tunes: { hero: HERO_THREE } },
      { bars: 8, chords: ["C", "Am", "F", "G", "C", "Em", "F G", "C"], tunes: { flakes: tune("E5 1.5 D5 .5 G5 1 C6 2 A5 1 A5 1 F5 .5 G5 .5 A5 1 B5 1 D5 2 E5 1.5 D5 .5 G5 1 B5 2 G5 1 A5 .5 C6 .5 A5 .5 B5 .5 G5 .5 D5 .5 E5 1 C5 1 - 1") } }, // the flakes choose their partners
      { bars: 8, chords: ["F", "C", "Dm", "Am", "F", "C", "D7", "G7"], tunes: { skate: tune("C6 1.5 A5 .5 F5 1 G5 2 E5 1 A5 1.5 F5 .5 D5 1 E5 2 C5 1 F5 .5 A5 .5 C6 1 F6 1 E6 1.5 C6 .5 G5 1 Gb5 .5 A5 .5 C6 1 A5 1 B5 1 G5 1 - 1"), bells: tune("- 5 C6 .5 E6 .5 - 5 A5 .5 C6 .5 - 5 E6 .5 G6 .5 - 5 F6 .5 D6 .5") } }, // long loops on the ice
      { bars: 8, chords: ["Am", "E", "Am", "E", "F", "C", "G", "G"], tunes: { drill: tune("A4 .75 A4 .25 C5 .5 A4 .5 E5 1 B4 .75 B4 .25 E5 .5 B4 .5 Ab4 1 A4 .75 A4 .25 C5 .5 E5 .5 A5 1 Ab5 1 E5 1 - 1 A5 .75 F5 .25 C5 .5 F5 .5 A5 1 G5 1 E5 1 C5 1 B4 .5 D5 .5 G5 1 B4 1 D5 1 G4 1 - 1") } }, // the toy guard. Nobody told them that a march has four beats
      { bars: 4, chords: ["C", "Am", "Dm", "G"] }, // a breath: bass, sleigh bells, and a flake here and there
      { bars: 4, rest: true, chords: ["C", "F", "C", "G"], tunes: { hush: tune("G5 1 E5 1 - 3 A5 .5 C6 .5 G5 1 - 3.5 D6 .5 B5 1"), tower: tune("- 2 G4 4 - 2 G4 3 - 1") } }, // all flakes lie. The clock tower, far away
    ],
    layers: [
      { inst: "toyhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "flake", gain: 1.05, lead: true, play: sing("flakes") }, { inst: "icewhistle", gain: 1, lead: true, play: sing("skate") }, { inst: "snowchoir", gain: 0.5, on: some(2), play: sing("skate", -12) }, { inst: "flake", gain: 0.6, on: waves, play: sing("bells") },
      { inst: "toyhorn", gain: 0.95, lead: true, on: waves, play: sing("drill") }, { inst: "flake", gain: 0.9, rest: true, play: sing("hush") }, { inst: "steeple", gain: 0.8, rest: true, play: sing("tower") },
      { inst: "flake", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.22, 86, 7)(b)) },
      { inst: "nutbass", gain: 0.95, play: (b) => ground(b.n % 2 ? "5....." : "0.....", 0.9)(b) }, { inst: "sleighbells", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5.....")(b) : drum("7.4.4.", "7.4.44")(b)) },
      { inst: "snowchoir", gain: 0.34, on: some(2), play: stab("..6.6.", [60, 64, 67], 0.55) }, // hm, ta, ta
      { inst: "tamtoy", gain: 0.75, drum: true, on: some(3), play: drum("..5.5.", "..5.55", "..5.5.", "7.5777") },
      { inst: "flake", gain: 0.5, on: some(3, 2), play: figure("012321", 79, 0.35) },
      { inst: "bigtoydrum", gain: 0.75, drum: true, on: some(4, 2), play: drum("8.....") },
      { inst: "toyhorn", gain: 0.36, on: some(4, 3), play: figure("..0.1.", 60, 0.35) }, { inst: "icewhistle", gain: 0.4, on: some(4, 3), play: figure("0..1..", 84, 0.9) },
      { inst: "nutbass", gain: 0.7, on: danger, play: figure("0.0.a.", 48, 0.4) }, // steps in deep snow
    ],
  },
  air(d) { d.bed("snowglobe", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("toydrum.bounce", "reward", { from: e.pos }); d.notes("flake", [79, 84, 91], 0.05, { gain: 0.9 }); return true; }
    if (e.type !== "boss" || s.boss) return false;
    // The presents of the waves. In one of them somebody cannot keep still.
    if (e.what === "giggle") d.say("present.giggle", "crook", { from: e.pos });
    else if (e.what === "burst") { d.say("present.pop", "reward", { from: e.pos }); d.notes("flake", [76, 79, 84, 88], 0.05, { gain: 0.9, delay: 0.06 }); }
    else if (e.what === "empty") d.say("present.empty", "world", { from: e.pos });
    return true;
  },
};
