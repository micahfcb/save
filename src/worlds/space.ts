import type { PropSpec, Solid, WorldSpec } from "../contract.ts";

/**
 * The round hall of a planetarium. Six little planets lie on brass cups around the middle, where the Black Hole floats. Whoever comes from outside
 * and kicks one sends it to him, so the cups stand farther out than he goes, and nothing stands between them and the middle.
 * Everything taller than a hero stands near the wall.
 */
const cup = (id: string, x: number, z: number): PropSpec => ({ id, kind: "pepper", pos: [x, 0, z], r: 1.4, start: true });
/** A tall brass telescope on three legs, a globe of the sky in its frame, a pile of round cushions, and a drum of brass with a sprung velvet top. */
const scope = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "scope", pos: [x, 0, z], turn, shape: { kind: "round", r: 1.35 }, h: 4.4 });
const globe = (id: string, x: number, z: number): Solid => ({ id, look: "globe", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.45 }, h: 2.6 });
const bench = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "bench", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.8, d: 1.5 }, h: 1.1 });
const drum = (id: string, x: number, z: number): Solid => ({ id, look: "drum", pos: [x, 0, z], turn: 0, shape: { kind: "round", r: 1.6 }, h: 1.7, bouncy: true });

export const space: WorldSpec = {
  id: "space",
  boss: "blackhole",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    scope("scope-1", -18.2, -7.4, 0.9), scope("scope-2", 18.4, -7, -0.8), scope("scope-3", 16.2, 12, -2.3),
    globe("globe-1", -16.4, 11.6), globe("globe-2", 18.8, 3.4),
    bench("bench-1", -12.8, 15, 0.7), bench("bench-2", 11.2, 16, -0.6), bench("bench-3", -18.9, 2, 1.5),
    drum("drum-1", -11.8, -12.4), drum("drum-2", 11.9, -12.3),
  ],
  props: [cup("cup-1", -4.8, 8.6), cup("cup-2", 4.8, 8.6), cup("cup-3", -10.2, 2.2), cup("cup-4", 10.2, 2.2), cup("cup-5", -8.2, -6.4), cup("cup-6", 8.2, -6.4)],
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -6], [3.5, 0, -6], [0, 0, -1], [-6.4, 0, 0.6], [6.4, 0, 0.6], [-13.4, 0, -1.6], [13.4, 0, -1.6], [-9, 0, 10.6], [9, 0, 10.6]],
  photo: [[5.4, 3.8, 19.1], [-0.9, 1.9, -6.5]], bossStart: [0, 0, -3],
};
