/** How Zap is seen on his pictures for the interface: see scene/cast/dev/faces.ts. The game never loads this file. */
import { Group, Mesh } from "three";
import type { GameState } from "../../../contract.ts";
import { BULBS, PLUGS } from "../../../worlds/storm.ts";
import type { Portraits } from "../../cast/dev/faces.ts";
import { createBulbs } from "../../worlds/storm/bulbs.ts";
import { Sewing } from "../../worlds/felt/shape.ts";
import { fork } from "../../zap/figure.ts";
import { zapMaterial, zapUniforms } from "../../zap/spark.ts";
import { createBolts } from "../../zap/bolts.ts";

export const portraits: Portraits = {
  faces: {
    "1": { act: "ready", t: 0.55, from: [1.8, 1.63, 12.8], to: [0, 1.31, 0], dur: 1 },
    "2": { act: "tease", t: 0.6, from: [1.6, 2.1, 13.8], to: [0, 1.48, 0], x: { dim: 0.3 } },
    "3": { act: "ouch", t: 0.3, from: [1.4, 2.0, 13], to: [0, 1.48, 0], x: { dim: 0.62 }, dur: 0.9 },
    dizzy: { act: "dizzy", t: 1.2, from: [1, 1.9, 11.85], to: [.05, 1.15, 0], x: { dim: 1 } },
  },
  hero: { mid: 0.59, high: 1.35, turn: 0.26, t: 0.4 }, turned: { mid: 0.56, high: 1.30, turn: 0.24, t: 0.6 },
  things: {
    "zap-chain": { from: [0, 0, 11.5], to: [0, 0, 0], make: chain },
    // The crackle around a hero, open in the middle.
    "zap-spark": { from: [0, 0, 10], to: [0, 0, 0], make: () => lines([[-0.55, -1], [-0.95, -0.2], [-0.7, 0.55], [-0.95, 1.05], [-9, 9], [0.55, -1], [0.95, -0.25], [0.7, 0.5], [0.95, 1.05], [-9, 9], [-0.3, 0.8], [0, 1.15], [0.35, 0.8]], 0.30) },
    "zap-bulb": { from: [-8.4, 2.6, 26], to: [-8.4, 2.12, -0.6], fov: 6.6, make: () => bulb(0) },
    "zap-lit": { from: [-8.4, 2.6, 26], to: [-8.4, 2.12, -0.6], fov: 6.6, make: () => bulb(1) },
    "zap-plate": { from: [0, 24, 20.4], to: [0, 0, 8.4], fov: 6.4, make: () => plate() },
  },
};
/** Two little gold sparks, connected by a blue conductor like the forks of his mask. */
function chain(): Group {
  const on = new Sewing(), g = new Group();
  fork(on, [[-1.03, -.3, -1.03, -.3, 0, 0], [.01, .76, -.31, -.09, .04, .16],
    [.3, .09, -.01, -.76, .04, .16], [1.03, .3, 1.03, .3, 0, 0]]);
  for (const s of [-1, 1]) {
    const x = s * .94, y = s * .27;
    fork(on, [[x, y - .44, x, y - .44, .09, 0], [x - .24, y, x + .24, y, .09, .17],
      [x, y + .44, x, y + .44, .09, 0]], true);
    fork(on, [[x - .33, y, x - .33, y, .13, 0], [x, y - .13, x, y + .13, .13, .11],
      [x + .26, y, x + .26, y, .13, 0]], true);
  }
  g.add(new Mesh(on.done(), zapMaterial(zapUniforms(), false, false)));
  return g;
}
/** Lightning along these places. A place at -9 begins a new line. */
function lines(way: [number, number][], wide: number): Group {
  const all = createBolts(16), g = new Group(); way.forEach(([x, y], i) => { const b = way[i + 1]; if (b && x > -9 && b[0] > -9) all.add([x, y, 0], [b[0], b[1], 0], wide, 1, 0.12, 0, i); }); all.done(); g.add(all.mesh); return g;
}
const still = (on: number) => ({ phase: "wave", units: [], boss: null, spark: { unit: null, left: 0, t: 0, dur: 1, glide: 0, bulbs: BULBS.map((b, i) => ({ id: b.id, pos: i ? [900, 0, 900] : b.pos, used: true, lit: on > 0, on, t: 0 })), plugs: PLUGS.map((pos) => ({ pos, ready: 1 })) } }) as unknown as GameState;
// t=0 on the bulbs shows their intended state immediately, before the live fade.
function bulb(on: number): Group { const b = createBulbs(false), g = new Group(); b.frame(0.01, still(on), [], 0.4, { x: 0, y: 0, z: 90 }); g.add(b.meshes[0], b.meshes[1]); return g; }
function plate(): Group { const b = createBulbs(false), g = new Group(); b.frame(0.01, still(0), [], 0.4, { x: 0, y: 0, z: 90 }); g.add(b.meshes[2]); return g; }
