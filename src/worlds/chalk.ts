import type { Solid, WorldSpec } from "../contract.ts";

/**
 * The pegs are the tool of the fight: the cord of the vacuum winds around them. The heroes run circles there and the camera goes around with them,
 * so everything tall stands near the rim, behind the camera. The socket of his plug at [6.5, -12] stays free too.
 */
const peg = (id: string, x: number, z: number): Solid => ({ id, look: "peg", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 0.45 }, h: 2.6 });
const sticks = (id: string, x: number, z: number): Solid => ({ id, look: "sticks", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.45 }, h: 3.4 });
const slate = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "slate", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.6, d: 1.5 }, h: 2.7 });
const sponge = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "sponge", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.2, d: 2 }, h: 1.5, bouncy: true });

export const chalk: WorldSpec = {
  id: "chalk",
  boss: "vacuum",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    peg("peg-1", -8, -1), peg("peg-2", 8, -1), peg("peg-3", 0, 6),
    sticks("sticks-1", -18.3, -7), sticks("sticks-2", 18.5, -6.5), sticks("sticks-3", -17.5, 9), sticks("sticks-4", 16.5, 10.8),
    slate("slate-1", -13, 13.5, 0.75), slate("slate-2", 11.5, 14.6, -0.6), slate("slate-3", 19.2, 2.5, -1.45),
    sponge("sponge-1", -12, -12, 0.5), sponge("sponge-2", 13, -12, -0.5), sponge("sponge-3", -18.4, 1.5, 1.5),
  ],
  props: [],
  trail: true,
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-12.5, 0, 1.5], [13, 0, 1.5], [-5, 0, 9], [5, 0, 9]],
  bossStart: [0, 0, -6.5],
};
