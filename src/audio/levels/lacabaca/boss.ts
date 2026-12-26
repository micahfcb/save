import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

const WORDS = ["la", "ca", "ba", "ka"];
/** Before the first word, as in the rules (`TIME.breath`), and how long a word sounds. */
const BREATH = 0.35, WORD = 0.88;

/** A polka for a cow with wheels: oom, moo, oom, moo, and its tune is his name. While he sings himself, the band steps far back. */
export const boss: BossSound = {
  pack: "boss.lacabaca",
  music: {
    id: "lacabaca", minor: false, opening: [0, 1, 2, 0, 3], key: 0, bpm: (m) => (m.stage >= 3 ? 132 : m.stage === 2 ? 122 : 114),
    phrases: [
      { bars: 4, chords: ["C", "F", "G7", "C"], tunes: { name: tune("C5 .5 E5 .5 G5 .5 C6 .5 G5 1 E5 1 A5 .5 C6 .5 A5 .5 F5 .5 A5 1 F5 1 B4 .5 D5 .5 F5 .5 G5 .5 B5 1 G5 1 C6 .5 G5 .5 E5 .5 G5 .5 C5 1 - 1") } },
      { bars: 4, chords: ["Am", "D7", "G7", "C"], tunes: { cud: tune("E5 1.5 C5 .5 A4 1 C5 1 Gb5 1.5 D5 .5 A4 1 D5 1 F5 1 D5 1 B4 1 G4 1 C5 1 E5 1 C5 1 - 1") } }, // he chews on it
      { bars: 2, chords: ["C", "G7"], rest: true },
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "bandhorn", gain: 1, lead: true, play: sing("name") }, { inst: "lollychoir", gain: 1.05, lead: true, play: sing("cud") }, { inst: "bandhorn", gain: 1, lead: true, on: from(1), play: sing("hero") },
      { inst: "sousa", gain: 1, rest: true, play: ground("0...5...", 0.5) }, { inst: "paradesnare", gain: 0.75, drum: true, rest: true, play: drum("..6...6.", "..6..566") },
      { inst: "bigbass", gain: 0.85, drum: true, on: from(1), play: drum("8...7...", "8...7..7") }, { inst: "bandhorn", gain: 0.38, on: from(1), play: stab("..6...6.", [55, 60, 64], 0.25) },
      { inst: "plates", gain: 0.65, drum: true, on: from(2), play: drum("..6...6.") }, { inst: "piccolino", gain: 0.45, on: from(2), play: figure("0.1.2.1.", 84, 0.35) },
      { inst: "sugarbell", gain: 0.42, on: from(3), play: figure("0121012101210121", 81, 0.2) }, { inst: "paradesnare", gain: 0.55, drum: true, on: from(3), play: drum("3544354435443544") },
      { inst: "sugarbell", gain: 0.6, on: open, play: figure("0.1.2.3.", 84, 0.5) },
    ],
  },
  cues: { "warn.engine": 1.7 },
  warn: (b, w) => (w.id === b.x.m0 ? "warn.engine" : null),
  air(d, b) {
    // One word after the other, each exactly on the tone of its pad. The band is quiet meanwhile.
    const singing = b.act === "sing", since = singing && b.x.tone >= 0 ? (b.t - BREATH) % b.x.beat : Infinity;
    if (singing) d.hush(9, 0.2);
    WORDS.forEach((id, i) => d.bed(`sing.${id}`, i === b.x.tone && since < Math.min(WORD, b.x.beat - 0.06) ? 1 : 0, undefined, 1, "danger", true));
    d.bed("bus.idles", ["still", "listen", "wrong", "hop"].includes(b.act) ? 1 : 0, b.pos); d.bed("bus.jigs", b.act === "jig" ? 1 : 0, b.pos); d.bed("bus.sways", b.act === "woozy" || b.act === "dizzy" ? 1 : 0, b.pos, b.act === "dizzy" ? 1.3 : 1);
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`muh.${name}`, "voice", { from: b.pos, delay });
    if (act === "enter" || act === "rise") { if (d.seldom("bus.comes", 2)) own("bus.comes"); if (act === "enter" && !b.x.demo) says("tada", 1.35); }
    else if (act === "sing") own("bus.clears");
    else if (act === "right") { d.say("pad.skin", "action", { from: at }); good("answer.right"); } // the tone itself is a bed of the place
    else if (act === "wrong" && b.act !== "wrong") own("answer.wrong", { from: at });
    else if (act === "wrong") own("answer.wrong");
    else if (act === "laugh") says("haha", 0.4);
    else if (act === "mute") own("answer.mute");
    else if (act === "hop") own("pads.hop", { from: undefined });
    else if (act === "done") { d.hush(6, 0.7); good("song.done"); d.notes("sugarbell", [72, 76, 79, 84], 0.09, { gain: 0.8, delay: 0.35 }); }
    else if (act === "giddy") { d.notes("sugarbell", [79, 84], 0.09, { gain: 0.8 }); says("uhoh", 0.1); } // now!
    else if (act === "drive") { d.hush(4, 0.8); own("bus.drives"); }
    else if (act === "leap") own("bus.leaps");
    else if (act === "toot") { // each horn is a step up, and the last one has the cymbal. The tones stay in C
      const up = [0, 4, 7][2 - Math.min(2, b.x.left)]; d.hush(11, 1); good("horn.off"); d.notes("sugarbell", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("bandhorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (b.x.left <= 0) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); says("ohno", 0.5);
    }
    else if (act === "pack") good("bus.packs");
    else if (act === "full") says("woozy", 0.1);
    else if (act === "wake") says("aha");
    else if (act === "pat") own("bus.pat");
    else if (act === "chat" && b.act === "still") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "muh.fly" : "muh.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.25 }); },
  open: (b) => ["jig", "woozy", "toot", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
