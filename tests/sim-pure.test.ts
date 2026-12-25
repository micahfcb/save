import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

/** The rules run in a browser and must give the same run each time, so they may not know Node, a page, a clock or other dice. */
const FORBIDDEN = /\bprocess\b|["']node:|\brequire\s*\(|\bBuffer\b|__dirname|__filename|import\.meta|\bglobalThis\b|\bwindow\b|\bdocument\b|Math\.random|Date\.now|new Date|performance\.now/;

test("the rules use nothing from Node, the page, the clock or foreign dice", () => {
  const root = new URL("../src/sim/", import.meta.url);
  const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".ts") && !/^(players|dev)\//.test(f));
  assert.ok(files.length > 20);
  for (const f of files) {
    readFileSync(new URL(f, root), "utf8").split("\n").forEach((line, i) => {
      const found = line.match(FORBIDDEN);
      assert.equal(found, null, `src/sim/${f}:${i + 1} mentions ${found?.[0]}`);
    });
  }
});
