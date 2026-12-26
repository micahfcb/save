import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * Inside a steel lunch box, on a blue napkin. Four little baking cups stand in a row before the jail, and whoever carries a crumb looks to the jail, so he sees them all.
 * Nothing stands between them and the middle. Everything taller than a hero stands near the wall of the box.
 */
/** The places of the cups, from left to right, a little to the left because the buttons are on the right of the screen, and where the crumbs come down. */
export const CUPS: V3[] = [[-7.4, 0, -5.2], [-3.8, 0, -6.4], [-0.3, 0, -6.6], [3.2, 0, -6]];
export const SPOTS: V3[] = [[-5, 0, 3.4], [5, 0, 3.4], [-8.8, 0, 0.6], [8.8, 0, 0.6], [0, 0, 7.6], [-6.8, 0, 8.4], [6.8, 0, 8.4]];

/** A tall half of a sandwich, a tree of broccoli, half an egg, a small pile of carrot sticks, a tomato, and a springy cube of jelly. */
const sandwich = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "sandwich", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.6, d: 2.8 }, h: 4 });
const broccoli = (id: string, x: number, z: number): Solid => ({ id, look: "broccoli", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.2 }, h: 4.4 });
const egg = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "egg", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.5 }, h: 1.7 });
const carrots = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "carrots", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.8, d: 1.7 }, h: 1.2 });
const tomato = (id: string, x: number, z: number): Solid => ({ id, look: "tomato", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.25 }, h: 2.2 });
const jelly = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "jelly", pos: [x, 0, z], turn, shape: { kind: "box", w: 2.8, d: 2.8 }, h: 1.8, bouncy: true });

export const lunchbox: WorldSpec = {
  id: "lunchbox",
  boss: "nugget",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    sandwich("sandwich-1", -17.6, -4.6, -1.3), sandwich("sandwich-2", 17.8, 7.6, 1.9),
    broccoli("broccoli-1", -14.6, -13), broccoli("broccoli-2", 18.6, -4.6), broccoli("broccoli-3", -18.2, 7.4), broccoli("broccoli-4", 14.8, -13),
    egg("egg-1", 15.8, 12.8, -0.8), egg("egg-2", -13.2, 14.6, 0.7),
    carrots("carrots-1", -18.6, 1.6, 1.5), carrots("carrots-2", 10, 16.8, -0.5),
    tomato("tomato-1", 19, 1.6), tomato("tomato-2", -9.4, 17.6),
    jelly("jelly-1", -11.8, -10.6, 0.5), jelly("jelly-2", 11.9, -10.6, -0.5),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -3.4], [3.5, 0, -3.4], [0, 0, -1], [-6.4, 0, 0.6], [6.4, 0, 0.6], [-13.4, 0, -1.6], [13.4, 0, -1.6], [-9, 0, 10.6], [9, 0, 10.6]],
  bossStart: [-4.6, 0, -2.6],
  photo: [[-5.4, 5.6, 17.5], [0.8, 2.6, -8]],
};
