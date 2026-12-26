import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS, later } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

const PAWS = tune("A4 .5 C5 .5 E5 1 - 2 G5 .5 Gb5 .5 E5 1 - 2 D5 .5 F5 .5 A5 1 - 2 Ab5 .5 B5 .5 E5 1 - 2");
/** He walks behind you on soft feet, and does all that you do, a little later. In the end he even copies the tune of the heroes, and he is half a beat late. */
export const boss: BossSound = {
  pack: "boss.copycat",
  music: {
    id: "copycat", minor: true, opening: [0, 1, 2, 0, 3], key: (m) => (m.stage >= 3 ? 1 : -1), bpm: (m) => (m.stage >= 3 ? 138 : m.stage === 2 ? 126 : 114), swing: 0.62,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E7"], tunes: { paws: PAWS, behind: later(PAWS, 2, 0, 16) } },
      { bars: 4, chords: ["F", "G", "C", "E7"], tunes: { whiskers: tune("A5 1 C6 .5 A5 .5 F5 1 C5 1 B5 1 D6 .5 B5 .5 G5 1 D5 1 C6 .5 G5 .5 E5 .5 G5 .5 C6 1 E6 1 D6 .5 B5 .5 Ab5 .5 E5 .5 B4 1 - 1") } }, // in front of the mirror
      { bars: 2, chords: ["Am", "E"], rest: true }, // only soft feet
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "steamorgan", gain: 1, lead: true, play: sing("paws") }, { inst: "wetglass", gain: 0.95, lead: true, play: sing("behind") }, { inst: "wetglass", gain: 1, lead: true, on: from(1), play: sing("whiskers") }, { inst: "fairhorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "wetglass", gain: 0.45, on: from(2), play: (b) => (b.phrase.tunes?.hero ? later(sing("hero")(b), 0.5, 0, 3.5) : []) }, // the copy
      { inst: "velvetbass", gain: 1.05, rest: true, play: ground("0..0..5.", 0.5) }, { inst: "fingersnap", gain: 0.85, drum: true, rest: true, play: drum("..7...7.") },
      { inst: "velvetdrum", gain: 0.9, drum: true, on: from(1), play: drum("8..58...", "8..58.6.") }, { inst: "brushes", gain: 0.85, drum: true, on: from(1), play: drum("5.745.74", "5.745.77") },
      { inst: "steamorgan", gain: 0.4, on: from(2), play: stab("..6..6..", [57, 60, 64], 0.2) },
      { inst: "bulbchime", gain: 0.4, on: from(3), play: figure("0123321001233210", 81, 0.2) }, { inst: "splinters", gain: 0.6, drum: true, on: from(3), play: drum("5.5.5.5.") },
      { inst: "bulbchime", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.mirror": 1.6 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.mirror" : null),
  air(d, b) {
    const fast = Math.min(1, Math.hypot(b.vel[0], b.vel[2]) / 6), walks = (b.act === "copy" || b.act === "strut" || (b.act === "enter" && !!b.x.demo)) && fast > 0.12, pie = b.parts?.[0];
    d.bed("copycat.tiptoes", walks && !b.x.other ? 0.5 + 0.5 * fast : 0, b.pos, 0.8 + 0.35 * fast); d.bed("copycat.backwards", walks && b.x.other ? 0.5 + 0.5 * fast : 0, b.pos, 0.8 + 0.35 * fast);
    d.bed("copycat.stands", b.act === "copy" && !walks ? 1 : 0, b.pos); d.bed("copycat.creamed", b.act === "cream" ? 1 : 0, b.pos); d.bed("copycat.sways", b.act === "dizzy" ? 1 : 0, b.pos, 0.85);
    d.bed("pie.rolls", b.act === "copy" && !!b.x.roll && pie?.act === "sit" ? 1 : 0, pie?.pos);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`mirr.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("copycat.comes", 2)) { own("copycat.comes"); says("tada", 0.9); } }
    else if (act === "pane") own("pane.rises");
    else if (act === "sink") own("pane.sinks", { delay: 0.12 });
    else if (act === "pie") own("pie.comes", { delay: 0.25 });
    else if (act === "clink") { own("pane.clink"); if (d.seldom("mirr.laughs", 5)) says("haha", 0.3); }
    else if (act === "flash") own("copycat.flash");
    else if (act === "splat") { d.hush(9, 0.8); good("pie.splat"); d.notes("bulbchime", [72, 76, 81], 0.08, { gain: 0.8, delay: 0.12 }); says(b.x.demo ? "uhoh" : "ohno", 0.35); }
    else if (act === "clean" && b.act === "clean") { own("copycat.licks"); if (!b.x.demo) says("haha", 0.75); }
    else if (act === "ouch") { // hat, monocle, bow tie, moustache: each one is a step up, and the last one has the cymbal
      const up = 2 * (3 - Math.min(3, b.x.left)); d.hush(11, 1); good("copycat.hit"); good("copycat.spins", { delay: 0.12 }); d.notes("bulbchime", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("fairhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("what", 0.6);
    }
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "chat" && b.act === "copy") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "mirr.fly" : "mirr.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.2 }); },
  open: (b) => ["cream", "ouch", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
