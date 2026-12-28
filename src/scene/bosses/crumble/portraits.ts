/** Interface pictures of the twins together, yawning, twisting apart and dizzy. */
import { CircleGeometry, Group, Mesh, Shape, ShapeGeometry } from "three";
import type { Boss, V3 } from "../../../contract.ts";
import { matte, piecesOf } from "../../bricks/pieces.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { clapWafer } from "./clap.ts";
import { WAFER_X } from "./model.ts";

const from: V3 = [1.25, 2.58, 7.75], to: V3 = [0, 1.55, 0.31];
function halves(split: number, turn: number): NonNullable<Boss["parts"]> {
  return [
    { id: "brace", pos: [-4.25, 0, -1.85], heading: 0, act: "hidden", t: 0, dur: 0 },
    { id: "twist", pos: [4.25, 0, -1.85], heading: 0, act: "hidden", t: 0, dur: 0 },
    { id: "finish", pos: [3.48, 0, 1.15], heading: 0, act: "hidden", t: 0, dur: 0 },
    { id: "wafer-left", pos: [-WAFER_X - split, 0, 0], heading: Math.PI, act: split ? "split" : "joined", t: 0, dur: 0 },
    { id: "wafer-right", pos: [WAFER_X + split, 0, 0], heading: Math.PI + turn, act: split ? "split" : "turn", t: 0, dur: 0 },
  ];
}

function icon(): Group {
  const root = new Group(), cookie = matte({ rim: 0.44, gloss: 0.24 });
  const plate = new CircleGeometry(0.66, 42);
  const bolt = new Shape();
  for (let i = 0; i < 16; i++) {
    const a = Math.PI / 2 + Math.PI * i / 8, r = i % 2 ? 0.18 : 0.37, x = r * Math.cos(a), y = r * Math.sin(a);
    if (i === 0) bolt.moveTo(x, y); else bolt.lineTo(x, y);
  }
  bolt.closePath();
  const backdrop = new Mesh(piecesOf([
    { shape: plate, color: "#d09153", at: [0, 0, -0.16] },
    { shape: plate, color: "#693954", at: [0, 0, -0.151], size: [0.91, 0.91, 1] },
    { shape: new ShapeGeometry(bolt), color: "#ffe78e", glow: 0.31, at: [0, 0, 0.12] },
  ]), matte({ rim: 0.3, gloss: 0.3 }));
  root.add(backdrop);
  for (const s of [-1, 1] as const) {
    const wafer = new Mesh(clapWafer(true, s), cookie);
    wafer.scale.setScalar(0.286);
    wafer.rotation.set(0.16, -s * 0.84, -s * 0.19);
    wafer.position.set(s * 0.305, 0.006, 0.14);
    root.add(wafer);
  }
  return root;
}

export const portraits: Portraits = {
  faces: {
    1: { act: "idle", t: 0.41, dur: 1.5, from, to, fov: 27.6, parts: halves(0, 0) },
    2: { act: "yawn", t: 0.50, dur: 0.93, stage: 2, from, to, fov: 27.7, parts: halves(0, 0) },
    3: { act: "split", t: 0.46, dur: 1.16, stage: 3, from: [0.5, 2.7, 8.8], to, fov: 32, x: { split: 0.76, turn: 0.52 }, parts: halves(0.76, 0.38) },
    dizzy: { act: "dizzy", t: 0.61, dur: 9, from, to, fov: 27.7, parts: halves(0.23, -0.10), x: { split: 0.23 } },
  },
  hero: { mid: 0.54, high: 1.24, turn: 0.34 },
  turned: { mid: 0.54, high: 1.24, turn: 0.25 },
  things: { "crumble-power": { make: icon, from: [0.08, 0.22, 4.9], to: [0, 0, 0], fov: 19.6 } },
};
