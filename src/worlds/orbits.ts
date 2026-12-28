import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A sunny park of planets. In the middle of it three orbits are laid into the stone, and nothing stands on them (sim/bosses/quasar-planets.ts, ORBITS): planets as large as snowballs roll there.
 * Everything tall stands on the grass around them.
 */
/** A planet cut out of a hedge on its trunk, with a ring or without, a rocket cut out of a hedge, a fountain with a ball of stone that floats on the water, and a moon of rubber with craters: bouncy. */
const globe = (id: string, x: number, z: number): Solid => ({ id, look: "globe", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.5 }, h: 4.6 });
const saturn = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "saturn", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.7 }, h: 5 });
const rocket = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "rocket", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.4 }, h: 5.4 });
const fountain = (id: string, x: number, z: number): Solid => ({ id, look: "fountain", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.9 }, h: 2.4 });
const moon = (id: string, x: number, z: number): Solid => ({ id, look: "moon", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.7 }, h: 1.7, bouncy: true });

export const orbits: WorldSpec = {
  id: "orbits",
  boss: "quasar",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    saturn("saturn-1", -17.4, -5.6, 0.5), rocket("rocket-1", 17.6, -5.4, -0.3), globe("globe-1", 18.4, 5),
    globe("globe-2", -18.6, 4.2), fountain("fountain-1", -13.4, 13.2), saturn("saturn-2", 13.2, 14, -0.7),
    moon("moon-1", -12.2, -11.8), moon("moon-2", 12.2, -11.8),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-6.4, 0, 0.6], [6.4, 0, 0.6], [-12.4, 0, -1.6], [12.4, 0, -1.6], [-9, 0, 9.6], [9, 0, 9.6]],
  photo: [[-7.5, 9.5, 17.5], [1.2, 1.2, -5]], bossStart: [0, 0, -1],
};
