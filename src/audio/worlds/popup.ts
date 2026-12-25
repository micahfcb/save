import type { GameState } from "../../contract.ts";
import type { WorldSound } from "../kinds.ts";
import { HERO, HERO_CHORDS, later } from "../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../music/score.ts";

/** So young is what happened in this frame, also on a slow tablet. */
const NOW = 0.08;
const just = (s: GameState, act: "dizzy" | "squashed" | "turned") => s.units.filter((u) => u.act === act && u.t < NOW);

/** Match day in a paper stadium: a toy brass band, a concertina, and a crowd that claps because it cannot do anything else. */
export const popup: WorldSound = {
  pack: "world.popup",
  band: { lead: "concertina", bell: "glock", brass: "cornet", low: "tuba", bass: "tuba", pad: "concertina" },
  music: {
    id: "popup", bpm: 124, key: 2, minor: false, opening: [1, 0, 3, 2, 4, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { brass: HERO, echo: later(HERO, 1, 12, 14, 12) } },
      { bars: 4, chords: ["C", "G", "C", "G"], tunes: { lead: tune("E5 .5 G5 .5 C6 .5 G5 .5 E5 .5 G5 .5 C5 1 D5 .5 G5 .5 B5 .5 G5 .5 D5 1 - 1 E5 .5 G5 .5 C6 .5 G5 .5 A5 .5 G5 .5 E5 1 D5 .5 E5 .5 D5 .5 B4 .5 G4 1 - 1") } }, // in through the gate
      { bars: 4, chords: ["F", "C", "G", "C"], tunes: { echo: tune("A5 .5 C6 .5 F6 1 C6 .5 A5 .5 F5 1 G5 .5 C6 .5 E6 1 C6 .5 G5 .5 E5 1 B5 .5 D6 .5 G6 1 D6 .5 B5 .5 G5 1 E6 .5 D6 .5 C6 1 - 2") } }, // flags
      { bars: 2, chords: ["C", "G"] }, // a breath: only the crowd and the tuba
      { bars: 4, chords: ["Am", "E", "Am", "G"], tunes: { lead: tune("A4 .5 - .5 C5 .5 - .5 E5 .5 D5 .5 C5 .5 A4 .5 Ab4 .5 - .5 B4 .5 - .5 E5 1 - 1 A4 .5 - .5 C5 .5 E5 .5 A5 1 G5 .5 E5 .5 D5 .5 G5 .5 B5 .5 G5 .5 D5 1 - 1") } }, // behind the stands
      { bars: 3, rest: true, chords: ["C", "F", "C"] },
    ],
    layers: [
      { inst: "cornet", gain: 0.85, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("brass") },
      { inst: "concertina", gain: 0.95, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("lead") },
      { inst: "glock", gain: 0.8, play: sing("echo") },
      { inst: "glock", gain: 0.5, rest: true, play: (b) => (b.mood.wave && !b.phrase.rest ? [] : drops(0.2, 81, 7)(b)) },
      { inst: "tuba", gain: 0.8, play: ground("0...5...", 0.6) },
      { inst: "clap", gain: 0.75, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("..........4.4...")(b) : drum("....6.......6...", "....6.....6.6...", "....6...6.6.777.")(b)) }, // with one crook left, only this, the tuba and the tune stay
      { inst: "concertina", gain: 0.36, on: (m) => (m.crooks > 1 ? 1 : 0), play: stab("..7...7.", [62, 67], 0.3) }, // pah
      { inst: "flap", gain: 0.8, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("7..35.3.7..35.33", "7..35.3.7..35.33", "7.3355337.557777") },
      { inst: "pizz", gain: 0.65, on: (m) => (m.wave > 1 && m.crooks > 2 ? 1 : 0), play: figure("0121.121", 66, 0.4) },
      { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.crooks > 3 ? 1 : 0), play: drum("7...5...", "7...5.5.") },
      { inst: "cornet", gain: 0.42, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: (b) => (b.phrase.tunes?.brass ? [] : stab("7..5..6.", [64, 69], 0.3)(b)) },
      { inst: "snare", gain: 0.5, drum: true, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: drum("5.335.335.335.55") },
      { inst: "tuba", gain: 0.45, on: (m) => m.danger, play: figure("0.0.0.a.", 50, 0.3) }, // somebody in heavy boots
    ],
  },
  air(d, s) { d.bed("crowd", s.warnings.length || s.aim ? 1 : 0.65); }, // they lean forward when it gets exciting
  tell(d, e, s) {
    // One pull or one poke can hit many, all in the same moment. One of them speaks for all.
    if ((e.type === "dizzy" || e.type === "squashed") && e.unit >= 0 && just(s, e.type).some((u) => u.id < e.unit)) return true;
    if (e.type === "squashed" && just(s, "turned").length) return true; // the mask matters more
    // Somebody was behind it or on it: the card lands on him, and the bells run on. When the Pitch goes down with it, his own cue has the bells.
    const hit = (e.type === "propOn" || e.type === "propOff") && just(s, "dizzy").length > 0, falls = s.boss?.act === "fall" && s.boss.t < NOW;
    if (hit) d.say("stand.slap", "reward", { from: e.pos, delay: 0.1 });
    if (e.type === "propOn") { d.say("stand.up", "reward", { from: e.pos }); if (!falls) d.notes("glock", hit ? [79, 84, 88, 91, 96] : [79, 84, 91], 0.06, { gain: hit ? 1 : 0.8, delay: 0.3 }); return true; }
    if (e.type === "propOff") { d.say("stand.down", "reward", { from: e.pos }); if (!falls) d.notes("glock", hit ? [79, 84, 88, 91, 96] : [84, 79], hit ? 0.06 : 0.09, { gain: hit ? 1 : 0.6, delay: 0.3 }); return true; }
    if (e.type === "bounce") { d.say("stand.bounce", "reward", { from: e.pos }); d.notes("glock", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    // The crowd is an echo of the game, so the event itself goes on to the director.
    if (e.type === "wave") d.say("whistle", "action", { delay: 0.02 });
    if (e.type === "jailed" && e.left === s.left) d.say("crowd.cheer", "world", { delay: 0.3, gain: (0.7 + 0.15 * (e.stars ?? 1)) * (s.warnings.length ? 0.4 : 1) }); // they hold their breath while a danger is on its way
    if (e.type === "lungeMissed" || e.type === "squashed") d.say("crowd.ooh", "world", { delay: 0.12 });
    return false;
  },
};
