import type { Boss } from "../../../contract.ts";
import type { BossSound } from "../../kinds.ts";
import { HERO, HERO_CHORDS } from "../../music/motif.ts";
import { drum, figure, ground, sing, stab, tune } from "../../music/score.ts";
import { from, open } from "../kit.ts";

/** What a speaker of his knows about itself: its quarter now, and the one that brings the sound on. */
type Speaker = NonNullable<Boss["parts"]>[number] & { q?: number; place?: { right: number } };
const NOTES = [60, 64, 67];

/** Loud Larry plays himself: a riff of four notes, then two beats of nothing, where he waits for applause. The holes stay open for his roar and for what the speakers send back. */
export const boss: BossSound = {
  pack: "boss.rocker",
  music: {
    id: "rocker", minor: true, opening: [0, 1, 2, 0, 3], key: 0, bpm: (m) => (m.stage >= 3 ? 144 : m.stage === 2 ? 132 : 122), swing: 0.5,
    phrases: [
      { bars: 4, chords: ["Am", "Am", "Dm", "E7"], tunes: { riff: tune("A4 .5 E5 .5 A5 1 - 2 C6 .5 A5 .5 E5 1 - 2 D5 .5 A5 .5 D6 1 - 2 B5 .5 Ab5 .5 E5 1 - 2") } },
      { bars: 4, chords: ["F", "G", "Am", "E7"], tunes: { solo: tune("C6 .5 A5 .5 F5 .5 A5 .5 C6 1 F6 1 D6 .5 B5 .5 G5 .5 B5 .5 D6 1 G5 1 E6 .5 C6 .5 A5 .5 C6 .5 E6 1 A5 1 Ab5 .5 B5 .5 D6 .5 B5 .5 E5 1 - 1") } }, // on his knees
      { bars: 2, chords: ["Am", "E"], rest: true }, // only the drummer
      { bars: 4, chords: HERO_CHORDS, tunes: { hero: HERO } },
    ],
    layers: [
      { inst: "chromeguitar", gain: 1, lead: true, play: sing("riff") }, { inst: ["chromeguitar", "keytooth"], gain: 1, lead: true, play: sing("solo") }, { inst: "spothorn", gain: 0.95, lead: true, on: from(1), play: sing("hero") },
      { inst: "chromebass", gain: 1, rest: true, play: ground("00.0..5.", 0.3) }, { inst: "kicker", gain: 0.95, drum: true, rest: true, play: drum("8..58...", "8..58.7.") },
      { inst: "cracker", gain: 0.85, drum: true, on: from(1), play: drum("..8...8.", "..8..688") }, { inst: "ridecup", gain: 0.75, drum: true, on: from(1), play: drum("6.5.6.5.") },
      { inst: "valveorgan", gain: 0.42, on: from(2), play: stab("....7.6.", [57, 60, 64], 0.25) }, { inst: "rolltom", gain: 0.6, drum: true, on: from(2), play: drum("......65", ".....676") },
      { inst: "keytooth", gain: 0.4, on: from(3), play: figure("01210121", 81, 0.2) }, { inst: "ridecup", gain: 0.5, drum: true, on: from(3), play: drum(".5.5.5.5") },
      { inst: "keytooth", gain: 0.6, on: open, play: figure("3.2.1.0.", 81, 0.5) },
    ],
  },
  cues: { "warn.rocker": 1.9, "warn.slide": 1.7 },
  warn: (b, w) => (w.id !== b.x.m0 ? null : b.act === "breath" ? "warn.rocker" : "warn.slide"),
  air(d, b) {
    const p = b.parts?.[b.x.pushAt ?? -1];
    d.bed("rocker.dazed", b.act === "dazed" ? 1 : 0, b.pos); d.bed("rocker.sways", b.act === "dizzy" ? 0.7 : 0, b.pos, 1.5); d.bed("rocker.steps", b.act === "back" && b.t > (b.x.wait ?? 0) ? 1 : 0, b.pos);
    d.bed("speaker.creaks", p && b.x.push > 0 ? 1 : 0, p?.pos ?? b.pos, 0.85 + 0.5 * (b.x.push ?? 0));
  },
  act(d, act, b, at) {
    const own = (name: string, more = {}) => d.say(name, "crook", { from: at, ...more }), good = (name: string, more = {}) => d.say(name, "reward", { from: at, ...more }), says = (name: string, delay = 0) => d.say(`larry.${name}`, "voice", { from: b.pos, delay });
    const parts = (b.parts ?? []) as Speaker[], near = parts.reduce((best, p, i) => (Math.hypot(p.pos[0] - at[0], p.pos[2] - at[2]) < Math.hypot(parts[best].pos[0] - at[0], parts[best].pos[2] - at[2]) ? i : best), 0), note = NOTES[near] ?? 60; // each speaker has its own note, C, E and G
    if (act === "enter" || act === "rise") { if (d.seldom("rocker.comes", 2)) own("rocker.comes"); }
    else if (act === "strut") { if (d.seldom("larry.tada", 60)) says("tada", 0.1); }
    else if (act === "breath") { if (b.x.show || b.x.open === b.x.n) d.say("warn.rocker", "crook", { from: at, gain: 0.45, rate: b.x.show ? 1.5 : 1.25, length: b.x.show ? 0.65 : 1.4, fadeOut: 0.08 }); d.hush(5, 1.8); } // nothing dangerous comes out this time
    else if (act === "hold") own("rocker.holds", { rate: 1 + 0.12 * b.x.open });
    else if (act === "roar") own("rocker.roars");
    else if (act === "wind") own("speaker.blows");
    else if (act === "laugh") { own("rocker.bows"); says("haha", 0.85); }
    else if (act === "turn") { d.say("speaker.click", "action", { from: at }); const p = parts[near]; d.say("chromeguitar.57", "action", { from: at, note: p?.place && p.q !== p.place.right ? note - 1 : note, gain: 0.8, length: 0.5, fadeOut: 0.2 }); } // half a tone too low, as long as it stands wrong
    else if (act === "right") { d.say("keytooth.64", "reward", { from: at, note }); d.say("keytooth.76", "reward", { from: at, note: note + 12, delay: 0.03, gain: 0.8 }); }
    else if (act === "chain") [...NOTES.slice(0, Math.max(1, Math.min(3, b.x.n))), 72].forEach((m, i) => { d.say("keytooth.64", "reward", { note: m, delay: 0.3 + 0.07 * i }); d.say("keytooth.76", "reward", { note: m + 12, delay: 0.3 + 0.07 * i, gain: 0.7 }); });
    else if (act === "locked") { d.say("speaker.knock", "action", { from: at }); d.say("keytooth.64", "action", { from: at, note, gain: 0.4 }); }
    else if (act === "whirl") own("speaker.whirls");
    else if (act === "pushed") own("speaker.wops");
    else if (act === "up") own("speaker.rises");
    else if (act === "blown") { d.hush(11, 1.6); good("rocker.blown"); says("uhoh", 1.05); }
    else if (act === "dazed") { d.notes("keytooth", [79, 84], 0.09, { gain: 0.8 }); says("woozy", 0.2); } // now!
    else if (act === "hurt") { // each piece that he loses is a step up, and the last one has the cymbal
      const n = Math.max(1, Math.min(3, b.x.lost)), up = 3 * (n - 1); d.hush(11, 1); good(["rocker.glasses", "rocker.trousers", "rocker.wig"][n - 1]); d.notes("keytooth", [72, 76, 79, 84].map((m) => m + up), 0.07, { gain: 0.9, delay: 0.1 }); d.notes("spothorn", [60, 64, 67, 72], 0.012, { gain: 0.6, delay: 0.12, length: 0.6 }); if (n >= 3) d.say("cymbal", "reward", { delay: 0.1, gain: 0.7 }); if (n !== 2) says("ohno", 0.5);
    }
    else if (act === "wake") { own("rocker.wakes"); if (!b.x.show) says("aha", 0.4); }
    else if (act === "slide") own("rocker.slides");
    else if (act === "teach") d.notes("keytooth", [84], 0, { gain: 0.6 });
    else if (act === "full") d.say("larry.woozy", "voice", { from: b.pos, delay: 0.1, rate: 1.7, gain: 0.7 }); // without his wig he has a voice like a mouse
    else if (act === "strum" || act === "pat") { own("rocker.pat"); d.notes("chromeguitar", [57, 60, 64, 69, 72], 0.022, { gain: 0.5, group: "action" }); if (d.seldom("larry.what", 4)) says("what", 0.2); }
    else if (act === "chat" && b.act === "strut") says("chat");
  },
  voice(d, why, _id, _b, at) { if (why !== "hurt") d.say(why === "fly" ? "larry.fly" : "larry.small", "voice", { from: at, delay: why === "fly" ? 0.1 : 0.5, rate: 1.7 }); },
  open: (b) => ["blown", "dazed", "hurt", "dizzy", "carried"].includes(b.act),
  over: () => true, // he goes to jail only once
};
