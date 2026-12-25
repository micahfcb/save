/**
 * Things that stand in a wide ring around the world, as one mesh. It draws only the arc that is in view, so what is beside and behind
 * the camera costs nothing, and the whole ring is one draw call.
 *
 *   const list = around(things), mesh = new Mesh(merged(list), material); drawArc(mesh, list);
 */
import { BufferAttribute, Frustum, Matrix4, Sphere, type BufferGeometry, type Mesh } from "three";

type Thing = { geometry: BufferGeometry; at: Matrix4 };
/** Leaves move in the wind, so a thing may reach a little out of its own ball. */
const WIND = 0.4;

const angle = (t: Thing) => Math.atan2(t.at.elements[12], t.at.elements[14]);
/** The things in the order in which they stand around the middle. */
export const around = <T extends Thing>(list: T[]): T[] => [...list].sort((a, b) => angle(a) - angle(b));

/** `list` is what the mesh was merged from, in the same order. */
export function drawArc(mesh: Mesh, list: Thing[]): void {
  const g = mesh.geometry, once = g.index!.array, n = list.length, starts = [0];
  const balls = list.map((t) => { t.geometry.computeBoundingSphere(); const b = new Sphere().copy(t.geometry.boundingSphere!).applyMatrix4(t.at); b.radius += WIND; starts.push(starts[starts.length - 1] + t.geometry.index!.count); return b; });
  // The ring twice in a row: then an arc over its seam is one piece too.
  const twice = new Uint32Array(once.length * 2); twice.set(once); twice.set(once, once.length); g.setIndex(new BufferAttribute(twice, 1));
  const view = new Frustum(), both = new Matrix4(), seen = new Uint8Array(n);
  mesh.frustumCulled = false;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    view.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); for (let i = 0; i < n; i++) seen[i] = view.intersectsSphere(balls[i]) ? 1 : 0;
    // Everything but the longest row of things out of view.
    let gap = 0, end = 0, run = 0; for (let i = 0; i < n * 2 && run < n; i++) { run = seen[i % n] ? 0 : run + 1; if (run > gap) { gap = run; end = i + 1; } }
    const from = end % n, to = from + n - gap; g.setDrawRange(starts[from], (to > n ? starts[n] + starts[to - n] : starts[to]) - starts[from]);
  };
}
