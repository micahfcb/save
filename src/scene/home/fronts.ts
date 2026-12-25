/**
 * Draws only the sides of a thing that look at the camera. The graphics card would throw the others away as well, but only after it has
 * worked on all their corners. For a mesh that stands still, with a material that shows front sides only: then the picture stays the same.
 */
import { BufferAttribute, Vector3, type Mesh } from "three";

/** The headings in which a side can look, cut into so many parts. */
const PARTS = 32, TURN = Math.PI * 2, /** Steeper than this a side looks up or down, and has no heading. */ FLAT = 0.9;

/** `front`: the heading of the side that is seen most, from +z toward +x. What looks up or down goes with it. The points must be in the place of the world already. */
export function drawFronts(mesh: Mesh, front: number): void {
  const g = mesh.geometry, at = g.getAttribute("position"), index = g.index!.array, a = new Vector3(), b = new Vector3(), n = new Vector3(), parts = Array.from({ length: PARTS }, () => ({ corners: [] as number[], /** The plane of each triangle: its normal and its distance from the origin. */ planes: [] as number[] }));
  for (let i = 0; i < index.length; i += 3) {
    a.fromBufferAttribute(at, index[i]); n.fromBufferAttribute(at, index[i + 1]).sub(a).cross(b.fromBufferAttribute(at, index[i + 2]).sub(a)).normalize();
    const heading = Math.abs(n.y) > FLAT ? front : Math.atan2(n.x, n.z), part = parts[Math.floor((heading / TURN + 1) * PARTS) % PARTS];
    part.corners.push(index[i], index[i + 1], index[i + 2]); part.planes.push(n.x, n.y, n.z, n.dot(a));
  }
  const planes = parts.map((p) => new Float32Array(p.planes)), starts = [0]; for (const p of parts) starts.push(starts[starts.length - 1] + p.corners.length);
  // All parts twice in a row: then every arc of headings is one piece.
  const once = parts.flatMap((p) => p.corners), all = once.length; g.setIndex(new BufferAttribute(new Uint32Array([...once, ...once]), 1));
  const eye = new Vector3(), seen = new Uint8Array(PARTS), looks = (p: Float32Array) => { for (let i = 0; i < p.length; i += 4) if (p[i] * eye.x + p[i + 1] * eye.y + p[i + 2] * eye.z > p[i + 3]) return true; return false; };
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    eye.setFromMatrixPosition(camera.matrixWorld);
    // Everything but the longest row of parts that look away.
    let gap = 0, end = 0, run = 0; for (let i = 0; i < PARTS; i++) seen[i] = looks(planes[i]) ? 1 : 0; for (let i = 0; i < PARTS * 2 && run < PARTS; i++) { run = seen[i % PARTS] ? 0 : run + 1; if (run > gap) { gap = run; end = i + 1; } }
    const from = end % PARTS, to = from + PARTS - gap; g.setDrawRange(starts[from], (to > PARTS ? all + starts[to - PARTS] : starts[to]) - starts[from]);
  };
}
