import assert from "node:assert/strict";
import { test } from "node:test";
import { answered, hintLine, tipFor } from "../src/ui/words.ts";

test("from his second stage on the Pitch teaches to hide behind a paper stand", () => {
  const at = (stage: number) => ({ setup: { round: 1 }, boss: { id: "pitch", stage, x: {} } }) as never;
  assert.deepEqual([tipFor("poke", 0, at(1)).sign, tipFor("poke", 1, at(1)).sign], ["away", "pull"]);
  for (const stage of [2, 3]) assert.deepEqual([0, 1, 2].map((n) => tipFor("poke", n, at(stage)).sign), ["shelter", "away", "pull"]);
  assert.equal(tipFor("ball", 0, at(2)).sign, "back"); assert.equal(hintLine("cover", "kick"), "Hide behind the wall!", "the robot keeps his words");
  assert.ok(answered("propOn").includes("Pull the stand up!")); assert.ok(answered("stick").includes("Hide behind the stand!"));
});
