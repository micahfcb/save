import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** Under which names he keeps the warnings of the three high balls. */
const HIGH = ["m1", "m2", "m3"];
/** The stove fills. In the entrance nothing is announced, so there the shot itself is the end of it. */
const fills = (b: Boss) => b.act === "load" || (b.act === "show" && b.x.lava > 0);

/** A tango for somebody whose knees are made of tin. He thinks that he looks splendid. */
export const robot: BossSound = {
  pack: "boss.robot",
  music: {
    id: "robot", minor: true, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 2 : 0), bpm: (m) => (m.stage >= 3 ? 132 : m.stage === 2 ? 121 : 110),
    phrases: [
      { bars: 4, chords: ["Cm", "G", "Cm", "G"], tunes: { piano: tune("C5 1.5 D5 .25 Eb5 .25 G5 1 Eb5 1 D5 1.5 Eb5 .25 F5 .25 G5 1 - 1 C5 1.5 B4 .25 C5 .25 Eb5 1 C5 1 B4 .5 D5 .5 G4 1 - 2") } },
      { bars: 4, chords: ["Fm", "Cm", "G", "Cm"], tunes: { brass: tune("Ab4 .75 G4 .25 F4 .5 Ab4 .5 C5 1 - 1 G4 .75 Gb4 .25 G4 .5 C5 .5 Eb5 1 - 1 D5 .75 C5 .25 B4 .5 D5 .5 F5 1 D5 1 C5 .5 G4 .5 C5 1 - 2") } },
      { bars: 2, chords: ["Cm", "G"], rest: true }, // only his wheels. Is he looking at us?
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } }, // the box plays for us
    ],
    layers: [
      { inst: "toypiano", gain: 1, lead: true, play: sing("piano") }, { inst: "tinhorn", gain: 0.72, lead: true, on: fight, play: sing("brass") }, { inst: "tinhorn", gain: 0.85, lead: true, on: fight, play: sing("hero") },
      { inst: "cog", gain: 0.9, drum: true, rest: true, play: drum("7.4.5.4.") },
      { inst: "oompah", gain: 0.8, play: ground("0..00.5.0..00.5.", 0.35) },
      { inst: "pipes", gain: 0.36, on: fight, play: stab("..6..6.5", [60, 67], 0.3) },
      { inst: "pot", gain: 0.8, drum: true, on: fight, play: drum("8..58.6.", "8..58.6.", "8..58.88") }, { inst: "tindrum", gain: 0.7, drum: true, on: fight, play: drum("....7.......7.33", "....7.......7.33", "....7...77777777") },
      { inst: "pizz", gain: 0.7, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.12.121", 64, 0.35) }, { inst: "tindrum", gain: 0.45, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("5.3..33.5.3..3..") },
      { inst: "zing", gain: 0.6, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("..5...5.") }, { inst: "tinhorn", gain: 0.42, on: (m) => (m.stage > 2 ? 1 : 0), play: (b) => (b.phrase.tunes?.piano ? stab("...6..6.", [63, 67], 0.25)(b) : []) },
      { inst: "musicbox", gain: 0.7, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 80, 0.5) },
    ],
  },
  // x.m0 is the lane of the shot. Three high balls are one danger and one cue.
  warn: (b, w) => (w.id === b.x.m0 ? "warn.lava" : HIGH.some((m) => b.x[m] === w.id) ? "warn.lid" : null),
  /** The belly simmers higher and faster the fuller it is, near or far, and hands over to the kettle of the warning. When a bomb or a lump empties it, it is quiet at once. */
  air(d, b) {
    if (b.act === "load") d.aside(8);
    d.bed("robot.belly", fills(b) ? 0.85 + 0.15 * b.x.lava : 0, undefined, 0.7 + 0.75 * b.x.lava, "danger");
    d.bed("robot.walk", b.act === "stroll" ? Math.min(1, Math.hypot(b.vel[0], b.vel[2]) / 2) : 0, b.pos);
  },
  act(d, act, b, from) {
    const good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more }), show = b.act === "show";
    if (act === "rise") { d.hush(9, 1.6); good("robot.land"); d.notes("tinhorn", [60, 64, 67, 72], 0.08, { gain: 0.8, delay: 1.08, length: 0.4 }); says("robot.tada", 1.5); } // here I am!
    else if (act === "load") { d.hush(6, b.dur); d.say("robot.valve", "crook", { from }); }
    else if (act === "shoot") d.say("robot.shoot", "crook", { from });
    else if (act === "rest") d.say("robot.steam", "crook", { from, delay: 0.1 });
    else if (act === "stick") { good("robot.stick"); d.say("robot.crust", "crook", { from, delay: 0.1 }); }
    else if (act === "cool") d.notes("ding", [84], 0, { gain: 1 }); // one bell, as on an oven: now you can kick it
    else if (act === "burn") good("robot.burn");
    else if (act === "back") {
      if (show) { d.say("plop", "crook", { from }); good("robot.roll", { delay: 0.3 }); says("robot.ohno", 0.65); } // it drops off and rolls to him, and he sees it come
      else d.notes("musicbox", [72, 79, 84, 91], 0.05, { gain: 0.9, delay: 0.05 }); // the kick itself is heard as a hit. This is: right, back to him!
    }
    else if (act === "hurt") { if (!show) d.hush(6, 0.7); good("robot.bell", { gain: show ? 0.6 : 1 }); good("robot.wobble", { delay: 0.12 }); if (show) says("robot.ouch", 0.15); }
    else if (act === "full") { d.hush(6, 0.9); good("robot.bell"); good("robot.down", { delay: 0.3 }); d.notes("tinhorn", [64, 67, 72], 0.07, { gain: 0.7, delay: 0.1, length: 0.4 }); }
    else if (act === "belly") { good("robot.gulp", { delay: 0.1 }); d.notes("musicbox", [84, 88, 91, 96], 0.06, { gain: 0.9, delay: 0.25 }); } // straight in at the stove door: that earns a star
    else if (act === "clang") { d.say("robot.clang", "crook", { from }); if (!show) says("robot.laugh", 0.25); }
    else if (act === "rock") d.say("robot.rock", "crook", { from });
    else if (act === "stuck") { d.say("robot.stall", "crook", { from, delay: 0.2 }); says("robot.huh", 0.15); }
    else if (act === "wake") { d.say("robot.up", "crook", { from }); says("robot.laugh", 0.8); }
    else if (act === "slip") { d.hush(8, 1.2); good("robot.up", { rate: 0.9 }); says("robot.laugh", 0.95); }
    else if (act === "chat" && b.act === "stroll") says("robot.laugh", 0, { gain: 0.55 });
  },
  /** Only what meets him hurts him. A lump that is kicked off its wall has no voice. */
  voice(d, why, id, b, from) {
    if (why !== "hurt") d.say(why === "fly" ? "robot.fly" : "robot.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 });
    else if (id === -1 && b.act !== "dizzy") d.say("robot.ouch", "voice", { from, delay: 0.18 });
  },
  open: (b) => b.act === "dizzy" || b.act === "carried" || !!b.parts?.some((p) => p.act === "ready"),
  over: (b) => b.stage >= 3,
};
