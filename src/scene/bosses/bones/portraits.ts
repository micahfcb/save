/** T-Bone's portraits show the skull, ribs and tail from a low three-quarter angle. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawBoomerang } from "./model.ts";

const from: V3 = [3.34, 3.05, 8.15], to: V3 = [0.06, 1.54, -0.12];

function boomerang(): Mesh {
  const mesh = new Mesh(drawBoomerang(true), matte({ rim: 0.51, gloss: 0.46 }));
  mesh.rotation.set(0.18, -0.13, -0.39);
  return mesh;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "look", t: 0.52, dur: 4.2, from, to, fov: 26.7 },
    2: { act: "giggle", t: 0.42, dur: 0.8, stage: 2, from, to, fov: 27.4 },
    3: { act: "trip", t: 0.37, dur: 1.1, stage: 3, from, to, fov: 27.5 },
    dizzy: { act: "dizzy", t: 0.61, dur: 9, stage: 3, from, to, fov: 27.3 },
  },
  hero: { mid: 0.55, high: 1.42, turn: 0.54 },
  turned: { mid: 0.55, high: 1.42, turn: 0.43 },
  things: { "bones-power": { make: boomerang, from: [0.26, 0.8, 5.82], to: [0, 0.11, 0], fov: 24.6 } },
};
