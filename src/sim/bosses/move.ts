import { STEP, type Boss } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp, wrap } from "../math.ts";
import { active, type World } from "../world.ts";

/** A big body stays on the open page: not at the edge, and not in the pockets beside the jail, where nobody sees it. */
const EDGE = 4;
const FRONT = 3;
export function keepOpen(w: World, p: [number, number, number]): void {
  const g = w.ground;
  const k = Math.min(1, (g.radius - EDGE) / (hyp(p[0], p[2]) || 1));
  p[0] *= k;
  p[2] *= k;
  const d = g.door;
  const f = (p[0] - d.x) * d.nx + (p[2] - d.z) * d.nz;
  if (f >= FRONT) return;
  p[0] += d.nx * (FRONT - f);
  p[2] += d.nz * (FRONT - f);
}

const place: [number, number, number] = [0, 0, 0];
const best: [number, number, number] = [0, 0, 0];
/** Free ground `far` before the hero as the camera looks, or to the side where there is room. For somebody of radius r. The next call overwrites it. */
export function ahead(w: World, far: number, r: number): [number, number, number] {
  const a = active(w);
  let most = -99;
  for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7]) {
    const h = w.camera + turn;
    place[0] = a.pos[0] + dirX(h) * far;
    place[2] = a.pos[2] + dirZ(h) * far;
    keepOpen(w, place);
    pushOut(w.ground, place, r);
    const x = place[0] - a.pos[0];
    const z = place[2] - a.pos[2];
    // Far enough from him, and not much to the side.
    const value = Math.min(far, hyp(x, z)) - Math.abs(wrap(headingOf(x, z) - w.camera)) * 2;
    if (value <= most) continue;
    most = value;
    best[0] = place[0];
    best[2] = place[2];
  }
  return best;
}

const goal: [number, number, number] = [0, 0, 0];
/** Walks a big body towards a place and round what stands in the way. `b.x.side` keeps the side on which he goes round. */
export function glide(w: World, b: Boss, x: number, z: number, speed: number, near: number, r: number): void {
  goal[0] = x;
  goal[2] = z;
  keepOpen(w, goal);
  const dx = goal[0] - b.pos[0];
  const dz = goal[2] - b.pos[2];
  const d = hyp(dx, dz);
  if (d <= near) return;
  const step = Math.min(d - near, speed * STEP);
  const fromX = b.pos[0];
  const fromZ = b.pos[2];
  b.pos[0] += (dx / d) * step;
  b.pos[2] += (dz / d) * step;
  if (!pushOut(w.ground, b.pos, r)) return;
  const gone = ((b.pos[0] - fromX) * dx + (b.pos[2] - fromZ) * dz) / d;
  if (gone > step * 0.6) return;
  // Head-on against something: along it.
  b.x.side ||= 1;
  const more = Math.min(step, speed * STEP);
  const wasX = b.pos[0];
  const wasZ = b.pos[2];
  b.pos[0] += (-dz / d) * more * b.x.side;
  b.pos[2] += (dx / d) * more * b.x.side;
  pushOut(w.ground, b.pos, r);
  if (hyp(b.pos[0] - wasX, b.pos[2] - wasZ) < more * 0.2) b.x.side = -b.x.side;
}
