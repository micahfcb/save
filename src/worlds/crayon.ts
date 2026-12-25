import type { Solid, WorldSpec } from "../contract.ts";

/**
 * The boss draws pictures of 9 by 15 meters on the floor and the heroes rub them out by running over them. So nothing stands inside 11 meters
 * from the middle, only low magnets lie just outside of it, and everything taller than a hero stands near the rim.
 */
const stub = (id: string, x: number, z: number): Solid => ({ id, look: "stub", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.45 }, h: 3.2 });
const magnet = (id: string, x: number, z: number): Solid => ({ id, look: "magnet", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.35 }, h: 0.8 });
const card = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "card", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.6, d: 1.6 }, h: 2.7 });
const eraser = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "eraser", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.3, d: 1.9 }, h: 1.4, bouncy: true });

export const crayon: WorldSpec = {
  id: "crayon",
  boss: "scribble",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    stub("stub-1", -18.6, -7), stub("stub-2", 18.8, -6.5), stub("stub-3", -18, 9.4), stub("stub-4", 17, 11.4),
    magnet("magnet-1", -13.2, -7.6), magnet("magnet-2", 13.4, -7.2), magnet("magnet-3", -13.6, 5.4), magnet("magnet-4", 14, 4.6),
    card("card-1", -12.4, 14.4, 0.75), card("card-2", 11.4, 15, -0.6), card("card-3", 19.6, 2.2, -1.45),
    eraser("eraser-1", -11, -13.8, 0.4), eraser("eraser-2", 11.6, -13.6, -0.4), eraser("eraser-3", -19, 1, 1.5),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-10, 0, -1], [10, 0, -1], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7.5],
};
