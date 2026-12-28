import type { V3 } from "../../../contract.ts";
import type { Forge } from "./forge.ts";
import { BRASS, PANE } from "./stuff.ts";

/** A domed glass point with a visible metal setting and a ridge between two cuts. */
export function shard(forge: Forge, width: number, height: number, sweep: number, glass: readonly [string, string], bone: number): void {
  const outline: [number, number][] = [
    [-width * .42, 0], [width * .43, 0], [width * .63, height * .42],
    [width * sweep + width * .12, height], [width * sweep - width * .14, height * .92],
    [-width * .60, height * .36],
  ];
  const put = ([x, y]: [number, number], z: number): V3 => [x, y, z];
  const rim = { c: "#91704e", k: BRASS, b: bone };
  forge.press(outline, .037, rim, rim, true);
  const slab = outline.map(([x, y]): [number, number] => [x * .82 + width * sweep * .025, y * .91 + height * .033]);
  const ridge: V3 = [width * sweep * .20, height * .45, .037 + width * .24];
  const back: V3 = [ridge[0], ridge[1], -width * .19];
  for (const [i, pt] of slab.entries()) {
    const next = slab[(i + 1) % slab.length];
    const a = put(pt, .043), b = put(next, .043);
    const face = { c: glass[i < 3 ? 0 : 1], k: PANE, b: bone };
    const reverse = { c: glass[i < 3 ? 1 : 0], k: PANE, b: bone };
    forge.quad(a, b, ridge, ridge, face);
    forge.quad(put(next, -.007), put(pt, -.007), back, back, reverse);
  }
}
