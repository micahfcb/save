/** Portraits of the actual captain and a badge for his three-crab power. */
import { CircleGeometry, Group, Mesh, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { jointed, matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { draw, face, J, JOINT, JOINTS } from "./model.ts";
import { bend, pose } from "./poses.ts";

const from: V3 = [-1.72, 2.63, 7.49], to: V3 = [0.13, 1.45, 0.31];
function badge(): Group {
  const root = new Group(), plate = new CircleGeometry(0.72, 42), bubble = new SphereGeometry(1, 14, 8);
  root.add(new Mesh(piecesOf([
    { shape: plate, at: [0, 0, -0.39], color: "#dfad72" },
    { shape: plate, at: [0, 0, -0.38], size: [0.91, 0.91, 1], color: "#367d84" },
    { shape: bubble, at: [0.37, 0.36, -0.27], size: [0.06, 0.052, 0.059], color: "#bde5d6", glow: .13 },
    { shape: bubble, at: [0.44, 0.46, -0.25], size: [0.042, 0.044, 0.042], color: "#bde5d6", glow: .13 },
    { shape: bubble, at: [-0.46, 0.19, -0.25], size: [0.057, 0.052, 0.044], color: "#bde5d6", glow: .13 },
    { shape: bubble, at: [-0.54, 0.28, -0.25], size: [0.041, 0.035, 0.041], color: "#bde5d6", glow: .13 },
  ]), matte({ rim: .41, gloss: .22 })));
  const shape = draw(false, false, true);
  for (const i of [-1, 1, 0]) {
    const rig = jointed(JOINTS, { rim: 0.72, gloss: 0.33 });
    const crab = new Mesh(shape, rig.material), foreground = i === 0;
    crab.scale.setScalar(foreground ? 0.245 : 0.151);
    crab.rotation.y = 0.33 + i * 0.39;
    crab.rotation.z = i * -0.08;
    crab.position.set(i * 0.41, foreground ? -0.47 : -0.04, foreground ? 0.21 : 0);
    bend(rig.bones, JOINT.map(() => [0, 0, 0]), pose("scuttle", .2, .35, 2.37 + i * .2, 1, .38, { side: 1 }), 1);
    face(false).frame(rig.bones, rig.bones[J.head], "smug", 20 + i * 3, [0.10, 0], 1);
    root.add(crab);
  }
  return root;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "pace", t: 0.38, dur: 4.0, from, to, fov: 35.6 },
    2: { act: "warn", t: 0.91, dur: 1.65, stage: 2, from: [-1.2, 2.65, 7.62], to, fov: 34.6 },
    3: { act: "found", t: 0.23, dur: 1.12, stage: 3, from, to, fov: 35.3 },
    dizzy: { act: "dizzy", t: 0.72, dur: 9, from, to: [0.27, 1.45, 0.31], fov: 38.5 },
  },
  hero: { mid: 0.53, high: 1.96, turn: 0.26 },
  turned: { mid: 0.53, high: 1.99, turn: 0.21 },
  things: { "pincer-power": { make: badge, from: [0.25, 0.54, 5.98], to: [0, 0.03, 0.04], fov: 15.5 } },
};
