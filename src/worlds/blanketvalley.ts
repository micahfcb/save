import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A valley in a made-up bed: hills of thick blankets, plush palms, a sleepy volcano with cotton smoke. Tricky Tops needs a long way to run, from the jail to the near half, so the middle is open.
 * The front of a thing looks along (-sin turn, cos turn): to the middle.
 */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const palm = (id: string, x: number, z: number): Solid => ({ id, look: "palm", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r: 0.8 }, h: 6 });
/** A rolled-up blanket that lies there. */
const roll = (id: string, x: number, z: number, turn = inward(x, z)): Solid => ({ id, look: "roll", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.4, d: 1.7 }, h: 1.7 });
const nest = (id: string, x: number, z: number): Solid => ({ id, look: "nest", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r: 1.7 }, h: 1.6 });
/** A round stuffed seat with a button on top: the ball and thrown bad guys bounce off it. */
const pouf = (id: string, x: number, z: number): Solid => ({ id, look: "pouf", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.3 }, h: 1.4, bouncy: true });

export const blanketvalley: WorldSpec = {
  id: "blanketvalley",
  boss: "tricky",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    palm("palm-1", -11.6, -13.8), palm("palm-2", 12.2, -13.2), palm("palm-3", -18.4, 5.6), palm("palm-4", 18.2, 7.4),
    roll("roll-1", -18, -3.2), roll("roll-2", 18.2, -2.6),
    nest("nest-1", -15.6, -9.4), nest("nest-2", 14.6, 13),
    pouf("pouf-1", -12.6, -4), pouf("pouf-2", 13, -5.6), pouf("pouf-3", -13.2, 9.2), pouf("pouf-4", 13.2, 5.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -7.5],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
