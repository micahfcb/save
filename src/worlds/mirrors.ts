import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A fair at night, all of it glass and warm bulbs. The mirror of the boss stands up in the middle and needs 11 meters around it, so nothing stands there.
 * Everything taller than a hero stands near the edge.
 */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const mirror = (id: string, x: number, z: number): Solid => ({ id, look: id, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 5 });
const cart = (id: string, look: string, x: number, z: number): Solid => ({ id, look, pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3.4 });
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });
const horse = (id: string, x: number, z: number): Solid => ({ id, look: "horse", pos: [x, 0, z], turn: inward(x, z) + 1.2, shape: { kind: "round", r: 1.2 }, h: 3 });

export const mirrors: WorldSpec = {
  id: "mirrors",
  boss: "copycat",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    mirror("mirror-1", -13.4, -13.4), mirror("mirror-2", 13.4, -13.4), mirror("mirror-3", -19, -4.6), mirror("mirror-4", 19, -4.6), mirror("mirror-5", -17.4, 10.4), mirror("mirror-6", 17.4, 10.4),
    cart("cart-1", "popcorn", -19, 3.4), cart("cart-2", "floss", 19, 3.2),
    horse("horse-1", -12.6, 15.6), horse("horse-2", 12.8, 15.4),
    drum("drum-1", -12.6, -5), drum("drum-2", 12.8, -4.4), drum("drum-3", -12.8, 7.4), drum("drum-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7],
  photo: [[-3.6, 4.45, 20], [1.2, 7.45, -17]],
};
