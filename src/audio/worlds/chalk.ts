import type { GameState } from "../../contract.ts";
import type { WorldSound } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune, type Mood } from "../music/score.ts";
import { inCrowd } from "./moment.ts";

/** The beat is counted double here, so the hero tune takes two of these beats for each of its own. */
const HERO_WIDE = HERO.map((n) => ({ ...n, beat: 2 * n.beat, len: 2 * n.len }));
const waves = (m: Mood) => (m.wave ? 1 : 0), some = (n: number, wave = 1) => (m: Mood) => (m.wave >= wave && m.crooks >= n ? 1 : 0);
/** The hero draws while he runs: in the first wave, and as long as the vacuum follows him. */
const draws = (s: GameState) => (!!s.trail || (s.phase === "boss" && !!s.boss?.parts?.length)) && s.units.find((u) => u.id === s.active)?.act === "move";

/** Recess in the music room: a clapping game with a lazy, swinging back beat, a recorder, wooden bars, and chalk that scrapes the time. Counted double, 176, so one turn of the spin is five of its beats. */
export const chalk: WorldSound = {
  pack: "world.chalk",
  band: { lead: "recorder", bell: "chime", brass: "melodica", low: "melodica", bass: "rubber", pad: "melodica" },
  music: {
    id: "chalk", bpm: 176, key: 0, minor: false, swing: 0.62, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 8, chords: ["C", "C", "C", "F", "F", "G", "C", "C"], tunes: { hero: HERO_WIDE } },
      { bars: 8, chords: ["C", "C", "F", "C", "Am", "D", "G", "C"], tunes: { game: tune("G5 1 E5 1 A5 .5 G5 .5 E5 1 G5 1 E5 1 A5 .5 G5 .5 E5 1 F5 1 A5 1 C6 1 A5 1 G5 1 E5 2 - 1 A5 1 E5 1 A5 .5 B5 .5 C6 1 D6 1 A5 1 Gb5 1 A5 1 G5 1 B5 1 D6 .5 B5 .5 G5 1 C6 1 G5 .5 E5 .5 C5 1 - 1") } }, // you and me and he and she
      { bars: 8, chords: ["Am", "F", "C", "G", "Am", "F", "D", "G"], tunes: { bars: tune("A4 .5 C5 .5 E5 .5 A5 .5 - .5 E5 .5 C5 .5 E5 .5 F5 .5 C5 .5 A4 .5 C5 .5 F5 1 A5 1 G5 .5 E5 .5 C5 .5 E5 .5 G5 1 C6 1 B5 .5 G5 .5 D5 .5 G5 .5 B5 1 D6 1 C6 .5 A5 .5 E5 .5 A5 .5 - .5 C6 .5 A5 .5 E5 .5 F5 .5 A5 .5 C6 .5 A5 .5 F5 1 C5 1 Gb5 .5 A5 .5 D6 .5 A5 .5 Gb5 1 D5 1 G5 .5 D5 .5 B4 .5 D5 .5 G5 1 - 1") } }, // two sticks on wood
      { bars: 8, chords: ["Dm", "G", "C", "Am", "Dm", "G", "C", "C"], tunes: { ask: tune("D5 1.5 F5 .5 A5 1 - 5 E5 1.5 G5 .5 C6 1 - 5 D5 1.5 F5 .5 A5 1 - 5 E5 1 G5 1 C6 2"), answer: tune("- 4 B5 .5 A5 .5 G5 1 D5 1 - 5 C6 .5 B5 .5 A5 1 E5 1 - 5 B5 .5 A5 .5 G5 1 D5 1 - 5 G5 .5 E5 .5 D5 .5 E5 .5 C5 1") } }, // the teacher asks, the class knows it
      { bars: 4, chords: ["C", "F", "Dm", "G"] }, // a breath: only the chalk, the drawer and a few bars
      { bars: 4, rest: true, chords: ["C", "Am", "F", "G"], tunes: { slow: tune("G4 1 C5 1 E5 2 A4 1 C5 1 E5 2 F5 1 A5 1 C6 2 B5 3") } }, // the bell of the next lesson? No, not yet
    ],
    layers: [
      { inst: "recorder", gain: 1, lead: true, on: waves, play: sing("hero") }, { inst: "recorder", gain: 0.95, lead: true, play: sing("game") }, { inst: "recorder", gain: 0.95, lead: true, on: waves, play: sing("answer") },
      { inst: "melodica", gain: 0.85, lead: true, on: waves, play: sing("ask") }, { inst: "xylo", gain: 1.1, lead: true, play: sing("bars") }, { inst: "xylo", gain: 0.9, rest: true, play: sing("slow") },
      { inst: "rasp", gain: 0.85, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5.....4.")(b) : drum("6...6.4.", "6...6.44")(b)) },
      { inst: "rubber", gain: 0.9, play: ground("0..00.5.", 0.7) },
      { inst: "xylo", gain: 0.5, play: stab("..5..5..", [64, 67], 0.35) },
      { inst: "patty", gain: 0.85, drum: true, on: some(2), play: drum("....8...", "....8...", "....8...", "....8.68") },
      { inst: "tick", gain: 0.8, drum: true, on: some(3), play: drum(".4.5.4.5", ".4.5.454") },
      { inst: "desk", gain: 0.8, drum: true, on: some(3, 2), play: drum("8.....6.", "8..6..6.") },
      { inst: "melodica", gain: 0.36, on: some(4, 2), play: stab("6...", [62, 67], 3.5) },
      { inst: "chime", gain: 0.4, on: some(4, 3), play: figure("..2...1.", 84, 0.5) }, { inst: "patty", gain: 0.55, drum: true, on: some(4, 3), play: drum("..5...5.") },
      { inst: "melodica", gain: 0.5, on: (m) => m.danger, play: figure("0...a...", 50, 0.6) }, // somebody comes down the corridor
    ],
  },
  /** The chalk whispers along with the hero. Whoever follows his line has quick little feet. */
  air(d, s) {
    d.bed("class", 1); d.bed("chalk.line", draws(s) ? 0.8 : 0);
    const duck = s.trail && s.units.find((u) => u.side === "crook" && u.kind === "sneak" && u.act === "flee"); d.bed("duck.steps", duck ? 0.8 : 0, duck?.pos);
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type === "bounce") { d.say("duster.bounce", "reward", { from: e.pos }); d.notes("chime", [76, 79, 84], 0.05, { gain: 0.9 }); return true; }
    // Led round a peg until he is dizzy: the answer to the riddle of the first wave, and to the vacuum too.
    if (e.type === "dizzy" && s.trail && e.unit >= 0 && !s.events.some((x) => (x.type === "ballHit" && x.unit === e.unit) || x.type === "bombBurst")) { d.say("duck.swirl", "reward", { from: e.pos }); d.notes("chime", [72, 76, 79, 84], 0.1, { gain: 0.8, delay: 0.05 }); }
    return false;
  },
};
