import type { GameState, V3 } from "../../../contract.ts";
import type { WorldSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** What this place needs of the state and the events of the spark. */
type Spark = { unit: number | null; left: number; bulbs?: { lit?: unknown }[] };
type SparkEvent = { type: string; what?: string; pos: V3 };

/** Zap City: neon tubes that hum in tune, rain on a flat roof, and a bass that buzzes like a sign with a loose contact. Funk in sixteenths, 106. */
export const world: WorldSound = {
  pack: "world.storm",
  band: { lead: "neonlead", bell: "glasstube", brass: "neonhorn", low: "neonhorn", bass: "buzzbass", pad: "tubehum" },
  music: {
    id: "storm", bpm: 106, key: -2, minor: true, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
      { bars: 8, chords: ["Am", "Am", "F", "G", "Am", "C", "F", "E"], tunes: { riff: tune("A4 .5 C5 .25 D5 .25 E5 .5 - .25 E5 .25 G5 .5 E5 .5 D5 .5 C5 .5 A4 .5 C5 .25 D5 .25 E5 1 - .5 A5 .5 G5 .5 E5 .5 F5 .5 F5 .25 E5 .25 C5 .5 - .25 A4 .25 C5 1 F5 1 G5 .5 G5 .25 F5 .25 D5 .5 - .5 B4 .5 D5 .5 G5 1 A4 .5 C5 .25 D5 .25 E5 .5 - .25 E5 .25 G5 .5 E5 .5 D5 .5 C5 .5 G5 .5 E5 .25 G5 .25 C6 1 - .5 G5 .5 E5 .5 G5 .5 A5 .5 F5 .25 A5 .25 C6 .5 A5 .5 F5 1 A5 1 Ab5 .5 B5 .5 E5 1 - 2") } }, // the sign across the street switches on
      { bars: 4, chords: ["F", "G", "Em", "Am"], tunes: { rain: tune("A5 1.5 C6 .5 A5 1 F5 1 B5 1.5 D6 .5 B5 1 G5 1 B5 1 G5 1 E5 2 C6 1 A5 1 E5 1 - 1") } }, // the light of the city in a puddle
      { bars: 4, chords: ["Dm", "Am", "E7", "Am"], tunes: { roofs: tune("D5 .25 F5 .25 A5 .5 D5 .25 F5 .25 A5 .5 D6 1 A5 1 C5 .25 E5 .25 A5 .5 C5 .25 E5 .25 A5 .5 C6 1 A5 1 B4 .25 E5 .25 Ab5 .5 B4 .25 E5 .25 Ab5 .5 D6 1 B5 1 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 - 1") } }, // over the roofs, two steps at a time
      { bars: 4, chords: ["Am", "F", "Am", "E"] }, // a breath: bass and rain
      { bars: 4, rest: true, chords: ["Am", "F", "C", "E"], tunes: { drip: tune("E6 .5 C6 .5 - 2 A5 1 - 2 C6 .5 A5 .5 - 1 E5 1 - 2 G5 .5 C6 .5 B5 1 - 3") } }, // a short circuit. Only the gutter plays
    ],
    layers: [
      { inst: "neonhorn", gain: 0.95, lead: true, on: waves, play: sing("hero") }, { inst: "neonlead", gain: 1, lead: true, play: sing("riff") }, { inst: "glasstube", gain: 1, lead: true, play: sing("rain") }, { inst: ["neonlead", "neonhorn"], gain: 0.95, lead: true, on: waves, play: sing("roofs") }, { inst: "glasstube", gain: 0.9, rest: true, play: sing("drip") },
      { inst: "glasstube", gain: 0.4, play: (b) => (b.mood.wave ? [] : drops(0.2, 86, 7)(b)) },
      { inst: "buzzbass", gain: 0.95, play: (b) => ground(b.n % 2 ? "0..0..8.0.5.8.." : "0..0..8...0.8.5.", 0.22)(b) },
      { inst: "zaphat", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("5.......4.......")(b) : drum("6.4.7.4.6.4.7.45", "6.4.7.4.6.4.7575")(b)) },
      { inst: "zapkick", gain: 0.85, drum: true, on: waves, play: drum("8.....6...7.....", "8.....6...7...6.") }, { inst: "zapsnare", gain: 0.8, drum: true, on: some(2), play: drum("....8.......8...", "....8..4....8..5", "....8.......8...", "....8..5..6.8.77") },
      { inst: "tubehum", gain: 0.36, on: some(3), play: stab("6..6....", [60, 64, 69], 0.6) },
      { inst: "neonhorn", gain: 0.42, on: some(3, 2), play: stab("......7.....6...", [57, 64], 0.2) }, { inst: "neonlead", gain: 0.4, on: some(4, 2), play: figure("0.12.1.30.12.1.3", 69, 0.2) },
      { inst: "glasstube", gain: 0.4, on: some(4, 3), play: figure("0123210101232101", 81, 0.2) }, { inst: "zapsnare", gain: 0.4, drum: true, on: some(4, 3), play: drum("..3.5.3...3.5.33") },
      { inst: "buzzbass", gain: 0.6, on: danger, play: figure("0.0.a.a.", 48, 0.3) }, // thunder walks nearer
    ],
  },
  air(d, s) {
    d.bed("storm", 1);
    // The spark in his hair. It climbs while it burns down, so one hears how much time is left.
    const k = (s as GameState & { spark?: Spark }).spark, who = k && k.unit !== null ? s.units.find((u) => u.id === k.unit) : undefined;
    d.bed("spark.carry", who ? 0.75 + 0.25 * (1 - k!.left) : 0, who?.pos, who ? 0.85 + 0.75 * (1 - k!.left) ** 1.5 : 1);
  },
  tell(d, event, s) {
    if (inCrowd(event, s)) return true;
    if (event.type === "bounce") { d.say("sign.bounce", "reward", { from: event.pos }); d.notes("glasstube", [76, 81, 88], 0.05, { gain: 0.9 }); return true; }
    const e = event as unknown as SparkEvent; if (e.type !== "spark") return false;
    if (e.what === "on") d.say("spark.on", "action", { from: e.pos });
    else if (e.what === "lit") { // each bulb that burns lifts the next one a step
      const n = Math.max(0, ((s as GameState & { spark?: Spark }).spark?.bulbs?.filter((l) => l.lit).length ?? 1) - 1); d.hush(5, 0.6); d.say("spark.lit", "reward", { from: e.pos, rate: [1, 1.12, 1.26, 1.335][Math.min(3, n)] }); d.notes("glasstube", [72, 76, 79, 84].map((m) => m + 3 * Math.min(3, n)), 0.06, { gain: 0.9, delay: 0.08 });
    }
    else if (e.what === "pass") d.say("spark.pass", "action", { from: e.pos });
    else if (e.what === "spray") d.say("spark.spray", "crook", { from: e.pos });
    else if (e.what === "fizz") d.say("spark.fizz", "crook", { from: e.pos });
    else if (e.what === "dark" && d.seldom("dark", 0.08)) d.say("spark.dark", "world", { from: e.pos });
    return true;
  },
};
