/** Moves of the heroes who have no legs and whose arms are cloth or wool: the ghost and the sock. */
import type { Clip, Pose } from "../cast/skeleton.ts";

/** Their arms get as long as they need them, and the hands keep their size. */
export const long = (k: number): Pose => ({ "arms size": [1, k, 1], "hands size": [1, 1 / k, 1] });
export const reach = (c: Clip, k: number): Clip => ({ ...c, keys: c.keys.map(([t, p]) => [t, { ...p, ...long(k) }] as const) });
/** Without a foot: he leans back and the lower end whips forward. */
export const KICK: Clip = { keys: [
  [0, { body: [-52, 14, 0], head: [34, 0, 0], hem1: [-24, 0, 0], hem2: [-34, 0, 0], arms: [-30, 66, 0], size: [0.96, 1.08, 1], at: [0, 0.08, 0.06] }],
  [0.1, { body: [-60, 20, 0], head: [40, 0, 0], hem1: [-34, 0, 0], hem2: [-46, 0, 0], arms: [-44, 72, 0], size: [0.94, 1.12, 1], at: [0, 0.12, 0.1] }],
  [0.25, { body: [12, 6, 0], head: [-6, 0, 0], hem1: [14, 0, 0], hem2: [18, 0, 0], arms: [10, 50, 0] }]] };
