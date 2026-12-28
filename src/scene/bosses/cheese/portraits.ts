/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { share } from "../../share.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import { ballMaterial, shapeBall } from "../../worlds/snowbowl/ball.ts";
import { createCrew } from "./crew.ts";
import { BONE, cheeseMaterial, cheeseUniforms, drawHero } from "./model.ts";
import { calmPose, createRig, type Pose } from "./rig.ts";

const from: V3 = [1.5, 2.8, 11], to: V3 = [0, 1.75, 0], grain = () => share("paper grain", () => drawGrain(8)).value;
const football = (): Group => { const root = new Group(), m = ballMaterial(grain()), ball = new Mesh(shapeBall(true), m); m.uniforms.uAt.value.makeRotationZ(0.45).multiply(m.uniforms.uAt.value.clone().makeRotationX(0.75)); ball.frustumCulled = false; root.add(ball); return root; };
const biscuit = (): Group => { const c = createCrew("high", grain()); c.set(0, [0, 0, 0, 0], [0.9, 0.7, 0.1, 1], [1.2, 0, 0, 0]); for (const i of [1, 2]) c.set(i, [0, -30, 0, 0], [0, 0, 0, 1e-4], [0, 0, 0, 0]); c.root.children[1].visible = false; return c.root; };
/** The hero in a pose. */
function him(change: (o: Pose) => void): Group {
  const root = new Group(), own = cheeseUniforms(), rig = createRig(own, true), body = new Mesh(drawHero(true), cheeseMaterial(own, "hero")), o = calmPose(); own.uGrain.value = grain(); change(o); rig.pose(o, [true, true, true, true]); rig.bones[BONE.cape].copy(rig.bones[BONE.body]).multiply(rig.bones[BONE.cape].clone().makeTranslation(0, 1.96, 0)).multiply(rig.bones[BONE.cape].clone().makeRotationX(0.62)); body.frustumCulled = false; root.add(body); return root;
}
export const portraits: Portraits = {
  faces: {
    1: { act: "enter", t: 0.62, dur: 1, from, to, fov: 24.9, x: { left: 4, demo: 0, tx: 3, tz: 9 } },
    2: { act: "wind", t: 0.8, dur: 0.9, from, to, fov: 24, x: { left: 3, tx: 3, tz: 9, gox: 3, goz: 9 } },
    3: { act: "watch", t: 1.4, dur: 0, from, to, fov: 24.5, x: { left: 1, tx: 3, tz: 9 } },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to: [0, 1.5, 0], fov: 19.5, x: { left: 0 } },
  },
  hero: { mid: 0.60, high: 1.46, turn: 0.35 }, turned: { mid: 0.60, high: 1.44, turn: 0.35 },
  things: {
    "cheese-ball": { make: football, from: [0.6, 1.2, 6], to: [0, 0, 0], fov: 12.5 },
    "cheese-biscuit": { make: biscuit, from: [1.6, 2.0, 7], to: [0, 0.98, 0], fov: 19 },
    "cheese-power": { make: () => him((o) => { o.lean = 0.34; o.turn = -0.75; o.lids = [0.2, 0.2]; o.slant = 0.4; o.frown = [0.4, 0.4]; o.hands = [[1.4, 0.8, 1.0], [-1.5, 0.6, -0.7]]; o.feet = [[0.36, 0.5, 0.8], [-0.36, 0.05, -0.7]]; o.mouth = [0.42, 0.7, 0.9, 0]; }), from: [-8.7, 1.0, 5.44], to: [-0.10, 1.46, 0.09], fov: 25 },
  },
};
