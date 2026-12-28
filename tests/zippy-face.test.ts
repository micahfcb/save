import assert from "node:assert/strict";
import { test } from "node:test";
import { face, JOINT } from "../src/scene/bosses/zippy/model.ts";

for (const fine of [false, true]) test("Zippy can blink and move both brows at " + (fine ? "high" : "low") + " detail", () => {
  const { pieces } = face(fine);
  try {
    const joints = new Set(pieces.map(p => p.bone! - JOINT.length));
    assert.deepEqual([...joints].sort(), [0,1,2,3,4,5,6,7]);
  } finally {
    for (const p of pieces) p.shape.dispose();
  }
});
