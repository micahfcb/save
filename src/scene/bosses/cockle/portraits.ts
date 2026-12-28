/** Cockle's game portraits and the charging sheep power card. */
import { BoxGeometry, Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { sheep } from "./model.ts";

const from: V3 = [2.14, 2.23, 8.8], to: V3 = [0, 1.31, -.12];
function charge(): Group {
  const group = new Group(), mesh = new Mesh(sheep(true), matte({ gloss: .32, rim: .42 }));
  mesh.rotation.x = .11;
  group.add(mesh);
  const box = new BoxGeometry();
  group.add(new Mesh(piecesOf([
    { shape: box, at: [-.23, .35, -.64], size: [.055, .036, .48], turn: [.14, -.16, 0], color: "#d98c46", glow: .06 },
    { shape: box, at: [.12, .24, -.73], size: [.052, .039, .39], turn: [.12, .16, 0], color: "#e9aa64", glow: .06 },
    { shape: box, at: [-.12, .10, -.67], size: [.048, .051, .26], turn: [.22, -.26, 0], color: "#f2d491", glow: .06 },
  ]), matte({ gloss: .14 })));
  return group;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "herd", t: .68, dur: 2, from, to, fov: 21 },
    2: { act: "crow", t: .51, dur: 1.28, stage: 2, from, to, fov: 21.5 },
    3: { act: "strut", t: .65, dur: 2, stage: 3, from: [-2.90, 2.03, 8.57], to, fov: 22 },
    dizzy: { act: "dizzy", t: .81, dur: 9, from, to, fov: 22.5 },
  },
  hero: { mid: .62, high: 1.58, turn: .46 },
  turned: { mid: .62, high: 1.58, turn: .46 },
  things: { "cockle-power": { make: charge, from: [3.15, 1.52, 4.1], to: [0, .43, -.125], fov: 17.5 } },
};
