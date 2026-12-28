/** How he is seen in the pictures of the interface. The game never loads this file. */
import { snowball } from "./model.ts";
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.817, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "wait", t: 0.5, dur: 1, from, to, fov: 32 },
    2: { act: "skate", t: 0.5, dur: 2, stage: 2, from, to, fov: 32 },
    3: { act: "crash", t: 0.6, dur: 5, stage: 3, from, to, fov: 32 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 32 },
  },
  hero: { mid: 0.718, high: 1.806, turn: 0.42 }, turned: { mid: 0.718, high: 1.806, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "yeti-power": { make: () => new Mesh(snowball(), matte({ gloss: 0.065 })), from: [2, 1, 8], to: [0, 0, 0], fov: 18 } },
};
