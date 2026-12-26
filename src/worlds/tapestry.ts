import type { PropSpec, Solid, V3, WorldSpec } from "../contract.ts";

/**
 * The court of a castle that is woven from end to end. Six striped banners hang in a half circle before the jail, each on a stand with a cord at its inner side.
 * Whoever pulls a cord rolls that banner up. A banner stops nobody, so the way to the jail stays free for throws.
 */
export const BANNER = { /** Half the width of the cloth, its lower and its upper edge. */ half: 1.75, low: 0.2, top: 4.1, /** The cord: so far aside and before the cloth. */ cord: 2.0, before: 0.55, /** Whoever hides there stands so far before the cloth. */ stand: 0.75 };
/** Where they look: a little before the middle. */
const FACE = { x: 0, z: 4 };
const PLACES: [number, number][] = [[-12.4, -1.8], [-9.8, -6.6], [-5.9, -10.2], [5.9, -10.2], [9.8, -6.6], [12.4, -1.8]];
export type Hang = { /** Middle of the cloth on the ground. */ pos: V3; heading: number; /** Out of the front, and along the cloth to the side of the cord. */ fx: number; fz: number; sx: number; sz: number; cord: V3; stand: V3 };
export const HANGS: Hang[] = PLACES.map(([x, z]) => {
  const l = Math.hypot(FACE.x - x, FACE.z - z);
  const fx = (FACE.x - x) / l;
  const fz = (FACE.z - z) / l;
  // The cord hangs at the side that is nearer to the middle.
  const k = x < 0 ? -1 : 1;
  const sx = fz * -k;
  const sz = -fx * -k;
  return {
    pos: [x, 0, z], heading: Math.atan2(fx, -fz), fx, fz, sx, sz,
    cord: [x + sx * BANNER.cord + fx * BANNER.before, 0, z + sz * BANNER.cord + fz * BANNER.before],
    stand: [x + fx * BANNER.stand, 0, z + fz * BANNER.stand],
  };
});

const banner = (h: Hang, i: number): PropSpec => ({ id: `banner-${i}`, kind: "banner", pos: h.pos, r: 2, start: true });
const spool = (id: string, x: number, z: number, r: number, h: number): Solid => ({ id, look: "spool", pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h });
const pouf = (id: string, x: number, z: number, turn: number): Solid => ({ id, look: "pouf", pos: [x, 0, z], turn, shape: { kind: "box", w: 3.4, d: 2 }, h: 1.5, bouncy: true });
const round = (id: string, look: string, x: number, z: number, r: number, h: number): Solid => ({ id, look, pos: [x, 0, z], turn: 0, shape: { kind: "round", r }, h });

export const tapestry: WorldSpec = {
  id: "tapestry",
  boss: "crest",
  radius: 22,
  jail: { pos: [0, 0, -17], turn: Math.PI, w: 9, d: 6, h: 6.5, doorW: 4.6 },
  solids: [
    round("tower-1", "tower", -17.6, -8.8, 2, 8), round("tower-2", "tower", 17.6, -8.8, 2, 8),
    pouf("pouf-1", -18.6, 3.2, 1.4), pouf("pouf-2", 18.6, 3.2, -1.4), pouf("pouf-3", -11.6, -13.6, 0.55), pouf("pouf-4", 11.6, -13.6, -0.55),
    spool("spool-1", -15.6, 10.6, 1.5, 3.2), spool("spool-2", 15.2, 11.6, 1.3, 2.8), round("yarn", "yarn", 18.4, 8, 1.3, 2.5), round("pins", "pins", -18.4, 7.4, 1.4, 2.2),
    round("knight-1", "chess", -10.6, 15.4, 1.1, 3.4), round("knight-2", "chess", 10.6, 15.8, 1.1, 3.4),
  ],
  props: HANGS.map(banner),
  heroStart: [0, 0, 15],
  crookStarts: [[-3.5, 0, -5], [3.5, 0, -5], [0, 0, -7], [-7, 0, 0.5], [7, 0, 0.5], [-5.5, 0, 4], [5.5, 0, 4], [-8.5, 0, 9], [8.5, 0, 9]],
  bossStart: [0, 0, -7],
  photo: [[-3.4, 4.6, 14], [1.2, 3.2, -6]],
};
