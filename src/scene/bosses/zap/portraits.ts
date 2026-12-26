/** How Zap is seen on his pictures for the interface: see scene/cast/dev/faces.ts. The game never loads this file. */
import { Group } from "three";
import type { GameState } from "../../../contract.ts";
import { BULBS, PLUGS } from "../../../worlds/storm.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { createBulbs } from "../../worlds/storm/bulbs.ts";
import { createBolts } from "../../zap/bolts.ts";

export const portraits: Portraits = {
  faces: {
    "1": { act: "ready", t: 0.55, from: [2.2, 2.1, 13], to: [0, 1.48, 0], dur: 1 },
    "2": { act: "tease", t: 0.6, from: [1.6, 2.1, 13], to: [0, 1.48, 0], x: { dim: 0.3 } },
    "3": { act: "ouch", t: 0.3, from: [1.4, 2.0, 13], to: [0, 1.48, 0], x: { dim: 0.62 }, dur: 0.9 },
    dizzy: { act: "dizzy", t: 1.2, from: [1, 1.9, 10.8], to: [0, 1.15, 0], x: { dim: 1 } },
  },
  hero: { mid: 0.55, high: 1.22, turn: 0.35, t: 0.4 }, turned: { mid: 0.55, high: 1.22, turn: 0.35, t: 0.6 },
  things: {
    "zap-chain": { from: [0, 0, 10], to: [0, 0, 0], make: () => lines([[-1.05, -0.35], [-0.35, 0.45], [0.35, -0.45], [1.05, 0.4]], 0.42) },
    // The crackle around a hero, open in the middle.
    "zap-spark": { from: [0, 0, 10], to: [0, 0, 0], make: () => lines([[-0.55, -1], [-0.95, -0.2], [-0.7, 0.55], [-0.95, 1.05], [-9, 9], [0.55, -1], [0.95, -0.25], [0.7, 0.5], [0.95, 1.05], [-9, 9], [-0.3, 0.8], [0, 1.15], [0.35, 0.8]], 0.30) },
    "zap-bulb": { from: [-8.4, 2.6, 26], to: [-8.4, 2.12, -0.6], fov: 6.6, make: () => bulb(0) },
    "zap-lit": { from: [-8.4, 2.6, 26], to: [-8.4, 2.12, -0.6], fov: 6.6, make: () => bulb(1) },
    "zap-plate": { from: [0, 24, 20.4], to: [0, 0, 8.4], fov: 6.4, make: () => plate() },
  },
};
/** Lightning along these places. A place at -9 begins a new line. */
function lines(way: [number, number][], wide: number): Group {
  const all = createBolts(16), g = new Group(); way.forEach(([x, y], i) => { const b = way[i + 1]; if (b && x > -9 && b[0] > -9) all.add([x, y, 0], [b[0], b[1], 0], wide, 1, 0.12, 0, i); }); all.done(); g.add(all.mesh); return g;
}
const still = (on: number) => ({ phase: "wave", units: [], boss: null, spark: { unit: null, left: 0, t: 0, dur: 1, glide: 0, bulbs: BULBS.map((b, i) => ({ id: b.id, pos: i ? [900, 0, 900] : b.pos, used: true, lit: on > 0, on, t: 9 })), plugs: PLUGS.map((pos) => ({ pos, ready: 1 })) } }) as unknown as GameState;
function bulb(on: number): Group { const b = createBulbs(false), g = new Group(); b.frame(0.01, still(on), [], 0.4, { x: 0, y: 0, z: 90 }); g.add(b.meshes[0], b.meshes[1]); return g; }
function plate(): Group { const b = createBulbs(false), g = new Group(); b.frame(0.01, still(0), [], 0.4, { x: 0, y: 0, z: 90 }); g.add(b.meshes[2]); return g; }
