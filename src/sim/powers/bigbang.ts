import { STEP } from "../../contract.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ } from "../math.ts";
import { HERO } from "../tuning.ts";
import { flatDist } from "../world.ts";
import { busy, shoot, splash, turnInto, type Power } from "./shared.ts";

/**
 * The little big bang. He draws himself together, jumps toward the marked one, is as large as a house for a moment, and stamps: everybody around him falls over, with or without a lid.
 * `grow` 0.5: in the air, `pos` is he himself, `far` how far he jumps. `bang` 0.45: he has landed, `r` is the circle that counts. Then he is small again.
 */
const TIME = { grow: 0.5, bang: 0.45 };
const JUMP = 4;
const R = 3.3;

export const bigbang: Power = {
  again: 3, tied: true, over: true, reach: { range: JUMP + R - 1, speed: 13, ground: true, lids: false },
  start(w, u, use, goal) {
    busy(u, TIME.grow + TIME.bang);
    shoot(w, use, "grow", u.pos, u.heading, R, TIME.grow, goal ? Math.min(JUMP, Math.max(0, flatDist(goal.pos, u.pos) - 0.8)) : 1.5);
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!;
    if (s.act === "bang") {
      if (s.t >= s.dur) s.act = "";
      return;
    }
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    s.pos[0] += (dirX(s.heading) * s.far * STEP) / s.dur;
    s.pos[2] += (dirZ(s.heading) * s.far * STEP) / s.dur;
    pushOut(w.ground, s.pos, HERO.r);
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    if (s.t < s.dur) return;
    u.mind.vx = u.mind.vz = 0;
    splash(w, s);
    turnInto(s, "bang", TIME.bang);
  },
};
