/** Game portraits and the one portable magnet power icon. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawPower } from "./model.ts";

const from: V3 = [1.48, 2.13, 8.6], to: V3 = [0, 1.13, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "steer", t: .65, dur: 2, from, to, fov: 18.5 },
    2: { act: "reverse", t: .80, dur: 1.3, stage: 2, from, to, fov: 18.5 },
    3: { act: "snap", t: .54, dur: 1, stage: 3, from, to, fov: 19 },
    dizzy: { act: "dizzy", t: .75, dur: 9, from, to, fov: 21.5 },
  },
  hero: { mid: .72, high: 1.62, turn: .28 },
  turned: { mid: .72, high: 1.62, turn: .28 },
  things: {
    "magno-power": {
      make: () => new Mesh(drawPower(true), matte({ gloss: .62, rim: .55 })),
      from: [1.38, .96, 6.3], to: [0, 0, 0], fov: 13.0,
    },
  },
};
