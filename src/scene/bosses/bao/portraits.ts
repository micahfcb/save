/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Group, Mesh } from "three";
import type { Portraits } from "../../cast/dev/faces.ts";
import { buildTricks, trickSkin, trickUniforms } from "../../worlds/dimsum/tricks.ts";
import { createCloud } from "../../heroes/bao/cloud.ts";
import { CALM, createRig, type Pose } from "./rig.ts";
import { buildBao } from "./shape.ts";
import { baoSkin, baoUniforms } from "./skin.ts";
import { Matrix4 } from "three";

const at = (x: number, y: number, z: number, up: number, fov = 13) => ({ from: [x, y, z] as [number, number, number], to: [0, up, 0] as [number, number, number], fov });
/** One thing of the trick, or him in a pose, for the signs. */
const thing = (n: number, y = 0, tip = 0) => { const own = trickUniforms(); own.uBone.value[0].makeRotationX(tip).setPosition(0, y, 0); return new Mesh(buildTricks(1, n), trickSkin(own)); };
const posed = (p: Partial<Pose>, y = 0, x = 0) => { const own = baoUniforms(); createRig(own).pose(new Matrix4().makeTranslation(x, y, 0), { ...CALM, ...p }, 0.3, 0); return new Mesh(buildBao(1), baoSkin(own)); };
const both = (...all: Mesh[]) => { const g = new Group(); g.add(...all); return g as unknown as Mesh; };
const SITS = { tall: 0.94, wide: 1.04, shut: 1, happy: 1, blush: 1, open: 0.12, smile: 1, inL: 0.9, inR: 0.9, outL: 0.75, outR: 0.75, upL: 0.05, upR: 0.05, feet: 0 };
export const FLOATS: Partial<Pose> = { puff: 1, eyes: 1.18, browUp: 0.18, browTurn: -0.6, open: 0.26, mouth: 0.55, smile: 0, blush: 1, upL: 0.72, upR: 0.5, footL: 0.1, strideR: 0.12, warm: 0.5 };
export const portraits: Portraits = {
  faces: {
    "1": { ...at(1.2, 2.2, 12.4, 1.34, 14), act: "still", t: 0.6, dur: 2, x: { left: 3 } },
    "2": { ...at(1.2, 2.2, 12.4, 1.34, 15.4), act: "pant", t: 0.4, dur: 2, stage: 2, x: { left: 2 } },
    "3": { ...at(1.2, 2.2, 12.4, 2.15, 19.5), act: "float", t: 0.28, dur: 7, stage: 3, x: { left: 1 } },
    dizzy: { ...at(1.2, 2.6, 13.4, 1.35, 15), act: "dizzy", t: 1, dur: 8, stage: 3, x: { left: 0 } },
  },
  hero: { mid: 0.6, high: 1.42, turn: 0.35 }, turned: { mid: 0.6, high: 1.42, turn: 0.35 },
  things: {
    "bao-fish": { ...at(0, 8, 8.6, 0.3, 16), make: () => thing(6) }, "bao-flower": { ...at(0, 8, 8.6, 0.3, 16), make: () => thing(7) }, "bao-leaf": { ...at(0, 8, 8.6, 0.3, 16), make: () => thing(8) },
    "bao-vent1": { ...at(0, 9, 8, 0, 20), make: () => thing(0) }, "bao-vent2": { ...at(0, 9, 8, 0, 20), make: () => thing(1) }, "bao-vent3": { ...at(0, 9, 8, 0, 20), make: () => thing(2) },
    "bao-lid": { ...at(0, 4, 10, 0.42, 17), make: () => thing(9) }, "bao-brass": { ...at(0, 6.4, 9, 0.2, 18), make: () => thing(3) },
    "bao-sits": { ...at(0, 3.6, 13, 1.35, 15), make: () => both(thing(6), posed(SITS, 0.3)) }, "bao-floats": { ...at(0, 1.6, 13, 1.85, 21), make: () => posed(FLOATS) },
    "bao-cloud": { ...at(0.4, 2.4, 11, 1.25, 30), make: () => { const c = createCloud(false); c.show({ id: 0, by: 0, kind: "bao", act: "lift", pos: [0, 0, 0], vel: [0, 0, 0], heading: 0, r: 2.7, t: 0.5, dur: 1 }, 0.4); return c.mesh as Mesh; } },
  },
};
