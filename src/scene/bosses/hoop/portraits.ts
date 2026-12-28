import { Matrix4, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BLUE, GOLD, LARGE, ORANGE, createBalls } from "../../worlds/court/balls.ts";
import { BENT, CALM, createRig, type Pose } from "./rig.ts";
import { buildHoop } from "./shape.ts";
import { hoopSkin, hoopUniforms } from "./skin.ts";

const at = (x: number, y: number, z: number, up: number, fov = 15) => ({ from: [x, y, z] as [number, number, number], to: [0.03, up, 0.4] as [number, number, number], fov });
const ball = (kind: number, r = 0.47, many: V3[] = [[0, 0, 0]]) => { const b = createBalls(many.length, false); many.forEach((p, i) => { b.show(i, p, r, kind, 0.3); }); b.done(); return b.mesh as unknown as Mesh; };
/** He alone in one pose, for the signs. */
const posed = (p: Partial<Pose>) => { const own = hoopUniforms(); createRig(own).pose(new Matrix4(), { ...CALM, ...BENT, ...p }, 0.4, 0); const m = new Mesh(buildHoop(1), hoopSkin(own)); m.frustumCulled = false; return m; };
/** How he is seen beside his marks: ../../cast/dev/faces.ts. */
export const portraits: Portraits = {
  faces: {
    "1": { ...at(3.2, 4.8, 15, 4.09, 20.5), act: "proud", t: 0.5, dur: 1, x: { left: 4 } },
    "2": { ...at(3.2, 4.8, 15, 4.09, 20.5), act: "laugh", t: 0.4, dur: 1.2, stage: 2, x: { left: 3 } },
    "3": { ...at(3, 4.8, 15, 4.13, 20.5), act: "cross", t: 1.1, dur: 1.5, stage: 3, x: { left: 1 } },
    dizzy: { ...at(2.4, 4.2, 15, 3.12, 21.5), act: "dizzy", t: 1, dur: 8, stage: 3, x: { left: 0 } },
  },
  hero: { mid: 0.74, high: 1.19, turn: 0.35 }, turned: { mid: 0.74, high: 1.19, turn: 0.35 },
  things: {
    "hoop-ball": { from: [0, 2.4, 6], to: [0, 0.47, 0], fov: 10.5, make: () => ball(BLUE) },
    "hoop-gold": { from: [0, 2.4, 6], to: [0, 0.47, 0], fov: 10.5, make: () => ball(GOLD) },
    "hoop-big": { from: [0, 4, 12], to: [0, LARGE, 0], fov: 11.5, make: () => ball(ORANGE, LARGE) },
    "hoop-bent": { from: [1.6, 4.4, 15], to: [0, 2.82, 0.4], fov: 24.6, make: () => posed({ tongue: 0.9, open: 0.4, smile: 0.1, lid: 0.1, browTurn: -0.35, gy: -0.3, lx: 1.7, ly: 1.1, lz: -0.3, rx: -1.7, ry: 1.1, rz: -0.3, call: 1 }) },
    "hoop-hand": { from: [1.6, 4.4, 15], to: [0, 2.82, 0.4], fov: 24.6, make: () => posed({ lx: 0.12, ly: 2, lz: 2.6, palm: 1.9, open: 0.2, smile: 0.9, slant: 0.6, lid: 0.2, browTurn: 0.35, rx: -1.7, ry: 1.1, rz: -0.3 }) },
  },
};
