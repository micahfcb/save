import type { PropSpec, Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The floor before the bed, at night. A remote control lies on the rug with four arrows, large enough to stand on.
 * What it drives runs in FIELD: in the waves a little truck, later the spider. The two legs of the bed stand at its sides, and nothing else stands in it.
 */
export type Way = "up" | "down" | "left" | "right";
export const WAYS: Record<Way, { x: number; z: number }> = { up: { x: 0, z: -1 }, down: { x: 0, z: 1 }, left: { x: -1, z: 0 }, right: { x: 1, z: 0 } };
export const REMOTE = { x: 0, z: 7.2, /** From its middle to the middle of an arrow. */ arm: 2.9, r: 1.65 };
/** The rug where the driven thing can go, for its middle. */
export const FIELD = { x: 11.4, back: -11, front: -1.5 };
export const LEG = { x: 13, z: -3.5, r: 1.5 };
/** Walls of socks: so far from the middle to each side. `long`: along the field. The back ones leave a way before them, with the front ones there is none. */
export const SOCKS = { x: 5.5, thick: 1.8, back: { z: -9, long: 6 }, front: { z: -2.4, long: 6.8 } };

const pad = (way: Way): PropSpec => ({ id: `pad-${way}`, kind: "pad", pos: [REMOTE.x + WAYS[way].x * REMOTE.arm, 0, REMOTE.z + WAYS[way].z * REMOTE.arm], r: REMOTE.r });
const socks = (id: string, side: number, row: { z: number; long: number }): PropSpec => {
  const pos: V3 = [side * SOCKS.x, 0, row.z];
  return { id, kind: "socks", pos, r: 1, solid: { look: "socks", w: SOCKS.thick, d: row.long, h: 2.2, off: null, on: { pos, turn: 0 } } };
};
const leg = (id: string, side: number): Solid => ({ id, look: "leg", pos: [side * LEG.x, 0, LEG.z], turn: 0, shape: { kind: "round", r: LEG.r }, h: 9 });
const round = (id: string, look: string, x: number, z: number, r: number, h: number, turn = 0): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "round", r }, h });
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, bouncy });

export const bedroom: WorldSpec = {
  id: "bedroom",
  boss: "spider",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    leg("leg-l", -1), leg("leg-r", 1),
    box("pillow-1", "pillow", -11.2, -14.2, 0.42, 3.8, 2, 1.9, true), box("pillow-2", "pillow", 11.6, -14, -0.42, 3.8, 2, 1.9, true), box("pillow-3", "pillow", -19.2, 1.4, 1.5, 3.8, 2, 1.9, true),
    round("ball", "ball", 17.4, 10, 1.5, 3), box("blocks", "blocks", -17.6, 7, 0.5, 2.9, 2.9, 4.2),
    box("torch", "torch", 17.4, 4.6, -1.12, 2.6, 5.4, 2.4), round("teddy", "teddy", -18.6, -7.4, 1.7, 4.2, 1.1), round("robot", "rocket", 18.6, -7.8, 1.4, 4.6, -1.1),
    box("slipper-1", "slipper", -12.4, 15, 0.75, 2.2, 4.4, 1.7), box("slipper-2", "slipper", -15.8, 12.6, 0.95, 2.2, 4.4, 1.7), box("books", "books", 13, 14, -0.7, 4, 2.8, 2.2),
  ],
  props: [pad("up"), pad("down"), pad("left"), pad("right"), socks("socks-l", -1, SOCKS.back), socks("socks-r", 1, SOCKS.back), socks("socks-l2", -1, SOCKS.front), socks("socks-r2", 1, SOCKS.front)],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -5], [3.5, 0, -5], [0, 0, -8], [-7, 0, -2], [7, 0, -2], [-8, 0, -9], [8, 0, -9], [-7.5, 0, 10], [7.5, 0, 10]],
  bossStart: [0, 0, -5],
  photo: [[-4.6, 5.4, 18.5], [0.5, 3.4, -5]],
};
