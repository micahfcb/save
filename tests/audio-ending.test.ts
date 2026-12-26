/** The ending needs one shout and one cheer of each hero, and not his whole pack. */
import assert from "node:assert/strict";
import { test } from "node:test";
import type { BossId } from "../src/contract.ts";
import { HEROES } from "../src/audio/heroes.ts";
import { recipesOf } from "../src/audio/sounds/packs.ts";

test("the shouts for the ending are the `ha` and the `cheer` of every hero, with their loudness, and at most 3 s of sound each", async () => {
  for (const id of Object.keys(HEROES) as BossId[]) {
    const { list, loud } = await recipesOf(`shout.${id}`), seconds = list.reduce((s, r) => s + r.seconds * (r.takes ?? 1), 0);
    assert.deepEqual(list.map((r) => r.name).sort(), [`${id}.cheer`, `${id}.ha`]); assert.ok(list.every((r) => loud[r.name])); assert.ok(seconds <= 3, `${id}: ${seconds} s`);
    if (process.env.SHOW) console.log(id, seconds, (await recipesOf(`hero.${id}`)).list.reduce((s, r) => s + r.seconds * (r.takes ?? 1), 0));
  }
});
