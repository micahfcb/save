import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The great hall of an old film palace, at night: a dance floor, a ring of gold arches with curtains of pink sequins, and a chandelier high above.
 * Everything taller than a hero stands near the wall. The middle, 11 m around, belongs to the light and to whoever dances in it.
 */
/** Where the spotlight goes to, one place after the other. Never near the edge, so that nobody has to look for it. */
export const PLACES: V3[] = [[0, 0, 1], [-5, 0, -2.6], [5, 0, -2.6], [-5.6, 0, 4], [5.6, 0, 4], [0, 0, -5], [0, 0, 6.6]];
/** Half the width of the spotlight. */
export const LIGHT = 2.7;

/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const mirror = (id: string, x: number, z: number): Solid => ({ id, look: "mirror", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.4, d: 1 }, h: 4.8 });
const bottle = (id: string, x: number, z: number): Solid => ({ id, look: "bottle", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "round", r: 1.3 }, h: 3.6 });
const lipstick = (id: string, x: number, z: number): Solid => ({ id, look: "lipstick", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 0.95 }, h: 3.9 });
const box = (id: string, x: number, z: number): Solid => ({ id, look: "box", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 1.9 });
/** A round velvet stool. The ball bounces off it. */
const pouf = (id: string, x: number, z: number): Solid => ({ id, look: "pouf", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.4, bouncy: true });

export const glitterhall: WorldSpec = {
  id: "glitterhall",
  boss: "glitz",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    mirror("mirror-1", -13.6, -13.4), mirror("mirror-2", 13.6, -13.4), mirror("mirror-3", -19, 9.6), mirror("mirror-4", 19, 9.6),
    bottle("bottle-1", -18.8, -4.8), bottle("bottle-2", 18.9, 2.2), lipstick("lipstick-1", 18.6, -4.6), lipstick("lipstick-2", -18.9, 2.4),
    box("box-1", -11, 16.6), box("box-2", 11.4, 16.4),
    pouf("pouf-1", -12.8, -6), pouf("pouf-2", 12.8, -5.4), pouf("pouf-3", -13, 7.2), pouf("pouf-4", 13.2, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [0, 0, -5],
  photo: [[-4.6, 5, 18.5], [0.6, 3.6, -9]],
};
