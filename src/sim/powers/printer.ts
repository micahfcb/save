import { STEP } from "../../contract.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A printed wall. `print` 0.42: the nozzle runs to and fro before the marked one, up to 7 m away, and a curved wall grows there, layer by layer, `heading` is where he was looking.
 * `stand` 1.1: everybody who runs into it goes dizzy (`r` along the wall, `deep` through it), also behind a lid. One "hit" for the first ones.
 */
export const WALL = { far: 7.5, r: 2.9, deep: 1.7, print: 0.42, stand: 1.1 };

export const printer: Power = {
  again: 2.7, over: true, reach: { range: WALL.far, speed: 18, ground: false, lids: false },
  start(w, u, use, goal) {
    let x = u.pos[0] + dirX(u.heading) * 4;
    let z = u.pos[2] + dirZ(u.heading) * 4;
    if (goal) [x, z] = ahead(u, goal, 18);
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    busy(u, 0.4);
    shoot(w, use, "print", [x, 0, z], u.heading, WALL.r, WALL.print);
  },
  step(w, s) {
    if (s.act === "print" && s.t >= s.dur) turnInto(s, "stand", WALL.stand);
    if (s.act !== "stand") return;
    const before = s.use.hits;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id)) continue;
      const x = c.pos[0] - s.pos[0];
      const z = c.pos[2] - s.pos[2];
      const along = x * dirX(s.heading) + z * dirZ(s.heading);
      if (hyp(x, z) > s.r || Math.abs(along) > WALL.deep + CROOK_R) continue;
      reach(w, s, c, 0, 0, true);
    }
    if (s.use.hits > before) landed(w, s);
    if (s.t + STEP >= s.dur) s.act = "";
  },
};
