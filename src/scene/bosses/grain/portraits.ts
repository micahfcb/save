/** Interface cameras for the wrestler, the gold team mark and the flying rice clump. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { clump } from "./model.ts";

const from: V3 = [1.6, 2.68, 8.55], to: V3 = [0, 1.22, .05];
export const portraits: Portraits = {
  faces: {
    1: { act: "gather", t: .58, dur: 2, from, to: [-.12, 1.22, .05], fov: 20 },
    2: { act: "fold", t: .47, dur: 1.5, stage: 2, from, to: [-.12, 1.22, .05], fov: 19.9 },
    3: { act: "tuck", t: .68, dur: 1.9, stage: 3, from: [-1.82, 2.39, 8.75], to, fov: 19.2 },
    dizzy: { act: "dizzy", t: 1.21, dur: 8, stage: 3, from, to: [.11, 1.22, .05], fov: 20.8 },
  },
  hero: { mid: .56, high: 1.28, turn: .37 }, turned: { mid: .56, high: 1.31, turn: -.46 },
  things: {
    "grain-power": {
      make: () => {
        const group = new Group(), glaze = matte({ gloss: .31, rim: .48 });
        const rice = new Mesh(clump(true), glaze);
        rice.rotation.set(.15, -.25, -.26);
        group.add(rice);
        for (const [x, y, z, scale] of [[.62, .14, -.21, .32], [-.57, .27, -.14, .25]]) {
          const chip = new Mesh(clump(false), glaze);
          chip.position.set(x, y, z); chip.scale.setScalar(scale); chip.rotation.z = y * 2.7; group.add(chip);
        }
        return group;
      },
      from: [1.7, 2.3, 4.45], to: [.08, .34, 0], fov: 19.5,
    },
  },
};
