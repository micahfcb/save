import type { WorldSound } from "../kinds.ts";
import { HERO, HERO_CHORDS, later } from "../music/motif.ts";
import { drops, drum, figure, ground, hold, sing, tune } from "../music/score.ts";
import { inCrowd } from "./moment.ts";
import { painting as place } from "../../worlds/painting.ts";

const fountain = place.solids.find((s) => s.id === "fountain")!.pos;

/** The painted town at blue hour: celesta for the windows, a clarinet for the lanes, strings for the sky. 106 beats per minute, so one turn of the spin is three beats. */
export const painting: WorldSound = {
  pack: "world.painting",
  band: { lead: "clarinet", bell: "celesta", brass: "horn", low: "reed", bass: "bass", pad: "padMaj" },
  music: {
    id: "painting", bpm: 106, key: 3, minor: false, opening: [1, 0, 2, 3, 0, 4, 6],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { lead: HERO, brass: tune("E4 4 G4 2 A4 2 C5 2 B4 2 G4 3 - 1"), echo: later(HERO, 1, 12, 14, 12) } },
      { bars: 4, chords: ["C", "Fm", "C", "G"], tunes: { lead: tune("G5 1.5 E5 .5 C5 1 E5 1 Ab5 1.5 F5 .5 C5 1 F5 1 G5 1 E5 .5 D5 .5 C5 1 E5 1 D5 2 - 1 G4 .5 B4 .5"), echo: tune("- 14 G6 .5 D6 .5 B5 1"), brass: tune("- 4 F4 2 Ab4 2 G4 4 D4 2 G4 2") } }, // lanes
      { bars: 4, chords: ["Am", "Em", "F", "C G"], tunes: { lead: tune("C5 .5 D5 .5 E5 1 A5 1.5 G5 .5 B4 .5 D5 .5 G5 2 E5 1 A4 .5 C5 .5 F5 1.5 E5 .5 D5 1 E5 1 D5 1 G5 2"), brass: tune("A4 4 G4 4 F4 4 E4 2 D4 2") } }, // windows
      { bars: 4, chords: ["C", "F", "C", "G"], tunes: { echo: tune("- 1 G6 .5 E6 .5 C6 2 - 1 A6 .5 F6 .5 C6 2 - 1 G6 .5 E6 .5 G5 2 - 4") } }, // a breath: no tune, only lamps
      { bars: 4, chords: ["Dm", "G", "C", "Am"], tunes: { hop: tune("D5 .5 F5 .5 A5 .5 F5 .5 D6 1 A5 1 B5 .5 G5 .5 D5 .5 G5 .5 B5 1 - 1 C5 .5 E5 .5 G5 .5 E5 .5 C6 1 G5 1 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 - 1"), brass: tune("D4 4 G4 4 E4 4 C4 4") } }, // round the fountain
      { bars: 2, chords: ["Fm", "C"], tunes: { lead: tune("Ab5 1 F5 .5 C5 .5 F5 2 E5 1 G4 1 C5 2") } },
      { bars: 3, rest: true, chords: ["C", "F", "C"] }, // the lane is empty: steps, and one window
    ],
    layers: [
      { inst: "padMaj", gain: 0.75, play: hold(false) }, { inst: "padMin", gain: 0.75, play: hold(true) },
      { inst: "clarinet", gain: 0.9, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("lead") },
      { inst: "celesta", gain: 0.8, play: sing("echo") }, { inst: "celesta", gain: 0.85, lead: true, play: sing("hop") },
      { inst: "celesta", gain: 0.5, rest: true, play: (b) => (b.mood.wave && !b.phrase.rest ? [] : drops(0.22, 79, 7)(b)) },
      { inst: "pizz", gain: 0.85, on: (m) => (m.wave ? 1 : 0), play: (b) => figure(b.nth % 2 ? "X.1.0.2." : "X.12.1.2", 62, 0.5)(b) },
      { inst: "bass", gain: 0.65, on: (m) => (m.crooks > 1 ? 1 : 0), play: ground("0..05...", 0.7) },
      { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("7..4..5.", "7..4..5.", "7..45.66") },
      { inst: "tray", gain: 0.75, drum: true, rest: true, on: (m) => (m.wave ? 1 : 0), play: drum("..4...4.", "..4..24.") }, // with one crook left, only this and the tiptoe stay
      { inst: "spicc", gain: 0.6, on: (m) => (m.wave > 1 && m.crooks > 2 ? 1 : 0), play: figure("0.10.101", 62, 0.3) },
      { inst: "brush", gain: 0.9, drum: true, on: (m) => (m.crooks > 3 ? 1 : 0), play: drum("5353535354535353") },
      { inst: "horn", gain: 0.42, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: sing("brass") },
      { inst: "snare", gain: 0.5, drum: true, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: drum("....7..3....7.33") },
      { inst: "reed", gain: 0.42, on: (m) => m.danger, play: figure("0.0.0.a.", 50, 0.35) }, // somebody in heavy boots
    ],
  },
  air(d) { d.bed("night", 1); d.bed("fountain", 1, fountain); },
  tell(d, e, s) {
    if (e.type === "squashed" && inCrowd(e, s)) return true;
    if (e.type === "propOn") { d.say("lanternOn", "reward", { from: e.pos }); d.notes("celesta", [79, 84, 88], 0.07, { gain: 0.8, delay: 0.1 }); return true; }
    if (e.type === "propOff") { d.say("lanternOff", "crook", { from: e.pos }); d.notes("celesta", [79, 74], 0.12, { gain: 0.5 }); return true; }
    // The kick went through him, and now the sign points at a lantern. So does the ear.
    if (e.type === "ballBlocked" && e.why === "ghost" && s.phase === "boss") d.say("lanternCall", "reward", { delay: 1 });
    return false;
  },
  ready(d) { d.say("lanternCall", "reward"); },
};
