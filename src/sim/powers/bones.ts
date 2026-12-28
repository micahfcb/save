import { STEP, type V3 } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, isAwake, units, type World } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const BONE = { speed: 15, far: 8.5, r: 0.82, side: 0.9, fade: 0.14, many: 3 };
type Boomerang = Shot & { from: V3; to: V3 };

function fly(w: World, s: Boomerang, to: V3): void {
  const k = Math.min(1, s.t / s.dur), [x, y, z] = s.from, [tx, ty, tz] = to;
  const dx = tx - x, dz = tz - z, d = hyp(dx, dz) || 1;
  const swing = Math.sin(k * Math.PI), side = Math.min(BONE.side, d * 0.24) * swing;
  const [px, , pz] = s.pos;
  const nx = x + k * dx - (dz / d) * side, nz = z + k * dz + (dx / d) * side;
  s.pos[0] = nx;
  s.pos[1] = y + k * (ty - y) + swing * (s.act === "out" ? 0.88 : 0.52);
  s.pos[2] = nz;
  if (hyp(nx - px, nz - pz) > 0.002) s.heading = headingOf(nx - px, nz - pz);
  if (s.use.hits >= BONE.many) return;
  for (const u of units(w)) {
    if (!isAwake(u) || s.met.has(u.id) || distToLine(u.pos[0], u.pos[2], px, pz, nx, nz) > s.r + CROOK_R) continue;
    reach(w, s, u, 0, 0, true);
    landed(w, s);
    if (s.use.hits >= BONE.many) break;
  }
}

/** A thrown fossil bends around on its return, tickling up to three crooks across both legs. */
export const bones: Power = {
  again: 2.8, over: true, reach: { range: BONE.far, speed: BONE.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    const [x, z] = goal ? ahead(u, goal, BONE.speed) : [u.pos[0] + dirX(u.heading) * 3, u.pos[2] + dirZ(u.heading) * 3];
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const dx = dirX(u.heading), dz = dirZ(u.heading), d = Math.min(BONE.far, hyp(x - u.pos[0], z - u.pos[2]));
    const far = cast(w.ground, u.pos[0], u.pos[2], dx, dz, d, 0.28, "ball");
    const origin: V3 = [u.pos[0], u.pos[1] + 1.05, u.pos[2]];
    const to: V3 = [origin[0] + dx * far, 1.08, origin[2] + dz * far];
    busy(u, 0.28);
    const s = shoot(w, use, "out", origin, u.heading, BONE.r, Math.max(0.19, far / BONE.speed));
    Object.assign(s, { from: origin, to });
  },
  step(w, shot) {
    const s = shot as Boomerang;
    if (s.act === "out") {
      fly(w, s, s.to);
      if (s.t < s.dur) return;
      s.from = at(s.pos);
      turnInto(s, "back", Math.max(0.25, s.dur * 0.92 + 0.1));
    } else if (s.act === "back") {
      const u = w.byId.get(s.by);
      const to: V3 = u ? [u.pos[0], u.pos[1] + 1.05, u.pos[2]] : s.to;
      fly(w, s, to);
      if (s.t >= s.dur) turnInto(s, "fade", BONE.fade);
    } else if (s.t >= s.dur) s.act = "";
  },
};
