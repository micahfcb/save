/** The seal's stage expressions and a painted three-ball fan. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { juggle } from "./model.ts";

const to: V3 = [0, 1.16, .12];
function power() {
  const group = new Group(), material = matte({ gloss: .19, rim: .53 });
  for (const [x, y, z, k, a] of [[-.56, .605, .218, .60, .77], [.499, .690, .148, .68, -1.14], [.012, 1.321, -.219, .770, 1.59]]) {
    const ball = new Mesh(juggle(true), material);
    ball.position.set(x, y, z);
    ball.rotation.set(x * .65 - .28, a, x * .81);
    ball.scale.setScalar(k);
    group.add(ball);
  }
  return group;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "roll", t: .745, dur: 2, from: [1.60, 2.13, 7.20], to, fov: 22.9 },
    2: { act: "wobble", t: .67, dur: 1.8, stage: 2, from: [-1.46, 2.29, 7.42], to, fov: 24.5 },
    3: { act: "bouquet", t: .71, dur: 1.63, stage: 3, from: [1.52, 2.26, 7.41], to, fov: 25.0 },
    dizzy: { act: "dizzy", t: 1.45, dur: 7, stage: 3, from: [1.61, 2.32, 7.30], to, fov: 24.6 },
  },
  hero: { mid: .515, high: 1.48, turn: .410 },
  turned: { mid: .513, high: 1.50, turn: -.390 },
  things: { "balance-power": { make: power, from: [1.82, 2.26, 4.39], to: [0, 1.014, .01], fov: 26.5 } },
};
