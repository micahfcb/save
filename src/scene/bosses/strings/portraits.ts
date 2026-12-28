/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { control } from "../../worlds/marionettes/pads.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const from: V3 = [1.6, 2.4, 9], to: V3 = [0, 1.47, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.5, dur: 1, from, to, fov: 22 },
    2: { act: "bow", t: 0.5, dur: 2, stage: 2, from:[-6.8,1.45,6.2], to, fov: 22 },
    3: { act: "hat", t: 0.6, dur: 5, stage: 3, from, to, fov: 22 },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 22 },
  },
  hero: { mid: .755, high: 1.84, turn: 0.42 }, turned: { mid: .755, high: 1.84, turn: 0.42 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: { "strings-power": { make: () => new Mesh(control(), matte({ gloss: .26 })), from:[1.2,1.1,8],to:[0,0,0],fov:15 } },
};
