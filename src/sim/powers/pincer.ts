import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const CRABS = { far: 9.24, speed: 13.8, radius: 0.76, pinch: 0.28, fade: 0.15, many: 4 };
const ROW = [-1.03, 0, 1.03];

function sweep(w: World, s: Shot, x: number, z: number, dx: number, dz: number, d: number): void {
  const lanes = ROW.map(side => {
    const sx = x - dz * side, sz = z + dx * side;
    const step = cast(w.ground, sx, sz, dx, dz, d, s.r * 0.65, "ball");
    return [sx, sz, sx + dx * step, sz + dz * step] as const;
  });
  for (const c of units(w)) {
    if (s.use.hits >= CRABS.many) return;
    if (!isAwake(c) || s.met.has(c.id)) continue;
    if (!lanes.some(([ax, az, bx, bz]) => distToLine(c.pos[0], c.pos[2], ax, az, bx, bz) < s.r + CROOK_R)) continue;
    reach(w, s, c, dx, dz, true);
    s.units!.push(c.id);
    landed(w, s);
  }
}

/** Three crabs scuttle abreast. Their side claws clip the crooks across a wide lane. */
export const pincer: Power = {
  again: 2.72, over: true, reach: { range: CRABS.far - 0.5, speed: CRABS.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, CRABS.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.3);
    const s = shoot(w, use, "scuttle", [u.pos[0], 0, u.pos[2]], u.heading, CRABS.radius, CRABS.far / CRABS.speed, CRABS.far);
    s.units = [];
    s.vel[0] = dirX(s.heading) * CRABS.speed;
    s.vel[2] = dirZ(s.heading) * CRABS.speed;
  },
  step(w, s) {
    if (s.act === "scuttle") {
      const [x, , z] = s.pos, dx = dirX(s.heading), dz = dirZ(s.heading);
      const max = Math.min(CRABS.speed * STEP, s.far - s.gone), d = cast(w.ground, x, z, dx, dz, max, s.r * 0.65, "ball");
      s.pos[0] += dx * d;
      s.pos[2] += dz * d;
      s.gone += d;
      sweep(w, s, x, z, dx, dz, d);
      if (d < max - 1e-6 || s.gone >= s.far - 1e-6) turnInto(s, "pinch", CRABS.pinch);
    } else if (s.act === "pinch") {
      if (s.t >= s.dur) turnInto(s, "fade", CRABS.fade);
    } else if (s.t >= s.dur) s.act = "";
  },
};
