/** Cameras for the clay figure, its playable forms, and the upside-down capture pot. */
import { Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { pot } from "./model.ts";

const from: V3 = [2.5, 3.55, 9.4], to: V3 = [.035, 1.46, .05];
export const portraits: Portraits = {
  faces: {
    1: { act: "shape", t: 0.62, dur: 2, from, to, fov: 19.55, x: { tall: .73, belly: .32, handles: .42 } },
    2: { act: "pinch", t: 0.56, dur: 1.6, stage: 2, from: [-1.5, 3.05, 9.4], to: [-.11, 1.42, .08], fov: 21.0, x: { tall: .42, belly: .84, handles: .46 } },
    3: { act: "match", t: 0.47, dur: 1, stage: 3, from, to: [-.11, 1.55, .05], fov: 21.3, x: { tall: .64, belly: .72, handles: .92 } },
    dizzy: { act: "dizzy", t: 1.2, dur: 8, stage: 3, from: [-1.9, 2.75, 9.6], to: [.16, 1.39, .05], fov: 19.4, x: { tall: .36, belly: .75, handles: .77 } },
  },
  hero: { mid: 0.55, high: 1.31, turn: 0.35 }, turned: { mid: 0.55, high: 1.35, turn: -0.45 },
  things: {
    "vase-power": {
      make: () => {
        const jar = new Mesh(pot(), matte({ gloss: .56, rim: .49 }));
        jar.rotation.set(-.22, .16, -.26);
        jar.position.y = .15;
        return jar;
      },
      from: [2.3, .08, 6.9], to: [0, .8, 0], fov: 22,
    },
  },
};
