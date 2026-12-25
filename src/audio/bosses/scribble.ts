import type { Boss } from "../../contract.ts";
import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** From here on the picture is nearly finished, and he cannot wait. */
const NEARLY = 0.78;
/** What each picture says when it stands up, by `x.fig`: the lion, the rocket, the butterfly. The last one is he himself, and says what he says. */
const FIGURES = ["", "figure.lion", "figure.rocket", "figure.fly", "", "scrib.chat"];
/** Seconds of his slide to the brake. A short entrance is no quicker, he only starts to talk sooner. */
const ARRIVE = 0.95;
const drawn = (b: Boss) => b.x[`drawn${b.x.drawing ? 1 : 0}`] ?? 0;
const paperOf = (b: Boss) => b.parts?.find((p) => p.id === "figure");

/** A parlor rag for somebody who shows his pictures to everybody: the small piano stumbles over its own feet, the mouth organ boasts, and wax goes scrub, scrub, scrub. */
export const scribble: BossSound = {
  pack: "boss.scribble",
  music: {
    id: "scribble", minor: false, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 4 : 1), bpm: (m) => (m.stage >= 3 ? 140 : m.stage === 2 ? 129 : 118),
    phrases: [
      { bars: 4, chords: ["C", "A7", "D7", "G7"], tunes: { rag: tune("E5 .5 G5 1 E5 .5 G5 .5 E5 .5 C5 1 E5 .5 G5 1 E5 .5 Db5 .5 E5 .5 A4 1 D5 .5 Gb5 1 D5 .5 Gb5 .5 A5 .5 C6 1 B5 .5 G5 .5 F5 .5 D5 .5 G5 1 - 1") } },
      { bars: 4, chords: ["F", "C", "D7", "G7"], tunes: { boast: tune("A5 1.5 G5 .5 F5 .5 A5 .5 C6 1 G5 1.5 E5 .5 G5 .5 C6 .5 E6 1 D6 .5 C6 .5 A5 .5 Gb5 .5 D5 1 Gb5 1 G5 .5 A5 .5 B5 .5 D6 .5 G5 1 - 1"), rag: tune("- 15 G5 .25 Gb5 .25 F5 .5") } },
      { bars: 2, chords: ["C", "G7"], rest: true }, // only the crayon: scrub, scrub. What is it going to be?
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "tinypiano", gain: 1.05, lead: true, play: sing("rag") }, { inst: "harmonica", gain: 0.9, lead: true, on: fight, play: sing("boast") }, { inst: "tinypiano", gain: 1.05, lead: true, on: fight, play: sing("hero") },
      { inst: "shading", gain: 0.9, drum: true, rest: true, play: drum("7.5.7.5.", "7.5.7577") }, { inst: "pageflick", gain: 0.85, drum: true, rest: true, play: (b) => (b.phrase.rest ? drum("......7.")(b) : drum("..7...7.")(b)) },
      { inst: "bottle", gain: 0.95, play: ground("0...5...", 0.6) },
      { inst: "tinypiano", gain: 0.45, on: fight, play: stab("..7...7.", [60, 64, 67], 0.3) }, { inst: "tabletop", gain: 0.75, drum: true, on: fight, play: drum("8...7...", "8...7.6.") },
      { inst: "harmonica", gain: 0.42, on: (m) => (m.stage > 1 ? 1 : 0), play: stab("..6..6..", [59, 64], 0.3) }, { inst: "potlid", gain: 0.65, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum(".5.5.5.5", ".5.5.555") },
      { inst: "croon", gain: 0.55, on: (m) => (m.stage > 2 ? 1 : 0), play: stab("7...6...", [55, 60, 64], 1.8) }, { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("8..58...", "8..58.66") },
      { inst: "tumbler", gain: 0.6, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 82, 0.5) },
    ],
  },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.flop" : null),
  /** The crayon climbs while the picture grows, so one hears how much time is left. */
  air(d, b) {
    const f = paperOf(b), hops = b.x.tipx !== undefined;
    d.bed("wax.draw", b.act === "draw" ? (hops ? 0.2 : 1) : 0, b.pos, 0.84 + 0.5 * drawn(b));
    d.bed("figure.walk", f?.act === "walk" && !b.x.m0 ? 1 : 0, f?.pos);
    d.bed("scrib.struggle", b.act === "tangled" ? 0.9 : 0, b.pos);
  },
  turns: { nearly: (b) => b.act === "draw" && !b.x.demo && drawn(b) > NEARLY },
  act(d, act, b, from) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more });
    if (act === "rise") { d.hush(8, 1.3); good("scrib.slide"); says("scrib.tada", b.dur > 2 ? ARRIVE + 0.25 : ARRIVE - 0.2); d.notes("harmonica", [60, 64, 67], 0.09, { gain: 0.6, delay: ARRIVE, length: 0.4 }); }
    else if (act === "ready") own("scrib.lift");
    else if (act === "rub") { // each line that is gone is a step up, and the last one is the spoiled picture
      if (!d.seldom("rub", 0.07)) return; good("wax.smear"); d.notes("tinypiano", [72 + 20 * b.x.rub], 0, { gain: 0.6, length: 0.25 });
    }
    else if (act === "fooled") says("scrib.hihi");
    else if (act === "nearly") says("scrib.look");
    else if (act === "done") { d.hush(5, 0.7); says("scrib.tada"); d.notes("harmonica", [60, 64, 67], 0.012, { gain: 0.5, delay: 0.16, length: 0.4 }); }
    else if (act === "stand") { own("figure.rise"); const name = FIGURES[b.x.fig]; if (name) d.say(name, "crook", { from, delay: 0.75 }); }
    else if (act === "flop") own("figure.flop");
    else if (act === "spoiled") { // the riddle is solved. Then it is quiet, because he has to look twice
      d.hush(10, 1.6); good("wax.gone", { from: undefined }); d.notes("tumbler", [76, 79, 84, 88], 0.06, { gain: 0.9, delay: 0.08 }); d.notes("tinypiano", [64, 67, 72], 0.012, { gain: 0.7, delay: 0.3, length: 0.5 }); says("scrib.what", 0.3);
    }
    else if (act === "stamp") own("scrib.stamp");
    else if (act === "tangle") { d.hush(6, 0.8); good("scrib.tangle"); says("scrib.uhoh", 0.45); }
    else if (act === "snap") { // each crayon lifts the bells, and the last one is the highest
      const up = 4 * Math.max(0, 3 - b.x.left); d.hush(11, 1); good("crayon.snap", { from: undefined }); d.notes("tumbler", [72, 76, 79, 84].map((m) => m + up), 0.065, { gain: 0.9, delay: 0.1 }); d.notes("harmonica", [60, 64, 67, 72], 0.012, { gain: 0.7, delay: 0.12, length: 0.7 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("scrib.ohno", 0.3);
    }
    else if (act === "untangle") { own("scrib.loose"); says("scrib.haha", 0.3); }
    else if (act === "pack") { d.hush(8, 0.9); good("scrib.pack"); d.notes("tumbler", [79, 84, 88], 0.06, { gain: 0.8, delay: 0.8 }); }
    else if (act === "full") { d.hush(6, 0.8); says("scrib.woozy", 0.1); }
    else if (act === "wake") says("scrib.aha");
    else if (act === "pat") own("scrib.pat");
    else if (act === "chat") { if (b.act === "draw") says("scrib.lala"); else if (b.act === "still" || b.act === "walk") says("scrib.chat"); }
  },
  /** A kick is heard as his crayon, in `snap`. */
  voice(d, why, _id, _b, from) { if (why !== "hurt") d.say(why === "fly" ? "scrib.fly" : "scrib.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => ["tangle", "tangled", "snap", "pack", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
