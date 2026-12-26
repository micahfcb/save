/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { share } from "../../share.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import { createBoxes, type Stand } from "./boxes.ts";
import { BONE, drawBoss, drawHero, giftMaterial, giftUniforms } from "./model.ts";
import { wantSmall } from "./moves.ts";
import { createRig } from "./rig.ts";

const from: V3 = [2.1, 3.0, 9.6], to: V3 = [0, 1.6, 0], grain = () => share("paper grain", () => drawGrain(8)).value;
const box = (more: Partial<Stand> = {}): Group => { const b = createBoxes(1, "high", grain()); b.set(0, { x: 0, y: 0, z: 0, yaw: 0, look: 0, ...more }); b.show(); b.bits.mesh.visible = false; return b.root; };
/** The small fellow looks out of his box. */
const peep = (): Group => {
  const root = new Group(), own = giftUniforms(), rig = createRig(own), body = new Mesh(drawBoss(true), giftMaterial(own, "boss")), pose = wantSmall("wave", 0, 0, 0, 0); own.uGrain.value = grain(); own.uLook.value.x = 3; for (const n of [BONE.spring, BONE.ball]) rig.bones[n].makeScale(1e-4, 1e-4, 1e-4);
  pose.gaze = [0, 0]; rig.pose(pose); body.scale.setScalar(0.62); body.position.set(0, 1.3, 0); body.frustumCulled = false; root.add(box({ lid: 0.78, open: 0.3 }), body); return root;
};
/** The ribbon that ties the bad guys up. */
const bow = (): Group => { const root = new Group(), own = giftUniforms(), body = new Mesh(drawHero(true), giftMaterial(own, "hero")); own.uGrain.value = grain(); own.uBone.value.forEach((m, i) => (i === BONE.tie ? m.identity() : m.makeScale(1e-4, 1e-4, 1e-4))); body.frustumCulled = false; root.add(body); return root; };
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.6, dur: 9, from, to, fov: 20.5, x: { left: 3 } },
    2: { act: "found", t: 1.35, dur: 1.5, from, to, fov: 20.5, x: { left: 2, demo: 1 } },
    3: { act: "bored", t: 0.62, dur: 1, from, to, fov: 20.5, x: { left: 1 } },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to, fov: 22, x: { left: 0 } },
  },
  hero: { mid: 0.53, high: 1.28, turn: 0.42 }, turned: { mid: 0.53, high: 1.36, turn: 0.42 },
  things: {
    "gift-box": { make: () => box(), from: [2.6, 3.4, 8], to: [0, 1.12, 0], fov: 21 },
    "gift-peep": { make: peep, from: [1.6, 3.4, 8], to: [0, 1.6, 0], fov: 25 },
    "gift-power": { make: () => box({ tip: -0.16, open: 0.42, lid: 0.12 }), from: [2.6, 3.4, 8], to: [0, 1.35, 0], fov: 25 },
    "gift-bow": { make: bow, from: [0.6, 2.2, 6], to: [0, 0.74, 0], fov: 14 },
  },
};
