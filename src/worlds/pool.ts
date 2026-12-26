import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A swimming pool on the hottest day of the summer. Everybody splashes about in shallow water, and the toys of blown-up vinyl float in it.
 *
 * The trick: two foot pumps with hoses. Whoever stands on one pumps, and only two at the same time are enough. So the middle stays free: the pumps move to other places in it.
 */
/** How near to the middle of a pump somebody has to be. */
export const PUMP_R = 1.35;
/** The fountain of the waves, and the home of the boss. */
export const FOUNTAIN = { x: 0, z: -2.4, /** One pump, and both. */ one: 5.8, two: 10 };
/** Where the pumps float in each round. In the third they swim round the middle, `turn` radians in a second. */
export const PUMPS: { at: [number, number][]; turn: number }[] = [
  { at: [[-4.7, 3.4], [4.7, 3.4]], turn: 0 },
  { at: [[-8.6, 1.2], [8.6, -0.6]], turn: 0 },
  { at: [[-6.6, 0.4], [6.6, 0.4]], turn: 0.13 },
];
/** The middle of their round. */
export const ROUND = { x: 0, z: 0.4 };

const round = (look: string, r: number, h: number, bouncy = true) => (id: string, x: number, z: number, turn = 0): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "round", r }, h, bouncy });
const ring = round("ring", 1.75, 1.15), ball = round("ball", 1.45, 2.8), palm = round("palm", 1.5, 5.2), bird = round("bird", 1.9, 3.8);
const lilo = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "lilo", pos: [x, 0, z], turn, shape: { kind: "box", w: 2.3, d: 4 }, h: 0.8, bouncy: true });
const melon = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "melon", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.2, d: 1.5 }, h: 2, bouncy: true });

export const pool: WorldSpec = {
  id: "pool",
  boss: "splash",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    ring("ring-1", -13.6, 8.6), ring("ring-2", 12.4, -10.6), ring("ring-3", 3.6, 9.8),
    ball("ball-1", -11.8, -9.4), ball("ball-2", 14.6, 8.4),
    lilo("lilo-1", 13.8, 1.6, 0.35), lilo("lilo-2", -7.2, 13.6, 1.1),
    melon("melon-1", -14.4, 0.2, 1.2),
    palm("palm-1", -17.6, -5.6), palm("palm-2", 18.4, -4.6),
    bird("bird-1", 9.6, 15.6, -0.5),
  ],
  props: [],
  photo: [[-2.5, 6.4, 18], [0.8, 3, -7]],
  heroStart: [0, 0, 15],
  crookStarts: [[-1.6, 0, -2.4], [1.8, 0, -3.4], [0, 0, -5.4], [-6.4, 0, -4.4], [6.6, 0, -5.4], [-9.6, 0, 4.6], [9.4, 0, 4.4], [-2.4, 0, -9], [4.4, 0, -9.4]] as V3[],
  bossStart: [FOUNTAIN.x, 0, FOUNTAIN.z],
};
