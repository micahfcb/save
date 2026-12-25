import assert from "node:assert/strict";
import { test } from "node:test";
import type { BossId, GameEvent, GameState } from "../src/contract.ts";
import { STEP } from "../src/contract.ts";
import { Director } from "../src/audio/director.ts";
import { bossAt, JAIL, OCTOPUS, ROBOT, SCRIBBLE, still, wholeLevel } from "../src/audio/lab/script.ts";
import { HEROES, JOIN_AT, packsOf } from "../src/audio/heroes.ts";
import { JOINING } from "../src/game/heroes.ts";
import { ENDING } from "../src/scene/museum/ending-times.ts";
import { JOIN } from "../src/scene/joining.ts";
import { Mixer } from "../src/audio/mixer.ts";
import { BOSSES, WORLDS } from "../src/audio/places.ts";
import type { Recipe } from "../src/audio/render/recipe.ts";
import { PACKS } from "../src/audio/sounds/packs.ts";
import { listener } from "../src/audio/speech.ts";
import type { Store } from "../src/audio/store.ts";
import type { Play } from "../src/audio/voices.ts";

/** A sound engine that only counts. */
const clock = { t: 0 };
const param = () => ({ value: 1, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
const node = (): unknown => ({ gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect: (n: unknown) => n, start() {}, stop() {} });
const ctx = { get currentTime() { return clock.t; }, destination: {}, createGain: node, createWaveShaper: node, createDynamicsCompressor: node, createBufferSource: node, createBiquadFilter: node, createStereoPanner: node } as unknown as BaseAudioContext;
/** Only what a player has in this world: the title, the game, this place and its boss. */
const stock = (where: Place) => { const recipes = ([...PACKS.museum, ...PACKS.game, ...PACKS[`world.${where}`], ...PACKS[`boss.${BOSS_OF[where]}`], ...packsOf(Object.keys(HEROES) as BossId[]).flatMap((p) => PACKS[p])]) as Recipe[];
const sounds = new Map(recipes.map((r) => [r.name, { takes: Array.from({ length: r.takes ?? 1 }, () => ({ duration: r.seconds })), gains: Array(r.takes ?? 1).fill(1), note: r.note, loop: r.loop }]));
const store = { get: (n: string) => sounds.get(n), zones: (i: string) => recipes.filter((r) => r.name.startsWith(`${i}.`)).map((r) => r.note).filter((n) => n !== undefined) } as unknown as Store;
return { sounds, store }; };

const BOSS_OF = { painting: "ghost", comic: "word", popup: "pitch", tin: "robot", felt: "sock", mosaic: "octopus", chalk: "vacuum", origami: "dragon", crayon: "scribble" } as const;
type Place = keyof typeof BOSS_OF;
function desk(where: Place = "painting") {
  clock.t = 0;
  const { sounds, store } = stock(where), d = new Director(ctx, store), hits: { t: number; name: string; p: Play }[] = [], missing = new Set<string>(), play = d.voices.play.bind(d.voices);
  d.world = WORLDS[where]!; d.boss = BOSSES[BOSS_OF[where]]!;
  d.voices.play = (name, p) => { if (!sounds.has(name)) missing.add(name); hits.push({ t: clock.t, name, p }); return play(name, p); };
  const frame = (s: GameState | null, e: GameEvent[] = []) => { d.frame(s, e, 0); d.tick(0.1); clock.t += STEP; };
  return { d, hits, missing, frame, named: (n: string) => hits.filter((h) => h.name.startsWith(n)) };
}
/** What one event sounds like, in a level without any music. */
function hear(e: GameEvent, change?: (s: GameState) => void) {
  const k = desk(), s = still("won"); s.units.push({ ...s.units[0], id: 10, side: "crook", kind: "sneak", act: "jailed" }, { ...s.units[0], id: 13, side: "crook", kind: "grabber", act: "windup" });
  k.frame(s); change?.(s); k.hits.length = 0; k.frame(s, [e]); return k;
}
const p: [number, number, number] = [0, 0, 5];
const ALL: GameEvent[] = [
  { type: "kick", unit: 0 }, { type: "juggle", unit: 0 }, { type: "ballHit", unit: 10, pos: p, row: 0 }, { type: "ballBlocked", pos: p, why: "shield" }, { type: "ballBlocked", pos: p, why: "ghost" }, { type: "ballBlocked", pos: p, why: "wall" }, { type: "ballBounce", pos: p }, { type: "ballBack" }, { type: "bombThrown", unit: 1 }, { type: "bombBurst", pos: p, caught: 0 }, { type: "bombBurst", pos: p, caught: 3 },
  { type: "dizzy", unit: 10, pos: p }, { type: "wokeUp", unit: 10 }, { type: "grab", unit: 0, victim: 10 }, { type: "spinTurn", turns: 1 }, { type: "lock", on: "jail" }, { type: "lock", on: "bounce" }, { type: "lock", on: "partner" }, ...(["jail", "bounce", "partner", "miss", "weak"] as const).map((route) => ({ type: "toss" as const, unit: 0, victim: 10, route })), { type: "bounce", pos: p }, { type: "partnerCatch", unit: 1, pos: p },
  ...(["jail", "bounce", "partner"] as const).map((route) => ({ type: "jailed" as const, pos: JAIL, route, boss: false, left: 1 })), { type: "jailed", pos: JAIL, route: "jail", boss: true, left: 0 }, { type: "plop", unit: 10, pos: p }, { type: "swap", from: 0, to: 1 }, { type: "lunge", unit: 13 }, { type: "lungeMissed", unit: 13 }, { type: "squashed", unit: 0, pos: p }, { type: "turned", unit: 0, pos: p }, { type: "rescued", unit: 0, pos: p },
  ...(["ball", "bomb", "power", "nobody", "partner", "hands"] as const).map((why) => ({ type: "refused" as const, why })),
  { type: "sorry", unit: 10, pos: p }, { type: "joined", unit: 2, total: 5 }, { type: "wave", wave: 1 }, { type: "waveDone", wave: 1 }, { type: "propOn", id: "lantern-1", pos: p }, { type: "propOff", id: "lantern-1", pos: p },
];
test("every event is heard in the same frame, and every sound exists", () => {
  for (const e of ALL) { const k = hear(e); assert.ok(k.hits.length > 0, JSON.stringify(e)); assert.deepEqual([...k.missing], [], JSON.stringify(e)); }
  for (const s of ["tap", "back", "open", "locked", "star", "enter", "swipe"] as const) { const k = desk(); k.d.ui(s); assert.ok(k.named(`ui.${s}`).length === 1 && !k.missing.size, s); }
});
test("a press with nobody in reach answers with one small tap, below the kick and without a voice", () => {
  const tap = hear({ type: "juggle", unit: 0 }).hits, kick = hear({ type: "kick", unit: 0 }).named("kick")[0];
  assert.equal(tap.length, 1); assert.ok((tap[0].p.gain ?? 1) < (kick.p.gain ?? 1) * 0.6);
});
test("silence is a decision only for a lost lock", () => assert.equal(hear({ type: "lock", on: null }).hits.length, 0));
test("a clever way into the jail adds its own sparkle", () => {
  const parts = (route: "jail" | "bounce" | "partner") => hear({ type: "jailed", pos: JAIL, route, boss: false, left: 1 });
  const [a, b, c] = [parts("jail"), parts("bounce"), parts("partner")];
  assert.equal(a.named("slam").length, 1);
  assert.ok(b.named("celesta").length > a.named("celesta").length + 2);
  assert.ok(c.named("horn").length > a.named("horn").length);
});
test("each further trick in a row is richer and higher", () => {
  const row = [1, 2, 3].map((streak) => { const k = hear({ type: "jailed", pos: JAIL, route: "bounce", boss: false, left: 1, stars: streak + 1 }, (s) => { s.score.streak = streak; }); return { all: k.hits.length, top: Math.max(...k.named("celesta").map((h) => h.p.note!)) }; });
  assert.ok(row[0].all < row[1].all && row[1].all < row[2].all && row[0].top < row[1].top && row[1].top < row[2].top, JSON.stringify(row));
});
test("a button that says no is soft, different for each reason, and never a stutter", () => {
  const names = (["ball", "bomb", "power", "nobody", "partner", "hands"] as const).map((why) => hear({ type: "refused", why }).hits[0].name); assert.equal(new Set(names).size, 6);
  const k = desk(), s = still("won"); k.frame(s); k.hits.length = 0; for (let i = 0; i < 40; i++) k.frame(s, [{ type: "refused", why: "ball" }]); assert.ok(k.named("no.").length <= 2, `${k.named("no.").length}`);
});
test("a dart to somebody dizzy is heard once, and an empty grab is no dart", () => {
  const run = (steps: GameEvent[][]) => { const k = desk(), s = still("won"); k.frame(s); k.hits.length = 0; Object.assign(s.units[0], { act: "grab", t: 0 }); for (const e of steps) { k.frame(s, e); s.units[0].t += STEP; } return k; };
  const far = run([[], [], [], [{ type: "grab", unit: 0, victim: 10 }]]); assert.equal(far.named("dart").length, 1); assert.equal(far.named("grab").length, 1);
  assert.equal(run([[{ type: "grab", unit: 0, victim: 10 }], []]).named("dart").length, 0, "he lies at his feet");
  const none = run([[{ type: "refused", why: "nobody" }], []]); assert.equal(none.named("dart").length, 0); assert.equal(none.named("no.nobody").length, 1);
});
test("the whole signal sounds once in a spin. Another way is only a small turn of the bells", () => {
  const k = desk(), s = still("won"); k.frame(s); s.units[0].act = "spin"; s.aim = { heading: 0, power: 1, path: [], lock: "jail" };
  const lock = (on: "jail" | "bounce") => { k.hits.length = 0; for (let i = 0; i < 30; i++) k.frame(s, i ? [] : [{ type: "lock", on }]); return k.named("tray").length; };
  assert.equal(lock("jail"), 1); assert.equal(lock("bounce"), 0); assert.ok(k.hits.length > 0);
  s.units[0].act = "move"; k.frame(s); s.units[0].act = "spin"; assert.equal(lock("jail"), 1, "the next spin");
});
test("two hits: the first breaks the ring, his heart beats while he is in danger but never during a warning, and then the ring is whole again", () => {
  const k = desk(), s = still("wave"); for (const u of s.units) if (u.side === "hero") u.hearts = 2;
  const me = s.units.find((u) => u.id === s.active)!, to = (hearts: number, e: GameEvent[] = [], frames = 1) => { Object.assign(me, { hearts, cracked: hearts === 1 }); k.hits.length = 0; for (let i = 0; i < frames; i++) k.frame(s, i ? [] : e); };
  to(2); assert.equal(k.named("ring").length, 0);
  to(1, [{ type: "squashed", unit: me.id, pos: p }]); for (const name of ["ring.break", `${me.kind}.uhoh`, "squash"]) assert.equal(k.named(name).length, 1, name);
  to(1, [], 420); const beats = k.named("ring.beat").length; assert.ok(beats >= 3 && beats <= 5, `${beats}`);
  s.warnings.push({ id: 99, pos: p, t: 0, dur: 9, shape: { kind: "ring", r: 2 } }); to(1, [], 240); assert.equal(k.named("ring.beat").length, 0);
  to(2, [{ type: "heart", unit: me.id, pos: p, hearts: 2 }], 40); assert.equal(k.named("ring.whole").length, 1);
  to(0, [{ type: "turned", unit: me.id, pos: p }], 40); assert.equal(k.named("ring").length, 0, "the mask has its own sound");
  assert.deepEqual([...k.missing], []);
});
test("bosses as heroes: every line and every part of the power is heard once, and one who has no sounds yet breaks nothing", () => {
  for (const kind of [...Object.keys(HEROES), "glitch"] as BossId[]) {
    const k = desk(), s = still("wave"), me = s.units.find((u) => u.id === s.active)!, h = HEROES[kind]; me.kind = kind; Object.assign(me, { hearts: 2 }); s.powerBack = 1; k.frame(s); k.hits.length = 0;
    const go = (n: number, e: GameEvent[] = []) => { for (let i = 0; i < n; i++) k.frame(s, i ? [] : e); }, shot = (act: string) => { s.powers = [{ id: 7, by: me.id, kind, act, pos: p, vel: [0, 0, 0], heading: 0, r: 1, t: 0, dur: 1 }]; };
    s.powerBack = 0; shot("fly"); go(10, [{ type: "power", unit: me.id, kind, what: "start", pos: p }]);
    if (h?.land) shot(h.land); go(10, [{ type: "power", unit: me.id, kind, what: "hit", pos: p, hits: 3 }]); s.powers = [];
    go(5, [{ type: "power", unit: me.id, kind, what: "end", pos: p }]); s.powerBack = 1; go(5);
    for (const part of ["start", "land", "hit"] as const) assert.equal(k.named(`power.${kind}.${part}`).length, part === "start" || (part === "hit" ? h?.hit : h?.land) ? 1 : 0, `${kind} ${part}`);
    assert.equal(k.named("power.ready").length, 1); assert.ok(k.named("kalimba").length >= 3);
    go(1, [{ type: "swap", from: 1, to: me.id }]); me.hearts = 1; go(1, [{ type: "squashed", unit: me.id, pos: p }]); go(40, [{ type: "rescued", unit: me.id, pos: p }]);
    for (const w of ["join", "pick", "drop"] as const) k.d.ui(`${w}:${kind}`);
    if (h) { assert.deepEqual([...k.missing], []); for (const line of ["hi", "uhoh", "oof", "cheer", "fanfare"]) assert.ok(k.named(`${kind}.${line}`).length, `${kind} ${line}`); assert.ok(k.named(`${kind}.`).filter((x) => !x.name.endsWith("fanfare") && x.p.group === "voice").every((x) => x.p.rate! > 0.95 && x.p.rate! < 1.05), "he keeps his own voice"); }
  }
});
test("after a switch the clock of the other hero is no news, and nothing says ready during a warning", () => {
  const k = desk(), s = still("wave"); s.powerBack = 0.2; k.frame(s); s.active = 1; s.powerBack = 1; k.frame(s); assert.equal(k.named("power.ready").length, 0);
  s.powerBack = 0.9; k.frame(s); s.warnings.push({ id: 99, pos: p, t: 0, dur: 9, shape: { kind: "ring", r: 2 } }); s.powerBack = 1; k.frame(s); assert.equal(k.named("power.ready").length, 0);
});
test("a boss who joins puffs, whirls and lands with the picture. The page ends it, and without him nothing changes", () => {
  assert.deepEqual(JOIN_AT, { puff: JOIN.puff, leap: JOIN.leap, land: JOIN.land }, "the picture has other times now: change JOIN_AT too");
  const shipped = JOINING.ready;
  const run = (ready: BossId[], team: BossId[], page = Infinity) => { JOINING.ready = ready; const k = desk(), s = still("boss"); s.boss = bossAt("ghost", "jailed"); s.setup = { ...s.setup, team }; k.frame(s); const t0 = clock.t; s.phase = "won"; let shown = false; for (let t = 0; t < 4; t += STEP) { s.phaseT = t; if (t >= page && !shown) { shown = true; k.d.ui("join:ghost"); } k.frame(s, t ? [] : [{ type: "won" }]); } JOINING.ready = shipped; return { k, at: k.named("join.").map((h) => [h.name, Math.round((h.t - t0) * 10) / 10]), left: k.d.voices.list.filter((v) => v.name.startsWith("join.")) }; };
  assert.deepEqual(run(["ghost"], []).at, [["join.puff", 1.2], ["join.whirl", 1.4], ["join.land", 2.1]]); assert.deepEqual([...run(["ghost"], []).k.missing], []);
  assert.deepEqual(run(["ghost"], [], 1.5).at.map((x) => x[0]), ["join.puff", "join.whirl"], "a press: nothing over his fanfare");
  assert.equal(run([], []).at.length, 0); assert.equal(run(["word"], []).at.length, 0); assert.equal(run(["ghost"], ["ghost"]).at.length, 0, "he is in the team already");
});
test("the ending follows the second of the picture: nine pictures, nine shouts, one photo. A press jumps to the click, and nothing that was left out is heard", () => {
  const heroes = Object.keys(HEROES) as BossId[];
  const run = (press = Infinity) => { const k = desk(); k.d.place("gallery"); k.d.tick(0.1); let x = -1; for (let i = 0; i < 15 / STEP && x < ENDING.end; i++) { x = x < 0 ? 0 : x > press && x < ENDING.flash ? ENDING.flash : x + STEP; k.d.ending(x, heroes); k.d.tick(0.1); clock.t += STEP; } k.d.ending(-1, heroes); return k; };
  const all = run(); assert.equal(all.named("photo.shine").length, heroes.length); assert.equal(all.named("photo.click").length, 1); for (const h of heroes) assert.equal(all.named(`${h}.ha`).length, 1, h);
  assert.deepEqual([...all.missing], []); assert.equal(all.d.player.wanted, "museum");
  const cut = run(2); assert.equal(cut.named("photo.click").length, 1); assert.equal(cut.named("lamine.cheer").length, 1); assert.equal(cut.named("photo.shine").length, 4); assert.equal(cut.named("join.land").length + cut.named("photo.squeeze").length + cut.named("plop").length, 0);
  const none = desk(); none.d.place("gallery"); for (let i = 0; i < 60; i++) { none.d.ending(-1, heroes); clock.t += STEP; } assert.equal(none.hits.length, 0, "no show, no sound");
  for (let i = 0; i < 60; i++) { none.d.ending(0, heroes); none.d.tick(0.1); clock.t += STEP; } assert.equal(none.d.player.wanted, "museum", "while it loads the hall keeps its music");
});
const dangers = (k: ReturnType<typeof desk>) => k.hits.filter((h) => h.p.group === "danger").map((h) => h.name).join();
test("the boss says whose warning it is: by act and id, not by place", () => {
  /** A warning at `at`, made by the boss (kept under `mark`) or by somebody else, while he does `act`. */
  const cue = (where: Place, act: string, mark: string | null, ring: boolean, who?: [number, string], at: [number, number, number] = [9, 0, 9]) => {
    const k = desk(where), s = still("won", where), parts = { painting: [], comic: ["b", "o", "s1", "s2"], popup: ["flag1", "flag2", "flag3", "flag4", "ball"], tin: ROBOT, felt: ["spit", "thread"], mosaic: OCTOPUS, chalk: [], origami: [], crayon: SCRIBBLE }[where];
    s.boss = bossAt(BOSS_OF[where], act, parts); k.frame(s); k.hits.length = 0;
    if (mark) s.boss.x[mark] = 7; if (who) { s.boss.parts![who[0]].act = who[1]; at = [...s.boss.parts![who[0]].pos]; }
    s.warnings = [{ id: 7, pos: at, t: 0, dur: 1.5, shape: ring ? { kind: "ring", r: 0.5 } : { kind: "line", to: p, w: 1 } }]; k.frame(s, [{ type: "warn", id: 7 }]); return dangers(k);
  };
  assert.deepEqual([cue("painting", "aim", "mark", false), cue("painting", "draw", "mark", true), cue("painting", "inhale", "mark", true), cue("painting", "inhale", "mark", true, undefined, [0, 0, -6])], ["warn.swoop", "warn.boo", "warn.inhale", "warn.inhale"]);
  // A turned hero jumps from inside the ghost: still the sack, whatever the ghost does.
  for (const act of ["drift", "aim", "draw", "inhale"]) assert.equal(cue("painting", act, null, false, undefined, [0, 0, -6]), "warn.sack", act);
  assert.deepEqual([cue("comic", "lift", "m0", true), cue("comic", "shiver", "m2", true), cue("comic", "apart", "m1", false, [0, "puff"]), cue("comic", "apart", "m0", false, [3, "curl"]), cue("comic", "apart", null, false)], ["warn.stamp", "warn.drops", "warn.charge", "warn.whip", "warn.sack"]);
  assert.deepEqual([cue("popup", "aim", "m3", false), cue("popup", "wind", "mb", false), cue("popup", "tug", null, false)], ["warn.poke", "warn.shoot", "warn.sack"]);
  assert.deepEqual([cue("tin", "aim", "m0", false), cue("tin", "erupt", "m1", true), cue("tin", "erupt", "m3", true), cue("tin", "load", null, false)], ["warn.lava", "warn.lid", "warn.lid", "warn.sack"]);
  assert.deepEqual([cue("felt", "shake", "m1", true), cue("felt", "aim", "m0", false), cue("felt", "load", "m0", false), cue("felt", "look", null, false)], ["warn.shake", "warn.bite", "warn.spit", "warn.sack"]);
  assert.deepEqual([cue("mosaic", "aim", "m0", false), cue("mosaic", "puff", "m0", true), cue("mosaic", "guard", null, false)], ["warn.slap", "warn.ink", "warn.sack"]);
  assert.deepEqual([cue("chalk", "swell", "m0", false), cue("chalk", "follow", null, false)], ["warn.suck", "warn.sack"]);
  assert.deepEqual([cue("origami", "lift", "m0", false), cue("origami", "lift", null, false)], ["warn.gust", "warn.sack"]);
  assert.deepEqual([cue("crayon", "still", "m0", false), cue("crayon", "draw", null, false)], ["warn.flop", "warn.sack"]);
  // Three ink drops at once are one danger.
  const k = desk("comic"), s = still("won", "comic"); s.boss = bossAt("word", "shiver", ["b", "o", "s1", "s2"]); s.boss.x = { ...s.boss.x, m0: 1, m1: 2, m2: 3 }; s.warnings = [1, 2, 3].map((id) => ({ id, pos: [id, 0, 0], t: 0, dur: 1.6, shape: { kind: "ring", r: 2 } }));
  k.frame(s, [1, 2, 3].map((id) => ({ type: "warn", id }))); assert.equal(dangers(k), "warn.drops");
});
test("several heroes who crack in one moment are one squash", () => {
  for (const where of ["painting", "comic"] as const) for (const n of [1, 2, 5]) {
    const k = desk(where), s = still("won", where); k.frame(s); k.hits.length = 0; const hit = s.units.slice(0, n); for (const u of hit) Object.assign(u, { act: "squashed", t: 0 });
    k.frame(s, hit.map((u) => ({ type: "squashed", unit: u.id, pos: u.pos }))); for (const name of ["squash", "crack"]) assert.equal(k.named(name).length, 1, `${where}, ${n} heroes: ${name}`);
    // One who cracks later is heard again.
    for (const u of hit) u.t = 1; const late = s.units.at(-1)!; Object.assign(late, { act: "squashed", t: 0 }); k.frame(s, [{ type: "squashed", unit: late.id, pos: p }]); assert.equal(k.named("squash").length, 2, where);
  }
});
test("a letter in the wrong order says not me in his own voice, hops out and lands, and nothing of it sounds like a right one", () => {
  for (const [last, name] of [[0, "word.no.b"], [1, "word.no.o"], [2, "word.no.s"], [3, "word.no.s"]] as const) {
    const k = desk("comic"), s = still("won", "comic"); s.boss = bossAt("word", "apart", ["b", "o", "s1", "s2"]); k.frame(s); k.hits.length = 0;
    const l = s.boss.parts![last]; s.boss.x.last = last; Object.assign(l, { act: "back", t: 0, dur: 1.5 }); k.frame(s, [{ type: "boss", what: "wrong", pos: [...l.pos], stage: 1 }]);
    assert.deepEqual(k.hits.map((h) => h.name), [name]);
    for (l.t = STEP; l.t < 1.5; l.t += STEP) k.frame(s); l.act = "sway"; k.frame(s);
    assert.deepEqual(k.hits.map((h) => h.name), [name, "word.hop", "word.land"]); assert.deepEqual([...k.missing], []);
  }
});
test("the letters who are left say what is left of the word", () => {
  const said = (jailed: number) => { const k = desk("comic"), s = still("won", "comic"); s.boss = bossAt("word", "march", ["b", "o", "s1", "s2"]); s.boss.parts!.forEach((p, i) => { if (i < jailed) p.act = "jailed"; }); k.frame(s); k.hits.length = 0; k.frame(s, [{ type: "boss", what: "together", pos: s.boss.pos, stage: 1 }]); return k.hits.map((h) => h.name.split(".")[0]).join(" "); };
  assert.deepEqual([0, 1, 2, 3].map(said), ["letterB letterO letterS letterS", "letterO letterS letterS", "letterS letterS letterS letterS", "letterS letterS"]);
});
test("a danger that is stopped falls silent, one that goes on does not", () => {
  const k = desk(), s = still("won"); k.frame(s); s.warnings = [1, 2].map((id) => ({ id, pos: p, t: 0, dur: 1.3, shape: { kind: "line", to: JAIL, w: 1 } })); k.frame(s, [{ type: "warn", id: 1 }, { type: "warn", id: 2 }]);
  const cue = k.d.voices.list.find((v) => v.name === "warn.sack")!; s.warnings.shift(); k.frame(s); assert.ok(cue.end - clock.t > 1); s.warnings = []; k.frame(s); assert.ok(cue.end - clock.t < 0.15);
});
test("a grabber growls with his sack, and only he", () => {
  const k = hear({ type: "warn", id: 7 }, (s) => { s.warnings = [{ id: 7, pos: [...s.units.at(-1)!.pos], t: 0, dur: 1.3, shape: { kind: "line", to: p, w: 1 } }]; }); assert.equal(dangers(k), "warn.sack,grabber.growl");
});
test("the spin climbs, note by note", () => {
  const k = desk(), s = still("won"); s.units[0].act = "spin"; s.aim = { heading: 0, power: 0, path: [], lock: null }; k.frame(s); k.hits.length = 0;
  for (let i = 0; i < 60; i++) { s.aim.power = Math.min(1, i / 48); k.frame(s); }
  const notes = k.named("pizz").map((h) => h.p.note!);
  assert.ok(notes.length >= 5 && notes.every((n, i) => !i || n > notes[i - 1]), notes.join());
});
for (const where of ["painting", "comic", "popup", "tin", "felt", "mosaic", "chalk", "origami", "crayon"] as const) test(`a whole level in ${where}: music for each part, silence between, at most 24 voices, nothing missing`, () => {
  const k = desk(where), l = wholeLevel(where), seen = new Set<string | null>(); let most = 0, quiet = 0;
  for (let t = 0; t < l.seconds; t += STEP) { k.frame(l.state, l.step(t)); seen.add(k.d.player.playing); if (!k.d.player.playing) quiet += STEP; most = Math.max(most, k.d.voices.list.filter((v) => v.start <= clock.t && v.end > clock.t).length); }
  for (const id of [where, "release", BOSS_OF[where], "win"]) assert.ok(seen.has(id), id);
  assert.ok(quiet > 5, `${quiet.toFixed(1)} s of silence`); assert.ok(most <= 24, `${most} voices`); assert.deepEqual([...k.missing], []);
});
test("the museum plays without a level, and a level that ends gives its beds back", () => {
  const k = desk(); k.d.place("gallery"); for (let i = 0; i < 60; i++) k.frame(null); assert.equal(k.d.player.playing, "museum");
  k.d.place("painting"); const s = still("wave"); for (let i = 0; i < 120; i++) k.frame(s); assert.equal(k.d.player.playing, "painting");
  k.d.place("title"); for (let i = 0; i < 240; i++) k.frame(null); assert.equal(k.d.player.playing, "museum"); assert.ok(!k.d.voices.list.some((v) => v.end === Infinity && v.group === "world"));
});
test("a level by the real rules: nothing missing, never more than 24 voices", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), k = desk(), l = realLevel(); let most = 0;
  for (let t = 0; t < l.seconds; t += STEP) { k.frame(l.state, l.step(t)); most = Math.max(most, k.d.voices.list.filter((v) => v.start <= clock.t && v.end > clock.t).length); }
  assert.deepEqual([...k.missing], []); assert.ok(most <= 24, `${most} voices`); assert.ok(k.named("slam").length >= 5, `${k.named("slam").length} slams in ${l.seconds.toFixed(0)} s`);
});

test("the real ghost breathes in: one cue for each breath, near the lantern or far", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"); let breaths = 0;
  for (const [who, seed] of ["beginner", "slow"].flatMap((w) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [w, n] as const))) { // whoever plays well wins before he breathes in
    if (breaths > 1) break;
    const k = desk(), l = realLevel(who, seed, 1, "painting", { from: { wave: 3, bossStage: 3 } }); let heard = 0, own = 0, before = "";
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), b = l.state.boss, from = k.hits.length; k.frame(l.state, e); const now = k.hits.slice(from).filter((h) => h.p.group === "danger" && h.name !== "grabber.growl").map((h) => h.name);
      if (b?.act === "inhale" && before !== "inhale") { breaths++; own++; const others = e.filter((x) => x.type === "warn").length - 1; assert.equal(now.filter((n) => n === "warn.inhale").length, 1); assert.ok(now.length <= 1 + others, now.join()); }
      heard += now.filter((n) => n === "warn.inhale").length; before = b?.act ?? "";
    }
    assert.equal(heard, own);
  }
  assert.ok(breaths > 0, "nobody breathed in");
});

test("the real Word: each thing that he does has its own cue, once, and the call ends in the word", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts");
  const own: Record<string, string> = { rise: "word.land", sneeze: "word.sneeze", stamp: "word.stamp", shake: "word.shake", apart: "word.apart", call: "word.land", together: "letter", charge: "word.rush", crash: "word.crash", skid: "word.skid", turnback: "word.land", whip: "word.lash", tangle: "word.knot", nose: "letter", wrong: "word.no.", letter: "word.sign", spelled: "trumpets" };
  const big = ["stamp", "shake", "sneeze", "apart", "charge", "crash", "skid", "whip", "tangle"], met = new Set<string>(); let calls = 0;
  for (const [who, seed, stage] of [["beginner", 1, 1], ["beginner", 2, 2], ["planner", 3, 3], ["slow", 3, 1]] as const) {
    const k = desk("comic"), l = realLevel(who, seed, 1, "comic", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>(); let was = "", at = 0, whole = false;
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), b = l.state.boss, from = k.hits.length; k.frame(l.state, e); const now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(x.what, (told.get(x.what) ?? 0) + 1); assert.ok(now.some((n) => n.startsWith(own[x.what])), `${x.what}: ${now.join()}`); }
      for (const w of l.state.warnings) if (e.some((x) => x.type === "warn" && x.id === w.id)) { const mine = b && [b.x.m0, b.x.m1, b.x.m2].includes(w.id); if (mine) assert.ok(!now.includes("warn.sack") || e.filter((x) => x.type === "warn").length > 1, `${b.act}: ${now.join()}`); }
      if (b?.act === "call" && was !== "call") { calls++; at = t; whole = b.dur - b.t > 2.1; }
      if (was === "call" && b?.act === "march" && whole && t - at > 2.1) { const names = k.hits.filter((h) => h.t >= at && h.t < t - 0.01).map((h) => h.name); assert.equal(names.filter((n) => n === "word.join").length, b.x.free > 1 ? 1 : 0); assert.ok(names.filter((n) => n.startsWith("letter")).length >= b.x.free, names.join()); }
      was = b?.act ?? "";
    }
    for (const what of big) assert.equal(k.named(own[what]).length, told.get(what) ?? 0, `${what}: as often as it happened`);
    assert.deepEqual([...k.missing], []);
  }
  assert.ok(calls > 0, "nobody was called"); for (const what of ["stamp", "shake", "charge", "whip", "tangle", "call", "together", "letter"]) assert.ok(met.has(what), what);
});

const crowd = (s: GameState) => { s.units.push(...[10, 11, 12, 13, 14].map((id) => ({ ...s.units[0], id, side: "crook" as const, kind: (["sneak", "dasher", "grabber"] as const)[id % 3], act: "jailed" as const }))); return [10, 11, 12, 13, 14]; };
/** All lines, with the time in which they are really heard. */
const lines = (k: ReturnType<typeof desk>) => { const list: { name: string; start: number; end: () => number }[] = [], play = k.d.voices.play.bind(k.d.voices); k.d.voices.play = (n, p) => { const v = play(n, p); if (v && p.group === "voice") list.push({ name: n, start: v.start, end: () => v.end }); return v; }; return list; };
test("the end of a wave fits its 2.1 s: the door, one crowd that says sorry, and everybody has finished when they join", () => {
  const k = desk(), s = still("wave"), ids = crowd(s), said = lines(k); for (let i = 0; i < 30; i++) k.frame(s);
  const t0 = clock.t; s.phase = "release"; k.frame(s, [{ type: "waveDone", wave: 1 }]); while (clock.t < t0 + 1) k.frame(s);
  k.frame(s, ids.map((unit) => ({ type: "sorry", unit, pos: p }))); const sorry = said.filter((v) => v.name.startsWith("sorry")); assert.equal(sorry.length, 3);
  while (clock.t < t0 + 2.1) k.frame(s);
  assert.ok(sorry.every((v) => v.end() <= t0 + 2.12), sorry.map((v) => (v.end() - t0).toFixed(2)).join()); assert.equal(k.d.player.playing, null, "its music is over");
  const door = k.named("doorOpen")[0]; assert.ok(Math.abs(door.p.at! - t0 - 0.3) < 0.03);
});
test("a press ends the sorry view, and nothing of it is heard any more", () => {
  for (const early of [0.1, 0.8, 1.1]) {
    const k = desk(), s = still("wave"), ids = crowd(s), said = lines(k); for (let i = 0; i < 30; i++) k.frame(s);
    const t0 = clock.t; s.phase = "release"; k.frame(s, [{ type: "waveDone", wave: 1 }]); let done = false;
    while (clock.t < t0 + early) { if (!done && clock.t > t0 + 1) { done = true; k.frame(s, ids.map((unit) => ({ type: "sorry", unit, pos: p }))); } else k.frame(s); }
    const old = said.slice(), skipped = clock.t; s.phase = "wave"; k.frame(s, [{ type: "joined", unit: 10, total: 6 }, { type: "wave", wave: 2 }]);
    assert.ok(old.every((v) => v.end() < skipped + 0.1), `${early}: ${old.map((v) => v.name)}`); assert.ok(!k.d.voices.list.some((v) => v.name === "doorOpen" && v.start > skipped)); assert.ok(k.named("horn").some((h) => h.t >= skipped), "the call of the next wave");
  }
});
test("one mouth says one line at a time", () => {
  const k = desk(), s = still("won"), said = lines(k); k.frame(s); said.length = 0;
  k.frame(s, [{ type: "rescued", unit: 0, pos: p }]); for (let i = 0; i < 30; i++) k.frame(s); k.frame(s, [{ type: "toss", unit: 0, victim: 99, route: "jail" }]);
  const mine = said.filter((v) => v.name.startsWith("lamine")); assert.equal(mine.length, 2); assert.ok(mine[0].end() <= mine[1].start + 0.07, `${mine[0].end()} ${mine[1].start}`);
});
test("whoever comes out and makes faces is heard, once", () => {
  const k = desk(), s = still("wave"); crowd(s); k.frame(s); s.units.at(-1)!.act = "cheer"; for (let i = 0; i < 80; i++) k.frame(s);
  assert.equal(k.hits.filter((h) => h.name.endsWith(".tease")).length, 1); assert.ok(!k.missing.size);
});
test("a tired lid crook: the lid falls, he pants, he strains, and nobody teases or giggles meanwhile", () => {
  const start = () => { const k = desk(), s = still("wave"); s.units.push({ ...s.units[0], id: 10, side: "crook", kind: "shield", act: "idle", t: 0 }, { ...s.units[0], id: 11, side: "crook", kind: "sneak", act: "hide", t: 0 }); k.frame(s); k.hits.length = 0; return { k, s, u: s.units.at(-2)!, said: lines(k) }; };
  const { k, s, u } = start(), rest = () => { Object.assign(u, { act: "rest", t: 0, dur: 2.6 }); };
  rest(); s.units.at(-1)!.act = "cheer"; k.frame(s, [{ type: "ballBlocked", pos: u.pos, why: "shield" }]); while (u.t < 2.58) { u.t += STEP; k.frame(s); }
  for (const name of ["lidDrop", "shield.puff", "shield.strain"]) assert.equal(k.named(name).length, 1, name);
  assert.equal(k.hits.filter((h) => /giggle|tease/.test(h.name)).length, 0); assert.ok(!k.missing.size);
  const strain = k.named("shield.strain")[0].t - k.named("lidDrop")[0].t; assert.ok(Math.abs(strain - 1.95) < 0.05, `${strain}`);
  // Whoever comes out in that time makes his faces afterwards. And the next rest is heard again.
  u.act = "idle"; for (let i = 0; i < 90; i++) k.frame(s); assert.equal(k.named("sneak.tease").length, 1); rest(); k.frame(s); assert.equal(k.named("lidDrop").length, 2);
  // A kick in time: his ouch ends the panting, and nobody strains.
  const b = start(); Object.assign(b.u, { act: "rest", t: 0, dur: 2.6 }); for (let i = 0; i < 40; i++) { b.u.t += STEP; b.k.frame(b.s); } b.u.act = "dizzy"; b.u.t = 0; const t = clock.t; b.k.frame(b.s, [{ type: "ballHit", unit: 10, pos: b.u.pos, row: 0 }, { type: "dizzy", unit: 10, pos: b.u.pos }]); for (let i = 0; i < 120; i++) b.k.frame(b.s);
  assert.ok(b.said.find((v) => v.name === "shield.puff")!.end() < t + 0.15); assert.equal(b.k.named("shield.strain").length, 0);
});
test("the last trick of the Pitch: he swallows the second ball, the crowd says ooh, he laughs and gets up", () => {
  const eat = (act: string) => { const k = desk("popup"), s = still("won", "popup"); s.boss = bossAt("pitch", "lying", ["flag1", "flag2", "flag3", "flag4", "ball"], 3); k.frame(s); k.hits.length = 0; s.boss.act = act; k.frame(s, [{ type: "boss", what: "gulp", pos: s.boss.pos, stage: 3 }, ...(act === "getup" ? [{ type: "boss" as const, what: "getup", pos: s.boss.pos, stage: 3 }] : [])]); assert.ok(!k.missing.size); return ["pitch.gulp", "pitch.up", "pitch.laugh", "crowd.ooh", "crowd.cheer"].map((n) => k.named(n).length); };
  assert.deepEqual(eat("getup"), [1, 1, 1, 1, 0]); assert.deepEqual(eat("dizzy"), [1, 0, 0, 0, 1]);
});
test("the cheering of a win is over before its page, and the page ends every line", () => {
  const k = desk(), s = still("boss"), said = lines(k); k.frame(s); s.phase = "won"; said.length = 0; const t0 = clock.t; k.frame(s, [{ type: "won" }]);
  assert.ok(said.length >= 3 && said.every((v) => v.end() < t0 + 1.6)); while (clock.t < t0 + 0.6) k.frame(s); k.d.ui("star"); assert.ok(said.every((v) => v.end() < t0 + 0.75));
});
test("the real Pitch: each thing that he does has its own cue, once, and he never says ouch at a ball that he swallows", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts");
  const own: Record<string, string> = { rise: "pitch.up", poke: "pitch.poke", stick: "pitch.stuck", pull: "pitch.pull", fall: "pitch.fall", open: "pitch.open", shoot: "pitch.shoot", back: "glock", gulp: "pitch.gulp", clang: "pitch.clang", burp: "pitch.burp", getup: "pitch.up", full: "pitch.fold", wake: "wokeUp", slip: "pitch.up" }, met = new Set<string>();
  for (const stage of [1, 2, 3]) for (const seed of [1, 2]) {
    const k = desk("popup"), l = realLevel("beginner", seed, 1, "popup", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>();
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), b = l.state.boss, from = k.hits.length; k.frame(l.state, e); const now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(x.what, (told.get(x.what) ?? 0) + 1); assert.ok(now.filter((n) => n === own[x.what] || (x.what === "pull" && n === "stand.slap") || (/^(glock|letter)/.test(own[x.what]) && n.startsWith(own[x.what]))).length >= 1, `${x.what}: ${now.join()}`); if (/^(stick|pull|fall)$/.test(x.what)) assert.ok(now.filter((n) => n === own[x.what]).length <= 1, `${x.what} twice`); }
      for (const w of l.state.warnings) if (b && e.some((x) => x.type === "warn" && x.id === w.id) && [b.x.m1, b.x.m2, b.x.m3, b.x.m4, b.x.mb].includes(w.id)) assert.ok(!now.includes("warn.sack") || e.filter((x) => x.type === "warn").length > 1, now.join());
    }
    for (const what of ["poke", "fall", "gulp", "full", "clang"]) assert.equal(k.named(own[what]).length, told.get(what) ?? 0, what);
    assert.deepEqual([...k.missing], []);
  }
  for (const what of ["poke", "stick", "pull", "fall", "open", "gulp", "full", "slip"]) assert.ok(met.has(what), what);
});
test("the real robot: each thing that he does has its own cue, once, and his belly is heard from empty to full", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), met = new Set<string>(); let loads = 0;
  const own: Record<string, string> = { rise: "robot.land", load: "robot.valve", shoot: "robot.shoot", stick: "robot.stick", cool: "ding", burn: "robot.burn", clang: "robot.clang", hurt: "robot.bell", belly: "robot.gulp", rock: "robot.rock", full: "robot.bell", wake: "robot.up", slip: "robot.up" };
  for (const stage of [1, 2, 3]) for (const [who, seed] of [["beginner", 1], ["planner", 2]] as const) {
    const k = desk("tin"), l = realLevel(who, seed, 1, "tin", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>(), rates: number[] = [], bed = k.d.voices.bed.bind(k.d.voices); let was = "", level = 0;
    k.d.voices.bed = (n, g, gain, rate, ...more) => { if (n === "robot.belly") { level = gain; if (rate !== undefined) rates.push(rate); } return bed(n, g, gain, rate, ...more); };
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), from = k.hits.length; rates.length = 0; k.frame(l.state, e); const b = l.state.boss, now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(own[x.what], (told.get(own[x.what]) ?? 0) + 1); assert.ok(now.some((n) => n.startsWith(own[x.what])), `${x.what}: ${now.join()}`); }
      for (const w of l.state.warnings) if (b && e.some((x) => x.type === "warn" && x.id === w.id) && [b.x.m0, b.x.m1, b.x.m2, b.x.m3].includes(w.id)) assert.ok(now.includes(w.id === b.x.m0 ? "warn.lava" : "warn.lid"), now.join());
      if (b?.act === "load") { assert.ok(level > 0.4, `the belly is ${level}`); if (was !== "load") loads++; }
      if (b && ["stuck", "hurt", "rest", "dizzy"].includes(b.act)) assert.equal(level, 0, b.act);
      was = b?.act ?? "";
    }
    for (const name of ["robot.shoot", "robot.stick", "robot.burn", "robot.clang", "robot.bell"]) assert.equal(k.named(name).length, told.get(name) ?? 0, name);
    assert.deepEqual([...k.missing], []);
  }
  assert.ok(loads > 5, `${loads} loads`); for (const what of ["load", "shoot", "stick", "cool", "hurt", "full", "rock", "slip"]) assert.ok(met.has(what), what);
});
test("the real sock: each thing that he does has its own cue, once, and a pepper burns higher and higher until he turns green", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), met = new Set<string>(); let burns = 0;
  const own: Record<string, string> = { rise: "sock.rise", up: "sock.up", bite: "sock.bite", spit: "sock.spit", taste: "sock.gulp", burp: "sock.burp", sick: "sock.sick", pat: "sock.pat", yum: "sock.sugar", down: "sock.down", full: "sock.woozy", slip: "sock.slip", thread: "sock.thread", dive: "sock.eep", miss: "sock.miss" };
  for (const [round, who] of [[1, "beginner"], [1, "masher"], [2, "planner"], [3, "planner"], [3, "beginner"]] as const) for (const stage of [1, 2, 3]) {
    const k = desk("felt"), l = realLevel(who, 4 - stage, round, "felt", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>(), bed = k.d.voices.bed.bind(k.d.voices); let level = 0, rate = 0, before = 0;
    k.d.voices.bed = (n, g, gain, r, ...more) => { if (n === "sock.sizzle") { level = gain; rate = r ?? 1; } return bed(n, g, gain, r, ...more); };
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), from = k.hits.length; k.frame(l.state, e); const b = l.state.boss, now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(own[x.what], (told.get(own[x.what]) ?? 0) + 1); if (x.what === "dive") told.set(own.down, (told.get(own.down) ?? 0) + 1); assert.ok(now.includes(own[x.what]), `${x.what}: ${now.join()}`); }
      for (const w of l.state.warnings) if (b && e.some((x) => x.type === "warn" && x.id === w.id) && [b.x.m0, b.x.m1, b.x.m2].includes(w.id)) assert.ok(now.filter((n) => /^warn\.(shake|bite|spit)/.test(n)).length === 1 && now.includes(w.id !== b.x.m0 ? "warn.shake" : b.act === "aim" ? "warn.bite" : "warn.spit"), now.join());
      for (const [act, name] of [["yum", "sock.chew"], ["tied", "sock.strain"]]) if (b?.act === act) { met.add(act); assert.ok(k.d.voices.list.some((v) => v.name === name && v.end === Infinity), name); }
      if (b?.act === "swallow" && b.x.ate === 2) { assert.ok(level > 0 && rate >= before, `${level}, ${rate}`); before = rate; } else { if (before > 1.5) burns++; before = 0; if (b && b.act !== "show") assert.equal(level, 0, b.act); }
    }
    for (const what of ["bite", "spit", "burp", "sick", "down", "thread", "dive", "miss"]) assert.equal(k.named(own[what]).length, told.get(own[what]) ?? 0, what);
    assert.deepEqual([...k.missing], []);
  }
  assert.ok(burns > 4, `${burns} peppers`); for (const what of ["up", "bite", "spit", "taste", "sick", "pat", "down", "full", "slip", "yum", "thread", "tied", "dive", "miss"]) assert.ok(met.has(what), what);
});
test("the real octopus: each thing that he does has its own cue, once, the clock ticks as long as he is baffled, and the gong knows ball from bomb", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), met = new Set<string>(); let balls = 0, bombs = 0, nows = 0;
  const own: Record<string, string> = { rise: "octo.rise", demo: "gong", catch: "octo.grab", baffled: "octo.whaa", found: "octo.found", throw: "octo.throw", slap: "octo.slap", ink: "octo.ink", bong: "gong", glue: "octo.glue", full: "octo.woozy", slip: "octo.slip" };
  for (const [who, seed] of [["beginner", 1], ["planner", 2], ["masher", 3]] as const) for (const stage of [1, 2, 3]) {
    const k = desk("mosaic"), l = realLevel(who, seed, 1, "mosaic", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>(); let sure = 0;
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), from = k.hits.length; k.frame(l.state, e); const b = l.state.boss, now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(x.what, (told.get(x.what) ?? 0) + 1); assert.ok(now.some((n) => n.startsWith(own[x.what])), `${x.what}: ${now.join()}`); }
      if (e.some((x) => x.type === "boss" && x.what === "bong")) { const ball = e.some((x) => x.type === "ballHit"); if (ball) balls++; else bombs++; assert.deepEqual([now.includes("gong.ball"), now.includes("gong.sugar")], [ball, !ball]); }
      for (const w of l.state.warnings) if (b && b.x.m0 === w.id && e.some((x) => x.type === "warn" && x.id === w.id)) assert.ok(now.includes(b.act === "puff" ? "warn.ink" : b.x.flies ? "warn.float" : "warn.slap"), now.join());
      if (b) assert.equal(k.d.voices.list.some((v) => v.name === "octo.tick" && v.end === Infinity) || b.act !== "baffled", true, "the clock");
      if (b && b.x.sure >= 1 && sure < 1) nows++; sure = b?.x.sure ?? 0;
    }
    for (const what of ["catch", "baffled", "found", "throw", "slap", "ink", "glue", "full", "slip"]) assert.equal(k.named(own[what]).length, told.get(what) ?? 0, what);
    assert.deepEqual([...k.missing], []);
  }
  assert.ok(balls > 3 && bombs > 0 && nows > 5, `${balls} balls, ${bombs} bombs, ${nows} times now`); for (const what of Object.keys(own)) if (what !== "rise" && what !== "demo") assert.ok(met.has(what), what);
});
test("the octopus: now! is said once, his clock stops when the gloves come back, and each gong of a stage is higher", () => {
  const k = desk("mosaic"), s = still("boss", "mosaic"), b = s.boss = bossAt("octopus", "guard", OCTOPUS, 3); for (let i = 0; i < 20; i++) k.frame(s); k.hits.length = 0;
  for (const sure of [0.9, 1, 1, 0.9, 1, 1]) { b.x.sure = sure; for (let i = 0; i < 6; i++) k.frame(s); } assert.equal(k.named("octo.now").length, 1);
  const bed = k.d.voices.bed.bind(k.d.voices); let tick = 0; k.d.voices.bed = (n, g, gain, ...more) => { if (n === "octo.tick") tick = gain; return bed(n, g, gain, ...more); };
  Object.assign(b, { act: "baffled", t: 0, dur: 5 }); k.frame(s); assert.ok(tick > 0.5); b.act = "guard"; k.frame(s, [{ type: "boss", what: "found", pos: p, stage: 3 }]); assert.equal(tick, 0);
  const notes = [1, 2, 3].map((hits) => { b.act = "guard"; k.frame(s); k.hits.length = 0; b.act = "bong"; Object.assign(b.x, { hits, need: 3 }); k.frame(s, [{ type: "boss", what: "bong", pos: p, stage: 3 }]); return k.hits.find((h) => /^gong\.\d/.test(h.name))!.p.note!; }); assert.ok(notes[0] < notes[1] && notes[1] < notes[2], notes.join());
});
test("the octopus, stuck and asleep: he tugs until he is free, yawns, snores in step with his bubble, and it pops", () => {
  const start = (round: 1 | 2) => { const k = desk("mosaic"), s = still("boss", "mosaic"); s.setup.round = round; const b = s.boss = bossAt("octopus", "guard", OCTOPUS, 1); k.frame(s); k.frame(s); k.hits.length = 0; return { k, s, b, beds: () => k.d.voices.list.filter((v) => v.end === Infinity).map((v) => v.name).filter((n) => n.startsWith("octo")).join(), run: (seconds: number) => { for (let i = 0; i < seconds / STEP; i++) { b.t += STEP; b.x.glue = Math.max(0, (b.x.glue ?? 0) - STEP); k.frame(s); } } }; };
  const a = start(2); a.b.x.glue = 5; a.k.frame(a.s, [{ type: "boss", what: "glue", pos: p, stage: 1 }]); a.run(3); assert.equal(a.beds(), "octo.tug"); assert.equal(a.k.named("octo.free").length, 0); a.run(2.6); assert.equal(a.beds(), ""); assert.equal(a.k.named("octo.free").length, 1);
  a.b.x.glue = 3; a.run(1); a.b.act = "bong"; a.b.x.glue = 0; a.k.frame(a.s, [{ type: "boss", what: "bong", pos: p, stage: 1 }]); a.run(1); assert.equal(a.k.named("octo.free").length, 1, "the gong frees him, without a sound of its own"); assert.equal(a.beds(), "");
  const z = start(1); Object.assign(z.b, { act: "yawn", t: 0, dur: 6 }); z.k.frame(z.s, [{ type: "boss", what: "yawn", pos: p, stage: 1 }]); assert.equal(z.k.named("octo.yawn").length, 1); assert.ok(z.k.d.player.mood.open || (z.run(0.1), z.k.d.player.mood.open)); z.run(1); assert.equal(z.beds(), ""); z.run(2); assert.equal(z.beds(), "octo.snore"); assert.equal(z.k.named("octo.pop").length, 0); z.run(3); assert.equal(z.k.named("octo.pop").length, 1); assert.equal(z.beds(), "");
  for (const round of [1, 2] as const) { const f = start(round); f.k.frame(f.s, [{ type: "boss", what: "found", pos: p, stage: 1 }]); assert.deepEqual([f.k.named("octo.aha").length, f.k.named("octo.grin").length], round > 1 ? [0, 1] : [1, 0]); assert.equal(f.k.missing.size + a.k.missing.size + z.k.missing.size, 0); }
  const u = start(2); u.k.frame(u.s, [{ type: "boss", what: "nobody knows this", pos: p, stage: 1 }]); u.b.act = "nor this"; u.run(0.5); assert.equal(u.k.hits.filter((h) => !/\.\d+$/.test(h.name) && h.p.group !== "music" && h.name !== "sea").length, 0);
});
test("spoken hints: the music steps back, and is up again soon after the last one, also when lines cut each other off or the browser forgets the end", () => {
  clock.t = 0; const m = new Mixer(ctx), listen = listener(), level = () => { m.update(); return (m as unknown as { now: { music: number } }).now.music; }, say = (seconds: number, speaking: boolean) => { for (let i = 0; i < seconds * 10; i++) { listen(m, speaking); m.update(); clock.t += 0.1; } };
  say(1, false); assert.equal(level(), 1); for (let i = 0; i < 4; i++) { say(1.2, true); assert.ok(level() < 0.6); } say(0.4, false); assert.equal(level(), 1);
  say(1, true); say(0.1, false); say(1, true); assert.ok(level() < 0.6); say(0.4, false); assert.equal(level(), 1);
  say(9, true); assert.equal(level(), 1, "nobody speaks for so long"); say(0.1, false); say(0.3, true); assert.ok(level() < 0.6);
});
test("the first crook of the Glass Sea, hit from behind, rings a small gong, and nobody else does", () => {
  const hit = (kind: "shield" | "sneak", wave: number, left: number) => { const k = desk("mosaic"), s = still("wave", "mosaic"); Object.assign(s, { wave, left }); s.units.push({ ...s.units[0], id: 10, side: "crook", kind, act: "dizzy" }); k.frame(s); k.hits.length = 0; k.frame(s, [{ type: "ballHit", unit: 10, pos: p, row: 0 }]); assert.equal(k.missing.size, 0); return k.named("gong").length; };
  assert.deepEqual([hit("shield", 1, 1), hit("sneak", 1, 1), hit("shield", 2, 1), hit("shield", 1, 3)], [1, 0, 0, 0]);
});
test("after a loss the entrance is short: it is heard whole, and nothing of it is left at the first warning", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts");
  for (const [where, own] of [["comic", "word.land"], ["popup", "pitch.up"], ["tin", "robot.land"], ["felt", "sock.rise"], ["mosaic", "octo.rise"], ["chalk", "vac.draw"]] as const) {
    const k = desk(where), l = realLevel("beginner", 2, 1, where, { losses: 1, from: { wave: 3, bossStage: 1 } }), play = k.d.voices.play.bind(k.d.voices), made: { name: string; start: number; length: number; v: { end: number } }[] = [];
    k.d.voices.play = (name, q) => { const v = play(name, q); if (v && name.startsWith(own.split(".")[0])) made.push({ name, start: v.start, length: v.end - v.start, v }); return v; };
    let begun = 0, warned = 0; for (let t = 0; t < 20 && !warned; t += STEP) { const e = l.step(t); k.frame(l.state, e); if (l.state.phase === "boss" && !begun) begun = t; if (e.some((x) => x.type === "warn")) warned = t; }
    const first = made.filter((m) => m.start < begun && !/^letter/.test(m.name)); assert.ok(begun < 3 && warned > begun, where); assert.equal(first.filter((m) => m.name === own).length, where === "comic" ? 4 : 1);
    for (const m of first) { assert.ok(m.v.end - m.start > m.length - 0.05, `${m.name} is cut off`); assert.ok(m.v.end < warned, `${m.name} sounds over the first warning`); }
    assert.equal(k.d.player.playing, BOSS_OF[where]);
  }
});
test("a kicked pepper sings once, is heard in the air, and a stem that only nods is quieter than one that is picked", () => {
  const k = desk("felt"), s = still("won", "felt"); k.frame(s); k.hits.length = 0; s.peppers = [{ id: "pepper-1", pos: p, heading: 0 }]; k.frame(s, [{ type: "propOff", id: "pepper-1", pos: p }]);
  const air = () => k.d.voices.list.some((v) => v.name === "pepper.fly" && v.end === Infinity); assert.equal(k.named("pepper.pick").length, 1); assert.ok(air()); s.peppers = []; for (let i = 0; i < 40; i++) k.frame(s); assert.ok(!air());
  k.hits.length = 0; k.frame(s, [{ type: "pepperSwing", id: "pepper-1", pos: p }]); assert.deepEqual(k.hits.map((h) => h.name), ["pepper.swing"]); assert.equal(k.missing.size, 0);
});
test("a tab that lets a stand fall on bad guys: one slap, one dizzy head, more bells, and with the Pitch only his own bells", () => {
  /** `n` crooks just went dizzy behind the stand, and perhaps the Pitch goes down with it. */
  const pull = (n: number, boss = false) => {
    const k = desk("popup"), s = still("won", "popup"), ids = Array.from({ length: n }, (_, i) => 10 + i); s.units.push(...ids.map((id) => ({ ...s.units[0], id, side: "crook" as const, kind: "sneak" as const, act: "dizzy" as const, t: 0 })));
    if (boss) s.boss = bossAt("pitch", "fall", ["flag1", "flag2", "flag3", "flag4", "ball"]);
    k.frame(s); k.hits.length = 0; for (const u of s.units) u.t = 0; if (s.boss) s.boss.t = 0;
    k.frame(s, [...ids.map((unit) => ({ type: "dizzy" as const, unit, pos: p })), { type: "propOff", id: "1", pos: p }, ...(boss ? [{ type: "boss" as const, what: "pull", pos: p, stage: 1 }] : [])]); return k;
  };
  const [none, one, three, field] = [pull(0), pull(1), pull(3), pull(0, true)], bells = (k: typeof none) => k.named("glock").length;
  assert.deepEqual([none, one, three, field].map((k) => k.named("stand.slap").length), [0, 1, 1, 1]); assert.equal(three.named("dizzy").length, 1); assert.equal(three.named("stand.down").length, 1);
  assert.ok(bells(one) > bells(none) && bells(three) === bells(one)); assert.equal(bells(field), 3); for (const k of [one, three, field]) assert.equal(k.missing.size, 0);
});
test("the vacuum by the real rules: each thing that he does has its own cue, once, and the cord is heard only while it winds up", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), own: Record<string, string> = { suck: "vac.suck", gulp: "vac.gulp", spit: "vac.spit", wipe: "vac.wipe", gone: "vac.gone", back: "vac.back", tight: "vac.tight", plug: "vac.pop", full: "vac.woozy", slip: "vac.slip" }, met = new Set<string>();
  for (const [who, stage] of [["planner", 1], ["masher", 1], ["average", 2], ["average", 3]] as const) {
    const k = desk("chalk"), l = realLevel(who, 2, 1, "chalk", { from: { wave: 3, bossStage: stage } }), told = new Map<string, number>(), bed = k.d.voices.bed.bind(k.d.voices); let cord = 0, rate = 0; k.d.voices.bed = (n, g, gain, r, ...more) => { if (n === "vac.cord") { cord = gain; rate = r ?? 1; } return bed(n, g, gain, r, ...more); };
    let low = 9, high = 0; for (let t = 0; t < l.seconds; t += STEP) { const e = l.step(t), b = l.state.boss; k.frame(l.state, e); for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); told.set(x.what, (told.get(x.what) ?? 0) + 1); } if (!b) continue; if (cord) { low = Math.min(low, rate); high = Math.max(high, rate); } assert.equal(cord > 0, b.x.tight > 0.02 && ["still", "follow", "swell", "gulp", "spit", "wipe"].includes(b.act) || (b.act === "enter" && b.x.tight > 0.02)); }
    // In the show he pulls the plug once more than it is told.
    for (const [what, n] of told) assert.ok(Math.abs(k.named(own[what]).length - n) <= (what === "plug" ? 1 : 0), `${who} ${what}: ${k.named(own[what]).length} for ${n}`);
    assert.ok(high > low + 0.3, "the tighter, the higher"); assert.deepEqual([...k.missing], []);
  }
  for (const what of ["suck", "gulp", "tight", "plug", "full", "slip"]) assert.ok(met.has(what), what);
});
test("the first wave of the Chalk Board: led round a peg is a success of its own, a ball is not", () => {
  const hit = (trail: boolean, ball: boolean) => { const k = desk("chalk"), s = still("wave", "chalk"); s.wave = 1; s.units.push({ ...s.units[0], id: 10, side: "crook", kind: "sneak", act: "dizzy" }); if (trail) s.trail = []; k.frame(s); k.hits.length = 0; const e: GameEvent[] = [...(ball ? [{ type: "ballHit" as const, unit: 10, pos: p, row: 0 }] : []), { type: "dizzy", unit: 10, pos: p }]; s.events = e; k.frame(s, e); return k.named("duck.swirl").length; };
  assert.deepEqual([hit(true, false), hit(true, true), hit(false, false)], [1, 0, 0]);
});
test("the dragon: each flap has its own sign, each fold is higher, and an open flap flutters", () => {
  const start = () => { const k = desk("origami"), s = still("boss", "origami"), b = s.boss = bossAt("dragon", "still"); k.frame(s); k.hits.length = 0; return { k, s, b }; };
  assert.deepEqual([1, 2, 3, 4].map((lift) => { const { k, s, b } = start(); Object.assign(b, { act: "lift" }); Object.assign(b.x, { lift, m0: 7 }); s.warnings = [{ id: 7, pos: p, t: 0, dur: 1.5, shape: { kind: "ring", r: 5 } }]; k.frame(s, [{ type: "warn", id: 7 }]); return dangers(k); }), ["warn.gust", "warn.gust", "warn.toot", "warn.tail"]);
  const { k, s, b } = start(), tops = ["inL", "inR", "inF", "inT"].map((flap) => { b.act = "hang"; k.frame(s); assert.ok(k.d.voices.list.some((v) => v.name === "dragon.flutter" && v.end === Infinity)); k.hits.length = 0; b.act = "fold"; b.x[flap] = 1; k.frame(s); return Math.max(...k.named("dewbell").map((h) => h.p.note ?? 0)); });
  assert.ok(tops.every((n, i) => !i || n > tops[i - 1]), tops.join()); assert.equal(k.missing.size, 0);
});
test("the dragon by the real rules: each thing that he does has its own cue, and every sign belongs to the flap that opens", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), met = new Set<string>();
  const own: Record<string, string> = { gust: "dragon.gust", blow: "dragon.blow", sweep: "dragon.sweep", hang: "dragon.phew", fold: "dragon.tuck", rustle: "dragon.rustle", unfold: "dragon.open", glue: "dragon.glue", pack: "dragon.pack", parcel: "dragon.parcel", feint: "dragon.feint", slip: "dragon.slip", wake: "dragon.huh" };
  for (const [who, seed, stage] of [["beginner", 1, 1], ["planner", 2, 2], ["beginner", 3, 3], ["slow", 1, 3]] as const) {
    const k = desk("origami"), l = realLevel(who, seed, 1, "origami", { from: { wave: 3, bossStage: stage } }); let before = "";
    for (let t = 0; t < l.seconds; t += STEP) {
      const e = l.step(t), from = k.hits.length; k.frame(l.state, e); const b = l.state.boss, now = k.hits.slice(from).map((h) => h.name);
      if (e.filter((x) => x.type === "boss").length < 3) for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); if (x.what !== before) assert.ok(now.includes(own[x.what]), `${x.what}: ${now.join()}`); }
      for (const w of l.state.warnings) if (b && w.id === b.x.m0 && e.some((x) => x.type === "warn" && x.id === w.id)) assert.ok(now.includes(["", "warn.gust", "warn.gust", "warn.toot", "warn.tail"][b.x.lift]), `${b.x.lift}: ${now.join()}`);
      before = b?.act ?? "";
    }
    assert.deepEqual([...k.missing], []);
  }
  for (const what of ["gust", "blow", "sweep", "hang", "fold", "pack", "parcel", "feint", "slip"]) assert.ok(met.has(what), what);
});
test("the Scribble: each line that is rubbed out is a step up, each crayon lifts the bells, and the crayon on the paper climbs with the picture", () => {
  const start = () => { const k = desk("crayon"), s = still("won", "crayon"), b = s.boss = bossAt("scribble", "still", SCRIBBLE); Object.assign(b.x, { left: 4, drawn0: 0, rub: 0 }); k.frame(s); k.hits.length = 0; return { k, s, b }; };
  const tell = (what: string): GameEvent => ({ type: "boss", what, pos: p, stage: 1 }), rising = (list: number[]) => assert.ok(list.length > 3 && list.every((n, i) => !i || n > list[i - 1]), list.join());
  const { k, s, b } = start(); for (const n of [1, 2, 3, 4]) { b.x.rub = n / 4; k.frame(s, [tell("rub"), tell("rub")]); for (let i = 0; i < 6; i++) k.frame(s); }
  assert.equal(k.named("wax.smear").length, 4, "two places in one step are one sound"); rising(k.named("tinypiano").map((h) => h.p.note!));
  rising([3, 2, 1, 0].map((left) => { const g = start(); g.b.act = "snap"; g.b.x.left = left; g.k.frame(g.s, [tell("snap")]); assert.equal(g.k.named("crayon.snap").length, 1); return Math.max(...g.k.named("tumbler").map((h) => h.p.note!)); }));
  const g = start(), bed = g.k.d.voices.bed.bind(g.k.d.voices), rates: number[] = []; g.k.d.voices.bed = (n, group, gain, rate, ...more) => { if (n === "wax.draw" && gain) rates.push(rate ?? 1); return bed(n, group, gain, rate, ...more); };
  g.b.act = "draw"; for (const x of [0, 0.3, 0.6, 0.9]) { g.b.x.drawn0 = x; g.k.frame(g.s); } rising(rates); assert.equal(rates.length, 4); assert.equal(g.k.missing.size, 0);
});
test("the Scribble by the real rules: each thing that he does has its own cue, once, and only the figure warns", async () => {
  const { realLevel } = await import("../src/audio/lab/play.ts"), met = new Set<string>();
  const own: Record<string, string> = { rise: "scrib.slide", fooled: "scrib.hihi", done: "scrib.tada", stand: "figure.rise", flop: "figure.flop", spoiled: "wax.gone", stamp: "scrib.stamp", tangle: "scrib.tangle", snap: "crayon.snap", untangle: "scrib.loose", pack: "scrib.pack", full: "scrib.woozy", wake: "scrib.aha", pat: "scrib.pat" };
  for (const [who, seed, stage] of [["planner", 1, 1], ["average", 2, 1], ["slow", 2, 3], ["masher", 2, 1], ["beginner", 3, 3]] as const) {
    const k = desk("crayon"), l = realLevel(who, seed, 1, "crayon", { losses: stage > 1 ? 1 : 0, from: { wave: 5, bossStage: stage } });
    for (let t = 0; t < Math.min(l.seconds, 130); t += STEP) {
      const e = l.step(t), from = k.hits.length; k.frame(l.state, e); const b = l.state.boss, now = k.hits.slice(from).map((h) => h.name);
      for (const x of e) if (x.type === "boss" && own[x.what]) { met.add(x.what); assert.equal(now.filter((n) => n === own[x.what]).length, 1, `${x.what}: ${now.join()}`); }
      for (const w of l.state.warnings) if (b && e.some((x) => x.type === "warn" && x.id === w.id)) assert.equal(now.includes("warn.flop"), w.id === b.x.m0, now.join());
    }
    assert.deepEqual([...k.missing], []);
  }
  for (const what of ["rise", "done", "stand", "flop", "spoiled", "stamp", "tangle", "snap", "pack", "full"]) assert.ok(met.has(what), what);
});
