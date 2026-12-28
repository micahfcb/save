import test from "node:test";
import assert from "node:assert/strict";
import { BoxGeometry, Matrix4, MeshBasicMaterial, Vector3 } from "three";
import { createMany } from "../src/scene/bricks/many.ts";

test("Each repeated prop starts at its own position every frame, even without a pose", () => {
  const items = createMany(new BoxGeometry(), new MeshBasicMaterial(), 2);
  const parts = [{pos: [3, 0, 4] as const}, {pos: [-2, 1, 3] as const}];
  const matrix = new Matrix4();
  try {
    items.show(parts, (_, m) => m.makeScale(2, 2, 2));
    for (let frame = 0; frame < 2; frame++) {
      items.show(parts);
      parts.forEach((part, i) => {
        items.mesh.getMatrixAt(i, matrix);
        assert.deepEqual(new Vector3().setFromMatrixPosition(matrix).toArray(), part.pos);
        assert.deepEqual(new Vector3().setFromMatrixScale(matrix).toArray(), [1, 1, 1]);
      });
    }
  } finally {
    items.dispose();
  }
});
