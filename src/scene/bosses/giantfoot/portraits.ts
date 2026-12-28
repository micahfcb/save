/** The laced twins and the cloud-stomping hero power. */
import { Group, Mesh, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { boot } from "./model.ts";

const from: V3 = [.94, 2.91, 8.98], to: V3 = [0, 1.10, .17];
function stomp(): Group {
  const group = new Group(), paper = matte({ gloss: .28, rim: .48 });
  const foot = new Mesh(boot(true), paper);
  foot.rotation.set(-.16, -.17, -.15);
  foot.position.y = .268;
  const cloud = new SphereGeometry(1, 12, 8);
  group.add(foot, new Mesh(piecesOf([
    { shape: cloud, at: [-.53, .129, .081], size: [.42, .12, .39], color: "#d9e4ee" },
    { shape: cloud, at: [.08, .110, -.015], size: [.75, .109, .63], color: "#83a8c7" },
    { shape: cloud, at: [.58, .135, .30], size: [.36, .146, .37], color: "#f2eadd" },
    { shape: cloud, at: [.68, .088, -.28], size: [.27, .12, .26], color: "#c8d4eb" },
  ]), matte({ gloss: .10, rim: .34 })));
  return group;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "enter", t: .49, dur: 2, from, to, fov: 21.7 },
    2: { act: "stomp", t: .43, dur: 1.6, stage: 2, from: [-4.11, 2.82, 8.04], to: [0, .92, .17], fov: 22.8 },
    3: { act: "tied", t: .72, dur: 2, stage: 3, from: [3.03, 2.62, 8.18], to, fov: 22.4 },
    dizzy: { act: "dizzy", t: .77, dur: 7, from, to, fov: 23.2 },
  },
  hero: { mid: .55, high: 1.74, turn: .36 },
  turned: { mid: .56, high: 1.76, turn: .38 },
  things: { "giantfoot-power": { make: stomp, from: [3.22, 2.6, 6.66], to: [.05, 1.13, .15], fov: 23.4 } },
};
