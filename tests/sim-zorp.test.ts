import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { LEVER } from "../src/sim/bosses/zorp-places.ts";
import { active, type World } from "../src/sim/world.ts";
import { zorp as signs } from "../src/ui/bosses/zorp.ts";
import { input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3) => {
  const w = createWorld(setup({ world: "bunkship", pals: 5, from: { wave: 3, bossStage } }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};

function kickHim(w: World, until: () => boolean): void {
  const b = w.state.boss!;
  run(w, 1, (t) => {
    put(active(w), b.pos[0], b.pos[2] + 3).heading = 0;
    return { action: t > 0.25 && t < 0.4, camera: 0 };
  }, until);
  assert.ok(until());
}

test("the safe entrance shows Zorp rise, hit the lamp and fall", () => {
  const w = createWorld(setup({ world: "bunkship", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.deepEqual([...seen], ["enter", "bask", "rise", "fall", "stun", "free"]);
  assert.ok(long < 6.1, `${long}`);
});

test("pull the matching lever, then kick, taking off the boots first in round 3", () => {
  const w = start(1), b = w.state.boss!;
  for (const stage of [1, 2, 3]) {
    assert.equal(b.stage, stage);
    run(w, 20, {}, () => b.act === "bask");
    assert.equal(b.act, "bask");
    if (stage === 3) {
      assert.equal(b.x.boots, 1);
      kickHim(w, () => b.x.boots === 0);
    }
    const lever = LEVER + b.x.lamp;
    const [x, , z] = b.parts![lever].pos;
    put(active(w), x, z + 1.1);
    const id = w.boss!.grab(x, z + 1.1, 2, w);
    assert.equal(id, -2 - lever);
    assert.equal(w.boss!.pull!(w, id!), true);
    assert.equal(String(b.act), "rise");
    const log = run(w, 3, {}, () => b.act === "stun");
    assert.equal(String(b.act), "stun");
    assert.ok(log.all.some(({ e }) => e.type === "boss" && e.what === "bonk"));
    kickHim(w, () => b.act === "hurt");
    run(w, 1.2);
  }
  assert.equal(b.act, "dizzy");
});

test("a ball in vain does nothing", () => {
  const w = start(1), b = w.state.boss!;
  run(w, 3, () => ({ action: true, camera: 0 }), () => b.stage > 1);
  assert.equal(b.stage, 1);
});

test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
