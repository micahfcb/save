import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { isAwake, setAct, units, type Body } from "../world.ts";
import { bend, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * A net out of his back. `net` up to 8 m at 17 m/s, `r` grows from 0.6 to 1.7: it takes up to three along, `units` = they, act "carried", in one bundle.
 * `bundle` 0.45: there they lie, dizzy, and the net falls off. One "hit", at its start. A lid does not stop a net.
 */
export const NET = { far: 8, speed: 17, from: 0.6, to: 1.7, many: 3 };
const BUNDLE = 0.45;

export const spider: Power = {
  again: 2.6, tied: true, holds: true, over: true, reach: { range: NET.far, speed: NET.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, 0.35);
    const s = shoot(w, use, "net", [u.pos[0] + dirX(u.heading) * 0.8, 0.9, u.pos[2] + dirZ(u.heading) * 0.8], u.heading, NET.from, NET.far / NET.speed, NET.far, goal?.id ?? 0);
    s.vel[0] = dirX(u.heading) * NET.speed;
    s.vel[2] = dirZ(u.heading) * NET.speed;
    s.units = [];
  },
  step(w, s) {
    if (s.act === "bundle") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    const caught = s.units!.map((id) => w.byId.get(id)!);
    if (!caught.length) bend(w, s, 4, NET.speed);
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = cast(w.ground, x, z, dx, dz, NET.speed * STEP, 0.4, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.r = NET.from + (NET.to - NET.from) * Math.min(1, s.gone / 4);
    const ahead = (c: Body) => (c.pos[0] - x) * dx + (c.pos[2] - z) * dz;
    const met = units(w).filter((c) => isAwake(c) && distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) < CROOK_R + s.r).sort((a, b) => ahead(a) - ahead(b));
    for (const c of met) {
      if (caught.length >= NET.many) break;
      reach(w, s, c, dx, dz, true);
      calm(w, c);
      setAct(c, "carried");
      c.carriedBy = s.by;
      s.units!.push(c.id);
      caught.push(c);
    }
    caught.forEach((c, i) => {
      const a = (i / Math.max(2, caught.length)) * Math.PI * 2 + s.heading;
      const r = caught.length > 1 ? 0.65 : 0;
      const k = Math.min(1, STEP * 14);
      c.pos[0] += (s.pos[0] + Math.cos(a) * r - c.pos[0]) * k;
      c.pos[2] += (s.pos[2] + Math.sin(a) * r - c.pos[2]) * k;
    });
    // With three in it, it is full.
    if (go >= NET.speed * STEP - 1e-9 && s.gone < s.far && caught.length < NET.many) return;
    for (const c of caught) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.units = [];
    turnInto(s, "bundle", BUNDLE);
    if (caught.length) landed(w, s);
  },
};
