import type { Boss, V3 } from "../../contract.ts";
import type { BossSound, Desk } from "../kinds.ts";
import { HERO } from "../music/motif.ts";
import { drum, figure, sing, stab, tune, walk, type Note } from "../music/score.ts";

/** Who sings, and near which height: together it is one chord, B at the bottom and the twins on top. */
const THROATS = [["letterB", 47], ["letterO", 62], ["letterS", 70], ["letterS", 77]] as const;
/** One letter of the parts, by the id that the rules give it: -2 is B. */
const sings = (d: Desk, i: number, more: { delay?: number; gain?: number; length?: number; up?: number } = {}) => { const t = THROATS[i]; if (t) d.notes(t[0], [t[1] + (more.up ?? 0)], 0, { gain: 1, group: "voice", ...more }); };
const free = (b: Boss) => (b.parts ?? []).flatMap((p, i) => (p.act === "jailed" ? [] : [i]));
const all = (d: Desk, b: Boss, gap: number, more = {}) => free(b).forEach((i, n) => sings(d, i, { delay: n * gap, ...more }));

/** The riff of the word: B, O, S-S, and then all of them at once. Each line has the four heights for two bars. */
const WORDS = [[48, 63, 72, 79], [48, 63, 72, 79], [53, 60, 72, 80], [43, 59, 71, 77]];
const MORE = [[56, 60, 72, 75], [43, 59, 71, 77], [48, 63, 72, 79], [48, 63, 72, 79]];
const riff = (words: number[][], i: number): Note[] => words.map((w, bar) => (bar % 2 ? { beat: bar * 4 + 1, midi: w[i], len: 1.4, vel: 1 } : { beat: bar * 4 + [0, 1.5, 3, 3.5][i], midi: w[i], len: i < 2 ? 1 : 0.45, vel: 0.9 }));
const spelled = (words: number[][]) => ({ b: riff(words, 0), o: riff(words, 1), s: riff(words, 2), z: riff(words, 3) });
/** In `call` they hop like sin(9 t), so they touch the ground this often. */
const HOP = Math.PI / 9;
/** Which landing of the call was heard last, and if they already rush together. The call can end early, so nothing of it is planned ahead. */
let hop = 0, rushing = false;
/** One who came into the jail by mistake: how far he is on his way out. 1 he looks out, 2 he is in the air. */
const out = [0, 0, 0, 0];
const LOOKS = 0.7;
/** What is left of the word, said by those who are left. BOSS is one chord, OSS is long-short-short, SS hisses twice, and the last S has to find his courage first. */
function said(d: Desk, b: Boss) {
  const names = free(b);
  if (names.length > 3) all(d, b, 0.012, { delay: 0.02, length: 0.7 });
  else if (names.length === 3) names.forEach((i, n) => sings(d, i, n ? { delay: 0.2 + n * 0.16, length: n > 1 ? 0.45 : 0.13 } : { delay: 0.02, length: 0.34 }));
  else if (names.length === 2) for (const k of [0, 1]) all(d, b, 0.012, { delay: 0.02 + k * 0.24, up: k * 4, length: k ? 0.5 : 0.14 });
  else for (const i of names) { sings(d, i, { delay: 0.02, gain: 0.55, up: -4, length: 0.12 }); sings(d, i, { delay: 0.42, up: 5, length: 0.5 }); }
}

const fight = (m: { stage: number }) => (m.stage > 0 ? 1 : 0);

/** Four big shots with one name. They sing it themselves, over a bass that is in a hurry. */
export const word: BossSound = {
  pack: "boss.word",
  music: {
    id: "word", swing: 0.62, minor: true, opening: [0, 1, 2, 3], key: (m) => (m.stage >= 3 ? 0 : -2),
    bpm: (m) => (m.stage >= 3 ? 172 : m.stage === 2 ? 162 : 150),
    phrases: [
      { bars: 4, chords: ["Cm7", "Cm7", "Fm7", "G7"], tunes: spelled(WORDS) },
      { bars: 4, chords: ["Cm7", "Fm7", "Cm7", "G7"], tunes: { lead: tune("C5 .5 Eb5 .5 G5 1 - .5 Gb5 .5 F5 .5 Eb5 .5 F5 1 Ab5 .5 F5 .5 C5 1 - 1 C5 .5 Eb5 .5 G5 1 - .5 Bb5 .5 G5 .5 Eb5 .5 D5 1 F5 .5 B4 .5 G4 1 - 1") } },
      { bars: 4, chords: ["Ab7", "G7", "Cm7", "Cm7"], tunes: spelled(MORE) },
      { bars: 2, chords: ["Cm7", "G7"], rest: true }, // they look at each other. Who is first?
      { bars: 4, chords: ["C", "C7 F7", "F7 G7", "C"], tunes: { hero: HERO } }, // we are still here
    ],
    layers: [
      { inst: "letterB", gain: 0.95, lead: true, play: sing("b") }, { inst: "letterO", gain: 0.85, lead: true, play: sing("o") }, { inst: "letterS", gain: 0.75, lead: true, play: sing("s") }, { inst: "letterS", gain: 0.7, lead: true, play: sing("z") },
      { inst: "snap", gain: 0.85, drum: true, rest: true, play: (b) => (b.phrase.rest && b.n ? drum("......7.")(b) : drum("..7...7.", "..7...7.", "..7.6.76")(b)) },
      { inst: "upright", gain: 0.95, on: fight, play: walk() },
      { inst: "mute", gain: 0.9, lead: true, on: fight, play: sing("lead") }, { inst: "trumpets", gain: 0.75, lead: true, on: fight, play: sing("hero") },
      { inst: "ride", gain: 0.85, drum: true, on: fight, play: drum("7.757.75") }, { inst: "pot", gain: 0.65, drum: true, on: fight, play: drum("6...4...", "6..54...", "6.4.6.56") },
      { inst: "trumpets", gain: 0.45, on: (m) => (m.stage > 1 ? 1 : 0), play: (b) => (b.phrase.tunes?.hero || b.n % 2 === 0 ? [] : stab("...9..8.", [58, 63, 67], 0.3)(b)) },
      { inst: "snare", gain: 0.55, drum: true, on: (m) => (m.stage > 1 ? 1 : 0), play: drum("..5...5.", "..5.3.5.", "..5.4678") },
      { inst: "sax", gain: 0.55, on: (m) => (m.stage > 2 ? 1 : 0), play: figure("0.10.1a.", 50, 0.3) },
      { inst: "vibes", gain: 0.6, on: (m) => (m.open ? 1 : 0), play: figure("0123.21.", 76, 0.5) },
    ],
  },
  /**
   * x.m0, m1, m2 are the warnings that the word made. A ring is the whole word: one that he stamps, or three where ink drops.
   * A line belongs to the letter from whose feet it starts, and he shows in his act what he is up to.
   */
  warn(b, w) {
    if (w.id !== b.x.m0 && w.id !== b.x.m1 && w.id !== b.x.m2) return null;
    if (w.shape.kind === "ring") return b.act === "lift" ? "warn.stamp" : "warn.drops";
    let who = "", d = Infinity;
    for (const p of b.parts ?? []) if (p.act === "puff" || p.act === "curl") { const x = Math.hypot(p.pos[0] - w.pos[0], p.pos[2] - w.pos[2]); if (x < d) { d = x; who = p.act; } }
    return who === "puff" ? "warn.charge" : "warn.whip";
  },
  act(d, act, b, from) {
    const good = (name: string, more = {}) => d.say(name, "reward", { from, ...more });
    if (act === "rise") { d.hush(9, 1.8); for (const i of free(b)) { d.say("word.land", "reward", { from, delay: 0.44 + i * 0.28, rate: 0.9 + 0.09 * i }); sings(d, i, { delay: 0.48 + i * 0.28 }); } } // as they hit the ground
    else if (act === "sneeze") { d.hush(5, 1.8); good("word.sneeze"); }
    // His act "stamp" is the jump, and in it he is silent. The event of the same name is the landing, when he already does something else.
    else if (act === "stamp") { if (b.act === "stamp") return; d.hush(6, 0.6); d.say("word.stamp", "action", { from }); all(d, b, 0, { delay: 0.06, length: 0.4 }); }
    else if (act === "shake") d.say("word.shake", "action", { from });
    else if (act === "nose") all(d, b, 0.09, { up: 5, gain: 0.8, length: 0.12 }); // hee-hee-hee-hee: the nose!
    else if (act === "apart") { d.hush(6, 0.7); good("word.apart"); all(d, b, 0.11, { delay: 0.04, up: 7, length: 0.25 }); }
    else if (act === "call") { d.hush(4, 2); d.say("word.land", "crook", { from, gain: 0.4, rate: 1.3 }); } // up they jump. The rest is in air()
    else if (act === "together") said(d, b);
    else if (act === "charge") d.say("word.rush", "crook", { from });
    else if (act === "crash") { d.hush(6, 0.5); good("word.crash"); sings(d, 0, { delay: 0.12, up: 9, length: 0.3 }); }
    else if (act === "skid") d.say("word.skid", "crook", { from });
    else if (act === "turnback") { d.say("word.land", "crook", { from, gain: 0.55, rate: 1.3 }); sings(d, 1, { up: 5, gain: 0.8, length: 0.2 }); }
    else if (act === "whip") d.say("word.lash", "crook", { from });
    else if (act === "tangle") { good("word.knot"); sings(d, 2, { delay: 0.5, up: 5, length: 0.2 }); sings(d, 3, { delay: 0.62, up: 5, length: 0.3 }); }
    else if (act === "stuck") all(d, b, 0.05, { delay: 0.1, up: 7, length: 0.2 }); // the sprinkles bring their own sound
    // The sign over the jail says the word, as far as it is right: each new letter calls all before it.
    else if (act === "letter") { good("word.sign", { delay: 0.55 }); for (let i = 0; i < Math.min(4, b.x.lit); i++) sings(d, i, { delay: 0.62 + i * 0.15, gain: 0.9, length: 0.3 }); }
    else if (act === "wrong") { d.hush(4, 0.9); d.say(`word.no.${["b", "o", "s", "s"][b.x.last] ?? "s"}`, "crook", { from, rate: b.x.last === 3 ? 1.16 : 1 }); } // not me! The hop out is in air()
    else if (act === "spelled") { for (let i = 0; i < 4; i++) sings(d, i, { delay: 1.45, length: 1.2 }); d.notes("trumpets", [60, 67, 72, 76], 0, { gain: 0.8, delay: 1.45, length: 1 }); d.notes("vibes", [72, 76, 79, 84, 88], 0.06, { gain: 0.9, delay: 1.5 }); }
    else if (act === "chat" && b.act === "march") all(d, b, 0.13, { gain: 0.5, length: 0.18 });
    else if (act === "chat" && b.act === "apart") { const list = free(b), i = list[Math.floor(Math.random() * list.length)]; for (const k of [0, 1]) sings(d, i, { delay: k * 0.16, gain: 0.55, up: k * 4, length: 0.14 }); }
  },
  air(d, b) {
    if (b.act !== "call") { hop = 0; rushing = false; }
    else {
      const n = Math.floor(b.t / HOP), names = free(b), all = Math.floor(b.dur / HOP);
      if (n > hop) { // each landing is a step, and in the last ones they say who they are, one after the other
        hop = n; d.say("word.land", "crook", { from: b.pos, gain: 0.3, rate: 1 + 0.07 * n });
        if (names.length === 1 && n > all - 3) sings(d, names[0], { gain: 0.6, up: (n - all) * 4, length: 0.14 }); // s? s? s? Nobody answers
        else { const i = names[n - (all - names.length)]; if (i !== undefined) sings(d, i, { length: 0.24 }); }
      }
      if (!rushing && b.dur - b.t < 0.6) { rushing = true; if (names.length > 1) d.say("word.join", "reward", { from: b.pos }); }
    }
    b.parts?.forEach((p, i) => {
      const now = p.act !== "back" ? 0 : p.t < LOOKS ? 1 : 2;
      if (now === 2 && out[i] === 1) d.say("word.hop", "crook", { from: p.pos });
      else if (!now && out[i] === 2) d.say("word.land", "crook", { from: p.pos, gain: 0.35, rate: 1.2 });
      out[i] = now;
    });
    const o = b.parts?.[1]; if (o) d.bed("word.rolls", o.act === "roll" ? 1 : o.act === "wobble" ? 0.35 : 0, o.pos, o.act === "wobble" ? 0.7 : 1);
  }, // so one can hear where he will be
  voice(d, why, id, b) {
    if (why === "hurt" && b.act !== "apart") { all(d, b, 0.03, { delay: 0.05, up: 6, length: 0.3 }); return; }
    sings(d, -2 - id, why === "hurt" ? { delay: 0.05, up: 7, length: 0.3 } : why === "fly" ? { delay: 0.1, up: 12 } : { delay: 0.5, up: -3, gain: 0.8 });
  },
  open: (b) => b.x.nose > 0.5 || b.act === "apart",
  over: (b) => b.x.free <= 0 || b.act === "jailed",
};
