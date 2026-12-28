/** The painted queen's spring pose and the same pony used by the carousel. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { pony } from "./model.ts";

const middle: V3 = [0, 1.405, .060];
export const portraits: Portraits = {
  faces: {
    1: { act: "board", t: .62, dur: 2.6, from: [1.50, 2.34, 8.20], to: middle, fov: 23.8 },
    2: { act: "transfer", t: .39, dur: .84, stage: 2, from: [-1.48, 2.53, 8.36], to: middle, fov: 24.0 },
    3: { act: "spring", t: .57, dur: 1.27, stage: 3, from: [1.17, 2.46, 8.44], to: middle, fov: 24.3 },
    dizzy: { act: "dizzy", t: 1.40, dur: 7, stage: 3, from: [1.42, 2.32, 8.39], to: middle, fov: 25.1 },
  },
  hero: { mid: .505, high: 1.45, turn: .408 },
  turned: { mid: .505, high: 1.46, turn: -.388 },
  things: {
    "merry-power": { make: () => new Mesh(pony(true), matte({ gloss: .26, rim: .42 })),
      from: [3.02, 2.11, 3.31], to: [0, .724, -.048], fov: 26.8 },
  },
};
