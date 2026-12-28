/** How Nelly is seen in the pictures of the interface. The game never loads this file. */
import { bubble } from "./model.ts";
import type { V3 } from "../../../contract.ts";

import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.52, 2.63, 9.72], to: V3 = [0, 1.85, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "reveal", t: 0.5, dur: 1, from, to, fov: 21 },
    2: { act: "warn", t: 0.5, dur: 2, stage: 2, from, to, fov: 22 },
    3: { act: "touch", t: 0.6, dur: 5, stage: 3, from, to, fov: 22 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 22 },
  },
  hero: { mid: 0.62, high: 1.66, turn: 0.42 }, turned: { mid: 0.62, high: 1.66, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "nelly-power": { make: () => bubble(true), from:[0,0,8],to:[0,0,0],fov:17 } },
};
