/** Sally's face from three angles and the coiled scarf power card. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { scarf, tail } from "./model.ts";

const from: V3 = [1.64, 2.49, 8.7], to: V3 = [0, 1.10, .07];
function wrap(): Group {
  const g = new Group(), material = matte({ gloss: .24, rim: .38 });
  const cloth = scarf(true);
  for (let i = 0; i < 8; i++) {
    const a = .3 + i * Math.PI / 4;
    const mesh = new Mesh(cloth, material);
    mesh.position.set(Math.sin(a) * .497, .079 + i * .011, Math.cos(a) * .497);
    mesh.rotation.y = a + Math.PI / 2;
    mesh.scale.set(.56, .83, .41);
    g.add(mesh);
  }
  const flap = new Mesh(tail(true), material);
  flap.position.set(.32, .185, -.23);
  flap.rotation.y = -.78;
  flap.rotation.x = -.15;
  flap.scale.set(.58, .84, .63);
  g.add(flap);
  return g;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "follow", t: .64, dur: 2, from, to, fov: 18.3 },
    2: { act: "snag", t: .72, dur: 2, stage: 2, from: [-4.6, 2.35, 7.1], to, fov: 18.7 },
    3: { act: "bite", t: .29, dur: .82, stage: 3, from: [3.0, 2.4, 8.6], to, fov: 18.2 },
    dizzy: { act: "dizzy", t: .78, dur: 7, from, to, fov: 18.8 },
  },
  hero: { mid: .67, high: 1.58, turn: .39 },
  turned: { mid: .67, high: 1.58, turn: .39 },
  things: { "sally-power": { make: wrap, from: [1.75, 3.6, 5.75], to: [0, .25, .03], fov: 16.5 } },
};
