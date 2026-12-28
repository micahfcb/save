import assert from "node:assert/strict";
import { test } from "node:test";
import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene, type WebGLRenderer } from "three";
import { drawArc, drawSectors } from "../src/scene/home/ring.ts";

function triangles(centers: number[][], offset = 0) {
  const g = new BufferGeometry(), points = new Float32Array((offset + centers.length * 3) * 3);
  centers.forEach(([x, z], i) => points.set([x - 0.5, 0, z, x + 0.5, 0, z, x, 1, z], (offset + i * 3) * 3));
  g.setAttribute("position", new BufferAttribute(points, 3));
  g.setIndex(Array.from({ length: centers.length * 3 }, (_, i) => offset + i));
  return g;
}

// The larger ring uses vertex 65535, which WebGL reserves in a 16-bit index.
for (const offset of [0, 65535 - 17]) test(`sectors keep ${offset ? 32 : 16}-bit indices and draw across the seam`, () => {
  // The last two triangles share a sector. The first is farther away on the same heading.
  const g = triangles([[4, -40], [-2, -20], [2, 20], [-2, 20], [2, -20], [2, -20]], offset);
  const mesh = new Mesh(g, new MeshBasicMaterial()), bytes = g.index!.array.byteLength;
  drawSectors(mesh);
  const indices = (...ids: number[]) => ids.flatMap((id) => [0, 1, 2].map((k) => offset + id * 3 + k));
  const sorted = indices(1, 3, 2, 4, 5, 0);
  assert.equal(g.index!.array.byteLength, bytes * 2);
  assert.deepEqual(Array.from(g.index!.array), [...sorted, ...sorted]);

  const camera = new PerspectiveCamera(45, 1, 0.1, 100);
  const visible = (x: number, z: number) => {
    camera.lookAt(x, 0, z); camera.updateMatrixWorld();
    mesh.onBeforeRender({} as WebGLRenderer, new Scene(), camera, g, mesh.material, new Group());
    const { start, count } = g.drawRange;
    return Array.from(g.index!.array.slice(start, start + count));
  };
  assert.deepEqual(visible(0, -1), indices(4, 5, 0, 1));
  assert.deepEqual(visible(0, 1), indices(3, 2));
  assert.deepEqual(visible(1, 0), []);
});

test("a ring already in order repeats its original indices", () => {
  const g = triangles([[-2, -20], [2, -20]]);
  g.setIndex(new BufferAttribute(new Uint32Array(g.index!.array), 1));
  const geometry = triangles([[0, 0]]);
  drawArc(new Mesh(g), [-2, 2].map((x) => ({ geometry, at: new Matrix4().makeTranslation(x, 0, -20) })));
  assert.deepEqual(g.index!.array, new Uint16Array([0, 1, 2, 3, 4, 5, 0, 1, 2, 3, 4, 5]));
});
