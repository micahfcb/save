/** How Zorp is photographed for the interface. Only the page src/scene/cast/dev reads it. */
import { Group, Matrix4, Mesh, type Object3D, type ShaderMaterial } from "three";
import type { Boss, GameState, LevelSetup, V3 } from "../../../contract.ts";
import { WORLDS } from "../../../worlds/index.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { Forge, spot } from "../../worlds/bunkship/forge.ts";
import { HUES } from "../../worlds/bunkship/floor.ts";
import { lampShape, leverFoot, leverHand } from "../../worlds/bunkship/moving.ts";
import { GLOW, stuff } from "../../worlds/bunkship/stuff.ts";
import { INK, st, starLine } from "../../worlds/bunkship/things.ts";
import { createZorp } from "../zorp.ts";
import { BOOT, buildZorp, CAPE, PARTS } from "./body.ts";

/** Some pieces of the arena. Each has its place, and how much it shines. */
function some(build: (f: Forge) => void, at: Record<number, [Matrix4, number]> = {}): Object3D { const f = new Forge(); build(f); f.place(); const m = stuff({ parts: 3, far: true }), part = m.uniforms.uPart.value as Matrix4[], lit = m.uniforms.uLit.value as number[]; part.forEach((p, i) => { if (at[i]) { p.copy(at[i][0]); lit[i] = at[i][1]; } }); return new Mesh(f.done(), m); }
/** He himself, in one act. */
async function him(act: string, t: number, more: Partial<Boss> = {}, x: Record<string, number> = {}): Promise<Object3D> {
  const p = createZorp(), setup = { world: "bunkship", round: 1, seed: 1, pals: 3, losses: 0, help: 0 } as LevelSetup; await p.prepare(setup, WORLDS.bunkship!, "high"); const b: Boss = { id: "zorp", pos: [0, 0, 0], vel: [0, 0, 0], heading: Math.PI, stage: 1, act, t: 0, dur: 3, size: 1, solid: 0, x: { g: 0, boots: 0, show: 0, ...x }, parts: [], ...more };
  for (let i = 0; i < 60; i++) { b.t = Math.min(t, i / 60); p.frame(1 / 60, { boss: b, time: i / 60, units: [] } as unknown as GameState, [], 1, i / 60); } const g = new Group(); g.add(p.root as Object3D); return g;
}
const eye = { from: [1.0, 1.7, 9.4] as V3, to: [0, 1.38, 0] as V3, fov: 14.5 }, x = { g: 0, boots: 0, show: 1 };
const lever = (lean: number, lit: number, i = 0) => some((f) => { leverFoot(f, i, 0, false); leverHand(f, i, 1, false); }, { 0: [new Matrix4(), 0], 1: [spot(0, 0.62, 0, 0, 1, 0, lean), lit] });
export const portraits: Portraits = {
  faces: {
    1: { ...eye, act: "bask", t: 0.6, dur: 6, x }, 2: { ...eye, act: "crouch", t: 0.9, dur: 1.7, stage: 2, x, to: [0, 1.15, 0.2] }, 3: { ...eye, act: "leap", t: 0.45, dur: 1.1, stage: 3, x },
    dizzy: { ...eye, act: "stun", t: 1.5, dur: 7, stage: 3, x, to: [0, 1.28, 0] },
  },
  hero: { mid: 0.76, high: 1.62, turn: 0.35 }, turned: { mid: 0.76, high: 1.62, turn: 0.35 },
  things: {
    "zorp-him": { make: () => him("bask", 0.6, { dur: 6 }), from: [0.8, 1.6, 13], to: [0, 1.08, 0], fov: 11 },
    "zorp-up": { make: () => him("rise", 1.3, { dur: 1.5 }), from: [0.8, 0.9, 13], to: [0, 1.12, 0], fov: 11 },
    "zorp-heavy": { make: () => him("bask", 0.6, { dur: 6, stage: 3, parts: [{}, {}, {}, {}, {}, {}, { id: "boots", pos: [0, 0, 0], heading: 0, act: "on", t: 0, dur: 0 }] as Boss["parts"] }, { boots: 1 }), from: [0.8, 1.6, 13], to: [0, 1.08, 0], fov: 11 },
    "zorp-lever": { make: () => lever(0.42, 0.25), from: [1.8, 2.4, 9], to: [0.0, 1.12, 0], fov: 16 },
    "zorp-pulled": { make: () => lever(-0.62, 0.7), from: [1.8, 2.4, 9], to: [0.0, 1.12, 0], fov: 16 },
    "zorp-lamp": { make: () => some((f) => lampShape(f, 0, 0, false), { 0: [new Matrix4(), 0.55] }), from: [0, -0.4, 9], to: [0, 0.10, 0], fov: 16.5 },
    "zorp-boots": { make: () => { const m = stuff({ parts: PARTS, cape: CAPE, far: true }), part = m.uniforms.uPart.value as Matrix4[]; part.forEach((p, i) => { if (i === BOOT || i === BOOT + 1) p.copy(spot(i === BOOT ? 0.36 : -0.36, 0, i === BOOT ? 0 : -0.12, i === BOOT ? 0.35 : -0.2)); else p.makeScale(0, 0, 0); }); return new Mesh(buildZorp(false), m); }, from: [2.2, 1.7, 7], to: [0, 0.22, 0.05], fov: 12 },
    "zorp-power": { make: () => some((f) => { f.place(); f.tube(Array.from({ length: 50 }, (_, i): V3 => { const a = (i / 50) * Math.PI * 2; return [Math.cos(a) * 1.5, -1.05 + Math.sin(a) * 0.42, 0]; }), 0.12, 9, st("#7ff0e0", GLOW), true).tube(Array.from({ length: 40 }, (_, i): V3 => { const a = (i / 40) * Math.PI * 2; return [Math.cos(a) * 0.95, -1.05 + Math.sin(a) * 0.25, 0.1]; }), 0.09, 8, st("#c9a8ff", GLOW), true); for (const [x, y, r, c] of [[0, 0.65, 0.72, "#ffd23e"], [-0.95, -0.05, 0.36, HUES[1]], [0.95, 0.1, 0.42, INK.pink]] as const) f.place(spot(x, y, 0.3, 0, 1, 0, x * 0.3 + 0.1)).press(starLine(r, r * 0.5, 5), 0.18, st(c, GLOW), st("#e09a1c", GLOW), true); }), from: [0, 0, 11], to: [0, -0.05, 0], fov: 18 },
  },
};
