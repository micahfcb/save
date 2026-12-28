/** A stitched carnival ball. Its geometry is centered on the shot position. */
import { BufferAttribute, Color, SphereGeometry, type BufferGeometry } from "three";

export const JUGGLE_RADIUS = .60;
const PANELS = ["#bd5155", "#f7e5b9", "#397c82", "#ecd5a0", "#b74e61", "#e9bd78"];
const THREAD = "#efbf76", BUTTON = "#9c694e";

export function juggle(fine: boolean): BufferGeometry {
  const n = fine ? 42 : 24, m = fine ? 22 : 11;
  const sphere = new SphereGeometry(JUGGLE_RADIUS, n, m);
  const g = sphere.toNonIndexed();
  sphere.dispose();
  const vertex = g.getAttribute("position"), uv = g.getAttribute("uv"), tint = new Float32Array(vertex.count * 3);
  const mark = new Float32Array(vertex.count * 2), index = new Uint16Array(vertex.count), shade = new Color();
  for (let i = 0; i < vertex.count; i += 3) {
    const a = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3;
    const elevation = (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3;
    const column = Math.min(n - 1, Math.max(0, Math.floor(a * n)));
    const row = Math.min(m - 1, Math.max(0, Math.floor(elevation * m)));
    const strip = (column + .5) * PANELS.length / n;
    const panel = PANELS[Math.floor(strip)];
    const cap = row === 0 || row === m - 1;
    const seam = row === 1 || row === m - 2 || (fine && row === m / 2);
    shade.set(cap ? BUTTON : seam ? THREAD : panel);
    const nap = .970 + .030 * Math.cos(strip * 11.7 + row * .63);
    shade.multiplyScalar(nap);
    for (let j = 0; j < 3; j++) {
      const k = i + j;
      tint[k * 3] = shade.r;
      tint[k * 3 + 1] = shade.g;
      tint[k * 3 + 2] = shade.b;
      index[k] = k;
    }
  }
  g.setAttribute("color", new BufferAttribute(tint, 3));
  g.setAttribute("aPiece", new BufferAttribute(mark, 2));
  g.setIndex(new BufferAttribute(index, 1));
  return g;
}
