/** The bill opens on the high note; the icon shows the same stitched song rings. */
import { BoxGeometry, Mesh, RingGeometry, SphereGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";

const middle: V3 = [0, 1.57, .07];
function song() {
  const head = new SphereGeometry(1, 13, 9), wood = new BoxGeometry();
  const flat = [-Math.PI / 2, 0, 0] as const;
  const p: Piece[] = [
    { shape: new RingGeometry(.958, 1.04, 42), turn: flat, color: "#d39345", glow: .11 },
    { shape: new RingGeometry(.815, .852, 42), turn: flat, color: "#c9678f", glow: .27 },
  ];
  for (const [x, y, z, f, color] of [
    [-.51, .40, .218, 1.02, "#dd548a"], [.26, .680, -.256, 1.18, "#3eb9b0"], [.56, .306, .227, .78, "#efab66"],
  ] as const) {
    p.push({ shape: head, at: [x, y, z], size: [.162 * f, .113 * f, .063 * f], turn: [0, 0, .343], color, glow: .19 });
    p.push({ shape: wood, at: [x + .130 * f, y + .238 * f, z], size: [.043 * f, .487 * f, .068 * f], color, glow: .19 });
    p.push({ shape: wood, at: [x + .218 * f, y + .438 * f, z], size: [.185 * f, .049 * f, .063 * f],
      turn: [0, 0, -.51], color, glow: .19 });
  }
  return new Mesh(piecesOf(p), matte({ gloss: .22, rim: .62 }));
}

export const portraits: Portraits = {
  faces: {
    1: { act: "listen", t: .63, dur: 2, from: [2.48, 2.43, 8.75], to: middle, fov: 24.2 },
    2: { act: "conduct", t: .71, dur: 2.4, stage: 2, from: [-2.15, 2.64, 9.10], to: middle, fov: 25.3 },
    3: { act: "sing", t: .78, dur: 2.15, stage: 3, from: [1.92, 2.34, 8.91], to: [0, 1.63, .15], fov: 24.8 },
    dizzy: { act: "dizzy", t: 1.13, dur: 8, stage: 3, from: [1.53, 2.61, 9.14], to: middle, fov: 25.5 },
  },
  hero: { mid: .550, high: 1.56, turn: .410 },
  turned: { mid: .550, high: 1.57, turn: -.380 },
  things: { "diva-power": { make: song, from: [2.59, 2.89, 5.36], to: [0, .50, 0], fov: 24.4 } },
};
