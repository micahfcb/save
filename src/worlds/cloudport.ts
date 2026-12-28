import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const cloudbank = (id: string, x: number, z: number): Solid => ({ id, look: "cloudbank", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const terminal = (id: string, x: number, z: number): Solid => ({ id, look: "terminal", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const stack = (id: string, x: number, z: number): Solid => ({ id, look: "stack", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const RUNWAY: readonly V3[] = [[0, 0, -9], [0, 0, -4], [0, 0, 1], [0, 0, 6]];
export const FALSE_ROW: readonly V3[] = [[4.7, 0, -4], [4.7, 0, 1], [4.7, 0, 6]];
export const SIGNAL_BOX: V3 = [6.6, 0, -1.4];

export const cloudport: WorldSpec = {
  id: "cloudport",
  boss: "jumbo",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    cloudbank("cloudbank-1", -13.4, -13.4), cloudbank("cloudbank-2", 13.4, -13.4), cloudbank("cloudbank-3", -19, -4.6), cloudbank("cloudbank-4", 19, -4.6), cloudbank("cloudbank-5", -17.4, 10.4), cloudbank("cloudbank-6", 17.4, 10.4),
    terminal("terminal-1", -19, 3.4), terminal("terminal-2", 19, 3.2),
    stack("stack-1", -12.6, -5), stack("stack-2", 12.8, -4.4), stack("stack-3", -12.8, 7.4), stack("stack-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: [-8.5, 5.25, -9.0],
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
