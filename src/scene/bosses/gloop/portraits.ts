/** Three eyes stay legible on the cards, even when the gel stretches. */
import { Group, Mesh } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { matte } from "../../bricks/pieces.ts";
import { glob } from "./model.ts";

function power() {
  const out = new Group(), gloss = matte({ rim: .67, gloss: .34 });
  for (const [x, y, z, radius, twist] of [[0, .724, .019, .965, .34],
    [-.591, .365, .210, .249, -.78], [.438, 1.305, -.199, .228, 1.08], [.645, .527, .141, .185, .72]]) {
    const spot = new Mesh(glob(true), gloss);
    spot.position.set(x, y, z);
    spot.scale.setScalar(radius);
    spot.rotation.set(.19, twist, x * .76);
    out.add(spot);
  }
  return out;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "mix", t: .63, dur: 2, from: [1.31, 2.11, 7.72], to: [-.01, 1.24, .097], fov: 24.3 },
    2: { act: "pour", t: .52, dur: 1.38, stage: 2, from: [-1.26, 2.17, 7.93], to: [-.02, 1.23, .117], fov: 24.1 },
    3: { act: "reveal", t: .65, dur: 1.52, stage: 3, from: [1.0, 2.13, 8.15], to: [-.01, 1.30, .09], fov: 25.2 },
    dizzy: { act: "dizzy", t: 1.53, dur: 8, stage: 3, from: [1.34, 2.27, 8.19], to: [.02, 1.24, .10], fov: 24.5 },
  },
  hero: { mid: .525, high: 1.57, turn: .414 },
  turned: { mid: .542, high: 1.58, turn: -.195, t: .67 },
  things: { "gloop-power": { make: power, from: [2.22, 2.41, 4.53], to: [.003, .777, .022], fov: 23.2 } },
};
