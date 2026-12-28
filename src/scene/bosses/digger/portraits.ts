/** How Digger Dan is seen on his pictures for the interface: see scene/cast/dev/faces.ts. The game never loads this file. */
import { CircleGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, RingGeometry, TorusGeometry } from "three";
import type { GameState } from "../../../contract.ts";
import { building, MIDDLE, PEDALS } from "../../../worlds/building.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BONE, drawDigger } from "../../digger/figure.ts";
import { diggerMaterial, diggerUniforms } from "../../digger/paint.ts";
import { calm, createRig } from "../../digger/rig.ts";
import { createCrane } from "../../worlds/building/crane.ts";

const [PX, , PZ] = PEDALS[0], PEDAL = { from: [PX, 11, PZ + 19] as [number, number, number], to: [PX, 0.16, PZ] as [number, number, number], fov: 7.2 };
export const portraits: Portraits = {
  faces: {
    "1": { act: "drive", t: 0.55, from: [-2.6, 2.2, 11], to: [0.36, 1.24, 0], fov: 16.66 },
    "2": { act: "drive", t: 0.4, from: [-2.6, 2.3, 12.4], to: [0.34, 1.42, 0], fov: 15.35, x: { hats: 1 } },
    "3": { act: "bare", t: 0.4, from: [-4, .12, 11.4], to: [.18, 1.3, 0], fov: 15.74, dur: 0.9 },
    dizzy: { act: "dizzy", t: 1.2, from: [-1.8, 2, 11.2], to: [0.42, 1.12, 0], fov: 16.66 },
  },
  hero: { mid: 0.52, high: 1.62, turn: -0.26, t: 0.4 }, turned: { mid: 0.52, high: 1.66, turn: .315, t: 0.6 },
  things: {
    "digger-magnet": { from: [6.7, 9.7, 24], to: [0, 5.67, MIDDLE[2]], fov: 6.93, make: () => crane("hold", "up") },
    "digger-pedal": { ...PEDAL, make: () => crane("hold", "up") },
    "digger-pressed": { ...PEDAL, make: () => crane("hold", "down") },
    "digger-spot": { from: [0, 17, 17], to: [0, 0, 0], fov: 12.6, make: spot },
    "digger-hang": { from: [-1.6, 0.4, 13], to: [0.22, 1.5, 0], fov: 18, make: hangs },
    "digger-hat": { from: [0, 3.2, 12], to: [0, 0.22, 0], fov: 9, make: () => only(false, BONE.hatOff) },
    "digger-scoop": { from: [0, 6, 12], to: [0, 0.35, 0], fov: 15.6, make: () => only(true, BONE.scoop) },
    "digger-hump": { from: [2.4, 4, 12], to: [0, 0.3, 0], fov: 10.4, make: () => only(true, BONE.hump) },
  },
};
/** The magnet hangs in the middle and holds somebody, or the pedals are down. */
function crane(magnet: string, pedal: string): Group {
  const c = createCrane(building, false), g = new Group(), part = (act: string, pos: number[]) => ({ act, pos, t: 9, dur: 1, id: "", heading: 0 });
  const state = { boss: null, idea: { x: {}, parts: [part(magnet, [MIDDLE[0], 4.4, MIDDLE[2]]), part(pedal, PEDALS[0]), part(pedal, PEDALS[1])] } } as unknown as GameState; for (let i = 0; i < 3; i++) c.frame(1, state, 0); g.add(c.mesh); return g;
}
function figure(hero: boolean) { const own = diggerUniforms(), mesh = new Mesh(drawDigger(true, hero), diggerMaterial(own, false, hero)), g = new Group(); mesh.frustumCulled = false; g.add(mesh); return { own, g }; }
/** One piece of him alone. */
function only(hero: boolean, bone: number): Group { const { own, g } = figure(hero); own.uBone.value.forEach((m: Matrix4, i: number) => (i === bone ? m.identity() : m.makeScale(0, 0, 0))); return g; }
function hangs(): Group {
  const { own, g } = figure(false), o = calm(); o.kick = [0.5, -0.45]; o.tall = 1.12; o.tip = 0.08; o.arm = [0.3, 0.7, 0.4]; o.out = 0.35; o.gaze = [0, -0.7]; o.pupil = 0.28; o.brows = [0.12, 0.12]; o.frown = [-0.3, -0.3]; o.mouth = [0.32, -0.55, 0.32, 1];
  createRig(own)(o); own.uBone.value[BONE.hatOff].makeScale(0, 0, 0); return g;
}
/** The place on the sand: a ring of dashes with the shadow of the magnet in it. */
function spot(): Group {
  const g = new Group(), lay = (geometry: CircleGeometry | RingGeometry | TorusGeometry, color: string, y: number, x = 0, z = 0, flat = 1) => { const m = new Mesh(geometry, new MeshBasicMaterial({ color })); m.rotation.x = -Math.PI / 2; m.scale.z = flat; m.position.set(x, y, z); g.add(m); };
  lay(new CircleGeometry(2.5, 48), "#c98f58", 0); for (let i = 0; i < 12; i++) lay(new RingGeometry(2.12, 2.42, 6, 1, (i / 12) * Math.PI * 2, 0.36), "#ffffff", 0.02);
  lay(new TorusGeometry(0.98, 0.40, 8, 30, Math.PI), "#4a2f5c", 0.03, 0, -0.1, 0.02); for (const x of [-0.98, 0.98]) lay(new CircleGeometry(0.56, 4, Math.PI / 4), "#4a2f5c", 0.03, x, 0.22); return g;
}
