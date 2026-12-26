import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

const MAGNET = new Set(["feel", "press", "clamp", "clang"]);
/** The building site: one sings, all answer, and the hammers fall on two and four. A tuba carries planks, a saw sings when nobody looks. 106, and it rolls like a wheelbarrow. */
export const world: WorldSound = {
  pack: "world.building",
  band: { lead: "singingsaw", bell: "scaffold", brass: "siteshorn", low: "siteshorn", bass: "plankbass", pad: "crew" },
  music: {
    id: "building", bpm: 106, key: -1, minor: false, swing: 0.64, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["C", "F", "C", "G", "C", "F", "G7", "C"], tunes: { haul: tune("G4 1 C5 1 E5 1 C5 1 A5 1.5 G5 .5 F5 1 - 1 E5 1 E5 .5 D5 .5 C5 1 E5 1 D5 1 G4 1 B4 1 - 1 G4 1 C5 1 E5 1 G5 1 A5 1.5 C6 .5 A5 1 F5 1 B5 1 G5 .5 F5 .5 D5 1 B4 1 C5 2 - 2"), reply: tune("- 7 C5 .5 F5 .5 - 7 D5 .5 G5 .5 - 7 F5 .5 A5 .5 - 6 E5 .5 G5 .5 C5 1") } }, // one more stone! HO-ho
      { bars: 8, chords: ["Am", "Em", "F", "C", "Dm", "Am", "D7", "G"], tunes: { saw: tune("E5 3 C5 1 B4 2 G5 2 A5 3 F5 1 G5 2 E5 2 F5 3 D5 1 E5 2 C5 2 Gb5 2 A5 2 G5 1 D5 1 B4 1 - 1") } }, // the evening light on the crane
      { bars: 4, chords: ["C", "G7", "C", "F G"], tunes: { nails: tune("C6 .5 C6 .5 G5 .5 E5 .5 C6 1 G5 1 D6 .5 D6 .5 B5 .5 G5 .5 D6 1 B5 1 E6 .5 E6 .5 C6 .5 G5 .5 E6 1 C6 1 A5 1 C6 1 B5 1 - 1") } }, // nail after nail
      { bars: 4, chords: ["C", "F", "C", "G"] }, // a breath: planks and hammers
      { bars: 4, rest: true, chords: ["C", "G"], tunes: { lunch: tune("E5 1 - 1 G5 1 - 1 - 2 D5 1 - 1 C6 1 - 1 G5 1 - 3 - 2") } }, // lunch break. A bread box, a bird
    ],
    layers: [
      { inst: "siteshorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "siteshorn", gain: 1, lead: true, play: sing("haul") }, { inst: "crew", gain: 0.95, lead: true, on: waves, play: sing("reply") }, { inst: "singingsaw", gain: 0.95, lead: true, play: sing("saw") }, { inst: "scaffold", gain: 0.95, lead: true, on: waves, play: sing("nails") }, { inst: "scaffold", gain: 0.9, rest: true, play: sing("lunch") },
      { inst: "scaffold", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.18, 86, 7)(b)) },
      { inst: "plankbass", gain: 1, play: ground("0...5...", 0.7) }, { inst: "hammer", gain: 0.7, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("..4...5.", "..4...55")(b) : drum("..7...7.", "..7...75")(b)) },
      { inst: "shovel", gain: 0.75, drum: true, on: some(2), play: drum("6.....5.", "6...5...") }, { inst: "barrel", gain: 0.8, drum: true, on: some(2), play: drum("8..58...", "8..58..5") },
      { inst: "siteshorn", gain: 0.36, on: some(2), play: stab("..6...6.", [55, 60, 64], 0.25) },
      { inst: "crew", gain: 0.42, on: some(3, 2), play: stab("7.......", [55, 60, 64], 1.2) }, { inst: "scaffold", gain: 0.4, on: some(3, 2), play: figure("..0...12", 81, 0.3) },
      { inst: "singingsaw", gain: 0.34, on: some(4, 3), play: figure("0.......1.......", 79, 1.6) }, { inst: "hammer", gain: 0.45, drum: true, on: some(4, 3), play: drum("4.445.44") },
      { inst: "plankbass", gain: 0.65, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // the ground shakes a little
    ],
  },
  air(d, s) { // the magnet is the same thing in the waves and at the boss
    const m = (s.boss?.parts ?? s.idea?.parts)?.find((p) => p.id === "magnet"), low = m ? Math.max(0, 1 - m.pos[1] / 6) : 0;
    d.bed("building", 1); d.bed("magnet.hums", m?.act === "feel" ? 1 : 0, m?.pos, 1 + 0.12 * Math.min(1, (m?.t ?? 0) / 2)); d.bed("magnet.winds", m?.act === "up" ? 1 : 0, m?.pos, 1.15 - 0.3 * low);
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "boss" && MAGNET.has(e.what)) {
      if (e.what === "feel") d.notes("scaffold", [79, 84], 0.08, { gain: 0.8 }); // now!
      else if (e.what === "press") d.say("pedal.down", "action", { from: e.pos });
      else if (e.what === "clamp") { d.say("magnet.clamps", "reward", { from: e.pos }); d.notes("scaffold", [72, 79, 84], 0.06, { gain: 0.8, delay: 0.1 }); }
      else d.say("magnet.clang", "action", { from: e.pos });
      return true;
    }
    if (e.type !== "bounce") return false;
    d.say("sand.bounce", "reward", { from: e.pos }); d.notes("scaffold", [72, 79, 84], 0.05, { gain: 0.8 }); return true;
  },
};
