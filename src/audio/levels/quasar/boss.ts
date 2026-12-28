import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** Quasar has sunglasses on, because of himself. A disco for one: the kick on every beat, a bass that walks past the mirrors, and short notes with a pose after each. */
export const boss: BossSound = {
  pack: "boss.quasar",
  music: {
    id: "quasar", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 5 : 3), bpm: (m) => (m.stage >= 3 ? 134 : m.stage === 2 ? 124 : 114), swing: 0.5,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "F", "G"], tunes: { pose: tune("A5 .5 - .5 A5 .5 G5 .5 A5 .5 C6 .5 - .5 A5 .5 E5 .5 G5 .5 - .5 A5 .5 - .5 G5 .5 E5 1 F5 .5 - .5 F5 .5 A5 .5 C6 .5 F6 .5 - .5 C6 .5 B5 .5 D6 .5 - .5 B5 .5 G5 1 - 1") } },
      { bars: 4, chords: ["Dm", "Am", "E7", "Am"], tunes: { beams: tune("D6 2 A5 1 F5 1 E6 2 C6 1 A5 1 D6 1 B5 1 Ab5 1 E5 1 A5 1 C6 1 E6 1 - 1") } }, // the light goes once round the lake
      { bars: 2, chords: ["Am", "G"], rest: true }, // he looks at himself in the water
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "starwire", gain: 1, lead: true, play: sing("pose") }, { inst: ["ringchoir", "starwire"], gain: 1, lead: true, play: sing("beams") }, { inst: "nebulahorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "gravitybass", gain: 1.05, rest: true, play: ground("0.8.0.8.", 0.3) }, { inst: "pulsekick", gain: 0.95, drum: true, rest: true, play: drum("8.8.8.8.") },
      { inst: "cometsnare", gain: 0.8, drum: true, on: from(1), play: drum("..7...7.", "..7...75") }, { inst: "starhat", gain: 0.8, drum: true, on: from(1), play: drum(".7.7.7.7") },
      { inst: "ringchoir", gain: 0.42, on: from(2), play: stab("...7..7.", [57, 60, 64], 0.25) }, { inst: "nebulahorn", gain: 0.38, on: from(2), play: stab("....7..6", [52, 57, 60], 0.2) },
      { inst: "planetbell", gain: 0.42, on: from(3), play: figure("0123210123210123", 81, 0.15) }, { inst: "cogtick", gain: 0.55, drum: true, on: from(3), play: drum("6.5.6.5.") },
      { inst: "planetbell", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.quasar.beam": 1.6, "warn.quasar.comet": 2.1 },
  warn(b, w) {
    if (w.id === b.x.m2) return "warn.quasar.comet";
    return w.id === b.x.m0 || w.id === b.x.m1 ? "warn.quasar.beam" : null;
  },
  air(d, b) {
    d.bed("quasar.stands", b.act === "shine" || b.act === "show" ? 1 : 0, b.pos);
    d.bed("quasar.sways", b.act === "woozy" || b.act === "dizzy" ? 1 : 0, b.pos);
    d.bed("quasar.beam", b.act === "beam" ? 0.8 : 0, b.pos, 1, "danger", true);
    const rolling = b.x.roll >= 0 ? b.parts?.[b.x.roll] : undefined;
    const speed = Math.abs(b.x[`v${b.x.roll}`] ?? 0);
    d.bed("orbit.rolling", rolling ? Math.min(0.75, speed / 5) : 0, rolling?.pos, 1.2 - 0.15 * (b.x.roll ?? 1), "world");
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`glam.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("quasar.comes", 2)) { own("quasar.comes"); says("tada", 1.1); } }
    else if (act === "laugh") says("haha", 0.1);
    else if (act === "pop") { d.hush(9, 1); good("quasar.hit"); says("ohno", 0.35); }
    else if (act === "roll") own("quasar.pat", { rate: 0.85, gain: 0.7 });
    else if (act === "home") good("quasar.home", { rate: 1 + 0.14 * Math.max(0, b.x.homes - 1) });
    else if (act === "out") own("quasar.rolls", { rate: 0.85, gain: 0.7 });
    else if (act === "dark") { d.hush(8, 1.5); good("quasar.dark"); }
    else if (act === "light") good("quasar.home", { rate: 1.4, gain: 0.65 });
    else if (act === "woozy") says("woozy", 0.1);
    else if (act === "crash") { d.hush(6, 0.8); own("quasar.crash"); }
    else if (act === "wake") says("aha");
    else if (act === "whistle") own("quasar.whistle");
    else if (act === "clink") own("quasar.pat", { rate: 1.45, gain: 0.65 });
    else if (act === "pat") { own("quasar.pat"); if (d.seldom("glam.what", 4)) says("what", 0.15); }
    else if (act === "chat" && b.act === "shine") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "glam.fly" : "glam.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.22 }); },
  open: (b) => ["woozy", "pop", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
