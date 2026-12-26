import assert from "node:assert/strict";
import { test } from "node:test";
import { HERO } from "../src/audio/music/motif.ts";
import { after, loss, museum, release, win } from "../src/audio/music/pieces.ts";
import { calm, chord, type Band, type Bar, type Mood, type Score } from "../src/audio/music/score.ts";
import type { Recipe } from "../src/audio/render/recipe.ts";
import { packs as PACKS } from "../src/audio/lab/everything.ts";
import { BOSSES, WORLDS } from "../src/audio/places.ts";

const PLACES = Object.values(WORLDS), OF_PLACES = PLACES.map((w) => w.music), FIGHTS = Object.values(BOSSES).map((b) => b.music), COMMON = [museum, release, win, loss, after];
const PIECES: Score[] = [...COMMON, ...OF_PLACES, ...FIGHTS];
const MOODS: Partial<Mood>[] = [{}, { rest: true }, { wave: 1, crooks: 3 }, { wave: 1, crooks: 1 }, { wave: 3, crooks: 7, danger: 1 }, { stage: -1 }, { stage: 1 }, { stage: 3, open: true }].flatMap((m) => [1, 2, 3].map((round) => ({ ...m, round })));
const recipes = Object.values(PACKS).flat() as Recipe[], names = new Set(recipes.map((r) => r.name));
const zones = (inst: string) => recipes.filter((r) => r.note !== undefined && r.name.startsWith(`${inst}.`)).map((r) => r.note!);
let seed = 3; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const bars = (s: Score, m: Mood): Bar[] => s.phrases.flatMap((phrase, nth) => Array.from({ length: phrase.bars }, (_, n) => { const B = s.beats ?? 4, list = phrase.chords[n % phrase.chords.length].split(" "); return { phrase, beats: B, n, nth, mood: m, random, chords: list.map((c, i) => ({ beat: (i * B) / list.length, len: B / list.length, chord: chord(c) })) }; }));

test("every tune fills its phrase, and every phrase has its chords", () => {
  for (const s of PIECES) for (const p of s.phrases) {
    assert.ok(p.chords.length <= p.bars);
    for (const [k, t] of Object.entries(p.tunes ?? {})) assert.ok(Math.max(...t.map((n) => n.beat + n.len)) <= p.bars * (s.beats ?? 4) + 0.01, `${s.id} ${k} is too long`);
  }
  assert.ok(Math.abs(HERO.at(-1)!.beat + HERO.at(-1)!.len - 16) < 1e-6);
});
test("every instrument exists, and no note is pulled far from its recording", () => {
  for (const s of PIECES) for (const m of MOODS) { const mood = { ...calm(), ...m }, key = typeof s.key === "number" ? s.key : s.key(mood); for (const l of s.layers) for (const inst of [l.inst].flat()) {
    if (l.drum) { assert.ok(names.has(inst), inst); continue; }
    // A part of the band is another instrument in each world.
    for (const real of new Set(COMMON.includes(s) ? PLACES.map((w) => w.band[inst as keyof Band] ?? inst) : [inst])) { const z = zones(real); assert.ok(z.length, real);
    for (const b of bars(s, mood)) for (const n of l.play(b)) assert.ok(Math.min(...z.map((x) => Math.abs(x - n.midi - key))) <= 12, `${s.id}: ${real} ${n.midi + key}`); }
  } }
});
test("long and strong notes of a tune never rub against the chord", () => {
  for (const s of PIECES) { const B = s.beats ?? 4; for (const b of bars(s, { ...calm(), wave: 1, stage: 1 })) for (const [k, t] of Object.entries(b.phrase.tunes ?? {})) for (const n of t) {
    if ((n.len < 1.5 && (n.len < 1 || n.beat % B !== 0)) || n.beat < b.n * B || n.beat >= (b.n + 1) * B) continue;
    const c = b.chords.filter((x) => x.beat <= n.beat - b.n * B + 1e-6).pop()!.chord, rub = c.tones.some((x) => (((n.midi - x) % 12) + 12) % 12 === 1);
    assert.ok(!rub, `${s.id} ${k}: note ${n.midi} in bar ${b.n + 1}`);
  } }
});
test("the band grows with the wave and the crowd, and falls back for the last crook", () => {
  const on = (s: Score, m: Partial<Mood>) => s.layers.filter((l) => (l.on ? l.on({ ...calm(), ...m }) : 1) > 0).length;
  const grows = (s: Score, moods: Partial<Mood>[], round: number) => { const n = moods.map((m) => on(s, { ...m, round })); assert.ok(n.every((x, i) => !i || x > n[i - 1]), `${s.id}: ${n.join()}`); };
  for (const round of [1, 2, 3]) for (const w of OF_PLACES) grows(w, [{}, { wave: 1, crooks: 1 }, { wave: 1, crooks: 3 }, { wave: 2, crooks: 5 }, { wave: 3, crooks: 7, danger: 1 }], round);
  for (const round of [1, 2, 3]) for (const b of FIGHTS) grows(b, [{ stage: -1 }, { stage: 1 }, { stage: 2 }, { stage: 3 }, { stage: 3, open: true }], round);
});
test("pieces that repeat have a real rest", () => { for (const s of [museum, after, ...OF_PLACES, ...FIGHTS]) assert.ok(s.phrases.some((p) => p.rest), s.id); });
