/** A small jelly trampoline opens under the crooks and lets them land dizzy. */
import { STEP } from "../../contract.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, headingOf, hyp } from "../math.ts";
import { isAwake, setAct, units, type World } from "../world.ts";
import { makeDizzy } from "../crooks/state.ts";
import { ahead, bend, busy, landed, reach, shoot, turnInto, type Power, type Shot } from "./shared.ts";

const SPEED = 18, FAR = 8.5;
const RADIUS = 1.7, BASE = 0.14, HEIGHT = 1.85;
const SPRING = 0.67, FADE = 0.32;

function spring(w: World, s: Shot): void {
  s.pos[1] = BASE;
  const targets = units(w).filter((u) => isAwake(u) && hyp(u.pos[0] - s.pos[0], u.pos[2] - s.pos[2]) < RADIUS + 0.4);
  const near = targets.sort((a, b) => hyp(a.pos[0] - s.pos[0], a.pos[2] - s.pos[2]) - hyp(b.pos[0] - s.pos[0], b.pos[2] - s.pos[2])).slice(0, 3);
  s.units = [];
  for (const u of near) {
    if (!reach(w, s, u, 0, 0, true)) continue;
    setAct(u, "bounce");
    s.units.push(u.id);
  }
  if (s.units.length) landed(w, s);
  turnInto(s, "spring", SPRING);
}
export const wobble: Power = {
  again: 2.8, over: true,
  reach: { range: 8, speed: SPEED, ground: true, lids: false },
  start(w, u, use, goal) {
    let far = FAR;
    if (goal) {
      const [x, z] = ahead(u, goal, SPEED);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
      far = Math.min(FAR, Math.max(0.48, hyp(x - u.pos[0], z - u.pos[2])));
    }
    busy(u, 0.26);
    const s = shoot(w, use, "lob", [u.pos[0], 0.48, u.pos[2]], u.heading, RADIUS, far / SPEED, far, goal?.id);
    s.vel[0] = dirX(u.heading) * SPEED;
    s.vel[2] = dirZ(u.heading) * SPEED;
  },
  step(w, s) {
    if (s.act === "fade") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    if (s.act === "spring") {
      const k = Math.min(1, s.t / s.dur);
      for (const id of s.units ?? []) {
        const u = w.byId.get(id);
        if (u?.act !== "bounce") continue;
        u.pos[1] = HEIGHT * 4 * k * (1 - k);
        if (k === 1) makeDizzy(w, u);
      }
      if (k === 1) turnInto(s, "fade", FADE);
      return;
    }
    bend(w, s, 1.6, SPEED);
    const dx = dirX(s.heading), dz = dirZ(s.heading), move = Math.min(s.far - s.gone, SPEED * STEP);
    const go = cast(w.ground, s.pos[0], s.pos[2], dx, dz, move, 0.36, "ball");
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    s.gone += go;
    s.pos[1] = 0.48 + 0.62 * Math.sin(Math.PI * (s.gone / s.far));
    if (go < move - 1e-9 || s.gone >= s.far - 1e-9) spring(w, s);
  },
};
