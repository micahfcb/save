import { Matrix4, Mesh, Vector4 } from "three";
import type { V3 } from "../../../contract.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BONE, BONES, buildPlop } from "./shape.ts";
import { plopSkin, plopUniforms } from "./skin.ts";
import { DRAINS, bathroom } from "../../../worlds/bathroom.ts";
import { ANCHOR, buildThings } from "../../worlds/bathroom/things.ts";
import { wet } from "../../worlds/bathroom/wet.ts";
import { createSlide } from "../../heroes/plop/slide.ts";

const at = (x: number, y: number, z: number, up: number, fov = 20.5, focus = -.236) => ({ from: [x, y, z] as [number, number, number], to: [focus, up, 0] as [number, number, number], fov });
/** The drains and the chains, as they stand in the room. */
const room = (tank = true) => new Mesh(buildThings({ ...bathroom, solids: bathroom.solids.filter((o) => tank && o.look === "cistern") }, 1, !tank), wet([], { uDrain: { value: DRAINS.map(({ pos }) => new Vector4(pos[0], pos[2], 0, 0.6)) }, uTank: { value: DRAINS.map(() => new Vector4(1, 0.25, 0, 0)) }, uAnchor: { value: DRAINS.map(({ chain }) => new Vector4(chain[0], ANCHOR, chain[2], 0)) } }));
/** Only one bone of his model. */
const only = (bone: number) => { const own = plopUniforms(); for (let i = 0; i < BONES; i++) own.uBone.value[i] = i === bone ? new Matrix4() : new Matrix4().makeScale(0.0001, 0.0001, 0.0001); return new Mesh(buildPlop(1), plopSkin(own)); };
const [drain] = DRAINS, near = (p: V3, x: number, y: number, z: number): V3 => [p[0] + x, p[1] + y, p[2] + z];
/** How he is seen beside his marks: ../../cast/dev/faces.ts. */
export const portraits: Portraits = {
  faces: {
    "1": { ...at(1.6, 2.6, 12.4, 1.46), act: "still", t: 0.6, dur: 2, x: { left: 4, portrait: 1, drain: -1 } },
    "2": { ...at(1.6, 2.6, 12.4, 1.08, 21.1, -.08), act: "crouch", t: 0.7, dur: 1, stage: 2, x: { left: 3, portrait: 1, drain: -1 } },
    "3": { ...at(1.4, 2.6, 12.4, 1.65,19.5,-.05), act: "cross", t: 1.1, dur: 1.5, stage: 3, x: { left: 1, portrait: 1, drain: -1 } },
    dizzy: { ...at(1.2, 2.8, 13.4, 1.46, 22.8, -.56), act: "dizzy", t: 1, dur: 8, stage: 3, x: { left: 0, portrait: 1, drain: -1 } },
  },
  hero: { mid: 0.559, high: 1.667, turn: -0.395 }, turned: { mid: 0.552, high: 1.54, turn: 0.19 },
  things: {
    "plop-drain": { from: near(drain.pos, 0, 9, 12), to: near(drain.pos, 0, -0.25, 0), fov: 28.2, make: () => room(false) },
    "plop-chain": { from: near(drain.chain, -1, 5.4, 16), to: near(drain.chain, -0.75, 3.28, 0), fov: 25.05, make: room },
    "plop-plug": { from: [0, 8, 12], to: [0, 0.72, 0], fov: 28.8, make: () => only(BONE.plug1) },
    "plop-paper": { from: [4.2, 4, 9.3], to: [0.06, 0.13, 2.1], fov: 42, make: () => only(BONE.paper) },
    "plop-slide": { from: [4.2, 6, 7], to: [0, 0.1, 0], fov: 43, make: () => { const s = createSlide(false); s.show({ id: 0, by: 0, kind: "plop", act: "slide", pos: [0, 0, 3.8], vel: [0, 0, 0], heading: 0, r: 7.6, t: 1, dur: 2 }, 0.4); return s.mesh as Mesh; } },
  },
};
