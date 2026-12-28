/** How he is seen in the pictures of the interface. The game never loads this file. */
import { bubble } from "./model.ts";
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.817, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "breathe", t: 0.5, dur: 1, from, to, fov: 30 },
    2: { act: "sneeze", t: 0.5, dur: 2, stage: 2, from, to, fov: 30 },
    3: { act: "plug", t: 0.6, dur: 5, stage: 3, from, to, fov: 30 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 30 },
  },
  hero: { mid: 0.718, high: 1.905, turn: 0.42 }, turned: { mid: 0.718, high: 1.905, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "grumble-power": { make: () => new Mesh(bubble(), matte({ gloss: 0.065 })), from: [2, 1, 8], to: [0, 0, 0], fov: 18 } },
};
