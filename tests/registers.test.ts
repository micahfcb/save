import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { registers } from "../scripts/register.ts";
import { BOSSES } from "../src/sim/bosses/index.ts";
import { LEVEL_TABLES } from "../src/sim/levels/all.ts";
import { BOSS_SIGNS } from "../src/ui/bosses/index.ts";
import { tipFor } from "../src/ui/words.ts";
import { LEVELS, WORLDS } from "../src/worlds/index.ts";

test("the registers know every file: otherwise run `npm run register`", () => {
  for (const [file, text] of Object.entries(registers())) assert.equal(readFileSync(join(import.meta.dirname, "..", file), "utf8"), text, file);
});
test("every level in the order has all of its rules", () => {
  assert.equal(new Set(LEVELS.map((l) => l.world)).size, LEVELS.length);
  for (const { world } of LEVELS) { const spec = WORLDS[world]!; assert.ok(spec, world); assert.ok(BOSSES[spec.boss], spec.boss); assert.ok(LEVEL_TABLES[world]?.length, world); }
});
test("the words of a later boss: at most four on a line, and a tip for every defeat", () => {
  for (const [boss, signs] of Object.entries(BOSS_SIGNS)) {
    const tips = Object.entries(signs.tips ?? {});
    for (const line of [...Object.values(signs.hints).map((h) => h.line), ...tips.flatMap(([, all]) => all.map((t) => t.line)), ...(signs.film ? [signs.film.line] : [])]) assert.ok(line && line.split(" ").length <= 4, `${boss}: ${line}`);
    for (const [by, all] of tips) for (const [i, t] of all.entries()) assert.equal(tipFor(by, i, { setup: { world: Object.values(WORLDS).find((w) => w.boss === boss)!.id }, boss: { id: boss } } as never).line, t.line);
  }
});
