import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** The gong climbs with every goal of a stage, and the last one is always the highest. The heights are MIDI notes, and the chord of the moment bends them. */
const GONGS = [60, 64, 67, 72];
/** The clock runs faster in the last seconds before the gloves come back. */
const HURRY = 1.3;
/** Seconds of his yawn: from here on he sleeps, and so long before its end he wakes up. As in the picture. */
const SLEEP = { from: 1.5, wake: 0.45 };
const sleeps = (b: Boss) => b.act === "yawn" && b.t < b.dur - SLEEP.wake;
/** His gloves stick to the bar. The gong frees them at once. */
const stuck = (b: Boss) => b.x.glue > 0 && b.act !== "bong";
/** Seconds of the entrance in which he sees the second fish, from round 2 on. */
const FISH = 2.4;

/** The march of a referee who is on his own side: shells, boots, a pea in a whistle, and a glass marimba that polishes his medals. Dotted and stiff, with the chin up. */
export const octopus: BossSound = {
  pack: "boss.octopus",
  music: {
    id: "octopus", minor: false, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 5 : 3), bpm: (m) => (m.stage >= 3 ? 126 : m.stage === 2 ? 115 : 105),
    phrases: [
      { bars: 4, chords: ["C", "G", "C", "G7"], tunes: { strut: tune("G4 .75 G4 .25 C5 1 E5 .75 D5 .25 C5 1 B4 .75 C5 .25 D5 1 G4 1 - 1 G4 .75 G4 .25 C5 1 E5 .75 F5 .25 G5 1 F5 .75 E5 .25 D5 .5 B4 .5 G4 1 - 1") } },
      { bars: 4, chords: ["F", "C", "D", "G"], tunes: { medals: tune("A5 .25 C6 .25 A5 .5 F5 1 A5 .25 C6 .25 A5 .5 F5 1 G5 .25 C6 .25 G5 .5 E5 1 G5 .25 C6 .25 G5 .5 E5 1 Gb5 .25 A5 .25 Gb5 .5 D5 1 A5 1 Gb5 1 G5 .5 B5 .5 D6 1 G5 1 - 1"), strut: tune("- 14 G4 .5 G4 .5 - 1") } },
      { bars: 2, chords: ["C", "G"], rest: true }, // only his boots, up and down before the goal
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "conch", gain: 0.95, lead: true, play: sing("strut") }, { inst: "mallet", gain: 1.05, lead: true, on: fight, play: sing("medals") }, { inst: "flask", gain: 1.05, lead: true, on: fight, play: sing("hero") },
      { inst: "snare", gain: 0.6, drum: true, rest: true, play: drum("7...4.447...4...", "7...4.447.4.4444") }, { inst: "pea", gain: 0.8, drum: true, rest: true, play: (b) => (b.phrase.rest || b.n === b.phrase.bars - 1 ? drum("......7.")(b) : []) },
      { inst: "tide", gain: 0.9, play: ground("0.5.0.5.", 0.6) },
      { inst: "mallet", gain: 0.5, on: fight, play: stab("..7...7.", [60, 67], 0.35) }, { inst: "pot", gain: 0.75, drum: true, on: fight, play: drum("8...6...", "8...6...", "8...6.66") },
      { inst: "mitt", gain: 0.75, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("..6...6.", "..6...66") }, { inst: "pizz", gain: 0.7, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.12.121", 64, 0.35) },
      { inst: "conch", gain: 0.45, on: (m) => (m.stage > 2 ? 1 : 0), play: (b) => (b.phrase.tunes?.medals ? stab("..77..7.", [55, 64], 0.3)(b) : figure("0...a...", 50, 0.5)(b)) }, { inst: "tile", gain: 0.8, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("6.446.44") },
      { inst: "prism", gain: 0.7, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 82, 0.5) },
    ],
  },
  // One name for the warning, x.m0. His act and what he holds tell which it is.
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.act === "puff" ? "warn.ink" : b.x.flies ? "warn.float" : "warn.slap"),
  /** As long as he looks for the hero one hears a clock. It ends in the moment in which he has found one, or when the gong rings. */
  air(d, b) {
    d.bed("octo.tick", b.act === "baffled" ? 0.9 : 0, undefined, b.dur - b.t < 1.4 ? HURRY : 1, "world", true);
    d.bed("octo.tug", stuck(b) ? (b.act === "baffled" ? 0.5 : 0.85) : 0, b.pos, b.x.glue < 1.2 ? 1.12 : 1, "world", true); // he pulls harder when it gives way. Under the clock it is only a rustle
    d.bed("octo.snore", sleeps(b) && b.t >= SLEEP.from ? 1 : 0, undefined, 1, "world", true);
  },
  turns: { now: (b) => b.x.sure >= 1, free: (b) => !stuck(b), woken: (b) => !sleeps(b) },
  act(d, act, b, from) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more });
    if (act === "rise") { d.hush(9, 1.7); good("octo.rise"); d.notes("conch", [60, 64, 67], 0.09, { gain: 0.7, delay: 1.66, length: 0.4 }); }
    else if (act === "show") { says("octo.ooh", 1); if (d.round > 1) says("octo.grin", FISH); }
    else if (act === "demo") { d.hush(6, 1); d.notes("gong", [67], 0, { gain: 0.75, length: 2.4 }); d.notes("prism", [84, 88, 91], 0.07, { gain: 0.8, delay: 0.1 }); says("octo.huh", 0.4); } // so that is what one has to do
    else if (act === "slap") own("octo.slap");
    else if (act === "throw") own("octo.throw");
    else if (act === "ink") own("octo.ink");
    else if (act === "peel") own("octo.peel");
    else if (act === "catch") { own("octo.grab", { delay: 0.27 }); says("octo.hm", 0.4); } // the gloves need 0.3 s to the ball
    else if (act === "baffled") { d.hush(5, 0.8); d.notes("prism", [79, 84, 88], 0.06, { gain: 0.8 }); says("octo.whaa", 0.12); }
    else if (act === "found") { own("octo.found"); if (b.act !== "yawn") says(d.round > 1 ? "octo.grin" : "octo.aha", 0.1); }
    else if (act === "now") { d.say("octo.now", "reward", { from: b.pos }); d.notes("prism", [84, 91], 0.1, { gain: 1, delay: 0.07 }); } // his eye has settled: a switch pays
    else if (act === "glue") { good("octo.glue"); says("octo.hey", 0.35); }
    else if (act === "free") { if (b.act !== "bong") own("octo.free"); }
    else if (act === "yawn") { d.hush(7, 1.5); says("octo.yawn"); d.notes("prism", [79, 84, 88], 0.09, { gain: 0.7, delay: 1.45 }); } // nobody has rung for a minute. The other half is open
    else if (act === "woken") { d.say("octo.pop", "crook", { from: b.pos }); if (b.act === "yawn") says("octo.huh", 0.12); }
    else if (act === "bong") { // the best moment of this world: everything else steps back, the gong fills the room, and the band falls in with glass
      const left = Math.max(0, b.x.need - b.x.hits), n = Math.max(0, GONGS.length - 1 - left), last = !left;
      d.hush(12, 0.9); d.notes("gong", [GONGS[n]], 0, { gain: 1, length: 3 }); d.notes("prism", last ? [79, 84, 88, 91, 96] : [79, 84, 88], 0.075, { gain: 0.85, delay: 0.16 });
      d.notes("conch", last ? [60, 64, 67, 72] : [60, 67], 0.012, { gain: last ? 0.8 : 0.55, delay: 0.22, length: last ? 1.1 : 0.5 }); if (last) d.say("cymbal", "reward", { delay: 0.2, gain: 0.7 }); says("octo.ohno", 0.5);
    }
    else if (act === "full") { d.hush(6, 0.8); says("octo.woozy", 0.2); d.notes("conch", [67, 64, 60], 0.14, { gain: 0.6, delay: 0.05, length: 0.3 }); }
    else if (act === "wake") says("octo.aha");
    else if (act === "slip") { d.hush(8, 1.2); good("octo.slip"); says("octo.aha", 0.95); }
    else if (act === "chat" && b.act === "guard") says("octo.hum");
  },
  /** Nothing hurts him but the sound of his gong. A ball that rings it is leather on gold. */
  voice(d, why, _id, b, from) {
    if (why !== "hurt") d.say(why === "fly" ? "octo.fly" : "octo.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 });
    else if (b.act === "bong") d.say("gong.ball", "reward", { from });
  },
  open: (b) => b.act === "baffled" || b.act === "yawn" || stuck(b) || b.act === "bong" || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
