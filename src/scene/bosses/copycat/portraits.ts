/** How he is seen in the pictures of the interface. The game never loads this file. */
import { Group, Mesh } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { share } from "../../share.ts";
import { drawGrain } from "../../worlds/chalk/grain.ts";
import { BONE, catMaterial, catUniforms, drawBoss, drawHero } from "./model.ts";
import { createPies, type Stand } from "./pies.ts";
import { calmPose, createRig, type Pose, type Wears } from "./rig.ts";

const from: V3 = [1.8, 2.7, 9.6], to: V3 = [0, 1.82, 0], grain = () => share("paper grain", () => drawGrain(8)).value;
const pie = (more: Partial<Stand> = {}): Group => { const b = createPies(1, "high", grain()); b.set(0, { x: 0, y: 0, z: 0, yaw: 0, ...more }); b.show(); b.bits.mesh.visible = false; return b.root; };
/** He alone, in a pose. */
function cat(change: (o: Pose) => void, wears: Wears, hero = false, twin = false): Group {
  const root = new Group(), own = catUniforms(), rig = createRig(own), body = new Mesh(hero ? drawHero(true) : drawBoss(true), catMaterial(own, hero ? "hero" : "boss")), o = calmPose(); own.uGrain.value = grain(); change(o); rig.pose(o, wears); if (hero) rig.bones[BONE.postL].copy(rig.bones[BONE.body]).multiply(rig.bones[BONE.postR].makeTranslation(0, 1.26, -0.36)); else rig.bones[BONE.postL].makeScale(1e-4, 1e-4, 1e-4); rig.bones[BONE.postR].makeScale(1e-4, 1e-4, 1e-4);
  if (twin) { own.uBad.value.z = 0.5; own.uLook.value.w = 0.1; } body.frustumCulled = false; root.add(body); return root;
}
const mirror = (): Group => { const root = new Group(), own = catUniforms(), body = new Mesh(drawBoss(true), catMaterial(own, "boss")); own.uGrain.value = grain(); own.uBone.value.forEach((m, i) => (i === BONE.mirror ? m.identity() : m.makeScale(1e-4, 1e-4, 1e-4))); own.uLook.value.z = 0.35; body.frustumCulled = false; root.add(body); return root; };
export const portraits: Portraits = {
  faces: {
    1: { act: "copy", t: 0.41, dur: 0, from, to, fov: 24.8, x: { left: 4, demo: 1, tx: 3, tz: 9 } },
    2: { act: "shine", t: 0.8, dur: 2, from: [-1, 2.65, 9.6], to, fov: 24.6, x: { left: 3, tx: 3, tz: 9 } },
    3: { act: "cream", t: 1.4, dur: 6, from, to: [0, 1.5, 0], fov: 21.6, x: { left: 2 } },
    dizzy: { act: "dizzy", t: 0.75, dur: 9, from, to: [0, 1.62, 0], fov: 23.4, x: { left: 0 } },
  },
  hero: { mid: 0.586, high: 1.49, turn: -0.14 }, turned: { mid: 0.586, high: 1.50, turn: -0.14 },
  things: {
    "copycat-pie": { make: () => pie(), from: [2, 4.4, 8], to: [0, 0.68, 0], fov: 17 },
    "copycat-glass": { make: () => cat((o) => { o.mouth = [0.46, 1, 0.4, 0]; }, [true, true, true, true]), from: [1.0, 2.6, 9.6], to: [0, 1.82, 0], fov: 24.5 },
    "copycat-cream": { make: () => cat((o) => { o.cream = 1; o.hands = [[1.1, 0.95, 0.8], [-1.0, 1.1, 0.8]]; o.tip = 0.1; }, [false, false, true, false]), from: [1.0, 2.6, 9.6], to: [0, 1.5, 0], fov: 21 },
    "copycat-power": { make: () => cat((o) => { o.lean = 0.2; o.pupil = 0.46; o.lids = [0.04, 0.04]; o.slant = 0; o.frown = [-0.1, -0.1]; o.hands = [[0.9, 1.3, 1.0], [-0.95, 0.8, 0.9]]; o.feet = [[0.45, 0.3, 0.5], [-0.42, 0, -0.35]]; o.mouth = [0.46, 1, 0.8, 0]; }, [false, false, true, false], true, true), from: [-.9, 2.8, 9.6], to: [0, 1.46, 0], fov: 21.7 },
    "copycat-mirror": { make: mirror, from: [0.8, 1.6, 6], to: [0, 0.65, 0], fov: 18.5 },
  },
};
