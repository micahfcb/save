/** Candlelit paper portraits and the hero's soft star. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { star } from "./model.ts";

const from: V3 = [1.56, 2.68, 8.8], to: V3 = [-.19, 1.23, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "aim", t: .51, dur: 2, from, to, fov: 19.4 },
    2: { act: "throw", t: .58, dur: 1, stage: 2, from: [-4.41, 2.56, 7.29], to, fov: 19.2 },
    3: { act: "hide", t: .54, dur: 2, stage: 3, from: [3.03, 2.30, 8.1], to, fov: 20.2 },
    dizzy: { act: "dizzy", t: .71, dur: 7, from, to, fov: 20.8 },
  },
  hero: { mid: .59, high: 1.49, turn: .39 },
  turned: { mid: .61, high: 1.50, turn: .39 },
  things: {
    "shuriken-power": {
      make: () => new Mesh(star(true), matte({ gloss: .20, rim: .51 })),
      from: [1.92, 2.48, 6.93], to: [0, 0, 0], fov: 18.1,
    },
  },
};
