/** How Professor Print is seen on his pictures for the interface: see scene/cast/dev/faces.ts. The game never loads this file. */
import { Group, type Matrix4, Mesh, Vector4 } from "three";
import type { GameState } from "../../../contract.ts";
import { DESKS, printlab } from "../../../worlds/printlab.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { BONE, drawPrinter } from "../../printer/figure.ts";
import { printerMaterial, printerUniforms } from "../../printer/paint.ts";
import { calm, createRig, type Pose } from "../../printer/rig.ts";
import { Sewing } from "../../worlds/felt/shape.ts";
import type { Floor } from "../../worlds/printlab/floor.ts";
import { createLive } from "../../worlds/printlab/live.ts";
import { COLORS } from "../../worlds/printlab/plastic.ts";
import { stuff } from "../../worlds/printlab/stuff.ts";
import { CYAN, DESK, LILAC, printer, put } from "../../worlds/printlab/things.ts";

const [DX, , DZ] = DESKS[0], AT_DESK = { from: [DX + 6, 6.4, DZ + 17] as [number, number, number], to: [DX, 1.72, DZ] as [number, number, number], fov: 11.4 }, SPOOL = { from: [0, 4.6, 9] as [number, number, number], to: [0, 0, 0] as [number, number, number], fov: 9.2 };
const MESS = { ...AT_DESK, to: [DX + 0.1, 1.9, DZ] as [number, number, number], fov: 19 };
const WHOLE = { from: [-3.4, 4.2, 16] as [number, number, number], to: [0, 2.2, 0] as [number, number, number], fov: 17.5 };
const prints = (o: Pose) => { o.work = 1; o.print = 0.72; o.sweep = [0.3, 0]; o.out = [0.9, 0.9]; o.bend = [1.5, 1.5]; o.front = [0.5, 0.5]; o.gaze = [0, -0.55]; o.mouth = [0.16, 0.6, 0.08, 0]; };
const tied = (o: Pose) => { o.mess = 1; o.tied = 1; o.tip = 0.08; o.out = [0.1, 0.1]; o.bend = [0.4, 0.4]; o.front = [0.35, 0.35]; o.gaze = [0.35, 0.2]; o.pupil = 0.27; o.brow = 0.11; o.frown = -0.24; o.mouth = [0.3, -0.6, 0.15, 1]; };
export const portraits: Portraits = {
  faces: {
    "1": { act: "still", t: 0.55, from: [-3, 4.4, 15], to: [0, 3.72, 0], fov: 13.6, x: { color: 0 } },
    "2": { act: "ribbon", t: 0.9, from: [-3, 4.4, 15], to: [0, 3.62, 0], fov: 13, dur: 2, x: { color: 1, lid: 1 } },
    "3": { act: "rev", t: 0.3, from: [-3, 4.4, 15], to: [0, 3.72, 0], fov: 13.6, dur: 1.3, x: { color: 2 } },
    dizzy: { act: "dizzy", t: 1.2, from: [-3, 4.4, 15], to: [0, 3.72, 0], fov: 14, x: { color: 0, lid: 1 } },
  },
  hero: { mid: 0.56, high: 1.42, turn: -0.36, t: 0.4 }, turned: { mid: 0.56, high: 1.42, turn: -0.36, t: 0.6 },
  things: {
    "printer-blue": { ...SPOOL, make: () => only(false, BONE.spool, 0) }, "printer-yellow": { ...SPOOL, make: () => only(false, BONE.spool, 1) }, "printer-pink": { ...SPOOL, make: () => only(false, BONE.spool, 2) },
    "printer-whole": { ...WHOLE, make: () => him(0, prints) }, "printer-other": { ...WHOLE, make: () => him(1, prints) }, "printer-shut": { ...WHOLE, make: () => him(0, (o) => { prints(o); o.lid = 0; }) },
    "printer-tied-blue": { ...WHOLE, make: () => him(0, tied) }, "printer-tied-yellow": { ...WHOLE, make: () => him(1, tied) }, "printer-tied-pink": { ...WHOLE, make: () => him(2, tied) },
    "printer-desk": { ...AT_DESK, make: () => desk("idle", 0, 2, 0) }, "printer-desk-other": { ...AT_DESK, make: () => desk("idle", 0, 2, 1) }, "printer-mess-blue": { ...MESS, make: () => desk("noodle", 0.75, 0, 1) }, "printer-mess-yellow": { ...MESS, make: () => desk("noodle", 0.75, 1, 0) }, "printer-mess-pink": { ...MESS, make: () => desk("noodle", 0.75, 2, 0) },
    "printer-wall": { from: [2.6, 5, 15], to: [0, 0.8, 0], fov: 30, make: () => wall(1.7, true) }, "printer-fence": { from: [2.6, 5, 15], to: [0, 0.8, 0], fov: 30, make: () => wall(1.7, false) }, "printer-nozzle": { from: [0, 2, 12], to: [0, 0.44, 0], fov: 5.6, make: () => only(true, BONE.nozzle, 0) },
  },
};
function figure(hero: boolean, color: number) { const own = printerUniforms(), c = COLORS[color], mesh = new Mesh(drawPrinter(true, hero), printerMaterial(own, false, hero)), g = new Group(); own.uTone.value.set(c[0], c[1], c[2], color); own.uMess.value.setRGB(c[0], c[1], c[2]); mesh.frustumCulled = false; g.add(mesh); return { own, g }; }
/** One piece of him alone. */
function only(hero: boolean, bone: number, color: number): Group { const { own, g } = figure(hero, color); own.uBone.value.forEach((m: Matrix4, i: number) => (i === bone ? m.identity() : m.makeScale(0, 0, 0))); if (bone === BONE.spool) g.rotation.x = 0.75; return g; }
function him(color: number, change: (o: Pose) => void): Group { const { own, g } = figure(false, color), o = calm(); change(o); createRig(own)(o); own.uBone.value[BONE.band].makeScale(0, 0, 0); return g; }
/** The wall of his power, printed so high, with the nozzle on it. */
function wall(high: number, nozzle: boolean): Group { const { own, g } = figure(true, 0); own.uMess.value.set("#35d6b4"); own.uGrow.value.w = high; own.uBone.value.forEach((m: Matrix4, i: number) => (i === BONE.wall ? m.identity() : nozzle && i === BONE.nozzle ? m.makeTranslation(1.1, high + 0.05, 0.1) : m.makeScale(0, 0, 0))); return g; }
/** A small printer of the waves, at its place. */
function desk(act: string, t: number, wrong: number, own: number): Group {
  const g = new Group(), on = new Sewing(); printer(on, put(DX, 0, DZ, 0.5), DESK, LILAC, CYAN); g.add(new Mesh(on.done(), stuff(printlab.solids.filter((s) => s.bouncy))));
  const spec = { ...printlab, solids: printlab.solids.map((s) => (s.look === "desk" ? { ...s, turn: -0.5 } : { ...s, pos: [s.pos[0], s.pos[1], -900] as [number, number, number] })) }, live = createLive(spec, false), part = (a: string) => ({ id: "", pos: [0, 0, 0], heading: 0, act: a, t, dur: 1 }), parts = [part("none"), part("none"), part("none"), part(act), part("idle")], floor = { rings: [0, 1, 2].map(() => new Vector4()), glow: new Vector4() } as unknown as Floor;
  live.frame(0, { boss: null, idea: { x: { color: own, c0: wrong, c1: own, c2: own }, parts } } as unknown as GameState, 9.2, floor); g.add(live.mesh); return g;
}
