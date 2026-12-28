/** How the Block Boss is seen on his pictures for the interface: see scene/cast/dev/faces.ts. The game never loads this file. */
import { Group, Matrix4, Mesh, type ShaderMaterial } from "three";
import type { V3 } from "../../../contract.ts";
import { BLOCK } from "../../../sim/bosses/tower.ts";
import { createStacks } from "../../worlds/blocks/stacks.ts";
import { wood } from "../../worlds/blocks/wood.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { FACE, faceUniforms, show } from "./face.ts";
import { draw, J, joints } from "./model.ts";
import { bend, want } from "./poses.ts";
import { createWall } from "./wall.ts";

const near = { from: [-2.6, 3.3, 11] as V3, to: [0, 1.62, 0] as V3, fov: 17 };
/** The three pieces of him are taken by the same camera, so laid over each other they are a whole tower. */
const PIECES = { from: [-4.6, 4.4, 14] as V3, to: [0, 1.92, 0] as V3, fov: 17.6 };
/** A tower of two blocks: the lower one in the picture is loose and sticks out to the left of the picture. */
function tower(shown: { head?: boolean; low?: boolean; gold?: boolean }, act = "still"): Group {
  const own = faceUniforms(), bones = joints(), g = new Group(), head = new Matrix4(), foot = new Matrix4(), hide = (from: number, to: number) => { for (let i = from; i <= to; i++) bones[i].makeScale(0, 0, 0); };
  const mesh = new Mesh(draw(true), wood({ bones, face: { code: FACE, uniforms: own }, feel: true, rim: 0.5 })), pose = want(act, 0.5, 0.5, 0, 0, 0.3, 1, 1); (mesh.material as ShaderMaterial).uniforms.uFeel.value = 0.5; mesh.frustumCulled = false; show(own, pose);
  head.makeTranslation(0, BLOCK.high * 2, 0); foot.makeTranslation(0, 0, 0.42); bend(bones, pose, head, foot); bones[J.cape].makeScale(0, 0, 0);
  if (!shown.head) { hide(J.head, J.armR); hide(J.browL, J.browR); } if (!shown.low) hide(J.legL, J.legR); hide(0, 8);
  if (shown.low) bones[J.block].makeTranslation(0, BLOCK.high / 2, 0);
  if (shown.gold) bones[J.loose].makeRotationY(-Math.PI / 2).setPosition(-0.5, BLOCK.high * 1.5, 0);
  g.add(mesh); return g;
}
/** His head alone, on his feet. */
function alone(act: string): Group {
  const own = faceUniforms(), bones = joints(), g = new Group(), mesh = new Mesh(draw(true), wood({ bones, face: { code: FACE, uniforms: own }, rim: 0.5 })), pose = want(act, 0.4, 0.4, 0, 0, 0.3, 1, 3); mesh.frustumCulled = false; show(own, pose);
  bend(bones, pose, new Matrix4().makeTranslation(0, 0.12, 0), new Matrix4()); for (let i = 0; i < 9; i++) bones[i].makeScale(0, 0, 0); bones[J.cape].makeScale(0, 0, 0); g.add(mesh); return g;
}
function stack(): Group {
  const s = createStacks(), g = new Group(); s.show({ boss: null, idea: { x: {}, parts: [{ id: "stack", act: "stand", pos: [0, 0, 0], heading: 0, t: 0, dur: 0 }] } } as never); g.add(s.mesh); return g;
}
function wall(): Group {
  const s = createWall(), g = new Group(); s.show({ act: "wall", t: 1, dur: 1, pos: [0, 0, 0], heading: Math.PI, vel: [0, 0, 0], id: 1 } as never); g.add(s.mesh); return g;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "still", t: 0.7, ...near, to: [0.05, 2.62, 0], from: [-2.6, 4.2, 11], x: { left: 2, next: 2 }, fov: 16.6 },
    2: { act: "tip", t: 0.02, stage: 2, dur: 9, ...near, to: [0.05, 1.72, 0], x: { left: 1, next: 1 }, fov: 16.6 },
    3: { act: "bare", t: 0.36, stage: 3, dur: 9, ...near, from: [-2.2, 2.6, 11], to: [0.02, 1.08, 0], x: { left: 0, next: 0 }, fov: 15.4 },
    dizzy: { act: "dizzy", t: 1.1, dur: 9, ...near, from: [-1.8, 2.4, 11], to: [0.05, 1.06, 0], x: { left: 0, next: 0 }, fov: 15.4 },
  },
  hero: { mid: 0.56, high: 1.3, turn: 0.36 }, turned: { mid: 0.56, high: 1.3, turn: 0.36, t: 0.6 },
  things: {
    "tower-top": { ...PIECES, make: () => tower({ head: true }) },
    "tower-gold": { ...PIECES, make: () => tower({ gold: true }) },
    "tower-low": { ...PIECES, make: () => tower({ low: true }) },
    "tower-head": { from: [-1.8, 2.4, 11], to: [0, 0.98, 0], fov: 14.6, make: () => alone("bare") },
    "tower-stack": { from: [2.6, 3.4, 9], to: [0, 1.04, 0], fov: 15.5, make: stack },
    "tower-power": { from: [2.2, 3.4, 12], to: [0, 1.6, 0], fov: 19.5, make: wall },
  },
};
