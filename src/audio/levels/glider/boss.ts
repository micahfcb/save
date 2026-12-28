import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Captain Crease on his round: a proud little march that hums like a propeller, and at the end of each line he looks down and waits for applause. */
export const boss: BossSound = {
  pack: "boss.glider",
  music: {
    id: "glider", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 3 : 1), bpm: (m) => (m.stage >= 3 ? 142 : m.stage === 2 ? 128 : 116), swing: 0.58,
    phrases: [
      { bars: 4, chords: ["Am", "G", "F", "E7"], tunes: { patrol: tune("A4 1 C5 .5 E5 .5 A5 1 E5 1 G5 1 D5 .5 G5 .5 B5 1 G5 1 A5 .5 C6 .5 A5 .5 F5 .5 C6 1 A5 1 Ab5 .5 B5 .5 E6 1 B5 1 - 1") } },
      { bars: 4, chords: ["Dm", "Am", "F", "E7"], tunes: { nosedive: tune("D6 1 A5 .5 F5 .5 D5 1 A5 1 C6 1 A5 .5 E5 .5 C5 1 E5 1 F5 .5 A5 .5 C6 .5 F6 .5 C6 1 A5 1 B5 1 Ab5 1 E5 1 - 1") } }, // down, and up again
      { bars: 2, rest: true, chords: ["Am", "E"] }, // only his propeller
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "skyaccordion", gain: 1, lead: true, play: sing("patrol") },
      { inst: ["airmailhorn", "windwhistle"], gain: 1, lead: true, play: sing("nosedive") },
      { inst: "airmailhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "kitebass", gain: 1.05, rest: true, play: ground("0..05..5", 0.4) },
      { inst: "pagetick", gain: 0.9, drum: true, rest: true, play: drum("7.6.7.66", "7.6.7666") },
      { inst: "mapdrum", gain: 0.88, drum: true, on: from(1), play: drum("8...7...", "8..67.6.") },
      { inst: "papersnare", gain: 0.78, drum: true, on: from(1), play: drum("..7..6.7") },
      { inst: "stringharp", gain: 0.44, on: from(2), play: stab("..6.66..", [57, 60, 64], 0.25) },
      { inst: "airmailhorn", gain: 0.36, on: from(2), play: stab("7.......", [52, 57, 60], 0.3) },
      { inst: "windwhistle", gain: 0.38, on: from(3), play: figure("0.121.21", 81, 0.15) },
      { inst: "papersnare", gain: 0.5, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "pinbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.dive": 1.45 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.dive" : null),
  air(d, b) {
    // His propeller: higher with each stage, and quiet when he sails or sticks.
    d.bed("glider.hums", b.act === "circle" ? 1 : b.act === "climb" || b.act === "loopy" ? 0.5 : 0, b.pos, 1 + 0.14 * (b.x.form ?? 0));
    d.bed("glider.trembles", b.act === "stuck" ? 1 : 0, b.pos); d.bed("glider.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.95);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`crease.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("glider.comes", 2)) own("glider.comes"); }
    else if (act === "sheet") own("glider.opens", { delay: 0.5 });
    else if (act === "fold") own("glider.folds", { rate: [1, 1.122, 1.26, 1.498][b.t < 1 ? 0 : b.t < 1.35 ? 1 : b.t < 1.65 ? 2 : 3] }); // each crease a step higher
    else if (act === "ready") own("glider.pops");
    else if (act === "buzz") own("glider.buzzes");
    else if (act === "climb") own("glider.climbs");
    else if (act === "blown") own("glider.blown");
    else if (act === "relay") own("glider.blown", { rate: 1.19 });
    else if (act === "stuck") { d.hush(8, 0.8); good("glider.sticks"); d.notes("pinbell", [77, 84], 0.09, { gain: 0.8, delay: 0.3 }); } // now!
    else if (act === "loopy") { own("glider.loops"); says("haha", 0.35); }
    else if (act === "dodge") { own("glider.dodges"); if (d.seldom("crease.haha", 3)) says("haha", 0.15); }
    else if (act === "pop") { own("glider.unplugs"); if (!b.x.demo) says("aha", 0.35); }
    else if (act === "swoop") own("glider.dives");
    else if (act === "over") own("glider.climbs", { rate: 1.2, gain: 0.8 });
    else if (act === "crease" || act === "bare") { // each stage is a step up, and the last one has the cymbal
      const n = Math.max(1, Math.min(3, 3 - (b.x.left ?? 2))), up = 3 * (n - 1); d.hush(11, 1); good("glider.unfolds"); d.notes("pinbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("airmailhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (n >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); if (act === "bare") says("ohno", 0.15);
    }
    else if (act === "refold") own("glider.refolds");
    else if (act === "crumple") own("glider.crumples", { delay: 0.35 });
    else if (act === "hop") d.say("fan.turns", "crook", { from: at, rate: 0.85 });
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") { own("glider.opens"); says("aha", 0.2); }
    else if (act === "chat" && b.act === "circle") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "crease.fly" : "crease.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["stuck", "hit", "crumple", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
