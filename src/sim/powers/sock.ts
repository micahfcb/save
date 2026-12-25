import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, isAwake, say, setAct, units, type Body, type World } from "../world.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * His mouth shoots out. `out` up to 8 m at 28 m/s, r 0.8, `pos` = the front of his mouth. The first one whom it meets is swallowed.
 * `back`: the same time again, at least 0.2, `units` = [the crook], and then he has him in his hands already.
 */
const SPEED = 28;
const FAR = 8;
const HAND = 1.4;

export const sock: Power = {
  again: 2, reach: { range: FAR, speed: SPEED, ground: true, lids: true },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    const far = FAR + 0.5;
    busy(u, (2 * far) / SPEED);
    const s = shoot(w, use, "out", [u.pos[0], HAND, u.pos[2]], u.heading, 0.8, far / SPEED, far, goal?.id ?? 0);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    const c = s.units && w.byId.get(s.units[0]);
    if (s.act === "back") {
      const k = Math.min(1, STEP / Math.max(STEP, s.dur - s.t + STEP));
      for (let i = 0; i < 3; i += 2) {
        const step = (u.pos[i] - s.pos[i]) * k;
        s.pos[i] += step;
        s.vel[i] = step / STEP;
      }
      if (c) {
        c.pos[0] = s.pos[0];
        c.pos[1] = Math.max(0, s.pos[1] - 0.6);
        c.pos[2] = s.pos[2];
      }
      if (s.t < s.dur) return;
      s.act = "";
      if (c) take(w, u, c);
      return;
    }
    bend(w, s, 4, SPEED);
    const dx = dirX(s.heading);
    const dz = dirZ(s.heading);
    const x = s.pos[0];
    const z = s.pos[2];
    const go = cast(w.ground, x, z, dx, dz, SPEED * STEP, 0.4, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    let stopped = go < SPEED * STEP - 1e-9 || s.gone >= s.far;
    let best = Infinity;
    let found: Body | undefined;
    for (const o of units(w)) {
      if (!isAwake(o) || distToLine(o.pos[0], o.pos[2], x, z, s.pos[0], s.pos[2]) > CROOK_R + s.r) continue;
      const d = hyp(o.pos[0] - u.pos[0], o.pos[2] - u.pos[2]);
      if (d < best) {
        best = d;
        found = o;
      }
    }
    if (found) {
      stopped = true;
      if (reach(w, s, found, dx, dz)) {
        calm(w, found);
        setAct(found, "carried");
        found.carriedBy = u.id;
        s.units = [found.id];
        landed(w, s);
        say(w, { type: "grab", unit: u.id, victim: found.id });
      }
    }
    if (!stopped) return;
    const time = Math.max(0.2, s.gone / SPEED);
    turnInto(s, "back", time);
    if (u.act === "kick") u.dur = u.t + time + STEP;
  },
};
/** He is back with somebody: into his hands, or before his feet when they are full or he is not played any more. */
function take(w: World, u: Body, c: Body): void {
  if (u.id === w.state.active && u.carries === undefined && u.act !== "squashed" && u.act !== "turned" && u.act !== "catchAndSlam") {
    u.carries = c.id;
    setAct(u, "carry");
    w.wait.chosen = false;
  } else spill(w, c);
}
/** Whoever he holds in his mouth falls out, dizzy. */
export function spill(w: World, c: Body): void {
  c.carriedBy = undefined;
  c.pos[1] = 0;
  makeDizzy(w, c);
  say(w, { type: "plop", unit: c.id, pos: at(c.pos) });
}
/** Whom the sock or the vacuum has caught, and who has no other hold. */
export const heldBy = (w: World, s: Shot): Body[] => (((s.kind === "scribble" || s.kind === "sock") || s.kind === "vacuum") && s.units ? s.units.map((id) => w.byId.get(id)!) : []);
