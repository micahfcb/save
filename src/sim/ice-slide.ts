import { STEP } from "../contract.ts";
import { cast } from "./ground.ts";
import { dirX, dirZ } from "./math.ts";
import { CROOK_R } from "./tuning.ts";
import type { Body, World } from "./world.ts";

export const SLIDE_TIME = 0.44;

/** The feet have gone out from under him. Carry him along the ice until the slide stops. */
export function slide(w: World, c: Body, heading: number, time: number): void {
  if (c.act !== "dizzy" || time >= SLIDE_TIME) return;
  const dx = dirX(heading), dz = dirZ(heading);
  const step = (5.6 * (1 - time / SLIDE_TIME) + 0.65) * STEP;
  const distance = cast(w.ground, c.pos[0], c.pos[2], dx, dz, step, CROOK_R, "walk");
  c.pos[0] += dx * distance;
  c.pos[2] += dz * distance;
}
