import type { Solid, WorldSpec } from "../contract.ts";

/**
 * One great sheet of paper, folded and opened again, between paper mountains.
 * Four low hills give cover in the waves. They are lower than a hero, so nobody is lost behind them, and they leave the middle free for the dragon and his long tongue.
 * Tall trees stand near the rim, so that the camera stays free. Two springs face each other before the jail: a throw against one of them jumps into its door.
 */
const tree = (id: string, x: number, z: number): Solid => ({ id, look: "tree", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.3 }, h: 4.6 });
const hill = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "hill", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.4, d: 1.9 }, h: 1.6 });
const spring = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "spring", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.2, d: 1.9 }, h: 1.5, bouncy: true });

export const origami: WorldSpec = {
  id: "origami",
  boss: "dragon",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    tree("tree-1", -17.9, -8.9), tree("tree-2", 17.3, -9.6), tree("tree-3", -19.7, 2.2), tree("tree-4", 19.6, 4.2), tree("tree-5", 15.4, 13.2), tree("tree-6", -13.6, 15),
    hill("hill-1", -11.4, -2.2, 0.35), hill("hill-2", 11.6, -1, -0.3), hill("hill-3", -9.8, 5.6, -0.25), hill("hill-4", 9.7, 6.2, 0.3),
    spring("spring-1", -10.6, -10, 1.5), spring("spring-2", 10.6, -10, -1.5), spring("spring-3", -16.4, 7.6, 1.2), spring("spring-4", 16.6, -2.6, -1.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-8, 0, 1], [8, 0, 1.5], [-13, 0, 2.5], [13, 0, 5], [-4, 0, 9], [4, 0, 9]],
  bossStart: [0, 0, -6.5],
};
