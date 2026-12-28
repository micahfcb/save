import assert from "node:assert/strict";
import { test } from "node:test";
import { MeshBasicMaterial, Vector3, type InstancedMesh } from "three";
import type { Unit } from "../src/contract.ts";
import { createNews } from "../src/scene/museum/news.ts";
import { flyAt, HOP, leaves, NEWS, passes, wayFor } from "../src/scene/museum/news-times.ts";

const rider = () => ({ pos: [0, 0, 0], t: 0 } as Unit);
const run = (still: boolean) => {
  Object.defineProperty(globalThis, "matchMedia", { configurable: true, value: () => ({ matches: still }) });
  const clay = new MeshBasicMaterial(), from = 109 * 6.6, scene = createNews(clay, from, [0, 6.6, 13.2]);
  return { scene, from, dispose() { scene.dispose(); clay.dispose(); Reflect.deleteProperty(globalThis, "matchMedia"); } };
};

test("both children stay on the plane in a distant room and land on opposite sides of the picture", () => {
  const { scene, from, dispose } = run(false);
  try {
    for (const tall of [false, true]) {
      const way = wayFor(tall);
      for (const [i, [x, y, z]] of HOP.at.entries()) {
        const u = rider(), off = passes(x, way);
        for (let t = NEWS.pass; t < off; t += 1 / 30) {
          const [px, py, pz] = flyAt(t, way);
          assert.ok(scene.ride(i, u, t, 1 / 30, tall));
          assert.ok(new Vector3(...u.pos).distanceTo(new Vector3(from + px, py, pz)) < 1.2, `seat ${i}, t=${t}`);
        }
        assert.ok(scene.ride(i, u, off + HOP.long - 0.001, 1 / 30, tall));
        assert.ok(new Vector3(...u.pos).distanceTo(new Vector3(from + x, y, z)) < 0.03);
        assert.equal(scene.ride(i, u, off + HOP.long, 1 / 30, tall), false);
      }
      assert.ok(Math.abs(leaves(0, 0, way) + NEWS.fall - NEWS.sign) < 1e-6);
    }
  } finally { dispose(); }
  assert.equal(scene.root.children.length, 0);
});

test("reduced motion starts with the parcels on the wall, without a ride, a flying plane or confetti", () => {
  const { scene, dispose } = run(true);
  try {
    scene.frame(NEWS.sign, -1, false);
    assert.equal(scene.ride(0, rider(), NEWS.sign, 0, false), false);
    const visible = () => scene.root.children.filter((m) => m.visible && (m as InstancedMesh).count !== 0);
    assert.deepEqual(visible().map((m) => (m as InstancedMesh).count), [6, 3]);
    scene.frame(NEWS.sign + 2, NEWS.look, true);
    assert.equal(visible().length, 0);
  } finally { dispose(); }
});
