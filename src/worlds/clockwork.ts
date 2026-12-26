import type { Solid, WorldSpec } from "../contract.ts";

/**
 * The room behind the dial of a clock tower. In the middle a great cog lies flat in the floor (sim/bosses/clock.ts, PLATE): at the end it turns and carries everybody along.
 * Nothing stands on it or near it, because he is approached from all sides there. Tall things stand near the wall.
 */
/** A cog that stands on its edge in a cradle, a weight on its chain, an oil can as tall as two heroes, and a coiled spring with a leather top: bouncy. */
const wheel = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "wheel", pos: [x, 0, z], turn, shape: { kind: "box", w: 4.6, d: 1.5 }, h: 4.4 });
const weight = (id: string, x: number, z: number): Solid => ({ id, look: "weight", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.2 }, h: 3.4 });
const can = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "can", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.4 }, h: 3 });
const spring = (id: string, x: number, z: number): Solid => ({ id, look: "spring", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.6 }, h: 1.7, bouncy: true });

export const clockwork: WorldSpec = {
  id: "clockwork",
  boss: "clock",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    wheel("wheel-1", -17.2, -6.4, 1.2), wheel("wheel-2", 17.4, -6, -1.2), wheel("wheel-3", -15.8, 11.6, -0.9),
    weight("weight-1", 18.6, 4.2), weight("weight-2", -19.2, 3.4), weight("weight-3", 9.4, 17.4),
    can("can-1", 15.2, 12.4, -0.7),
    spring("spring-1", -11.6, -12.4), spring("spring-2", 11.8, -12.3),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-6.4, 0, 0.6], [6.4, 0, 0.6], [-12.4, 0, -1.6], [12.4, 0, -1.6], [-9, 0, 9.6], [9, 0, 9.6]],
  photo: [[-5.2, 7.2, 19], [1.3, 3.5, -8]], bossStart: [0, 0, -4],
};
