import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Round and round and round: a bass that never lifts its foot, and a guitar that tries to overtake it. */
export const boss: BossSound = {
  pack: "boss.turbo",
  music: {
    id: "turbo", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 0 : -3), bpm: (m) => (m.stage >= 3 ? 164 : m.stage === 2 ? 156 : 148),
    phrases: [
      { bars: 4, chords: ["Am", "Am", "F", "E"], tunes: { lap: tune("A4 .5 A4 .5 C5 .5 A4 .5 E5 1 C5 1 A4 .5 A4 .5 C5 .5 E5 .5 A5 1 E5 1 F5 .5 F5 .5 A5 .5 F5 .5 C6 1 A5 1 Ab5 .5 B5 .5 Ab5 .5 E5 .5 B4 1 - 1") } },
      { bars: 4, chords: ["Dm", "Am", "E7", "Am"], tunes: { overtake: tune("D5 1 F5 .5 A5 .5 D6 1 A5 1 C6 1 A5 .5 E5 .5 C5 1 E5 1 D5 .5 E5 .5 Ab5 .5 B5 .5 D6 1 B5 1 A5 .5 E5 .5 C5 .5 E5 .5 A5 1 - 1") } },
      { bars: 2, chords: ["Am", "E"], rest: true }, // only the engine
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "twang", gain: 1, lead: true, play: sing("lap") }, { inst: "tailpipe", gain: 0.95, lead: true, on: from(1), play: sing("overtake") }, { inst: "tailpipe", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "slapbass", gain: 0.95, rest: true, play: ground("00800080", 0.24) }, { inst: "pistons", gain: 0.7, drum: true, rest: true, play: drum("7.55") },
      { inst: "gaspedal", gain: 0.85, drum: true, on: from(1), play: drum("8.8.8.8.") }, { inst: "bonnetsnare", gain: 0.8, drum: true, on: from(1), play: drum("..8...8.", "..8..688") },
      { inst: "garageorgan", gain: 0.42, on: from(2), play: stab(".6.6.6.6", [60, 64, 69], 0.2) }, { inst: "twang", gain: 0.42, on: from(2), play: figure("0.1.2.1.", 57, 0.2) },
      { inst: "spanner", gain: 0.42, on: from(3), play: figure("0123012301230123", 81, 0.15) }, { inst: "pistons", gain: 0.5, drum: true, on: from(3), play: drum(".5.5.5.5.5.5.5.5") },
      { inst: "spanner", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.launch": 2 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.launch" : null),
  air(d, b) {
    const stands = b.act === "lap" && b.x.hold > 0, drives = (b.act === "lap" && !stands) || b.act === "turnoff" || b.act === "join" || b.act === "back";
    // His gears: the engine follows his speed. In the air it runs free.
    d.bed("turbo.drives", drives ? 1 : 0, b.pos, b.act === "lap" ? 0.75 + 0.045 * Math.min(12, b.x.v || 0) + 0.12 * Math.min(1, b.pos[1]) : b.act === "turnoff" ? 1.3 : 0.9);
    d.bed("turbo.roars", stands ? 1 : 0, b.pos); d.bed("turbo.wheels", b.act === "flat" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 0.8 : 1);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`brrm.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("turbo.comes", 2)) own("turbo.comes"); }
    else if (act === "vroom") { own("turbo.vrooms"); says("chat", 0.9); }
    else if (act === "dash") { d.hush(4, 0.7); own("turbo.launches"); }
    else if (act === "set") { good("switch.set"); d.notes("spanner", [79, 84], 0.07, { gain: 0.8, delay: 0.08 }); }
    else if (act === "early") own("switch.twang");
    else if (act === "whirl") own("switch.whirl");
    else if (act === "guard") own("guard.turns");
    else if (act === "pass") { own("turbo.passes"); says("haha", 0.15); }
    else if (act === "jump") own("turbo.jumps");
    else if (act === "land") own("turbo.lands");
    else if (act === "ramp") own("ramp.rises");
    else if (act === "turnoff") { own("turbo.swerves"); says("what", 0.15); }
    else if (act === "crash") { d.hush(6, 0.6); good("turbo.crashes"); }
    else if (act === "wash") { d.hush(4, 1); good("turbo.washed"); }
    else if (act === "out") good("turbo.slips");
    else if (act === "flat") { good("turbo.lies"); d.notes("spanner", [79, 84], 0.09, { gain: 0.8, delay: 0.2 }); says("woozy", 0.25); } // now!
    else if (act === "hurt") { // each part is a step up, and the last one has the cymbal
      const up = 3 * (Math.max(1, Math.min(3, b.x.lost || b.stage)) - 1); d.hush(11, 1); good("part.off"); d.notes("spanner", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("tailpipe", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.lost >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.4);
    }
    else if (act === "roll") { own("turbo.rolls"); if (b.x.show) says("tada", 0.6); } // that was on purpose!
    else if (act === "full") says("uhoh", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") own("turbo.pat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "brrm.fly" : "brrm.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["flat", "hit", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
