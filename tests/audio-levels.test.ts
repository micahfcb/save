/** The levels from 10 on, by their real rules: who plays badly and who plays well meets everything that a boss does. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { STEP, type WorldId } from "../src/contract.ts";
import { Director } from "../src/audio/director.ts";
import { DEMOS, LATE, packs, type Place } from "../src/audio/lab/everything.ts";
import { realLevel } from "../src/audio/lab/play.ts";
import { LEVEL_SOUNDS } from "../src/audio/levels/all.ts";
import { BOSSES, WORLDS } from "../src/audio/places.ts";
import type { Store } from "../src/audio/store.ts";
import { BOSSES as RULES } from "../src/sim/bosses/index.ts";
import { WORLDS as SPECS } from "../src/worlds/index.ts";

/** A sound engine that only counts. */
const clock = { t: 0 }, param = () => ({ value: 1, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
const node = (): unknown => ({ gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect: (n: unknown) => n, start() {}, stop() {} });
const ctx = { get currentTime() { return clock.t; }, destination: {}, createGain: node, createWaveShaper: node, createDynamicsCompressor: node, createBufferSource: node, createBiquadFilter: node, createStereoPanner: node } as unknown as BaseAudioContext;

/** Acts and events that are silent on purpose, for every boss: he stands, is carried, or the game itself has the sound. */
const QUIET = /^(still|carried|flying|jailed|dizzy|teach|end|crouch)$/;
for (const id of LATE) test(`${id} by the real rules: every danger has its own cue, everything that he does is heard, nothing is missing, at most 24 voices`, { skip: !RULES[id] || !SPECS[LEVEL_SOUNDS[id]!.world as WorldId] }, () => {
  const where = LEVEL_SOUNDS[id]!.world as Place, list = [...packs.museum!, ...packs.game!, ...packs[`world.${where}`]!, ...packs[`boss.${id}`]!], sounds = new Map(list.map((r) => [r.name, { takes: Array.from({ length: r.takes ?? 1 }, () => ({ duration: r.seconds })), gains: Array(r.takes ?? 1).fill(1), note: r.note, loop: r.loop }]));
  const store = { get: (n: string) => sounds.get(n), zones: (i: string) => list.filter((r) => r.name.startsWith(`${i}.`)).map((r) => r.note).filter((n) => n !== undefined) } as unknown as Store;
  const heard = new Map<string, Set<string>>(), missing = new Set<string>(), used = new Set<string>(); let most = 0, foreign = 0, own = 0;
  for (const [who, seed, from] of [["beginner", 1, undefined], ["slow", 2, 1], ["beginner", 3, 2], ["planner", 4, 3], ["slow", 5, 3], ["masher", 6, 1]] as const) {
    clock.t = 0; const d = new Director(ctx, store), l = realLevel(who, seed, 1, where, from ? { from: { wave: 9, bossStage: from } } : {}), now: string[] = [], play = d.voices.play.bind(d.voices), bed = d.voices.bed.bind(d.voices); d.world = WORLDS[where]!; d.boss = BOSSES[id]!; let was = "";
    d.voices.play = (name, p) => { if (!sounds.has(name)) missing.add(name); used.add(name); now.push(name); return play(name, p); };
    d.voices.bed = (name, group, gain, ...rest) => { if (gain > 0.01) { if (!sounds.has(name)) missing.add(name); used.add(name); now.push(name); } bed(name, group, gain, ...rest); };
    for (let t = 0; t < Math.min(l.seconds, 300); t += STEP) {
      const e = l.step(t); now.length = 0; d.frame(l.state, e, 0); const boss = l.state.boss, mine = now.filter((n) => packs[`boss.${id}`]!.some((r) => r.name === n)); d.tick(0.1); clock.t += STEP;
      most = Math.max(most, d.voices.list.filter((v) => v.start <= clock.t && v.end > clock.t).length); if (!boss) continue;
      const what = new Set(e.flatMap((x) => (x.type === "boss" ? [x.what] : []))); if (boss.act !== was) what.add(was = boss.act);
      for (const w of what) { const all = heard.get(w) ?? new Set(); heard.set(w, all); for (const n of mine) all.add(n); }
      for (const x of e) if (x.type === "warn") { const w = l.state.warnings.find((q) => q.id === x.id); if (w && BOSSES[id]!.warn(boss, w)) own++; else if (w && !l.state.units.some((u) => u.act === "windup" || u.act === "turned")) { foreign++; } }
    }
  }
  const mute = [...heard].filter(([w, s]) => !s.size && !QUIET.test(w)).map(([w]) => w), idle = packs[`boss.${id}`]!.map((r) => r.name).filter((n) => !used.has(n));
  if (process.env.SHOW) console.log(id, { mute, idle, own, foreign, most, met: [...heard].map(([w, s]) => `${w}: ${[...s].join(" ")}`) });
  assert.deepEqual([...missing], []); assert.ok(most <= 24, `${most} voices`); assert.ok(own > 0, "no danger of his own was met");
  assert.deepEqual(mute.filter((w) => !DEMOS[where]!.silent?.includes(w)), [], "he does something, and nobody hears it"); assert.equal(foreign, 0, "a danger of his sounds like a sack");
});
