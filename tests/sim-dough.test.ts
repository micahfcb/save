import { behind, ORDER } from "../src/sim/bosses/dough-machine.ts";
import { dough } from "../src/sim/bosses/dough.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { createWorld, step } from "../src/sim/index.ts";
import { active } from "../src/sim/world.ts";
import { dough as signs } from "../src/ui/bosses/dough.ts";
import { input, put, run, setup } from "./help/sim.ts";

const start = (bossStage: 1 | 2 | 3, more: object = {}) => {
  const w = createWorld(setup({ world: "donutdrive", pals: 5, from: { wave: 3, bossStage }, ...more }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
};
test("the show is harmless, short, and shows the trick", () => {
  const w = createWorld(setup({ world: "donutdrive", pals: 5, from: { wave: 3, bossStage: 1 } }));
  const seen = new Set<string>();
  let long = 0;
  while (w.state.phase !== "boss") {
    step(w, input());
    if (w.state.phase === "bossIntro") long += 1 / 60;
    assert.equal(w.state.warnings.length, 0);
    if (w.state.boss) seen.add(w.state.boss.act);
  }
  assert.ok(seen.has("roll") && seen.has("coat"), [...seen].join());
  assert.ok(long < 6.1, `${long}`);
});
test("aim through Dough Don into each open machine, then kick the ribbon", () => {
  for (const stage of [1, 2, 3] as const) {
    const w = start(stage), b = w.state.boss!;
    for (const i of ORDER[stage - 1]) {
      run(w, 10, {}, () => b.act === "stand" && b.parts![i].act === "open");
      const [x,,z] = behind(b,i);
      put(active(w),x,z);
      assert.equal(dough.bomb!(w,b.pos[0],b.pos[2],2,-1),true);
      assert.equal(b.x.into,i);
      run(w,6,{},()=>b.act==="stand" || b.act==="ribbon");
    }
    assert.equal(b.act,"ribbon");
    assert.equal(dough.bomb!(w,b.pos[0],b.pos[2],2,-1),true);
    assert.equal(b.act,"hurt");
    run(w, 2.5, {}, () => b.act === "dizzy" || b.stage !== stage);
    if(stage===3) assert.equal(b.act,"dizzy");
    else assert.equal(b.stage,stage+1);
  }
});
test("a ball in vain does nothing", () => {
  const w = start(1), b = w.state.boss!;
  run(w, 3, () => ({ action: true, camera: 0 }), () => b.stage > 1);
  assert.equal(b.stage, 1);
});
test("every hint has at most four words", () => {
  for (const h of Object.values(signs.hints)) assert.ok(h.line.split(" ").length <= 4);
});
