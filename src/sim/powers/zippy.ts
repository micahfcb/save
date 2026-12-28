/** A denim pouch sweeps up to three crooks into its zipper and leaves them dizzy. */
import { STEP } from "../../contract.ts";
import { makeDizzy, makeStuck } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 17, FAR = 9, RADIUS = 1.15;
const WIDTH = 1.45, ZIP = 0.35, FADE = 0.36;

function row(w: World, s: Shot, spread: number): void {
  const ids = s.units ?? [];
  ids.forEach((id, i) => {
    const u = w.byId.get(id);
    if (u?.act !== "stuck") return;
    const d = (i - (ids.length - 1) / 2) * spread;
    u.pos[0] = s.pos[0] - dirZ(s.heading) * d;
    u.pos[1] = 0;
    u.pos[2] = s.pos[2] + dirX(s.heading) * d;
    pushOut(w.ground, u.pos, CROOK_R);
  });
}
function close(w: World, s: Shot, first: Body, dx: number, dz: number): void {
  if (!reach(w, s, first, dx, dz)) {
    turnInto(s, "fade", FADE);
    return;
  }
  const group = [first];
  const far = (u: Body) => hyp(u.pos[0] - first.pos[0], u.pos[2] - first.pos[2]);
  const others = units(w).filter((u) => u !== first && isAwake(u) && far(u) < 2.55).sort((a, b) => far(a) - far(b));
  for (const u of others) {
    if (group.length >= 3) break;
    const x = u.pos[0] - s.pos[0], z = u.pos[2] - s.pos[2], d = hyp(x, z) || 1;
    if (cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.24, "ball") < d - 0.05) continue;
    if (reach(w, s, u, dx, dz)) group.push(u);
  }
  s.pos[0] = first.pos[0];
  s.pos[1] = 0.14;
  s.pos[2] = first.pos[2];
  s.r = WIDTH;
  s.units = group.map((u) => u.id);
  for (const u of group) {
    makeStuck(w, u, ZIP + 0.1);
    u.dur = Math.max(u.dur, ZIP + 2 * STEP);
  }
  row(w, s, 0.54);
  turnInto(s, "zip", ZIP);
  landed(w, s);
}
export const zippy: Power = {
  again: 2.7, reach: { range: 8.7, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.28);
    const s = shoot(w, use, "out", [u.pos[0], 0.14, u.pos[2]], u.heading, RADIUS, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "zip") {
      if (s.t < s.dur) {
        row(w, s, 0.54);
        return;
      }
      row(w, s, 1.12);
      for (const id of s.units ?? []) {
        const u = w.byId.get(id);
        if (u?.act === "stuck") makeDizzy(w, u);
      }
      turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 2, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(s.far - s.gone, SPEED * STEP), go = cast(w.ground, x, z, dx, dz, move, 0.39, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let first: Body | undefined, near = Infinity;
    for (const u of units(w)) {
      if (!isAwake(u) || distToLine(u.pos[0], u.pos[2], x, z, s.pos[0], s.pos[2]) > RADIUS + CROOK_R) continue;
      const along = (u.pos[0] - x) * dx + (u.pos[2] - z) * dz;
      if (along < -0.24 || along >= near || (go < move - 1e-9 && along > go)) continue;
      near = along;
      first = u;
    }
    if (first) close(w, s, first, dx, dz);
    else if (go < move - 1e-9 || s.gone >= s.far - 1e-9) turnInto(s, "fade", FADE);
  },
};
