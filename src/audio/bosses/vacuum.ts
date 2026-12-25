import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** Parts of `enter`: here the plug takes off, and here he is on. A short entrance is the same, only faster. When he wakes up again he begins at the plug. */
const ENTER = { fly: 0.55, on: 0.72 };
/** Seconds from the start of the sound of the plug to its spark. */
const SPARK = 0.44;
const AWAKE = new Set(["still", "follow", "swell", "gulp", "spit", "wipe", "tight"]);
/** The longer the line before him, the faster he rolls, as in the rules. */
const speed = (b: Boss) => 0.85 + 0.4 * Math.min(1, (b.parts?.length ?? 0) / 16);

/** A cha-cha for a machine that dances with its broom: chalk scrapes like a gourd, a melodica, wooden bars, and three claps at the end of the line. */
export const vacuum: BossSound = {
  pack: "boss.vacuum",
  music: {
    id: "vacuum", minor: true, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 1 : -1), bpm: (m) => (m.stage >= 3 ? 130 : m.stage === 2 ? 122 : 114),
    phrases: [
      { bars: 4, chords: ["Cm", "Fm", "G7", "Cm"], tunes: { step: tune("- .5 G4 .5 C5 .5 Eb5 .5 D5 .5 C5 .5 G4 1 - .5 Ab4 .5 C5 .5 F5 .5 Eb5 .5 C5 .5 Ab4 1 - .5 G4 .5 B4 .5 D5 .5 F5 .5 D5 .5 B4 1 C5 .5 - 1.5 C5 .5 C5 .5 C5 .5") } },
      { bars: 4, chords: ["Ab", "Eb", "G", "Cm"], tunes: { broom: tune("C5 .5 Eb5 .5 Ab5 1 - .5 G5 .5 Ab5 .5 Eb5 .5 Bb4 .5 Eb5 .5 G5 1 - .5 F5 .5 G5 .5 Eb5 .5 B4 .5 D5 .5 G5 1 - .5 F5 .5 D5 .5 B4 .5 C5 1 G5 1"), step: tune("- 14 G4 .5 G4 .5 C5 .5") } },
      { bars: 2, chords: ["Cm", "G"], rest: true }, // only the chalk: cha, cha-cha
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "melodica", gain: 0.95, lead: true, play: sing("step") }, { inst: "recorder", gain: 1, lead: true, on: fight, play: sing("broom") }, { inst: "recorder", gain: 1.05, lead: true, on: fight, play: sing("hero") },
      { inst: "rasp", gain: 0.95, drum: true, rest: true, play: drum("7.447.44") }, { inst: "patty", gain: 0.7, drum: true, rest: true, play: (b) => (b.n % 2 ? drum("....787.")(b) : []) },
      { inst: "rubber", gain: 0.9, play: ground("0..50...", 0.6) },
      { inst: "xylo", gain: 0.6, on: fight, play: stab("..7..77.", [60, 67], 0.3) }, { inst: "desk", gain: 0.75, drum: true, on: fight, play: drum("7...6...", "7...6.6.") },
      { inst: "xylo", gain: 0.55, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0212.121", 76, 0.3) }, { inst: "tick", gain: 0.8, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("5.4.5.44") },
      { inst: "melodica", gain: 0.42, on: (m) => (m.stage > 2 ? 1 : 0), play: stab("..6...6.", [55, 64], 0.3) }, { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("8..58...", "8..58.66") },
      { inst: "chime", gain: 0.6, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 82, 0.5) },
    ],
  },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.suck" : null),
  /** The motor purrs, the wheels cry while he rolls, and the cord creaks higher and higher: a child hears how near the plug is to popping. */
  air(d, b) {
    const purr = AWAKE.has(b.act) || (b.act === "enter" && b.t > ENTER.on * b.dur), cord = purr && b.act !== "tight" ? b.x.tight : 0;
    d.bed("vac.motor", purr && b.act !== "tight" ? 0.8 : 0, b.pos, b.act === "follow" ? speed(b) : 0.9);
    d.bed("vac.roll", b.act === "follow" ? 0.9 : 0, b.pos, speed(b));
    d.bed("vac.cord", cord > 0.02 ? 0.45 + 0.55 * cord : 0, undefined, 0.8 + 0.65 * cord);
  },
  act(d, act, b, from) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more });
    if (act === "enter") {
      const fast = 3 / b.dur, spark = ENTER.on * b.dur - b.t; own("vac.plug", { delay: Math.max(0, spark - SPARK) });
      if (b.t < ENTER.fly * b.dur * 0.5) { d.hush(8, 1.2); good("vac.draw", { rate: fast }); d.notes("melodica", [60, 63, 67], 0.08, { gain: 0.6, delay: spark + 0.05, length: 0.4 }); } else says("vac.huh", spark + 0.1);
    }
    else if (act === "follow") { if (b.x.show) says("vac.mmm"); }
    else if (act === "suck") own("vac.suck");
    else if (act === "gulp") { own("vac.gulp"); says("vac.hic", 0.6); }
    else if (act === "spit") own("vac.spit");
    else if (act === "wipe") own("vac.wipe");
    else if (act === "gone") own("vac.gone");
    else if (act === "back") good("vac.back", { gain: 0.8 });
    else if (act === "nearly") { if (b.act === "tight") return; good("vac.nearly"); d.notes("chime", [79, 84], 0.1, { gain: 0.8, delay: 0.2 }); says("vac.uhoh", 0.35); }
    else if (act === "tight") { d.hush(9, 1.2); good("vac.tight", { from: undefined }); says("vac.hnn", 0.1); }
    else if (act === "pop") { good("vac.pop", { from: undefined }); own("vac.empty", { delay: 0.16 }); }
    else if (act === "plug") { // the best moment of this world
      d.hush(12, 1); d.notes("chime", [72, 76, 79, 84, 88], 0.07, { gain: 0.9, delay: 0.06 }); d.notes("melodica", [60, 64, 67, 72], 0.012, { gain: 0.75, delay: 0.12, length: 0.9 }); d.say("cymbal", "reward", { delay: 0.06, gain: 0.7 });
    }
    else if (act === "demo") { d.hush(7, 0.8); d.notes("chime", [76, 79, 84], 0.07, { gain: 0.7, delay: 0.08 }); }
    else if (act === "full") { d.hush(6, 0.8); says("vac.woozy", 0.1); }
    else if (act === "slip") { d.hush(8, 1.2); good("vac.slip"); says("vac.mmm", 0.95, { rate: 1.15 }); }
    else if (act === "chat" && b.act === "follow" && b.x.tight < 0.5) says("vac.nom");
  },
  voice(d, why, _id, _b, from) { if (why !== "hurt") d.say(why === "fly" ? "vac.fly" : "vac.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => b.act === "tight" || b.act === "pop" || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
