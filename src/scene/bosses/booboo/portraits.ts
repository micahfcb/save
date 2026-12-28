/** Portraits of the stuffed bear and the long plaster he throws after joining the team. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawPlaster } from "./model.ts";

const from: V3 = [1.25, 2.77, 8.3], to: V3 = [0, 1.52, 0];

function plaster(): Mesh {
  const mesh = new Mesh(drawPlaster(1, true), matte({ rim: 0.55, gloss: 0.38 }));
  mesh.rotation.set(-0.11, -0.12, 0.53);
  return mesh;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "point", t: 0.55, dur: 5.3, x: { need: 0 }, from, to, fov: 24.5 },
    2: { act: "cry", t: 0.61, dur: 1.6, stage: 2, x: { need: 1 }, from, to, fov: 24.5 },
    3: { act: "hug", t: 0.64, dur: 0.95, stage: 3, x: { need: -1 }, from, to, fov: 23.6 },
    dizzy: { act: "dizzy", t: 0.57, dur: 9, stage: 3, x: { need: -1 }, from, to, fov: 24.5 },
  },
  hero: { mid: 0.51, high: 1.2, turn: 0.38 },
  turned: { mid: 0.53, high: 1.2, turn: 0.31 },
  things: { "booboo-power": { make: plaster, from: [0.16, 0.55, 3.7], to: [0, 0, 0], fov: 19.8 } },
};
