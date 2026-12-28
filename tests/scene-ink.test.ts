import assert from "node:assert/strict";
import test from "node:test";
import { ink } from "../src/scene/worlds/racetrack/forge.ts";

test("short hex colors produce three finite linear channels", () => {
  assert.deepEqual(ink("#fff"), [1, 1, 1]);
  assert.deepEqual(ink("#dA3"), ink("#ddaa33"));
  assert.deepEqual(ink("#000"), [0, 0, 0]);
});

test("bad hex cannot put NaN into a vertex buffer", () => {
  for (const value of ["#ff", "#00g", "silver", "#1234", "#33fa9z"]) assert.throws(() => ink(value), /Invalid toy color/);
});
