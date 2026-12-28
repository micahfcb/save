/** Portraits of the real pen and an ink loop for his power button. */
import { CatmullRomCurve3, Mesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf, type Piece } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { INK_MINT, INK_PINK, INK_VIOLET } from "./model.ts";

const from: V3 = [1.35, 2.03, 7.05], to: V3 = [0, 1.43, 0];

function inkLoop(): Mesh {
  const drops = new SphereGeometry(1, 18, 12);
  const flick = new CatmullRomCurve3([
    new Vector3(0.51, 0.47, 0.09), new Vector3(0.78, 0.37, 0.1), new Vector3(0.96, 0.58, 0.16), new Vector3(1.05, 0.75, 0.1),
  ]);
  const p: Piece[] = [
    { shape: new TorusGeometry(0.73, 0.15, 12, 48, Math.PI * 1.87), at: [0, 1.17, 0], turn: [0.16, -0.25, -0.88], color: INK_VIOLET, glow: 0.24 },
    { shape: new TorusGeometry(0.73, 0.095, 10, 48, Math.PI * 1.85), at: [0, 1.17, 0.091], turn: [0.16, -0.25, -0.87], color: INK_MINT, glow: 0.51 },
    { shape: new TubeGeometry(flick, 22, 0.095, 8, false), color: INK_PINK, glow: 0.36 },
    { shape: drops, at: [1.07, 0.83, 0.10], size: [0.105, 0.15, 0.08], turn: [0, 0, -0.53], color: INK_PINK, glow: 0.40 },
    { shape: drops, at: [-0.23, 1.96, 0.079], size: [0.126, 0.072, 0.044], turn: [0, 0, 0.25], color: "#f2fff8", glow: 0.4 },
    { shape: drops, at: [0.72, 2.02, 0.02], size: [0.087, 0.115, 0.062], turn: [0, 0, -0.48], color: INK_PINK, glow: 0.39 },
  ];
  return new Mesh(piecesOf(p), matte({ gloss: 0.63, rim: 0.48 }));
}

export const portraits: Portraits = {
  faces: {
    1: { act: "draw", t: 0.25, dur: 5, from, to, fov: 23 },
    2: { act: "strike", t: 0.6, dur: 2.2, stage: 2, from, to, fov: 24.5 },
    3: { act: "stuck", t: 0.87, dur: 6, stage: 3, from, to, fov: 23.8 },
    dizzy: { act: "dizzy", t: 0.56, dur: 10, stage: 3, from, to, fov: 24 },
  },
  hero: { mid: 0.51, high: 1.15, turn: 0.35 },
  turned: { mid: 0.54, high: 1.12, turn: 0.24 },
  things: { "inky-power": { make: inkLoop, from: [0.75, 2.75, 8], to: [0.07, 1.2, 0], fov: 16.4 } },
};
