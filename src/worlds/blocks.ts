import type { Solid, WorldSpec } from "../contract.ts";

/** A town of toy blocks around a play mat. Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const box = (look: string, w: number, d: number, h: number) => (id: string, x: number, z: number, turn = inward(x, z)): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h });
/** A gate of three blocks, a house with a roof, and a pile of loose blocks. */
const gate = box("gate", 4.4, 1.3, 4.6), house = box("house", 2.8, 2.4, 4.4), pile = box("pile", 2.6, 1.7, 2.7);
/** A wooden drum. The ball bounces off its skin. */
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r: 1.35 }, h: 1.5, bouncy: true });

export const blocks: WorldSpec = {
  id: "blocks",
  boss: "tower",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    house("house-1", -12.6, -14.6), house("house-2", 12.4, -14.8), gate("gate-1", -18.6, -7.2), gate("gate-2", 18.8, -6.4), house("house-3", -19.2, 1.8), house("house-4", 19.4, 2.6), gate("gate-3", -16.6, 11.6), gate("gate-4", 16.9, 11.2),
    pile("pile-1", -13.2, -2.4), pile("pile-2", 13.6, 5),
    drum("drum-1", -12.4, -8), drum("drum-2", 12.6, -3.2), drum("drum-3", -12.6, 5.6), drum("drum-4", 11.4, 12.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-4.4, 5, 18.4], [0.8, 2.6, -9]],
};
