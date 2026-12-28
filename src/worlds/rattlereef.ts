import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The bottom of a sea of cloth: sand of velvet, felt corals, kelp of ribbons. In the middle lies a big baby rattle, and there stands a hoop with a net.
 * Whoever kicks the rattle through the hoop is followed there by everybody who likes the sound.
 */
export type Reef = { /** Where the rattle lies. */ toy: V3; hoop: V3; /** So far beside the exact direction a kick still goes into the hoop, in radians. */ cone: number };
/** The three rounds of the fight. In the third one the hoop swims to and fro: see SWIM. */
export const REEF: Reef[] = [
  { toy: [0, 0, 0.6], hoop: [-3.4, 0, -6.4], cone: 0.95 },
  { toy: [1.2, 0, -0.4], hoop: [-5.4, 0, -5], cone: 0.78 },
  { toy: [0, 0, 0.6], hoop: [0, 0, -6.4], cone: 0.56 },
];
/** The hoop of the third round goes round the rattle on a piece of a circle. */
export const SWIM = { r: 7, side: 0.85, every: 13 };
/** The two sleepy clams of the second round. */
export const CLAMS: V3[] = [[-3.4, 0, 2.2], [4, 0, 2.2]];
/** He swims round here. */
export const LOOP = { x: 0, z: -6.6, rx: 9.8, rz: 4.6 };

const round = (id: string, look: string, x: number, z: number, r: number, h: number, bouncy = false): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h, bouncy });

export const rattlereef: WorldSpec = {
  id: "rattlereef",
  boss: "rattle",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    round("coral-1", "coral", -14.6, -10.6, 1.9, 4.6), round("coral-2", "coral", 14.8, -10.2, 1.9, 4.6), round("coral-3", "coral", -18.4, 3.4, 1.8, 4.4), round("coral-4", "coral", 18.4, 3, 1.8, 4.4),
    round("urchin-1", "urchin", -13.2, 0.4, 1.4, 1.9, true), round("urchin-2", "urchin", 13.4, 0.8, 1.4, 1.9, true), round("urchin-3", "urchin", -9.6, 12.4, 1.3, 1.8, true), round("urchin-4", "urchin", 9.8, 12.6, 1.3, 1.8, true),
    round("sponge-1", "sponge", -15.8, 10, 1.4, 4.2), round("sponge-2", "sponge", 15.8, 10, 1.4, 4.2),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-4.6, 0, -4], [3.4, 0, -5.6], [0.4, 0, -7.6], [-7.4, 0, -1], [6.6, 0, -1.4], [-5.6, 0, 4], [5.6, 0, 4], [-8.5, 0, 8], [8.5, 0, 8]],
  bossStart: [-5.6, 0, -9.4],
  photo: [[-3.4, 3.4, 9.6], [-1, 2.8, -6]],
};
