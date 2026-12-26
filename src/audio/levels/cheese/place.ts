import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The snow bowl: a marching band in mittens, an old organ under the roof of the stand, boots that keep the beat in fresh snow. 106, a march with a swing in its hips. */
export const world: WorldSound = {
  pack: "world.snowbowl",
  band: { lead: "standorgan", bell: "icebell", brass: "marchhorn", low: "marchhorn", bass: "fieldtuba", pad: "mittenchoir" },
  music: {
    id: "snowbowl", bpm: 106, key: 1, minor: false, swing: 0.6, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "F", "C", "G", "C", "F", "D7", "G"], tunes: { band: tune("G5 1.5 E5 .5 C5 1 E5 1 A5 1 F5 .5 A5 .5 C6 2 G5 1.5 E5 .5 G5 1 C6 1 B5 1 G5 .5 A5 .5 B5 1 D5 1 E6 1.5 C6 .5 G5 1 E5 1 F5 1 A5 .5 C6 .5 F6 2 D6 1 C6 .5 A5 .5 Gb5 1 A5 1 G5 1 B5 1 G5 1 - 1") } }, // in rows of four, and nobody sees the first row
      { bars: 8, chords: ["Am", "Em", "F", "C", "Dm", "Am", "F", "G"], tunes: { flakes: tune("E5 1 C5 1 A4 2 G5 1 E5 1 B4 2 A5 1.5 F5 .5 C5 2 E5 1 G5 1 C6 2 A5 1 F5 1 D5 2 C6 1 A5 1 E5 2 F5 1 A5 1 C6 1 A5 1 B5 1 G5 1 D5 1 - 1") } }, // floodlights, and all the snow is gold
      { bars: 4, chords: ["C", "G", "Am", "G"], tunes: { yards: tune("C6 .5 G5 .5 E5 .5 G5 .5 C6 1 E6 1 D6 .5 B5 .5 G5 .5 B5 .5 D6 1 G5 1 C6 .5 A5 .5 E5 .5 A5 .5 C6 1 E6 1 D6 1 B5 1 G5 1 - 1") } }, // ten more yards
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: tuba and boots
      { bars: 4, rest: true, chords: ["C", "F", "Am", "G"], tunes: { time: tune("C6 .5 G5 .5 E5 .5 G5 .5 - 2 A5 .5 F5 .5 C5 .5 F5 .5 - 2 A5 .5 C6 .5 E6 .5 C6 .5 - 2 B5 .5 G5 .5 D5 .5 G5 .5 - 2") } }, // time out. Tea
    ],
    layers: [
      { inst: "marchhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "marchhorn", gain: 0.95, lead: true, play: sing("band") }, { inst: "mittenchoir", gain: 1, lead: true, play: sing("flakes") }, { inst: ["standorgan", "marchhorn"], gain: 0.95, lead: true, on: waves, play: sing("yards") }, { inst: "standorgan", gain: 0.8, rest: true, play: sing("time") },
      { inst: "icebell", gain: 0.38, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "fieldtuba", gain: 1, play: (b) => ground(b.n % 2 ? "0...5.5." : "0...5...", 0.5)(b) }, { inst: "boots", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5...5...")(b) : drum("7...7...", "7...7.7.")(b)) },
      { inst: "marchsnare", gain: 0.75, drum: true, on: waves, play: drum("..6..56.", "..6..56.", "..6..56.", "..6.5677") }, { inst: "fielddrum", gain: 0.85, drum: true, on: some(2), play: drum("8...7...", "8...7..6") },
      { inst: "standorgan", gain: 0.36, on: some(2), play: stab("..6...6.", [60, 64, 67], 0.25) },
      { inst: "marchhorn", gain: 0.38, on: some(3, 2), play: stab("..6...65", [55, 60, 64], 0.2) }, { inst: "sleighs", gain: 0.6, drum: true, on: some(3, 2), play: drum("5.5.5.5.") },
      { inst: "icebell", gain: 0.36, on: some(4, 3), play: figure("0.121.21", 81, 0.2) }, { inst: "marchsnare", gain: 0.42, drum: true, on: some(4, 3), play: drum("4444444444444444") },
      { inst: "fieldtuba", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // heavy boots come nearer
    ],
  },
  air(d, s) {
    d.bed("snowbowl", 1); const p = s.boss?.id === "cheese" ? s.boss.parts?.[0] : s.idea?.parts?.[0], held = p?.act === "held" ? 1 : 0;
    d.bed("stand.roars", held && 0.45 + 0.55 * Math.min(1, Math.max(0, (9 - (p?.pos[2] ?? 9)) / 16))); // the nearer to the golden end, the louder
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss") { // the ball belongs to the field: the same sounds in the waves and at the boss
      const say = (name: string, more = {}) => d.say(name, "action", { from: e.pos, ...more });
      if (e.what === "throw") { const dur = s.boss?.dur || 1.9; say("football.flies", { rate: Math.min(1.6, 1.9 / dur) }); return false; }
      if (e.what === "catch" || e.what === "pick") { d.say("football.caught", "reward", { from: e.pos }); d.notes("icebell", e.what === "catch" ? [76, 79, 84] : [76, 81], 0.06, { gain: 0.8, delay: 0.05 }); return true; }
      if (e.what === "land" || e.what === "ball") { say("football.lies"); return true; }
      if (e.what === "drop") { say("football.slips"); return true; }
      if (e.what === "snow") { say("snow.rises"); return true; }
      if (e.what === "puff") { say("snow.puffs"); return true; }
      if (e.what === "touchdown") { d.hush(9, 1.2); d.say("touchdown", "reward", {}); if (!s.boss) d.notes("marchhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.1, length: 0.6 }); return true; }
      return !s.boss;
    }
    if (e.type !== "bounce") return false;
    d.say("bank.bounce", "reward", { from: e.pos }); d.notes("icebell", [72, 79, 84], 0.05, { gain: 0.8 }); return true;
  },
};
