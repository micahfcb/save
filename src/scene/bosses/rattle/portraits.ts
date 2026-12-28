/** Reef portraits are turned three quarters to show his stitched fins and the shape of his snout. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawToy } from "./model.ts";

const from: V3 = [4.8, 4.05, 7.4], to: V3 = [0, 1.04, -0.37];

function rattle(): Mesh {
  const toy = new Mesh(drawToy(true), matte({ rim: 0.52, gloss: 0.46 }));
  toy.rotation.set(-0.1, -0.18, -0.53);
  return toy;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "patrol", t: 0.42, dur: 5, from, to, fov: 27.5 },
    2: { act: "aim", t: 0.59, dur: 2, stage: 2, from, to, fov: 27.5 },
    3: { act: "stuck", t: 0.3, dur: 7, stage: 3, from, to, fov: 28 },
    dizzy: { act: "dizzy", t: 0.56, dur: 8, stage: 3, from, to, fov: 29 },
  },
  hero: { mid: 0.57, high: 1.8, turn: 0.77 },
  turned: { mid: 0.63, high: 1.75, turn: 0.73 },
  things: { "rattle-power": { make: rattle, from: [0.62, 1.2, 5.3], to: [-0.13, -0.15, 0], fov: 17.5 } },
};
