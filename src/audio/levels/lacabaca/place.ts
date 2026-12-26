import type { Boss, V3 } from "../../../contract.ts";
import type { Desk, WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/**
 * The four drum pads. Each has one tone for ever: la C5, ca E5, ba G5, ka C6 (`WORDS` in sounds-place.ts), and he sings the same ones. So the music here is always in C, also at the boss.
 * They are beds, because a bed is the only sound that is played exactly as high as it was made. All others are a little different each time.
 */
const RINGS = 0.7;
export function pads(d: Desk, parts: Boss["parts"]) { for (const id of ["la", "ca", "ba", "ka"]) { const p = parts?.find((q) => q.id === id), on = p?.act === "good" && p.t < RINGS; d.bed(`pad.${id}`, on ? 1 : 0, p?.pos as V3 | undefined, 1, "world", true); } }

/** Songland: a brass band on a hill of sugar, and the lollies sing along. Its march begins with the four tones of the pads, so everybody knows the song before the boss comes. 141, always in C. */
export const world: WorldSound = {
  pack: "world.songland",
  band: { lead: "lollychoir", bell: "sugarbell", brass: "bandhorn", low: "bandhorn", bass: "sousa", pad: "lollychoir" },
  music: {
    id: "songland", bpm: 141, key: 0, minor: false, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "C", "G7", "G7", "F", "C", "G7", "C"], tunes: { march: tune("C5 1 E5 1 G5 1 C6 1 A5 .5 G5 .5 E5 1 G5 2 D5 1 F5 1 G5 1 B5 1 A5 .5 G5 .5 F5 1 D5 2 F5 1 A5 1 C6 1 A5 1 G5 .5 A5 .5 G5 .5 E5 .5 C5 2 D5 .5 E5 .5 F5 .5 G5 .5 B5 1 D6 1 C6 1 G5 1 C5 1 - 1") } }, // la, ca, ba, ka!
      { bars: 8, chords: ["F", "C", "F", "C", "D7", "G7", "C", "G7"], tunes: { choir: tune("A4 1.5 C5 .5 F5 2 E5 1.5 G5 .5 C5 2 A4 1 C5 1 F5 1 A5 1 G5 2 E5 2 Gb5 1.5 A5 .5 D5 2 B4 1 D5 1 G5 2 E5 .5 F5 .5 G5 .5 E5 .5 C5 2 D5 1 B4 1 G4 1 - 1") } }, // the lollies, with their hands on their hearts
      { bars: 8, chords: ["Am", "E7", "Am", "D7", "F", "C", "D7", "G7"], tunes: { hills: tune("A5 .5 C6 .5 E6 .5 C6 .5 A5 1 E5 1 Ab5 .5 B5 .5 D6 .5 B5 .5 Ab5 1 E5 1 A5 .5 C6 .5 E6 .5 C6 .5 A5 1 C6 1 Gb5 .5 A5 .5 D6 .5 A5 .5 Gb5 1 D5 1 A5 .5 C6 .5 F6 .5 C6 .5 A5 1 F5 1 G5 .5 C6 .5 E6 .5 C6 .5 G5 1 E5 1 Gb5 .5 A5 .5 C6 .5 A5 .5 D6 1 Gb5 1 G5 1 B5 1 D6 1 - 1") } }, // up and down, up and down
      { bars: 4, chords: ["C", "Am", "D7", "G7"] }, // a breath: oom, pah
      { bars: 4, rest: true, chords: ["C", "F", "C", "G7"], tunes: { far: tune("C6 1 - 2 E6 1 - 2 A5 1 - 1 G5 1 - 2 C6 1 - 1 B5 1 - 2") } }, // the band turns its pages
    ],
    layers: [
      { inst: "bandhorn", gain: 1, lead: true, on: waves, play: sing("hero") }, { inst: ["bandhorn", "piccolino"], gain: 0.95, lead: true, play: sing("march") }, { inst: "lollychoir", gain: 1.05, lead: true, play: sing("choir") }, { inst: "piccolino", gain: 0.9, lead: true, on: waves, play: sing("hills") }, { inst: "sugarbell", gain: 0.9, rest: true, play: sing("far") },
      { inst: "sugarbell", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.2, 86, 7)(b)) },
      { inst: "sousa", gain: 0.95, play: ground("0.5.", 0.6) }, { inst: "paradesnare", gain: 0.7, drum: true, play: drum("..5...5.", "..5..45.", "..5...5.", "..5.5677") },
      { inst: "bandhorn", gain: 0.36, on: some(2), play: stab(".6.6", [55, 60, 64], 0.3) }, // pah, pah
      { inst: "bigbass", gain: 0.8, drum: true, on: some(2), play: drum("8.7.", "8.7.", "8.7.", "8.77") }, { inst: "paradesnare", gain: 0.55, drum: true, on: some(3), play: drum("4.455.45") },
      { inst: "plates", gain: 0.6, drum: true, on: some(3, 2), play: drum(".6.6") }, { inst: "sugarbell", gain: 0.45, on: some(4, 2), play: figure("0.2.1.3.", 81, 0.4) },
      { inst: "piccolino", gain: 0.4, on: some(4, 3), play: figure("..1...2.", 86, 0.3) }, { inst: "sousa", gain: 0.5, on: some(4, 3), play: ground("...0...5", 0.25) },
      { inst: "sousa", gain: 0.7, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the tuba player has seen something
    ],
  },
  air(d, s) { d.bed("songland", 1); pads(d, s.boss ? s.boss.parts : s.idea?.parts); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("chime.bounce", "reward", { from: e.pos }); d.notes("sugarbell", [72, 76, 79, 84, 88], 0.04, { gain: 0.9 }); return true; }
    if (e.type !== "boss" || s.boss) return false;
    if (e.what === "tone") { d.say("pad.skin", "action", { from: e.pos }); d.say("pad.party", "reward", { from: e.pos, delay: 0.1 }); } // in the waves: whoever stands near has to dance
    return true;
  },
};
