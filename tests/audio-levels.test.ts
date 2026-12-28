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
// These fights threaten the puzzle instead of injuring the hero.
const puzzleCues: Record<string, Record<string, string> | undefined> = {
  emptyframe: { light:"gleam",loop:"tap",texture:"land",paint:"feature",cry:"gleam" },
  cammy: { lamp:"turn",blend:"drift",reveal:"gleam",double:"change",pin:"feature" },
  sultan: { bucket:"click",fill:"drift",print:"land",cut:"tap",wave:"move",wash:"feature" },
  dom: { take:"click",place:"land",start:"impact",pivot:"gleam",bow:"feature" },
  gloop: { take:"click",pour:"drift",door:"turn",eye:"gleam",burst:"feature" },
  stamps: { pick:"click",deliver:"gleam",unpack:"feature" },
  balance: { tilt:"turn",land:"land",flip:"feature" },
  bolt: { grip:"click",turn:"turn",lube:"gleam",seat:"land",pop:"feature" },
  merry: { board:"land",open:"gleam",transfer:"turn",key:"click",spring:"feature" },
  fondue: { push:"move",wedge:"click",seal:"gleam",ground:"feature" },
  diva: { join:"gleam",perch:"click",beat:"tap",sing:"feature" },
  bella: { lever:"click",parcel:"move",pass:"gleam",ribbon:"tap",feed:"turn",seat:"land",bow:"feature" },
  windy: { putt:"click",sail:"turn",bridge:"tap",roof:"change",door:"click",goal:"feature" },
  lolly: { ride:"move",foot:"tap",gap:"drift",center:"gleam",grip:"click",unwind:"feature" },
  drizzle: { grip:"click",aim:"turn",shine:"gleam",rain:"drift",band:"tap",join:"change",slide:"feature" },
  rusty: { lift:"click",stone:"tap",shelter:"gleam",bow:"turn",roll:"move",return:"gleam",surrender:"feature" },
  nutty: { open:"click",match:"gleam",swap:"turn",roll:"drift",stash:"feature" },
  tenpin: { lift:"click",roll:"drift",bank:"impact",pin:"tap",mama:"feature",clear:"change" },
  patch: { lift:"tap",swap:"turn",place:"drift",pin:"click",smooth:"gleam",button:"change",sleep:"feature" },
  giantfoot: { grip:"click",thread:"gleam",hop:"move",cross:"turn",loop:"tap",tied:"feature" },
  admiral: { tap:"click",water:"drift",gate:"gleam",plug:"turn",drain:"feature",deflate:"change" },
  shuriken: { turn:"click",kick:"tap",bank:"gleam",pin:"feature",miss:"fail" },
  grain: { grain:"click",center:"gleam",fold:"turn",tuck:"click",rolled:"feature" },
  sally: { loop:"gleam", snag:"click", slack:"turn", bite:"feature" },
  vase: { match:"gleam", ready:"click", miss:"fail", full:"feature" },
  cockle: { pen:"gleam", strut:"feature" },
  magno: { pol:"click", snap:"feature", spit:"gleam" },
  rook: { roll:"move", stop:"click", hop:"turn", hedge:"drift", splash:"feature" },
  thousandfaces: { dress:"click", wrong:"tap", match:"gleam", gust:"drift", tickle:"change" },
  oldbubbles: { cast:"move", taut:"click", leap:"feature", reel:"gleam", net:"turn" },
  queenbee: { fill:"click", warn:"turn", block:"gleam", wipe:"drift", complete:"feature" },
  pepperoni: { land:"land", align:"click", cut:"turn", slice:"feature", olive:"impact", end:"change" },
  yeti: { line:"click", slide:"move", park:"gleam", skate:"turn", crash:"feature" },
  shaky: { pickup:"click", serve:"gleam", board:"move", seat:"turn", hop:"tap", launch:"feature" },
  sneaky: { clue:"gleam", trace:"click", peek:"feature", found:"turn" },
  bookworm: { slide:"move", lock:"click", step:"tap", lamp:"gleam", rise:"feature" },
  strings: { grip:"click", pull:"move", match:"gleam", pose:"feature", curtain:"turn", bows:"gleam" },
  grumble: { hop:"move", land:"land", roll:"move", plug:"feature" },
};
for (const id of LATE) test(`${id} by the real rules: every danger has its own cue, everything that he does is heard, nothing is missing, at most 24 voices`, { skip: !RULES[id] || !SPECS[LEVEL_SOUNDS[id]!.world as WorldId] }, () => {
  const where = LEVEL_SOUNDS[id]!.world as Place, list = [...packs.museum!, ...packs.game!, ...packs[`world.${where}`]!, ...packs[`boss.${id}`]!], sounds = new Map(list.map((r) => [r.name, { takes: Array.from({ length: r.takes ?? 1 }, () => ({ duration: r.seconds })), gains: Array(r.takes ?? 1).fill(1), note: r.note, loop: r.loop }]));
  const store = { get: (n: string) => sounds.get(n), zones: (i: string) => list.filter((r) => r.name.startsWith(`${i}.`)).map((r) => r.note).filter((n) => n !== undefined) } as unknown as Store;
  const heard = new Map<string, Set<string>>(), missing = new Set<string>(), used = new Set<string>(); let most = 0, foreign = 0, own = 0;
  // Guided players can protect every cell and dodge every olive.
  const mistakes: [string, number, 3][] = String(id) === "queenbee" ? [["wander", 1, 3]]
    : String(id) === "pepperoni" ? [["wander", 6, 3]] : [];
  for (const [who, seed, from] of [...mistakes, ["beginner", 1, undefined], ["slow", 2, 1], ["beginner", 3, 2], ["planner", 4, 3], ["slow", 5, 3], ["masher", 6, 1]] as const) {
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
  assert.deepEqual([...missing], []); assert.ok(most <= 24, `${most} voices`);
  // Turn-based chess is safe while the child plans. Listen for moves and outcomes instead.
  const cues = puzzleCues[id];
  if (cues) {
    assert.equal(own, 0, "a non-combat puzzle raised a danger warning");
    for (const [move, cue] of Object.entries(cues))
      assert.ok(heard.get(move)?.has(id + "." + cue), "missing puzzle cue for " + move);
  } else assert.ok(own > 0, "no danger of his own was met");
  assert.deepEqual(mute.filter((w) => !DEMOS[where]!.silent?.includes(w)), [], "he does something, and nobody hears it"); assert.equal(foreign, 0, "a danger of his sounds like a sack");
});
