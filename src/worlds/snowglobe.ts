import type { Solid, WorldSpec } from "../contract.ts";

/**
 * Inside a snow globe, below a giant tree. The boxes of the boss dance within 9 meters from the middle, so nothing stands there, and everything
 * taller than a hero stands near the glass. The tree itself grows behind the jail, outside of the arena.
 */
/** The front of a thing looks along (-sin turn, cos turn). */
const house = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "house", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.2, d: 3.6 }, h: 4.6 });
const pine = (id: string, x: number, z: number): Solid => ({ id, look: "pine", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.15 }, h: 4.2 });
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.45 }, h: 1.7, bouncy: true });
const snowman = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "snowman", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.1 }, h: 2.6 });
const sled = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "sled", pos: [x, 0, z], turn, shape: { kind: "box", w: 1.9, d: 3.4 }, h: 1.1 });

export const snowglobe: WorldSpec = {
  id: "snowglobe",
  boss: "gift",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    house("house-1", -17.6, -7.2, -1.19), house("house-2", 17.8, -6.4, 1.22), house("house-3", -17.4, 9.6, -2.07),
    pine("pine-1", -13.6, -13.2), pine("pine-2", 13.8, -13), pine("pine-3", 18.8, 7.6), pine("pine-4", -12.6, 15.8), pine("pine-5", 12.2, 16.2),
    drum("drum-1", -11.2, -4.6), drum("drum-2", 11.4, -3.8), drum("drum-3", 13.6, 10.4),
    snowman("snowman-1", -12.4, 5.2, -1.97),
    sled("sled-1", 18.4, 1, 0.5),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7],
  photo: [[-4.6, 4.3, 21], [1.5, 9.8, -17]],
};
