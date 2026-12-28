/** How he is seen in the pictures of the interface. The game never loads this file. */
import { puddle } from "./model.ts";
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.6, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "walk", t: 0.5, dur: 1, from, to, fov: 27 },
    2: { act: "strike", t: 0.5, dur: 2, stage: 2, from, to, fov: 28 },
    3: { act: "stuck", t: 0.6, dur: 5, stage: 3, from, to, fov: 28 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 30 },
  },
  hero: { mid: 0.62, high: 1.47, turn: 0.42 }, turned: { mid: 0.62, high: 1.52, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things:{"queenbee-power":{make:()=>new Mesh(puddle(),matte({gloss:.55})),from:[2,7,5],to:[0,0,0],fov:16}},
};
