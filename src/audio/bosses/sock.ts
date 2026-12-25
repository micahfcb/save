import type { BossSound } from "../kinds.ts";
import { HERO, HERO_CHORDS } from "../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../music/score.ts";

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);
/** Seconds of the entrance in which the pepper burns on his tongue. */
const LICK = { from: 4, to: 4.7 };

/** The jug band of the laundry room: a bassoon with a cold, a comb, a bottle, spoons and a washboard. It limps, and is always hungry. In round 2 there is candy in the thimbles. In round 3 it is late, and somebody very careful tiptoes along. */
export const sock: BossSound = {
  pack: "boss.sock",
  music: {
    id: "sock", swing: 0.66, minor: true, opening: [0, 1, 2, 3], key: (m) => [2, 3, 0][m.round - 1] + (m.stage >= 3 ? 2 : 0), bpm: (m) => (m.stage >= 3 ? 128 : m.stage === 2 ? 116 : 104) + 4 * (m.round - 1),
    phrases: [
      { bars: 4, chords: ["Cm", "Fm", "G", "Cm"], tunes: { reed: tune("C4 .5 G4 .5 Eb4 .5 C4 .5 G3 1 - 1 F4 .5 C5 .5 Ab4 .5 F4 .5 C4 1 - 1 G4 .5 F4 .5 D4 .5 B3 .5 G3 .5 B3 .5 D4 .5 F4 .5 Eb4 1 G3 .5 C4 1.5 - 1") } },
      { bars: 4, chords: ["Ab", "Eb", "G", "Cm"], tunes: { comb: tune("C5 .5 Eb5 .5 C5 .5 Ab4 1.5 - 1 Bb4 .5 Eb5 .5 Bb4 .5 G4 1.5 - 1 B4 .5 D5 .5 B4 .5 G4 .5 F4 .5 G4 .5 B4 1 C5 1 G4 .5 C5 1.5 - 1"), reed: tune("- 3 Ab3 .5 C4 .5 - 3 G3 .5 Bb3 .5 - 7 G3 .5 C4 .5") } },
      { bars: 2, chords: ["Cm", "G"], rest: true }, // only the spoons. Which hole is it?
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "bumble", gain: 1, lead: true, play: sing("reed") }, { inst: "kazoo", gain: 0.8, lead: true, on: fight, play: sing("comb") }, { inst: "whistler", gain: 1, lead: true, on: fight, play: sing("hero") },
      { inst: "spoons", gain: 0.9, drum: true, rest: true, play: drum("7..57.5.", "7..57.55") },
      { inst: "jug", gain: 0.85, play: ground("0...5...", 0.6) },
      { inst: "uke", gain: 0.5, on: fight, play: stab("..7...7.", [60, 67], 0.35) }, { inst: "washboard", gain: 0.85, drum: true, on: fight, play: drum("4746474.", "47464747") },
      { inst: "hands", gain: 0.7, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("..7...7.", "..7...77") }, { inst: "pizz", gain: 0.7, on: (m) => (m.stage > 1 ? 1 : 0), play: figure("0.12.121", 64, 0.35) },
      { inst: "pot", gain: 0.75, drum: true, on: (m) => (m.stage > 2 ? 1 : 0), play: drum("8..58...", "8..58.66") }, { inst: "bumble", gain: 0.5, on: (m) => (m.stage > 2 ? 1 : 0), play: figure("0.a.0.1.", 46, 0.4) },
      { inst: "thimble", gain: 0.42, on: (m) => (m.round === 2 ? 1 : 0), play: figure(".2.1.3.2", 84, 0.4) }, { inst: "pizz", gain: 0.6, on: (m) => (m.round === 3 ? 1 : 0), play: figure("0a010121", 72, 0.25) },
      { inst: "thimble", gain: 0.7, on: (m) => (m.open ? 1 : 0), play: figure("012.321.", 80, 0.5) },
    ],
  },
  // x.m1 is the ring over his hole, x.m0 the lane, for his mouth or for what he spits. x.m2 is the ring of a hole that only pretends: the two are one sound, and it comes from the right one.
  warn: (b, w) => (w.id === b.x.m1 || w.id === b.x.m2 ? "warn.shake" : w.id === b.x.m0 ? (b.act === "aim" ? "warn.bite" : "warn.spit") : null),
  /** The pepper burns higher and faster on its way down, near or far. It stops when he turns green, and then his stomach speaks. */
  air(d, b) {
    d.bed("sock.chew", b.act === "yum" ? 1 : 0, b.pos);
    d.bed("sock.strain", b.act === "tied" ? 0.75 + 0.25 * Math.min(1, b.t / (b.dur || 5)) : 0, b.pos, 1, "world", true); // he pulls harder and harder, until he is free
    const down = b.act === "swallow" && b.x.ate === 2 ? Math.max(0, b.x.gulp) : b.act === "show" ? (b.t - LICK.from) / (LICK.to - LICK.from) : -1, on = down >= 0 && down <= 1;
    d.bed("sock.sizzle", on ? (b.act === "show" ? 0.45 : 0.55) + 0.45 * down : 0, undefined, 0.72 + 0.95 * Math.min(1, Math.max(0, down)), "danger");
  },
  act(d, act, b, from) {
    const show = b.act === "show", own = (name: string, more = {}) => d.say(name, "crook", { from, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from, ...more }), says = (name: string, delay = 0, more = {}) => d.say(name, "voice", { from: b.pos, delay, ...more });
    if (act === "rise") { d.hush(9, 1.6); good("sock.rise"); d.notes("kazoo", [60, 64, 67], 0.09, { gain: 0.7, delay: 1.42, length: 0.4 }); }
    else if (act === "show") says("sock.hello", 0.1);
    else if (act === "up") { own("sock.up", { gain: b.x.back ? 0.7 : 1 }); if (b.x.back) says("sock.hihi", 0.4, { gain: 1.3 }); } // missed me!
    else if (act === "bite") own("sock.bite");
    else if (act === "spit") own("sock.spit");
    else if (act === "hungry") says("sock.aah", 0.15);
    else if (act === "swallow") { if (b.x.ate !== 2) { own("sock.gulp"); if (show) says("sock.mmm", 1.05); } } // a pepper has its own event. In the fight he burps or spits next
    else if (act === "taste") { d.hush(8, 1.2); own("sock.gulp", { gain: 0.8 }); says("sock.uhoh", 0.3); d.notes("thimble", [79, 84, 91], 0.06, { gain: 0.9, delay: 0.1 }); }
    else if (act === "burp") { d.hush(8, 1.5); good("sock.burp"); }
    else if (act === "sick") { if (!show) d.hush(8, 1.2); good("sock.sick"); if (show) good("sock.brr", { delay: 1.25 }); }
    else if (act === "pat") { own("sock.pat"); if (!show) says("sock.hihi", 0.15); }
    else if (act === "yum") { good("sock.sugar"); says("sock.mmm", 0.2); d.notes("thimble", [84, 88, 91], 0.07, { gain: 0.7, delay: 0.15 }); }
    else if (act === "thread") { d.hush(8, 0.9); good("sock.thread"); says("sock.huh", 0.4); d.notes("thimble", [79, 84, 88, 91], 0.06, { gain: 0.9, delay: 0.32 }); }
    else if (act === "tied") says("sock.hnn", 0.95);
    else if (act === "dive") says("sock.eep");
    else if (act === "miss") own("sock.miss");
    else if (act === "down") own("sock.down");
    else if (act === "full") { d.hush(6, 0.9); says("sock.woozy", 0.15); d.notes("kazoo", [64, 67, 72], 0.07, { gain: 0.8, delay: 0.05, length: 0.5 }); d.notes("thimble", [84, 88, 91, 96], 0.06, { gain: 0.9, delay: 0.12 }); }
    else if (act === "wake") says("sock.hoho");
    else if (act === "slip") { d.hush(8, 1.2); good("sock.slip"); says("sock.hoho", 0.9); }
    else if (act === "chat" && b.act === "tied" && b.t > 2.5) says("sock.hnn");
    else if (act === "chat" && (b.act === "hungry" || b.act === "look")) says("sock.hoho", 0, { gain: 0.55 });
  },
  /** Only a pepper hurts him, and then he says it with "taste". */
  voice(d, why, _id, _b, from) { if (why !== "hurt") d.say(why === "fly" ? "sock.fly" : "sock.small", "voice", { from, delay: why === "fly" ? 0.1 : 0.5 }); },
  open: (b) => b.act === "hungry" || b.act === "yum" || b.act === "tied" || b.act === "dizzy" || b.act === "carried",
  over: (b) => b.stage >= 3,
};
