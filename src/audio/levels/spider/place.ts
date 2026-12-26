import type { LevelSetup } from "../../../contract.ts";
import type { WorldSound } from "../../kinds.ts";
import { drops, drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { inCrowd } from "../../worlds/moment.ts";
import { danger, some, waves } from "../kit.ts";

/** The tune of the heroes in rounds of three beats, four bars of it. */
const HERO_THREE = tune("C5 .5 G4 .25 C5 .25 D5 .25 E5 .25 A5 1! G5 .5 E5 .5 C5 .25 E5 .25 F5 .25 G5 .25 C6 1! B5 .5 A5 .5 F5 .25 A5 .25 C6 .5 B5 .5 G5 .25 D5 .25 G5 .5 E5 .25 D5 .25 C5 1! G4 .5 C5 .5 - .5");
/** Which arrow of the remote control was down a moment ago. */
const down = new WeakMap<LevelSetup, string>();

/** Under the Bed: everybody should sleep. A music box that winds itself up, somebody on tiptoe with a reed, a clock that sees everything. Rounds of three, 141, in minor, but with a grin. */
export const world: WorldSound = {
  pack: "world.bedroom",
  band: { lead: "moonreed", bell: "nightbox", brass: "yawnhorn", low: "yawnhorn", bass: "tiptoebass", pad: "moonreed" },
  music: {
    id: "bedroom", beats: 3, bpm: 141, key: -4, minor: true, opening: [1, 0, 2, 3, 4, 1, 0, 5],
    phrases: [
      { bars: 4, chords: ["C", "C F", "F G", "C"], tunes: { hero: HERO_THREE } },
      { bars: 8, chords: ["Am", "Am", "Dm", "E", "Am", "F", "E", "Am"], tunes: { box: tune("A5 1 E5 .5 A5 .5 C6 1 B5 .5 C6 .5 E5 2 D5 1 F5 .5 A5 .5 D6 1 B5 1 Ab5 2 A5 1 E5 .5 A5 .5 C6 1 C6 .5 A5 .5 F5 2 E5 .5 Ab5 .5 B5 1 D6 1 C6 1 A5 1 - 1") } }, // the box opens by itself
      { bars: 8, chords: ["Am", "E7", "Am", "E7", "Dm", "Am", "B7", "E7"], tunes: { tiptoe: tune("A4 .5 - .5 C5 .5 - .5 E5 1 D5 .5 - .5 B4 .5 - .5 Ab4 1 A4 .5 - .5 C5 .5 - .5 E5 .5 A5 .5 Ab5 1 E5 1 - 1 F5 .5 - .5 D5 .5 - .5 A5 1 E5 .5 - .5 C5 .5 - .5 A4 1 Eb5 .5 - .5 Gb5 .5 - .5 B5 1 Ab5 1 E5 1 - 1") } }, // over the third floorboard, that one creaks
      { bars: 8, chords: ["F", "C", "F", "C", "Dm", "Am", "E", "E"], tunes: { yawn: tune("A4 1.5 C5 .5 F5 1 E5 2 C5 1 A4 1.5 C5 .5 F5 1 G5 2 E5 1 F5 1.5 D5 .5 A4 1 C5 2 A4 1 B4 1 D5 1 E5 1 Ab4 2 - 1"), wink: tune("- 5 E6 .5 C6 .5 - 5 G5 .5 C6 .5 - 5 C6 .5 E6 .5 - 5 B5 .5 E6 .5") } }, // whaaa-oh. A slipper yawns
      { bars: 4, chords: ["Am", "Dm", "E", "Am"] }, // a breath: clock and bass
      { bars: 6, rest: true, chords: ["Am", "E"], tunes: { slow: tune("E6 .5 C6 .5 A5 2 B5 1 Ab5 1 - 1 C6 1 E5 1 - 1 - 1 E6 1 - 4") } }, // the box runs down. Tick, tock
    ],
    layers: [
      { inst: "yawnhorn", gain: 1, lead: true, on: waves, play: sing("hero") }, { inst: "nightbox", gain: 1.05, lead: true, play: sing("box") }, { inst: "moonreed", gain: 1, lead: true, play: sing("tiptoe") }, { inst: "yawnhorn", gain: 0.95, lead: true, on: waves, play: sing("yawn") }, { inst: "nightbox", gain: 0.65, on: waves, play: sing("wink") }, { inst: "nightbox", gain: 0.95, rest: true, play: sing("slow") },
      { inst: "nightbox", gain: 0.42, play: (b) => (b.mood.wave ? [] : drops(0.22, 86, 7)(b)) },
      { inst: "tiptoebass", gain: 1, play: (b) => ground(b.n % 2 ? "5....." : "0.....", 0.6)(b) }, { inst: "clocktick", gain: 0.8, drum: true, rest: true, play: (b) => drum(b.n % 2 ? "5.4.4." : "6.4.4.")(b) },
      { inst: "tiptoebass", gain: 0.6, on: some(2), play: stab("..6.6.", [52, 57], 0.3) }, { inst: "slipper", gain: 0.8, drum: true, on: some(3), play: drum("7.....", "7...4.", "7.....", "7.5.66") },
      { inst: "rattlebox", gain: 0.7, drum: true, on: some(3, 2), play: drum("..5.5.", "..5.55") }, { inst: "nightbox", gain: 0.45, on: some(4, 2), play: (b) => (b.phrase.tunes?.box ? [] : figure("021202", 79, 0.3)(b)) },
      { inst: "moonreed", gain: 0.42, on: some(4, 3), play: figure("0.1.2.", 62, 0.35) }, { inst: "slipper", gain: 0.55, drum: true, on: some(4, 3), play: drum(".4.4.4") },
      { inst: "tiptoebass", gain: 0.75, on: danger, play: figure("0.a.0.", 46, 0.3) }, // the floorboard, and again
    ],
  },
  air(d, s) {
    d.bed("bedroom", 1);
    const truck = s.boss ? undefined : s.idea?.parts?.find((p) => p.id === "truck"); d.bed("truck.drives", truck?.act === "drive" ? 1 : 0, truck?.pos, 0.85 + 0.03 * (s.idea?.x.speed ?? 0));
    // The remote control: an arrow goes down under a foot, and up again.
    const i = s.setup.world === "bedroom" ? s.props.findIndex((p) => p.on > 0.5 && p.id.startsWith("pad-")) : -1, now = i < 0 ? "" : s.props[i].id, was = down.get(s.setup) ?? "";
    if (now !== was) { down.set(s.setup, now); d.say(now ? "pad.down" : "pad.up", "action"); }
  },
  tell(d, e, s) {
    if (inCrowd(e, s)) return true;
    if (e.type !== "bounce") return false;
    const truck = s.boss ? undefined : s.idea?.parts?.find((p) => p.id === "truck");
    if (truck && Math.hypot(truck.pos[0] - e.pos[0], truck.pos[2] - e.pos[2]) < 0.6) d.say("truck.bumps", "world", { from: e.pos });
    else { d.say("pillow.bounce", "reward", { from: e.pos }); d.notes("nightbox", [76, 81, 88], 0.05, { gain: 0.9 }); }
    return true;
  },
};
