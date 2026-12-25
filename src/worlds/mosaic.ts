import type { Solid, WorldSpec } from "../contract.ts";

/** A first layout for the rules. The world worker makes it beautiful, and may move everything but the places of the goal. */
/** Where the goal can stand, and where it looks. Before each of them the ground is free, 12 m wide and 10 m deep. */
export const PLACES = [
  { x: 0, z: -6.5, heading: Math.PI },
  { x: -9.5, z: -4, heading: Math.PI - 0.6 },
  { x: 9.5, z: -4, heading: Math.PI + 0.6 },
];
const coral = (id: string, x: number, z: number, r: number): Solid => ({ id, look: "coral", pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h: 3.4 });
const sponge = (id: string, x: number, z: number, r: number): Solid => ({ id, look: "sponge", pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h: 1.7, bouncy: true });

export const mosaic: WorldSpec = {
  id: "mosaic",
  boss: "octopus",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    coral("coral-1", -16.5, 1, 1.5), coral("coral-2", 16.5, 1, 1.5), coral("coral-3", -13, 13, 1.3), coral("coral-4", 13, 13, 1.3),
    sponge("sponge-1", -14, -10.5, 1.5), sponge("sponge-2", 14, -10.5, 1.5), sponge("sponge-3", -12.5, 7, 1.4), sponge("sponge-4", 12.5, 7, 1.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -4], [3.5, 0, -5], [0, 0, 1], [-8, 0, 1], [8, 0, 1.5], [-12, 0, 4], [12, 0, 4], [-4, 0, 8], [4, 0, 8]],
  bossStart: [0, 0, -6.5],
  across: true,
};
