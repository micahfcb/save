/** The opening two portraits show the paper wolf. The last two show the mouse he reveals. */
import { CircleGeometry, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawShadow } from "./model.ts";

const from: V3 = [1.77, 2.65, 7.35], to: V3 = [0, 1.64, 0.22];
const mouseFrom: V3 = [1.25, 1.96, 5.95], mouseTo: V3 = [0, 1.00, 0.11];

function beam(): Mesh {
  const moon = new CircleGeometry(0.68, 40);
  return new Mesh(piecesOf([
    { shape: moon, at: [0, 0.10, 0.0], size: [1.02, 0.98, 1], color: "#896497" },
    { shape: moon, at: [0, 0.10, 0.009], size: [0.90, 0.87, 1], color: "#f3ca80", glow: 0.08 },
    { shape: drawShadow(true), at: [-0.021, -0.46, 0.04], size: [1.10, 1.227, 1], color: "#3f2955" },
    { shape: drawShadow(false), at: [0.19, -0.51, 0.06], size: [0.315, 0.315, 1], color: "#826079" },
  ]), matte({ rim: 0.21, gloss: 0.22 }));
}

export const portraits: Portraits = {
  faces: {
    1: { act: "prowl", t: 0.46, dur: 5, x: { mask: 1 }, from, to, fov: 25.7 },
    2: { act: "warn", t: 0.66, dur: 1.6, stage: 2, x: { mask: 1 }, from, to, fov: 25.8 },
    3: { act: "flee", t: 0.54, dur: 1.35, stage: 3, x: { mask: 0 }, from: mouseFrom, to: mouseTo, fov: 24.5 },
    dizzy: { act: "dizzy", t: 0.56, dur: 9, stage: 3, x: { mask: 0 }, from: mouseFrom, to: mouseTo, fov: 25 },
  },
  hero: { mid: 0.53, high: 1.18, turn: 0.44 },
  turned: { mid: 0.54, high: 1.20, turn: 0.36 },
  things: { "wolfie-power": { make: beam, from: [0.21, 0.36, 4.95], to: [0, 0.1, 0], fov: 19.7 } },
};
