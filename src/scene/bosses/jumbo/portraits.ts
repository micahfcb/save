/** Portraits are angled to show his wings, nacelles and friendly cockpit. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawSuitcase } from "./suitcase.ts";

const from: V3 = [4.7, 3.4, 8.55], to: V3 = [0.29, 1.28, -0.18];

function luggage(): Mesh {
  const mesh = new Mesh(drawSuitcase(true), matte({ rim: 0.50, gloss: 0.54 }));
  mesh.rotation.set(-0.06, 0.32, 0.13);
  return mesh;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "loop", t: 0.50, dur: 4, x: { bank: -0.11 }, from, to, fov: 34.5 },
    2: { act: "approach", t: 0.83, dur: 1.1, stage: 2, x: { bank: 0.07 }, from, to, fov: 34.5 },
    3: { act: "taxi", t: 0.45, dur: 2.6, stage: 3, x: { bank: 0 }, from, to, fov: 34.5 },
    dizzy: { act: "dizzy", t: 0.56, dur: 9, stage: 3, x: { bank: 0 }, from, to, fov: 34.5 },
  },
  hero: { mid: 0.59, high: 1.95, turn: 0.50 },
  turned: { mid: 0.60, high: 1.95, turn: 0.48 },
  things: { "jumbo-power": { make: luggage, from: [0.81, 1.56, 4.98], to: [0, 0.78, 0], fov: 23.8 } },
};
