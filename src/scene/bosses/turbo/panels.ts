import type { V3 } from "../../../contract.ts";

/** The boss casts these panels into a single jointed mesh. The hero skins the same
 * folds to bones, so each builder supplies its own material. */
type Press<T> = { quad(a: V3, b: V3, c: V3, d: V3, material: T): unknown };
type Profile = readonly [z: number, half: number, bottom: number, top: number, bevel: number];
/** Folded sheet metal with a break in the normal at each crease. */
export function shell<T>(f: Press<T>, rows: Profile[], paint: T, skirt: T = paint) {
  const rings = rows.map(([z, x, y, top, d]): V3[] => [
    [-x + d, y, z], [x - d, y, z], [x, y + d, z], [x, top - d, z],
    [x - d, top, z], [-x + d, top, z], [-x, top - d, z], [-x, y + d, z],
  ]);
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1], b = rings[j];
    a.forEach((p, i) => {
      const k = (i + 1) % 8;
      f.quad(p, a[k], b[k], b[i], i < 2 || i === 7 ? skirt : paint);
    });
  }
  for (const i of [0, rings.length - 1]) {
    const r = i ? rings[i] : rings[i].slice().reverse();
    for (const k of [1, 3, 5]) f.quad(r[0], r[k], r[k + 1], r[k + 2], paint);
  }
}
