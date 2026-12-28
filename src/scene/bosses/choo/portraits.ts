/** Studio views of the real wooden engine, plus the little pickup train on the button. */
import { BoxGeometry, CircleGeometry, Group, Mesh, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { jointed, matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BRASS, draw, face, J, JOINT, JOINTS } from "./model.ts";
import { bend, pose } from "./poses.ts";
import { drawWagon, drawWagonWheel, WAGON_H, WAGON_WHEEL, WHEEL_OFFSETS } from "./wagon.ts";

const from: V3 = [3.03, 2.57, 5.12], to: V3 = [0, 1.005, 0.02];

function button(): Group {
  const g = new Group(), train = new Group(), flat = matte({ rim: 0.45, gloss: 0.23 });
  const rig = jointed(JOINTS, { rim: 0.61, gloss: 0.25 });
  const engine = new Mesh(draw(true), rig.material);
  engine.scale.setScalar(0.43);
  bend(rig.bones, JOINT.map(() => [0, 0, 0]), pose("run", 0.42, 0.39, 1, 0.62, 0.42), 1);
  face(true).frame(rig.bones, rig.bones[J.head], "glad", 17, [0, 0.1], 1);
  train.add(engine);
  const bed = drawWagon(), wheel = drawWagonWheel(true);
  for (const z of [-0.77, -1.51]) {
    const wagon = new Mesh(bed, flat);
    wagon.scale.setScalar(0.88);
    wagon.position.set(0, WAGON_H * 0.88, z);
    train.add(wagon);
    for (const [x, off] of WHEEL_OFFSETS) {
      const w = new Mesh(wheel, flat);
      w.scale.setScalar(0.88);
      w.position.set(x * 0.88, WAGON_WHEEL * 0.88, z + off * 0.88);
      train.add(w);
    }
  }
  const track = new Group(), rail = new BoxGeometry(0.044, 0.045, 2.8), railTie = new BoxGeometry(1.05, 0.066, 0.116);
  const rays = new SphereGeometry(1, 14, 10);
  track.add(new Mesh(piecesOf([
    { shape: rail, at: [-0.30, 0.006, -0.48], color: BRASS },
    { shape: rail, at: [0.30, 0.006, -0.48], color: BRASS },
    ...Array.from({ length: 10 }, (_, i) => ({ shape: railTie, at: [0, -0.024, 0.75 - i * 0.27] as V3, color: "#8f5746" })),
    { shape: rays, at: [0, 0.98, 0.31], size: [0.097, 0.100, 0.103], color: "#fff3d6", glow: 0.10 },
    { shape: rays, at: [0, 1.10, 0.23], size: [0.133, 0.115, 0.122], color: "#fff3d6", glow: 0.10 },
    { shape: rays, at: [-0.04, 1.23, 0.10], size: [0.164, 0.123, 0.139], color: "#fff3d6", glow: 0.10 },
  ]), flat));
  train.add(track);
  train.rotation.y = 0.95;
  train.rotation.x = 0.13;
  train.scale.setScalar(0.60);
  train.position.set(0.23, -0.38, 0.27);
  const disc = new CircleGeometry(0.80, 43);
  g.add(new Mesh(piecesOf([
    { shape: disc, at: [0, 0, -1.0], color: "#d4a761" },
    { shape: disc, at: [0, 0, -0.99], size: [0.93, 0.93, 1], color: "#244f57" },
  ]), flat), train);
  return g;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "run", t: 0.54, dur: 6, from, to, fov: 29.7, x: { rail: 1.87, speed: 4.3 } },
    2: { act: "steam", t: 1.0, dur: 1.48, stage: 2, from: [2.59, 2.32, 5.27], to, fov: 29.5, x: { rail: 3.68, speed: 0 } },
    3: { act: "pillow", t: 0.36, dur: 1.16, stage: 3, from, to, fov: 30.2, x: { rail: .36, speed: 0, sink: .80 } },
    dizzy: { act: "dizzy", t: 0.65, dur: 9, from, to, fov: 30.2, x: { rail: 2.95, speed: 0 } },
  },
  hero: { mid: 0.55, high: 1.51, turn: 0.57 },
  turned: { mid: 0.55, high: 1.45, turn: 0.45 },
  things: { "choo-power": { make: button, from: [0.1, 0.26, 6.8], to: [0, 0.002, 0], fov: 15.1 } },
};
