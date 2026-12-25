import type { WorldSound } from "../kinds.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../music/score.ts";
import { inCrowd, just, NOW } from "./moment.ts";

/** The hero tune on a merry-go-round: each bar of it takes two rounds. */
const HERO_ROUND = tune("C5 1 G4 .5 C5 .5 D5 .5 E5 .5 A5 2! G5 1 E5 1 C5 .5 E5 .5 F5 .5 G5 .5 C6 2! B5 1 A5 1 F5 .5 A5 .5 C6 1 B5 1 G5 .5 D5 .5 G5 1 E5 .5 D5 .5 C5 2! G4 1 C5 1 - 1");

/** Somebody has wound up a whole toy town: a music box, a toy piano, tin horns no bigger than a thumb, and a drum. A merry-go-round, 212 beats per minute, so one turn of the spin is two of its rounds. */
export const tin: WorldSound = {
  pack: "world.tin",
  band: { lead: "pipes", bell: "musicbox", brass: "tinhorn", low: "oompah", bass: "oompah", pad: "pipes" },
  music: {
    id: "tin", beats: 3, bpm: 212, key: 1, minor: false, opening: [1, 0, 3, 2, 4, 0, 5],
    phrases: [
      { bars: 8, chords: ["C", "C", "C", "F", "F", "G", "C", "C"], tunes: { brass: HERO_ROUND } },
      { bars: 8, chords: ["C", "C", "G", "G", "F", "C", "G", "C"], tunes: { box: tune("E5 .5 G5 .5 C6 1 G5 1 E5 .5 G5 .5 C6 1 E6 1 D6 .5 B5 .5 G5 1 B5 1 D6 1 G5 1 - 1 A5 .5 C6 .5 F6 1 C6 1 G5 .5 C6 .5 E6 1 C6 1 B5 .5 A5 .5 G5 .5 A5 .5 B5 .5 D6 .5 C6 1 - 2") } }, // round and round
      { bars: 8, chords: ["Am", "Am", "E", "E", "Am", "F", "G", "G"], tunes: { piano: tune("A4 1 C5 .5 E5 .5 C5 1 A4 1 E5 1 - 1 Ab4 1 B4 .5 E5 .5 B4 1 Ab4 1 E5 1 - 1 A4 .5 B4 .5 C5 .5 D5 .5 E5 1 F5 1 C5 1 A4 1 B4 .5 D5 .5 G5 1 F5 1 D5 1 B4 1 - 1") } }, // through the back street, on tiptoe
      { bars: 8, chords: ["F", "F", "C", "C", "D", "D", "G", "G"], tunes: { brass: tune("A4 1 C5 1 F5 1 C5 2 A4 1 G4 1 C5 1 E5 1 C5 2 - 1 A4 1 D5 1 Gb5 1 D5 2 A4 1 B4 1 D5 1 G5 1 B5 2 - 1"), box: tune("- 10 C6 .5 E6 .5 G6 1 - 10 D6 .5 B5 .5 G5 1") } }, // the fire brigade
      { bars: 4, chords: ["C", "G", "C", "G"] }, // a breath: only the wheels and the big horn
      { bars: 6, rest: true, chords: ["C", "G"], tunes: { slow: tune("C6 .5 G5 .5 E5 .5 G5 .5 D6 .5 B5 1 G5 1 E5 1.5") } }, // the spring runs down. Silence. Then somebody turns the key
    ],
    layers: [
      { inst: "tinhorn", gain: 0.85, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("brass") },
      { inst: "musicbox", gain: 1, lead: true, play: sing("box") },
      { inst: "toypiano", gain: 0.95, lead: true, on: (m) => (m.wave ? 1 : 0), play: sing("piano") },
      { inst: "musicbox", gain: 0.8, rest: true, play: sing("slow") },
      { inst: "wind", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest && b.n > 3 ? drum("8..6..", "8..8..")(b) : []) },
      { inst: "musicbox", gain: 0.5, play: (b) => (b.mood.wave ? [] : drops(0.25, 84, 7)(b)) },
      { inst: "oompah", gain: 0.8, play: (b) => ground(b.n % 2 ? "5.." : "0..", 0.7)(b) }, // oom
      { inst: "cog", gain: 0.75, drum: true, play: drum("7.4.4.") }, // with one crook left, only the wheels, the horn and the tune stay
      { inst: "pipes", gain: 0.36, on: (m) => (m.crooks > 1 ? 1 : 0), play: stab(".76", [62, 67], 0.4) }, // pah, pah
      { inst: "tindrum", gain: 0.75, drum: true, on: (m) => (m.crooks > 1 ? 1 : 0), play: drum("7..3.3", "7.3353", "7..3.3", "7.5577") },
      { inst: "musicbox", gain: 0.5, on: (m) => (m.wave > 1 && m.crooks > 2 ? 1 : 0), play: (b) => (b.phrase.tunes?.box ? [] : figure("012121", 80, 0.4)(b)) },
      { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.crooks > 3 ? 1 : 0), play: (b) => drum(b.n % 2 ? "4....." : "7.....")(b) },
      { inst: "toypiano", gain: 0.5, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: (b) => (b.phrase.tunes?.piano ? [] : figure("0.1.2.", 67, 0.3)(b)) },
      { inst: "zing", gain: 0.55, drum: true, on: (m) => (m.wave > 2 && m.crooks > 3 ? 1 : 0), play: (b) => (b.n % 2 ? drum("..5.5.")(b) : []) },
      { inst: "oompah", gain: 0.45, on: (m) => m.danger, play: figure("0.0.a.", 50, 0.3) }, // somebody in heavy boots
    ],
  },
  air(d) { d.bed("town", 1); },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("drum.bounce", "reward", { from: e.pos }); d.notes("musicbox", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    if (e.type !== "propOn" && e.type !== "propOff") return false;
    if (s.phase === "bossIntro" || s.props.find((p) => p.id === e.id)?.lava === 2) return true; // the walls make themselves ready for him, or one burns, and the fire is heard instead
    // Somebody was behind it, or a dasher ran into it: one slap, and the bells run on. When a lump leaves with the wall, the bells are for the kick.
    const hit = just(s, "dizzy").length > 0, kicked = s.boss?.parts?.some((p) => p.act === "back" && p.t < NOW), up = e.type === "propOn";
    if (hit) d.say("card.slap", "reward", { from: e.pos, delay: up ? 0.1 : 0 });
    d.say(up ? "card.up" : "card.down", "reward", { from: e.pos });
    if (!kicked) d.notes("musicbox", hit ? [79, 84, 88, 91, 96] : up ? [79, 84, 91] : [84, 79], hit ? 0.06 : 0.08, { gain: hit ? 1 : up ? 0.8 : 0.6, delay: 0.24 });
    return true;
  },
};
