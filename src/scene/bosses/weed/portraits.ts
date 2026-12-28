/** The dandelion and the seed that becomes his power. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawSeed, drawSprout } from "./model.ts";

const from: V3 = [1.34, 2.85, 8.45], to: V3 = [0, 1.76, 0];

function power(): Group {
  const root = new Group(), material = matte({ rim: 0.45, gloss: 0.35 });
  const seed = new Mesh(drawSeed(true), material), sprout = new Mesh(drawSprout(true), material);
  seed.rotation.z = -0.51;
  seed.position.set(0.15, 0.21, 0.10);
  sprout.position.set(-0.37, -0.43, 0.023);
  sprout.rotation.z = 0.21;
  sprout.scale.setScalar(0.65);
  root.add(sprout, seed);
  return root;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "sun", t: 0.39, dur: 4, from, to, fov: 26 },
    2: { act: "aim", t: 0.68, dur: 1.6, stage: 2, from, to, fov: 26.8 },
    3: { act: "shade", t: 0.77, dur: 2.4, stage: 3, from, to, fov: 24.5 },
    dizzy: { act: "dizzy", t: 0.61, dur: 9, stage: 3, from, to, fov: 25.5 },
  },
  hero: { mid: 0.53, high: 1.23, turn: 0.32 },
  turned: { mid: 0.53, high: 1.24, turn: 0.31 },
  things: { "weed-power": { make: power, from: [0.48, 0.83, 5.4], to: [0, 0.39, 0], fov: 19.7 } },
};
