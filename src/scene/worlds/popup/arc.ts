/**
 * The stadium stands all around the pitch, and the camera sees less than half of it. Here the cards are cut into small parts around
 * the middle, and only the arc in view is drawn, as one call. Nothing about the picture changes.
 */
import { BufferAttribute, BufferGeometry, Matrix4, Mesh, type Material } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { drawArc } from "../../home/ring.ts";

const SECTORS = 144;
/** Each sector is cut again at these distances from the middle, in metres. Small parts leave the view earlier. */
const RINGS = [25, 28, 31, 34, 37, 41, 46], PARTS = SECTORS * (RINGS.length + 1);
/** What hangs on a tower goes up by so many metres while the tower is in its slot (art/world/popup.py). */
const LIFT = 8;

/** `whole`: everything is drawn while this is true, because the cards are not at their places yet. The shapes that come in are used up. */
export function arcMesh(name: string, shapes: readonly BufferGeometry[], material: Material, whole: () => boolean): Mesh {
  const g = mergeGeometries([...shapes]); for (const s of shapes) s.dispose();
  const p = g.getAttribute("position").array, sinks = g.getAttribute("aSink")?.array, index = g.index!.array, all = index.length, part = new Uint16Array(all / 3), starts = new Uint32Array(PARTS + 1);
  for (let i = 0; i < all; i += 3) {
    let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = index[i + k] * 3; x += p[v]; z += p[v + 2]; }
    const far = Math.sqrt(x * x + z * z) / 3; let ring = 0; while (ring < RINGS.length && far > RINGS[ring]) ring++;
    const n = Math.min(SECTORS - 1, Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 0.5) * SECTORS)) * (RINGS.length + 1) + ring; part[i / 3] = n; starts[n + 1]++;
  }
  for (let n = 0; n < PARTS; n++) starts[n + 1] += starts[n];
  // The triangles in the order of their parts, and the box around each part.
  const sorted = new Uint16Array(all), next = starts.slice(), low = new Float32Array(PARTS * 3).fill(Infinity), high = new Float32Array(PARTS * 3).fill(-Infinity);
  for (let i = 0; i < all; i += 3) {
    const n = part[i / 3], to = next[n]++ * 3;
    for (let k = 0; k < 3; k++) {
      const v = index[i + k]; sorted[to + k] = v; for (let a = 0; a < 3; a++) { const at = p[v * 3 + a]; if (at < low[n * 3 + a]) low[n * 3 + a] = at; if (at > high[n * 3 + a]) high[n * 3 + a] = at; }
      if (sinks && Math.min(sinks[v * 4], sinks[v * 4 + 1], sinks[v * 4 + 2], sinks[v * 4 + 3]) < 0) high[n * 3 + 1] = Math.max(high[n * 3 + 1], p[v * 3 + 1] + LIFT);
    }
  }
  g.setIndex(new BufferAttribute(sorted, 1));
  // Two corners of the box are enough for the ball. These shapes never reach the graphics card.
  const at = new Matrix4(), list: { geometry: BufferGeometry; at: Matrix4 }[] = [];
  for (let n = 0; n < PARTS; n++) if (starts[n + 1] > starts[n]) { const box = new BufferGeometry(); box.setAttribute("position", new BufferAttribute(new Float32Array([...low.subarray(n * 3, n * 3 + 3), ...high.subarray(n * 3, n * 3 + 3)]), 3)); box.setIndex(new BufferAttribute(sorted.subarray(starts[n] * 3, starts[n + 1] * 3), 1)); list.push({ geometry: box, at }); }
  const mesh = new Mesh(g, material); mesh.name = name; drawArc(mesh, list);
  const cut = mesh.onBeforeRender; mesh.onBeforeRender = (...a) => { if (whole()) g.setDrawRange(0, all); else cut.apply(mesh, a); };
  return mesh;
}
