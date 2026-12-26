/** What the later levels share: when a layer joins, a mouth, and the lines that every hero has. */
import type { Mood } from "../music/score.ts";
import { drive, voice, walls, type Buf, type Path, type Rng, type Vowel } from "../render/dsp.ts";
import type { Recipe } from "../render/recipe.ts";
import { lines } from "../sounds/heroes.ts";

export const waves = (m: Mood) => (m.wave ? 1 : 0);
/** From so many crooks and this wave on. */
export const some = (n: number, wave = 1) => (m: Mood) => (m.wave >= wave && m.crooks >= n ? 1 : 0);
/** The boss: from this stage on. Stage 1 is the fight, before it he shows himself. */
export const from = (stage: number) => (m: Mood) => (m.stage >= stage ? 1 : 0);
export const open = (m: Mood) => (m.open ? 1 : 0);
export const danger = (m: Mood) => m.danger;

export type Line = { at?: number; f: Path & object; say: string; size?: number; vib?: readonly [number, number]; rough?: number; gain?: number };
export type Talk = (o: Buf, r: Rng, l: Line) => void;
/** A throat of one's own. `with` adds what else moves when he talks: bubbles, sparks, ribbons. */
export const throat = (own: { size: number; rough?: number; breath?: number; vib?: readonly [number, number] }, more?: (o: Buf, r: Rng, l: Line, len: number, at: number) => void): Talk => (o, r, l) => {
  const len = l.f[l.f.length - 1][0], mouth = [...l.say] as Vowel[], gain = l.gain ?? 1, at = l.at ?? 0;
  voice(o, r, { at, f: l.f, amp: [[0, 0], [0.02, 0.9 * gain], [len * 0.65, gain], [len, 0]], say: mouth.map((v, i) => [(len * i) / Math.max(1, mouth.length - 1), v] as const), size: l.size ?? own.size, rough: l.rough ?? own.rough ?? 0.1, breath: own.breath ?? 0.12, vib: l.vib ?? own.vib ?? [7, 0.025] });
  more?.(o, r, l, len, at);
};
/** The last touch on a line: a small room, and a little body. */
export const mouth = (o: Buf) => { drive(o, 1.5); walls(o, 0.16); };

/**
 * The six lines of a hero, as the two children have them. `f` is how high he talks, in Hz. Everybody is surprised and proud in the same tune, but nobody has the throat of another,
 * and the cheer and the "here I am" are always his own.
 */
export const heroLines = (who: string, talk: Talk, f: number, own: { cheer: Recipe["make"]; hi: Recipe["make"]; say?: Partial<Record<"hup" | "ha" | "oof" | "uhoh", string>>; finish?: (o: Buf) => void }): Recipe[] => {
  const end = own.finish ?? mouth, say = { hup: "ea", ha: "eaa", oof: "ou", uhoh: "aou", ...own.say }, done = (make: Recipe["make"]): Recipe["make"] => (o, r, n) => { make(o, r, n); end(o); };
  return lines(who, {
    hup: done((o, r) => talk(o, r, { f: [[0, f], [0.18, f * 1.32]], say: say.hup })), ha: done((o, r) => talk(o, r, { f: [[0, f], [0.14, f * 1.48], [0.38, f * 1.18]], say: say.ha })),
    oof: done((o, r) => talk(o, r, { f: [[0, f * 1.33], [0.32, f * 0.74]], say: say.oof })), uhoh: done((o, r) => { talk(o, r, { f: [[0, f * 1.33], [0.13, f * 1.3]], say: say.uhoh[0] }); talk(o, r, { at: 0.21, f: [[0, f * 1.06], [0.28, f * 0.88]], say: say.uhoh.slice(1) }); }),
    cheer: done(own.cheer), hi: done(own.hi),
  });
};

/** Short syllables in a row, each one [height as a part of `f`, seconds, sound]. */
export type Syllable = readonly [number, number, string];
export const prattle = (talk: Talk, o: Buf, r: Rng, f: number, list: readonly Syllable[], gap = 0.03, at = 0) => { let t = at; for (const [k, len, say] of list) { talk(o, r, { at: t, f: [[0, f * k * 0.94], [len * 0.4, f * k * 1.05], [len, f * k]], say }); t += len + gap; } };
/**
 * What every boss has to say about his bad day: startled, oh no, uh-oh, woozy, aha, through the air, and small behind the bars. The throat and the height make him another one each time.
 * `who` is not his id, because that is the name of his lines as a hero. His laugh, his chatter (one list for each take) and his big "here I am" are his own.
 */
export const bossLines = (who: string, talk: Talk, f: number, own: { laugh: readonly Syllable[]; chat: readonly (readonly Syllable[])[]; tada: Recipe["make"]; gap?: number; /** Seconds of the tada, and of the longest chat. */ long?: readonly [number, number]; finish?: (o: Buf) => void; vowels?: Partial<Record<"what" | "ohno" | "uhoh" | "woozy" | "aha" | "fly" | "small", string>> }): Recipe[] => {
  const say = { what: "oae", ohno: "oau", uhoh: "aou", woozy: "oauaou", aha: "aa", fly: "uiaie", small: "aeu", ...own.vowels }, end = own.finish ?? mouth;
  const line = (name: string, seconds: number, lufs: number, make: Recipe["make"], takes = 1): Recipe => ({ name: `${who}.${name}`, seconds, lufs, takes, make: (o, r, n) => { make(o, r, n); end(o); } });
  return [
    line("tada", own.long?.[0] ?? 1, -18.5, own.tada), line("chat", own.long?.[1] ?? 1, -22, (o, r, n) => prattle(talk, o, r, f, own.chat[n], own.gap), own.chat.length), line("haha", 0.9, -19.5, (o, r) => prattle(talk, o, r, f, own.laugh, 0.045)),
    line("what", 0.75, -18.5, (o, r) => talk(o, r, { at: 0.02, f: [[0, f * 0.95], [0.2, f], [0.38, f * 1.5], [0.58, f * 1.8]], say: say.what })),
    line("ohno", 0.95, -19, (o, r) => { talk(o, r, { f: [[0, f * 1.6], [0.18, f * 1.4]], say: say.ohno[0] }); talk(o, r, { at: 0.24, f: [[0, f * 1.5], [0.2, f * 1.2], [0.6, f * 0.7]], say: say.ohno.slice(1), vib: [7, 0.06] }); }),
    line("uhoh", 0.62, -19, (o, r) => { talk(o, r, { f: [[0, f * 1.3], [0.13, f * 1.26]], say: say.uhoh[0] }); talk(o, r, { at: 0.23, f: [[0, f * 1.05], [0.29, f * 0.86]], say: say.uhoh.slice(1) }); }),
    line("woozy", 1.3, -20, (o, r) => talk(o, r, { f: [[0, f * 1.05], [0.25, f * 0.76], [0.5, f], [0.75, f * 0.7], [1.15, f * 0.48]], say: say.woozy, vib: [4, 0.05] })),
    line("aha", 0.55, -19.5, (o, r) => { talk(o, r, { f: [[0, f * 0.95], [0.1, f]], say: say.aha[0] }); talk(o, r, { at: 0.15, f: [[0, f * 1.25], [0.12, f * 1.6], [0.28, f * 1.4]], say: say.aha.slice(1) + "a" }); }),
    line("fly", 0.95, -20, (o, r) => talk(o, r, { f: [[0, f * 1.15], [0.2, f * 1.85], [0.5, f * 1.5], [0.82, f * 1.75]], say: say.fly, vib: [11, 0.06] })),
    line("small", 0.8, -20, (o, r) => { talk(o, r, { f: [[0, f * 1.45], [0.11, f * 1.5]], say: say.small[0] }); talk(o, r, { at: 0.18, f: [[0, f * 1.4], [0.14, f * 1.65], [0.4, f * 1.05]], say: say.small.slice(1) }); }),
  ];
};
