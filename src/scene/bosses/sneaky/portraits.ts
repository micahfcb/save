/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { torch } from "./model.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.34, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.5, dur: 1, from, to, fov: 20 },
    2: { act: "strike", t: 0.5, dur: 2, stage: 2, from, to, fov: 20 },
    3: { act: "stuck", t: 0.6, dur: 5, stage: 3, from, to, fov: 20 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 20 },
  },
  hero: { mid: .74, high: 1.89, turn: 0.42 }, turned: { mid: .74, high: 1.89, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "sneaky-power": { make: () => new Mesh(torch(),matte({gloss:.18})),from:[6,5.23,4],to:[0,0,0],fov:16 } },
};
