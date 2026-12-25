import assert from "node:assert/strict";
import { test } from "node:test";
import { hintKey, hintLine, tipFor } from "../src/ui/words.ts";

test("the ghost: whoever has lost to a swoop learns to light a lantern, and then to stand in its light", () => {
  assert.deepEqual([0, 1, 2].map((n) => tipFor("swoop", n).sign), ["lamp", "bait", "away"]);
  assert.equal(hintLine("lure", "kick"), "Stand in the light!");
});
test("the ghost dives at the bait: now jump. Anywhere else it is still: fly away", () => {
  const line = (id: string, act: string, lured: number) => hintLine(hintKey("dodge", { phase: "boss", setup: { world: "painting" }, boss: { id, act, x: { lured } } } as never) as never, "kick");
  for (const act of ["aim", "swoop"]) assert.equal(line("ghost", act, 1), "Now jump!");
  assert.equal(line("ghost", "aim", 0), "Fly away!");
  assert.equal(line("ghost", "draw", 1), "Fly away!");
  assert.equal(line("sock", "aim", 0), "Fly away!");
});
