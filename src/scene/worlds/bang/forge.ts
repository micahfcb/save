/** The workshop of the race track. Its round wire is inside out, so here it is turned over: seen from near, a finger is a finger and not a tunnel. */
import type { V3 } from "../../../contract.ts";
import { Forge as Shop, spot, type Style } from "../racetrack/forge.ts";

export { spot, type Style };
export class Forge extends Shop {
  override tube(line: readonly V3[], r: number | ((k: number) => number), sides: number, st: Style, closed = false): this {
    const index = (this as unknown as { index: number[] }).index, from = index.length; super.tube(line, r, sides, st, closed); for (let i = from; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]]; return this;
  }
}
