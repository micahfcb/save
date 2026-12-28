/** The giant glove closes around up to three nearby crooks and drops them dizzy in a row. */
import { STEP } from "../../contract.ts";
import { calm } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type Body, type World } from "../world.ts";
import { spill } from "./sock.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 16, FAR = 9.2, HAND = 0.72, CLOSE = 0.22, FADE = 0.38;
const MAX = 3;

function setRow(w: World, s: Shot): void {
  const ids = s.units ?? [];
  ids.forEach((id, i) => {
    const c = w.byId.get(id);
    if (!c || c.carriedBy !== s.by || c.act !== "carried") return;
    const d = (i - (ids.length - 1) / 2) * 0.65;
    c.pos[0] = s.pos[0] - dirZ(s.heading) * d;
    c.pos[1] = 0.23;
    c.pos[2] = s.pos[2] + dirX(s.heading) * d;
    pushOut(w.ground, c.pos, CROOK_R);
  });
}
function catchCrooks(w: World, s: Shot, first: Body, dx: number, dz: number): void {
  if (!reach(w, s, first, dx, dz)) {
    turnInto(s, "fade", FADE);
    return;
  }
  const group = [first];
  const near = units(w).filter((c) => c !== first && isAwake(c) && hyp(c.pos[0] - first.pos[0], c.pos[2] - first.pos[2]) < 2.55)
    .sort((a, b) => hyp(a.pos[0] - first.pos[0], a.pos[2] - first.pos[2]) - hyp(b.pos[0] - first.pos[0], b.pos[2] - first.pos[2]));
  for (const c of near) {
    if (group.length >= MAX) break;
    const x = c.pos[0] - s.pos[0], z = c.pos[2] - s.pos[2], d = hyp(x, z) || 1;
    if (cast(w.ground, s.pos[0], s.pos[2], x / d, z / d, d, 0.26, "ball") < d - 0.05) continue;
    if (reach(w, s, c, dx, dz)) group.push(c);
  }
  s.units = group.map((c) => c.id);
  for (const c of group) {
    calm(w, c);
    setAct(c, "carried");
    c.carriedBy = s.by;
  }
  setRow(w, s);
  turnInto(s, "catch", CLOSE);
  landed(w, s);
}
export const keeper: Power = {
  again: 2.6, tied: true, holds: true,
  reach: { range: 8.8, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    busy(u, 0.32);
    const s = shoot(w, use, "out", [u.pos[0], HAND, u.pos[2]], u.heading, 1.1, FAR / SPEED, FAR, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "catch") {
      setRow(w, s);
      if (s.t < s.dur) return;
      for (const id of s.units ?? []) {
        const c = w.byId.get(id);
        if (c?.act === "carried" && c.carriedBy === s.by) spill(w, c);
      }
      s.units = undefined;
      turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 2, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), x = s.pos[0], z = s.pos[2];
    const move = Math.min(s.far - s.gone, SPEED * STEP), go = cast(w.ground, x, z, dx, dz, move, 0.42, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.r = 1.1 + 0.25 * s.gone / FAR;
    let first: Body | undefined, best = Infinity;
    for (const c of units(w)) {
      if (!isAwake(c) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) > s.r + CROOK_R) continue;
      const d = (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
      if (d < -0.22 || d > best || (go < move - 1e-9 && d > go)) continue;
      first = c;
      best = d;
    }
    if (first) catchCrooks(w, s, first, dx, dz);
    else if (go < move - 1e-9 || s.gone >= s.far - 1e-9) turnInto(s, "fade", FADE);
  },
};
