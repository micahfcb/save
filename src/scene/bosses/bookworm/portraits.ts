/** Bookworm's interface portraits show the binding and his changing silhouette. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { giltBook } from "./model.ts";

const from: V3 = [1.30, 2.45, 9.4], to: V3 = [0, 1.33, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "build", t: 0.54, dur: 1, from, to, fov: 17.6 },
    2: { act: "climb", t: 0.65, dur: 2.1, stage: 2, from: [-1.8, 2.34, 9.5], to, fov: 17.8 },
    3: { act: "rise", t: 0.62, dur: 1.48, stage: 3, from, to: [0, 1.33, 0], fov: 18.0 },
    dizzy: { act: "dizzy", t: 0.42, dur: 9, stage: 3, from: [-0.8, 2.44, 9.4], to: [0, 1.23, 0], fov: 18.1 },
  },
  hero: { mid: 0.57, high: 1.32, turn: 0.37 },
  turned: { mid: 0.57, high: 1.37, turn: -0.42 },
  things: {
    "bookworm-power": {
      make: () => {
        const book = new Mesh(giltBook(), matte({ gloss: 0.43, rim: 0.4 }));
        book.rotation.set(0.42, -0.44, 0.31);
        return book;
      },
      from: [1.75, 3.55, 3.8], to: [0, 0.04, 0], fov: 23,
    },
  },
};
