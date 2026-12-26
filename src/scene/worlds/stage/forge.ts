/** The forge of the racetrack, with wires whose faces look outward. There they look inward, which a thick lock of hair shows. */
import type { V3 } from "../../../contract.ts";
import { Forge as Base, type Style } from "../racetrack/forge.ts";

export { spot, type Style } from "../racetrack/forge.ts";
export class Forge extends Base {
  override tube(line: readonly V3[], r: number | ((k: number) => number), sides: number, st: Style, closed = false): this {
    const index = (this as unknown as { index: number[] }).index, from = index.length; super.tube(line, r, sides, st, closed); for (let i = from; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]]; return this;
  }
}
