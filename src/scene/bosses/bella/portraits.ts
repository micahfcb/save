/** The test, the ride and the final ribbon share the same inked front plate. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { belt } from "./model.ts";

const middle: V3 = [0, 1.18, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "test", t: .67, dur: 2, from: [1.32, 2.60, 7.16], to: middle, fov: 23.1 },
    2: { act: "ride", t: .79, dur: 2, stage: 2, from: [-1.22, 2.44, 7.29], to: middle, fov: 24.3 },
    3: { act: "bow", t: .75, dur: .90, stage: 3, from: [1.09, 2.38, 7.16], to: [.01, 1.17, .12], fov: 23.3 },
    dizzy: { act: "dizzy", t: 1.48, dur: 9, stage: 3, from: [1.17, 2.59, 7.44], to: middle, fov: 23.8 },
  },
  hero: { mid: .485, high: 1.45, turn: .40 },
  turned: { mid: .485, high: 1.45, turn: -.40 },
  things: {
    "bella-power": {
      make: () => {
        const conveyor = new Mesh(belt(true), matte({ gloss: .27, rim: .55 }));
        conveyor.rotation.y = -.29;
        conveyor.scale.z = 2.78;
        return conveyor;
      },
      from: [2.83, 2.45, 3.27], to: [0, .08, 0], fov: 43.5,
    },
  },
};
