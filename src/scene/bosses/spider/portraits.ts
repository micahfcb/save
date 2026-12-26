import { InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, type BufferGeometry } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import { Sewing } from "../../worlds/felt/shape.ts";
import { arrow, truck } from "../../worlds/bedroom/remote.ts";
import { moving } from "../../worlds/bedroom/stuff.ts";
import { bedLeg, MILK, put } from "../../worlds/bedroom/things.ts";
import { want } from "./moves.ts";
import { netPicture } from "./net.ts";
import { plastic, spiderUniforms } from "./plastic.ts";
import { createRig } from "./rig.ts";
import { buildSpider, HIGH } from "./shape.ts";

const one = (g: BufferGeometry, light = 1.1) => { g.setAttribute("aMove", new InstancedBufferAttribute(new Float32Array([light, 0]), 2)); const m = new InstancedMesh(g, moving(drawGrain(4)), 1); m.setMatrixAt(0, new Matrix4()); return m; };
/** He lies on his back, `springs` of four still inside. */
function onBack(springs: number) {
  const own = spiderUniforms(), rig = createRig(own), at = new Matrix4().makeTranslation(0, HIGH, 0).multiply(new Matrix4().makeRotationZ(Math.PI)).multiply(new Matrix4().makeTranslation(0, -HIGH, 0)), m = new Mesh(buildSpider(true), plastic(own)); Object.assign(rig.now, want({ act: "back", t: 0.2, dur: 6, x: {} } as never, 0.2, false));
  for (let i = 0; i < 40; i++) rig.frame(1 / 60, at, 1, 1 + i / 60, 0.6, springs, 1); m.matrixAutoUpdate = false; m.matrix.copy(at); m.frustumCulled = false; return m;
}
/** An arrow of the remote control as it lies on the floor, seen by the hero. Up when it is not turned. */
const pad = (turn: number) => ({ make: () => { const m = one(arrow(1)); m.rotation.y = turn; return m; }, from: [0, 10, 9] as V3, to: [0, 0.1, 0] as V3, fov: 16 });
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.5, from: [4, 5.6, 21], to: [0, 1.75, 0.6], fov: 15.5 },
    2: { act: "puzzled", t: 0.3, dur: 2.8, stage: 2, x: { left: 3 }, from: [3, 5.6, 21], to: [0, 1.8, 0.6], fov: 15.5 },
    3: { act: "hiccup", t: 0.7, dur: 0.9, stage: 3, x: { left: 2 }, from: [2, 6, 21], to: [0, 1.35, 0.8], fov: 17 },
    dizzy: { act: "dizzy", t: 1, dur: 7, stage: 3, x: { left: 0 }, from: [2, 6, 21], to: [0, 1.35, 0.8], fov: 17 },
  },
  hero: { mid: 0.59, high: 1.34, turn: 0.16 }, turned: { mid: 0.59, high: 1.36, turn: 0.16 },
  things: {
    "spider-net": { make: netPicture, from: [2, 2.4, 12], to: [0, 0.5, 0], fov: 12 },
    "spider-arrow": pad(0), "spider-arrow-down": pad(Math.PI), "spider-arrow-left": pad(Math.PI / 2), "spider-arrow-right": pad(-Math.PI / 2),
    "spider-truck": { make: () => one(truck(1)), from: [-9, 5, -3], to: [0, 1.6, 0], fov: 25 },
    "spider-back": { make: () => onBack(3), from: [2, 6, 21], to: [0, 1.7, 0.2], fov: 15 },
    "spider-leg": { make: () => { const on = new Sewing(); on.place(put(0, 0, 0)); bedLeg(on, 7, 1.5, 28); on.lathe([[1.24, 7], [0, 7]], 28, { is: 0, dye: MILK }); return one(on.done()); }, from: [0, 6, 24], to: [0, 3.4, 0], fov: 18 },
  },
};
