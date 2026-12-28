import type { Solid, V3, WorldSpec } from "../contract.ts";

/** Everything taller than a hero stands near the edge. The middle, 11 m around, is free for the boss. */
/** The front of a thing looks along (-sin turn, cos turn): to the middle. */
const inward = (x: number, z: number) => Math.atan2(x, -z);
const cocoa = (id: string, x: number, z: number): Solid => ({ id, look: "cocoa", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3.6, d: 0.9 }, h: 4.4 });
const creamrock = (id: string, x: number, z: number): Solid => ({ id, look: "creamrock", pos: [x, 0, z], turn: inward(x, z), shape: { kind: "box", w: 3, d: 2 }, h: 3 });
/** The ball bounces off it. */
const waferrock = (id: string, x: number, z: number): Solid => ({ id, look: "waferrock", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.4 }, h: 1.5, bouncy: true });

export const COOKIE_Z = -1.85;
export const COOKIE_CENTER: V3 = [0, 0, COOKIE_Z];
export const PAD_SIDE = 4.25, TURN_STEP = 3;

export const cookiecanyon: WorldSpec = {
  id: "cookiecanyon",
  boss: "crumble",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    cocoa("cocoa-1", -13.4, -13.4), cocoa("cocoa-2", 13.4, -13.4), cocoa("cocoa-3", -19, -4.6), cocoa("cocoa-4", 19, -4.6), cocoa("cocoa-5", -17.4, 10.4), cocoa("cocoa-6", 17.4, 10.4),
    creamrock("creamrock-1", -19, 3.4), creamrock("creamrock-2", 19, 3.2),
    waferrock("waferrock-1", -12.6, -5), waferrock("waferrock-2", 12.8, -4.4), waferrock("waferrock-3", -12.8, 7.4), waferrock("waferrock-4", 13, 6.6),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-4, 0, 1], [4, 0, 1], [-9, 0, 0.5], [9.5, 0, 0.5], [-5, 0, 8], [5, 0, 8]],
  bossStart: COOKIE_CENTER,
  /** The photo in the museum: eye, and where it looks. */
  photo: [[-3.6, 5.4, 19], [0.6, 2.4, -9]],
};
