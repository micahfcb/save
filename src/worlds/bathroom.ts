import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The floor of a giant bathroom: wet tiles, brass and foam.
 *
 * The trick: two drains with a bowl of turning water. Beside each hangs the chain of a cistern, on the side away from the middle, so whoever stands at the chain
 * has the drain between him and the boss. The way from both drains to the jail is free.
 */
/** How far the bowl reaches. Bad guys are dragged in there. Heroes fly over it. */
export const BOWL = 3;
/** Where the pipe with the cistern stands, seen from its chain, away from the drain. */
const PIPE = 1.35;
const PLACES = [{ x: -6.2, z: 1.2, turn: -1.45 }, { x: 6.8, z: -3.6, turn: 1.65 }];
const CHAIN = 3.9;

/** The middle of each drain, and where its chain hangs. */
export const DRAINS: { pos: V3; chain: V3 }[] = PLACES.map(({ x, z, turn }) => ({ pos: [x, 0, z], chain: [x + Math.sin(turn) * CHAIN, 0, z - Math.cos(turn) * CHAIN] }));
const pipes: Solid[] = PLACES.map(({ x, z, turn }, i) => ({
  id: `cistern-${i + 1}`, look: "cistern", pos: [x + Math.sin(turn) * (CHAIN + PIPE), 0, z - Math.cos(turn) * (CHAIN + PIPE)], turn: turn + Math.PI, shape: { kind: "round", r: 0.6 }, h: 6,
}));
const duck = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "duck", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.6 }, h: 2.4, bouncy: true });
const soap = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "soap", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.4, d: 2.1 }, h: 1.3, bouncy: true });
const bottle = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "bottle", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.35 }, h: 5.4 });
const roll = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "roll", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.25 }, h: 2 });

export const bathroom: WorldSpec = {
  id: "bathroom",
  boss: "plop",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    ...pipes,
    duck("duck-1", -13.6, 9.4, 0.9), duck("duck-2", 14.6, 6.6, -1.1),
    soap("soap-1", -12.6, -9.2, 0.5), soap("soap-2", 11.8, -12.2, -0.5), soap("soap-3", 3.4, 6.6, 0.35),
    bottle("bottle-1", -18.4, -3.6, 0.6), bottle("bottle-2", 18.6, -4.4, -0.5), bottle("bottle-3", -17.8, 4.6, 1),
    { id: "cup-1", look: "cup", pos: [12.6, 0, 14], turn: 0.4, shape: { kind: "round", r: 1.5 }, h: 3 },
    roll("roll-1", -3.4, -7.2, 0.3), roll("roll-2", 18.8, 1.8, 0),
  ],
  props: [],
  photo: [[-1.5, 6.2, 17.5], [1.2, 3.6, -8]],
  heroStart: [0, 0, 15],
  crookStarts: [[-6.2, 0, 0.4], [6.8, 0, -4.2], [0, 0, -2], [-3.6, 0, -1.6], [3.4, 0, -6.4], [-11, 0, -4.6], [11.6, 0, 1.6], [-7.4, 0, 6.8], [8.6, 0, 4.6]],
  bossStart: [-6.2, 0, 1.2],
};
