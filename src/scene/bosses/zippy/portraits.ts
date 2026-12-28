/** Zippy's four boss reactions, two hero portraits and zip bag power icon. */
import type { Portraits } from "../../cast/dev/faces.ts";
import { makeBag } from "./bag.ts";

export const portraits: Portraits = {
  faces: {
    1: { act: "ready", t: 0.46, dur: 2, from: [2.2, 2.77, 8], to: [0, 2.09, 0.44], fov: 17.3 },
    2: { act: "jam", t: 0.37, dur: 1, stage: 2, x: { at: 2, z2: 0.47, jam: 1 }, from: [-2.12, 2.7, 8], to: [-0.02, 2.03, 0.47], fov: 17.7 },
    3: { act: "reopen", t: 0.41, dur: 0.83, stage: 3, x: { at: 3, z3: 0.75 }, from: [1.46, 3.56, 8.2], to: [0, 2.03, 0.41], fov: 18.3 },
    dizzy: { act: "dizzy", t: 0.79, dur: 9, from: [-1.7, 2.47, 8.12], to: [0.1, 2.01, 0.44], fov: 17.5 },
  },
  hero: { mid: 0.55, high: 1.22, turn: 0.66, t: 0.45 },
  turned: { mid: 0.56, high: 1.22, turn: -0.44, t: 0.46 },
  things: {
    "zippy-power": {
      make: () => { const bag = makeBag(); bag.frame(0.71, 0.31, 0); return bag.mesh; },
      from: [2.85, 2.63, 5.54], to: [0, 0.49, 0], fov: 18.1,
    },
  },
};
