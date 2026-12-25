import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { GameState } from "../src/contract.ts";
import { fought } from "../src/ui/hud/lines.ts";
import { LEVELS, WORLDS } from "../src/worlds/index.ts";

test("the hints of every fight end with the boss in jail, the win or the loss", () => {
  for (const { world } of LEVELS) {
    const at = (phase: string, act: string) => fought({ phase, boss: { id: WORLDS[world]!.boss, act } } as unknown as GameState);
    assert.deepEqual([at("boss", "jailed"), at("won", "jailed"), at("lost", "drift")], [true, true, true], world);
    for (const act of ["drift", "dizzy", "carried", "flying", "slip"]) assert.equal(at("boss", act), false, `${world} ${act}`);
  }
  assert.equal(fought({ phase: "wave", boss: null } as unknown as GameState), false);
});
test("they go in one frame, and nothing that helps in a fight is left out", () => {
  const css = readFileSync(new URL("../src/ui/hud/hud.css", import.meta.url), "utf8"), page = readFileSync(new URL("../src/ui/hud/Hud.tsx", import.meta.url), "utf8");
  const [, all, rule] = css.match(/\.hud\.fought > :is\(([^)]*)\) \{([^}]*)\}/)!;
  assert.match(rule, /visibility: hidden/); assert.match(rule, /transition: none/); assert.match(rule, /animation: none/);
  for (const part of ["edge", "marker", "hint", "caption", "lesson"]) { assert.ok(all.split(", ").includes(`.${part}`), part); assert.match(page, new RegExp(`className="(plate )?${part}\\b`), `${part} still has this name`); }
});
