/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { sundae } from "./model.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.6, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "queue", t: 0.5, dur: 1, from, to, fov: 25 },
    2: { act: "poised", t: 0.5, dur: 2, stage: 2, from, to, fov: 25 },
    3: { act: "land", t: 0.6, dur: 5, stage: 3, from, to, fov: 25 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 25 },
  },
  hero: { mid: .763, high: 1.96, turn: 0.42 }, turned: { mid: .763, high: 1.96, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "shaky-power": { make: () => new Mesh(sundae(),matte({gloss:.29})),from:[1.3,1.8,8],to:[0,.05,0],fov:17 } },
};
