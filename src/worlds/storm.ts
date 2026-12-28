import type { Solid, V3, WorldSpec } from "../contract.ts";

/**
 * A wet roof at night, high over a city of neon. A spark has to be carried to the big bulbs, so the ways between them are open:
 * everything that hides somebody stands at the rim, and only low vents and two skylights lie farther in.
 * The third bulb hangs from a wire and glides over the middle. The two billboards on springs send a thrown crook to the jail.
 */
const vent = (id: string, x: number, z: number): Solid => ({ id, look: "vent", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 0.95 }, h: 1.3 });
const cooler = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "cooler", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.2, d: 2 }, h: 1.7 });
const sign = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "sign", pos: [x, 0, z], turn, shape: { kind: "box", w: 5, d: 0.7 }, h: 2.5, bouncy: true });
const lamp = (id: string, x: number, z: number): Solid => ({ id, look: "socket", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 0.75 }, h: 2.4 });

/** The big bulbs, see src/sim/spark.ts. `to`: it hangs from a wire and glides from `pos` to there and back. */
export const BULBS: { id: string; pos: V3; to?: V3 }[] = [{ id: "a", pos: [-8.4, 0, -0.6] }, { id: "b", pos: [8.4, 0, -0.6] }, { id: "c", pos: [-6.5, 0, 4.4], to: [6.5, 0, 4.4] }, { id: "d", pos: [-7.6, 0, 9.4] }];
/** The plates that give a spark in the waves. */
export const PLUGS: V3[] = [[0, 0, 8.4], [0, 0, -3.6]];

export const storm: WorldSpec = {
  id: "storm",
  boss: "zap",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    { id: "tank", look: "tank", pos: [-16.6, 0, -8.4], turn: 0, shape: { kind: "round", r: 2.1 }, h: 7 },
    { id: "hut", look: "hut", pos: [16.8, 0, -8.2], turn: -0.5, shape: { kind: "box", w: 4.4, d: 3.6 }, h: 4.4 },
    { id: "mast", look: "mast", pos: [-17.4, 0, 9.6], turn: 0, shape: { kind: "round", r: 0.8 }, h: 9 },
    { id: "chimney", look: "chimney", pos: [17.6, 0, 8.8], turn: 0.3, shape: { kind: "box", w: 2.4, d: 2.4 }, h: 3.6 },
    sign("sign-west", -11, -7.4, Math.PI / 2), sign("sign-east", 11, -7.4, -Math.PI / 2),
    vent("vent-1", -14.6, 1.6), vent("vent-2", 14.8, 1.8),
    cooler("cooler-1", -12.6, 13.4, 0.7), cooler("cooler-2", 12.4, 14, -0.6),
    lamp("a", -8.4, -0.6), lamp("b", 8.4, -0.6), lamp("d", -7.6, 9.4),
  ],
  props: [],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, 1], [3.5, 0, 0.6], [0, 0, -7], [-11, 0, 4], [11, 0, 4.4], [-5, 0, -8], [5, 0, -8], [-12.6, 0, -3], [12.6, 0, -2.6]],
  bossStart: [0, 0, -7.5],
  photo: [[1.64, 0.79, 12.83], [0.09, 2.33, -10]],
};
