/** Four stages of the squeeze toy, a team pennant and a raft of little rubber ducks. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { duckling } from "./model.ts";

const to: V3 = [0, 1.36, 0];
export const portraits: Portraits = {
  faces: {
    1: { act: "walk", t: .53, dur: 2, from: [2.32, 2.65, 8.7], to, fov: 21.5 },
    2: { act: "strike", t: .85, dur: 2, stage: 2, from: [-2.25, 2.58, 8.66], to, fov: 21.5 },
    3: { act: "stuck", t: .59, dur: 2.05, stage: 3, from: [2.86, 2.31, 8.25], to: [-.088, .86, 0], fov: 22.6 },
    dizzy: { act: "dizzy", t: 1.09, dur: 8, stage: 3, from: [2.53, 2.26, 8.28], to: [.084, .75, 0], fov: 22.3 },
  },
  hero: { mid: .57, high: 1.39, turn: .57 }, turned: { mid: .57, high: 1.37, turn: -.48 },
  things: {
    "admiral-power": {
      make: () => {
        const fleet = new Group();
        const enamel = matte({ gloss: .58, rim: .54 });
        const duck = new Mesh(duckling(true), enamel);
        duck.position.set(-.04, .08, .31);
        duck.rotation.y = .37; duck.rotation.z = -.095; fleet.add(duck);
        for (const [x, z, scale, turn] of [[-.76,.10,.48,-.11], [.71,-.50,.55,.58]]) {
          const mate = new Mesh(duckling(false), enamel);
          mate.position.set(x, .10, z); mate.scale.setScalar(scale);
          mate.rotation.y = turn; fleet.add(mate);
        }
        return fleet;
      },
      from: [1.98, 2.1, 4.55], to: [.105, .47, .04], fov: 25,
    },
  },
};
