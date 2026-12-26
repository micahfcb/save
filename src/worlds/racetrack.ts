import type { Solid, WorldSpec } from "../contract.ts";

/**
 * A toy race track on a play table at sunset. The loop (src/sim/bosses/turbo-track.ts) is flat, so everybody can fly and run over it.
 * Inside it four low things give cover in the waves. The wall of tires in the middle is where the first switch leads, the car wash on the right belongs to the second one.
 * Tall things stand outside of the loop. Walls of tires throw everybody back: two of them face each other before the jail.
 */
const box = (id: string, look: string, x: number, z: number, turn: number, w: number, d: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn, shape: { kind: "box", w, d }, h, ...(bouncy && { bouncy }) });
const round = (id: string, look: string, x: number, z: number, r: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h });

export const racetrack: WorldSpec = {
  id: "racetrack",
  boss: "turbo",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    box("tires-0", "tires", 1.6, -0.6, 0, 4.4, 1.3, 1.3, true),
    box("wash", "wash", 17.2, -8.5, -Math.PI / 2, 4.4, 4.6, 4.4),
    box("tires-1", "tires", -10.4, -12.2, 1.35, 3.4, 1.3, 1.3, true), box("tires-2", "tires", 10.4, -12.2, -1.35, 3.4, 1.3, 1.3, true),
    box("tires-3", "tires", -18.2, 7.4, 1.1, 3.6, 1.3, 1.3, true), box("tires-4", "tires", 18.2, 6.6, -1.1, 3.6, 1.3, 1.3, true),
    box("tool-1", "toolbox", -8.6, -2.4, 0.4, 3.4, 1.8, 1.6), box("tool-2", "blocks", 10.4, 1.4, -0.35, 3.2, 1.8, 1.6),
    box("tool-3", "blocks", -8.4, 4.9, -0.3, 3.2, 1.8, 1.6), box("tool-4", "toolbox", 7.4, 5.6, 0.35, 3.4, 1.8, 1.6),
    round("tower-1", "wheels", -18.7, -6.4, 1.5, 5), round("tower-2", "can", 19.4, 0.6, 1.4, 4.4), round("tower-3", "can", -13.4, 15.4, 1.4, 4.4), round("tower-4", "wheels", 14, 14.9, 1.5, 5),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-4, 0, -4.5], [5, 0, -4.5], [0, 0, 2.5], [-9, 0, 1.4], [6.4, 0, 1.6], [-13, 0, 3], [13.4, 0, 5.5], [-4.4, 0, 8.6], [4.6, 0, 8.6]],
  bossStart: [0, 0, -6.5],
  photo: [[-1.5, 6.4, 16.5], [1.2, 1.6, -8]],
};
