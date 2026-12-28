/**
 * Things that stand in a wide ring around the world, as one mesh. It draws only the arc that is in view, so what is beside and behind
 * the camera costs nothing, and the whole ring is one draw call.
 *
 *   const list = around(things), mesh = new Mesh(merged(list), material); drawArc(mesh, list);
 */
import { Box3, BufferAttribute, Frustum, Matrix4, Vector3, type BufferGeometry, type Mesh } from "three";

type Thing = { geometry: BufferGeometry; at: Matrix4 };
/** Leaves move in the wind, so a thing may reach a little out of its own box. */
const WIND = 0.4;

const angle = (t: Thing) => Math.atan2(t.at.elements[12], t.at.elements[14]);
/** The things in the order in which they stand around the middle. */
export const around = <T extends Thing>(list: T[]): T[] => [...list].sort((a, b) => angle(a) - angle(b));

/** Repeating the ring doubles the number of indices, but each still points to the same vertex. */
function ringIndex(g: BufferGeometry): Uint16Array | Uint32Array {
  const length = g.index!.count * 2;
  // WebGL reserves index 65535 for primitive restart in a 16-bit buffer.
  return g.getAttribute("position").count <= 65535 ? new Uint16Array(length) : new Uint32Array(length);
}

/** `list` is what the mesh was merged from, in the same order. */
export function drawArc(mesh: Mesh, list: Thing[]): void {
  const twice = ringIndex(mesh.geometry); twice.set(mesh.geometry.index!.array);
  arc(mesh, twice, list.map((t) => { t.geometry.computeBoundingBox(); return { box: t.geometry.boundingBox!.clone().applyMatrix4(t.at).expandByScalar(WIND), count: t.geometry.index!.count }; }));
}
/** A ring in one piece is cut into so many sectors like a cake, and each sector again at these distances from the middle, in meters. Small parts leave the view earlier. */
const SECTORS = 96, CUTS = [24, 27, 31, 36, 42];
/** The same as `drawArc` for a ring that was made in one piece. */
export function drawSectors(mesh: Mesh): void {
  const g = mesh.geometry, at = g.getAttribute("position"), index = g.index!.array, wide = CUTS.length + 1;
  const parts = Array.from({ length: SECTORS * wide }, () => ({ box: new Box3(), count: 0, next: 0 }));
  // Count each sector first so we can write directly into the final index in the original triangle order.
  const sector = new Uint16Array(index.length / 3);
  for (let i = 0; i < index.length; i += 3) {
    let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += at.getX(index[i + k]) / 3; z += at.getZ(index[i + k]) / 3; }
    const far = Math.hypot(x, z); let cut = 0; while (cut < CUTS.length && far > CUTS[cut]) cut++;
    const id = Math.min(SECTORS - 1, Math.floor((Math.atan2(x, z) / (Math.PI * 2) + 0.5) * SECTORS)) * wide + cut;
    sector[i / 3] = id; parts[id].count += 3;
  }
  const twice = ringIndex(g), v = new Vector3(), full = parts.filter((p) => p.count);
  let start = 0; for (const p of full) { p.next = start; start += p.count; }
  for (let i = 0; i < index.length; i += 3) {
    const part = parts[sector[i / 3]];
    for (let k = 0; k < 3; k++) {
      const vertex = index[i + k]; twice[part.next++] = vertex;
      part.box.expandByPoint(v.fromBufferAttribute(at, vertex));
    }
  }
  arc(mesh, twice, full);
}

function arc(mesh: Mesh, twice: Uint16Array | Uint32Array, parts: { box: Box3; count: number }[]): void {
  const g = mesh.geometry, n = parts.length, starts = [0]; for (const p of parts) starts.push(starts[starts.length - 1] + p.count);
  // The ring twice in a row: then an arc over its seam is one piece too.
  twice.copyWithin(twice.length / 2, 0); g.setIndex(new BufferAttribute(twice, 1));
  const view = new Frustum(), both = new Matrix4(), seen = new Uint8Array(n);
  mesh.frustumCulled = false;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    view.setFromProjectionMatrix(both.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); for (let i = 0; i < n; i++) seen[i] = view.intersectsBox(parts[i].box) ? 1 : 0;
    // Everything but the longest row of things out of view.
    let gap = 0, end = 0, run = 0; for (let i = 0; i < n * 2 && run < n; i++) { run = seen[i % n] ? 0 : run + 1; if (run > gap) { gap = run; end = i + 1; } }
    const from = end % n, to = from + n - gap; g.setDrawRange(starts[from], (to > n ? starts[n] + starts[to - n] : starts[to]) - starts[from]);
  };
}
