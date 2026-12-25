import { hyp } from "./math.ts";
import { cast, met } from "./ground.ts";
import type { Body, World } from "./world.ts";

/** The way round things. Turns a wish into a direction that is free for the next two metres. */
const TURNS = [0.5, 1, 1.5, 2, 2.6];
const LOOK = 2.2;

export function steer(w: World, u: Body, dx: number, dz: number, speed: number): void {
  const m = u.mind;
  const l = hyp(dx, dz);
  m.speed = speed;
  if (l < 1e-4 || speed === 0) {
    m.wx = 0;
    m.wz = 0;
    return;
  }
  dx /= l;
  dz /= l;
  const x = u.pos[0];
  const z = u.pos[2];
  let best = cast(w.ground, x, z, dx, dz, LOOK, 0.5, "walk");
  m.wx = dx;
  m.wz = dz;
  if (best >= LOOK) return;
  // The side on which the obstacle's skin leads on. It is kept, so nobody trembles before a wall.
  const slide = met.nx * -dz + met.nz * dx;
  if (Math.abs(slide) > 0.25) m.side = slide > 0 ? 1 : -1;
  for (const turn of TURNS) {
    for (let k = 0; k < 2; k++) {
      const a = turn * (k === 0 ? m.side : -m.side);
      const c = Math.cos(a);
      const s = Math.sin(a);
      const tx = dx * c - dz * s;
      const tz = dx * s + dz * c;
      const free = cast(w.ground, x, z, tx, tz, LOOK, 0.5, "walk");
      if (free > best + 0.05) {
        best = free;
        m.wx = tx;
        m.wz = tz;
        if (free >= LOOK) {
          if (k === 1) m.side = -m.side;
          return;
        }
      }
    }
  }
}

/** Towards a place, slower near it, and still when there. True on arrival. */
export function goTo(w: World, u: Body, x: number, z: number, speed: number, near = 0.3): boolean {
  const dx = x - u.pos[0];
  const dz = z - u.pos[2];
  const d = hyp(dx, dz);
  if (d < near) {
    u.mind.wx = 0;
    u.mind.wz = 0;
    return true;
  }
  const pace = speed * Math.min(1, 0.3 + d / 1.5);
  const a = w.byId.get(w.state.active)!;
  // A wall in between, and the place is near the played hero: the known way to him.
  if (d > LOOK && hyp(x - a.pos[0], z - a.pos[2]) < 9.5 && hyp(u.pos[0] - a.pos[0], u.pos[2] - a.pos[2]) > 2 && cast(w.ground, u.pos[0], u.pos[2], dx / d, dz / d, d, 0.5, "walk") < d - 0.3 && w.field.way(u.pos[0], u.pos[2])) {
    steer(w, u, w.field.out.x, w.field.out.z, pace);
  } else steer(w, u, dx, dz, pace);
  return false;
}
