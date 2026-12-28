/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { share } from "../../share.ts";
import { drawFleece } from "../../worlds/blanketvalley/fleece.ts";
import { drawHeap, drawRed, heapMaterial, redMaterial } from "../../worlds/blanketvalley/pillows.ts";
import { BONE, drawHero, trickyMaterial, trickyUniforms } from "./model.ts";
import { fours } from "./poses.ts";
import { calmPose, createRig, type Pose } from "./rig.ts";

const from: V3 = [2.0, 2.9, 11], to: V3 = [0, 1.75, 0], curls = () => share("fleece curls", () => drawFleece(512)).value;
const red = (): Group => { const root = new Group(), m = redMaterial(curls()), mesh = new Mesh(drawRed(true), m); m.uniforms.uAt.value.makeRotationX(1.15).multiply(new Matrix4().makeRotationY(0.2)); mesh.frustumCulled = false; root.add(mesh); return root; };
const heap = (soft: number) => (): Group => { const root = new Group(), g = drawHeap(true), mesh = new InstancedMesh(g, heapMaterial(curls()), 1); g.setAttribute("aSoft", new InstancedBufferAttribute(new Float32Array([soft, 0]), 2)); mesh.setMatrixAt(0, new Matrix4()); mesh.frustumCulled = false; root.add(mesh); return root; };
/** The hero in a pose. */
function him(change: (o: Pose) => void): Group {
  const root = new Group(), own = trickyUniforms(), rig = createRig(own), body = new Mesh(drawHero(true, 9), trickyMaterial(own, "hero")), o = calmPose(); own.uCurls.value = curls(); own.uLook.value.z = 1 / 9; change(o); rig.pose(o, 0); rig.bones[BONE.cape].copy(rig.bones[BONE.body]).multiply(new Matrix4().makeTranslation(0, 1.16, -0.46)).multiply(new Matrix4().makeRotationX(0.6)); body.frustumCulled = false; root.add(body); return root;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "enter", t: 0.75, dur: 1, from, to, fov: 20.5, x: { caps: 0, demo: 0 } },
    2: { act: "scrape", t: 1.2, dur: 1.8, stage: 2, from: [3.4, 2.6, 10], to: [0, 1.25, 0.3], fov: 20, x: { caps: 1, way: Math.PI } },
    3: { act: "proud", t: 0.7, dur: 1.2, stage: 3, from, to, fov: 20.5, x: { caps: 2 } },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, stage: 3, from, to, fov: 20.5, x: { caps: 3 } },
  },
  hero: { mid: 0.80, high: 1.44, turn: 0.38 }, turned: { mid: 0.80, high: 1.48, turn: 0.38 },
  /** Pictures for the signs and for the power button: they go to public/pictures/ui. */
  things: {
    "tricky-red": { make: red, from: [0.8, 1.2, 6], to: [0, 0, 0], fov: 21 },
    "tricky-heap": { make: heap(1), from: [1.6, 2.6, 7], to: [0, 0.74, 0], fov: 27 },
    "tricky-flat": { make: heap(0), from: [1.6, 3.4, 7], to: [0, 0.3, 0], fov: 27 },
    "tricky-run": { make: () => him((o) => { fours(o, 0.6, 1); o.head = [0.42, 0, 0]; o.lids = [0.2, 0.2]; o.slant = 0.4; o.frown = [0.4, 0.4]; o.mouth = [0.32, 0.8, 0.8, 0]; o.tail = [0, 0.7]; }), from: [-9, 2.2, 5.6], to: [0, 1.05, 0.1], fov: 23 },
    "tricky-power": { make: () => him((o) => { fours(o, 0.6, 1); o.head = [0.36, 0, 0]; o.lids = [0.16, 0.16]; o.slant = 0.4; o.frown = [0.4, 0.4]; o.mouth = [0.32, 0.8, 0.8, 0]; o.tail = [0, 0.7]; }), from: [-6.6, 2.4, 8.2], to: [0, 1.25, 0.3], fov: 23 },
  },
};
