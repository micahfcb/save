import assert from "node:assert/strict";
import { test } from "node:test";
import { STEP } from "../src/contract.ts";
import { Director } from "../src/audio/director.ts";
import { BOSSES, WORLDS } from "../src/audio/places.ts";
import type { Recipe } from "../src/audio/render/recipe.ts";
import { PACKS } from "../src/audio/sounds/packs.ts";
import type { Store } from "../src/audio/store.ts";
import { createWorld, step } from "../src/sim/index.ts";
import { input, setup } from "./help/sim.ts";

/** A sound engine that only counts. */
const clock = { t: 0 };
const param = () => ({ value: 1, setValueAtTime() {}, setTargetAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} });
const node = (): unknown => ({ gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), connect: (n: unknown) => n, start() {}, stop() {} });
const ctx = { get currentTime() { return clock.t; }, destination: {}, createGain: node, createWaveShaper: node, createDynamicsCompressor: node, createBufferSource: node, createBiquadFilter: node, createStereoPanner: node } as unknown as BaseAudioContext;
const recipes = [...PACKS.museum, ...PACKS.game, ...PACKS["world.tin"], ...PACKS["boss.robot"]] as Recipe[];
const sounds = new Map(recipes.map((r) => [r.name, { takes: Array.from({ length: r.takes ?? 1 }, () => ({ duration: r.seconds })), gains: Array(r.takes ?? 1).fill(1), note: r.note, loop: r.loop }]));
const store = { get: (n: string) => sounds.get(n), zones: (i: string) => recipes.filter((r) => r.name.startsWith(`${i}.`)).map((r) => r.note).filter((n) => n !== undefined) } as unknown as Store;

/** The robot is bombed in the middle of `act`. Gives back what he still says of the danger 0.2 s and 0.6 s later. */
function bombed(act: string, stage: number) {
  clock.t = 0; const w = createWorld(setup({ world: "tin", from: { wave: 3, bossStage: stage } })), d = new Director(ctx, store); d.world = WORLDS.tin!; d.boss = BOSSES.robot!;
  const frame = () => { step(w, input()); d.frame(w.state, w.state.events, 0); d.tick(0.1); clock.t += STEP; }, dangers = () => d.voices.list.filter((v) => /^(warn\.l|robot\.belly)/.test(v.name) && v.start <= clock.t && v.end > clock.t).map((v) => v.name);
  while (!(w.state.phase === "boss" && w.state.boss!.act === act && w.state.boss!.t > 0.6)) { frame(); assert.ok(clock.t < 90, `no ${act}`); }
  const b = w.state.boss!, before = dangers(); assert.ok(w.boss!.bomb(w, b.pos[0], b.pos[2], 2)); for (let i = 0; i < 12; i++) frame(); const soon = d.voices.list.filter((v) => v.name === "warn.lava" && v.end > clock.t).length, lid = dangers().includes("warn.lid"); for (let i = 0; i < 24; i++) frame();
  return { before, soon, lid, later: dangers(), act: b.act };
}
test("a bomb on the robot silences the shot that he announced and his belly, but not the balls that fly already", () => {
  const aim = bombed("aim", 1); assert.ok(aim.before.includes("warn.lava")); assert.equal(aim.act, "stuck"); assert.equal(aim.soon, 0); assert.deepEqual(aim.later, []);
  const load = bombed("load", 1); assert.ok(load.before.includes("robot.belly")); assert.deepEqual(load.later, []);
  const high = bombed("erupt", 2); assert.ok(high.before.includes("warn.lid") && high.lid);
});
