import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { cast, pushOut } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf } from "../math.ts";
import { CROOK_R, HERO } from "../tuning.ts";
import { isAwake, setAct, units } from "../world.ts";
import { ahead, busy, landed, reach, shoot, turnInto, type Power } from "./shared.ts";

/**
 * The horn charge. `scrape` 0.24: his foot scrapes. `run` (up to 9 m, at 13 m/s): head down he runs through a whole row, a lid or not. The first three stay on his three horns (`units`, act "carried"), everybody else tumbles over. `pos` is he himself, and nothing can hit him meanwhile.
 * `toss` 0.45: he throws his head up, and the three fly off and lie before him, dizzy.
 */
export const HORN = { scrape: 0.24, speed: 13, far: 9, r: 1.35, toss: 0.45, many: 3 };
/** Where they sit on him: to the side and up, for the left, the right and the middle horn. */
const SEATS = [[-0.62, 1.35], [0.62, 1.35], [0, 0.75]];

export const tricky: Power = {
  again: 3.4, tied: true, over: true, holds: true, reach: { range: 8, speed: HORN.speed, ground: true, lids: false },
  start(w, u, use, goal) {
    if (goal) {
      const [x, z] = ahead(u, goal, HORN.speed);
      u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    }
    const s = shoot(w, use, "scrape", u.pos, u.heading, HORN.r, HORN.scrape);
    s.far = cast(w.ground, u.pos[0], u.pos[2], dirX(s.heading), dirZ(s.heading), HORN.far, HERO.r, "walk");
    s.units = [];
    busy(u, HORN.scrape + s.far / HORN.speed + HORN.toss);
    u.mind.safe = Math.max(u.mind.safe, 0.3);
  },
  step(w, s) {
    const u = w.byId.get(s.by)!, dx = dirX(s.heading), dz = dirZ(s.heading), up = s.units!.map((id) => w.byId.get(id)!);
    u.mind.safe = Math.max(u.mind.safe, 0.1);
    if (s.act === "scrape") {
      if (s.t < s.dur) return;
      turnInto(s, "run", Math.max(STEP, s.far / HORN.speed));
      s.vel[0] = dx * HORN.speed;
      s.vel[2] = dz * HORN.speed;
      return;
    }
    const seat = (i: number, on: number, more: number) => {
      const [side, high] = SEATS[i], c = up[i], x = side * (1 + on * 0.9), k = 0.75 + on;
      c.pos[0] = s.pos[0] - dz * x + dx * k;
      c.pos[2] = s.pos[2] + dx * x + dz * k;
      c.pos[1] = Math.max(0, high + more);
      c.heading = s.heading;
    };
    if (s.act === "toss") {
      const k = Math.min(1, s.t / s.dur);
      up.forEach((_, i) => seat(i, k * 1.7, 5 * k * (1 - k) - k * SEATS[i][1]));
      if (k < 1) return;
      for (const c of up) {
        c.pos[1] = 0;
        c.carriedBy = undefined;
        pushOut(w.ground, c.pos, CROOK_R);
        makeDizzy(w, c);
      }
      s.units = [];
      s.act = "";
      return;
    }
    const x = s.pos[0], z = s.pos[2], go = Math.min(s.far - s.gone, HORN.speed * STEP);
    s.gone += go;
    s.pos[0] += dx * go;
    s.pos[2] += dz * go;
    for (const c of units(w)) {
      if (!isAwake(c) || s.met.has(c.id) || distToLine(c.pos[0], c.pos[2], x, z, s.pos[0], s.pos[2]) >= s.r + CROOK_R) continue;
      if (up.length < HORN.many) {
        s.met.add(c.id);
        s.use.hits++;
        calm(w, c);
        setAct(c, "carried");
        c.carriedBy = u.id;
        s.units!.push(c.id);
        up.push(c);
      } else reach(w, s, c, 0, 0, true);
      landed(w, s);
    }
    const end = s.gone >= s.far - 1e-6;
    if (end) pushOut(w.ground, s.pos, HERO.r);
    u.pos[0] = s.pos[0];
    u.pos[2] = s.pos[2];
    up.forEach((_, i) => seat(i, 0, 0));
    if (!end) return;
    u.mind.vx = u.mind.vz = 0;
    turnInto(s, "toss", HORN.toss);
  },
};
