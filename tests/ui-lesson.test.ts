import assert from "node:assert/strict";
import { test } from "node:test";
import { AID } from "../src/sim/aid.ts";
import { createWorld, step } from "../src/sim/index.ts";
import type { World } from "../src/sim/world.ts";
import { hintLine } from "../src/ui/words.ts";
import { active, input, put, run, setup, units } from "./help/sim.ts";

const boss = (w: World) => w.state.boss!;
/** Flies to and fro, and nobody can be hurt. */
const roam = (t: number, w: World) => {
  for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9;
  return { move: [Math.sin(t * 0.7), Math.cos(t * 0.9)] as [number, number] };
};
function stuck(world: "painting" | "popup" | "felt", stage: number): World {
  const w = createWorld(setup({ world, pals: { painting: 3, popup: 33, felt: 42 }[world], from: { wave: 3, bossStage: stage } }));
  while (w.state.phase !== "boss") step(w, input());
  return w;
}

for (const world of ["painting", "popup", "felt"] as const) for (const stage of [2, 3])
  test(`${world}, stage ${stage}: a turned friend beside him does not hide the lesson, nor the moment it leads to`, () => {
    const w = stuck(world, stage), hints = new Set<string>();
    let hidden = 0;
    run(w, AID.first + 45, roam, () => boss(w).x.teach > 0);
    assert.equal(boss(w).x.teach, 1);
    const friend = units(w).find((u) => u.kind === "pal" && u.id !== w.state.partner && u.id !== w.state.active)!;
    let after = 0;
    for (let i = 0; i < 20 * 60; i++) {
      if (friend.act !== "turned") Object.assign(friend, { act: "turned", t: 0, dur: 0 });
      put(friend, active(w).pos[0] + 5, active(w).pos[2] + 3);
      step(w, input(roam(i / 60, w)));
      const b = boss(w), pays = b.x.teach > 0 || (world === "painting" && b.act === "rest" && b.solid > 0.5) || (world === "popup" && b.parts!.some((p) => p.act === "stuck" && (p as unknown as { prop: number }).prop >= 0));
      if (pays) { hints.add(String(w.state.hint)); if (w.state.hint === "rescue") hidden++; } else if (w.state.hint === "rescue") after++;
    }
    // One step is allowed: the sock dives, and the lesson ends right after it.
    assert.ok(hidden <= 1, `${hidden} ${[...hints].join(" ")}`);
    assert.ok(hints.size > 0);
    if (world !== "popup") assert.ok(after > 60, "and then the friend is asked for again");
  });

test("right behind the stand the hint stays until a flag comes, and then it is the tab", () => {
  const w = stuck("popup", 2), i = w.spec.props.findIndex((p, k) => p.kind === "tab" && w.turnedOn[k]);
  assert.ok(i >= 0);
  const at = w.spec.props[i].pos, seen: string[] = [];
  run(w, 25, () => {
    for (const u of units(w)) if (u.side === "hero") u.mind.safe = 9;
    put(active(w), at[0], at[2]);
    const k = `${w.state.hint}`; if (boss(w).act !== "drift" || seen.length) if (seen.at(-1) !== k) seen.push(k);
    return {};
  }, () => w.state.hint === "tab");
  assert.equal(w.state.hint, "tab", seen.join(" "));
  assert.ok(seen.includes("cover"), seen.join(" "));
  assert.equal(hintLine("wait" as never, "kick"), null, "he waits without words");
});
