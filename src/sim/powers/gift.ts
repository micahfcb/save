import { STEP } from "../../contract.ts";
import { calm, makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { headingOf, hyp } from "../math.ts";
import { CROOK_R } from "../tuning.ts";
import { at, isAwake, setAct, units, type Body, type World } from "../world.ts";
import { ahead, busy, landed, shoot, turnInto, type Power, type Shot } from "./shared.ts";

/**
 * A small present for the marked one. `toss` 0.42 s: it flies up to 7 m in an arc, also over lids. `burst` 0.3: it springs open, and a ribbon runs to each of up to four within r (2.9),
 * `units` = they, act "carried", they stand still. `bow` 0.45: all of them are tied up and dizzy at its start. One "hit".
 */
export const PRESENT = { far: 7, r: 2.9, many: 4, high: 5.2, from: 1.5 };
const TOSS = 0.42;
const BURST = 0.3;
const BOW = 0.45;

const near = (w: World, s: Shot): Body[] =>
  units(w)
    .filter((c) => isAwake(c) && hyp(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]) < s.r)
    .sort((a, b) => hyp(a.pos[0] - s.pos[0], a.pos[2] - s.pos[2]) - hyp(b.pos[0] - s.pos[0], b.pos[2] - s.pos[2]))
    .slice(0, PRESENT.many);

export const gift: Power = {
  again: 2.7, tied: true, holds: true, over: true, reach: { range: PRESENT.far, speed: PRESENT.far / TOSS, ground: false, lids: false },
  start(w, u, use, goal) {
    let x = u.pos[0] + Math.sin(u.heading) * 4;
    let z = u.pos[2] - Math.cos(u.heading) * 4;
    if (goal) [x, z] = ahead(u, goal, hyp(goal.pos[0] - u.pos[0], goal.pos[2] - u.pos[2]) / TOSS);
    u.heading = headingOf(x - u.pos[0], z - u.pos[2]);
    const land: [number, number, number] = [x, 0, z];
    pushOut(w.ground, land, 0.3);
    busy(u, 0.35);
    const s = shoot(w, use, "toss", [u.pos[0], PRESENT.from, u.pos[2]], u.heading, PRESENT.r, TOSS);
    s.vel[0] = (land[0] - u.pos[0]) / TOSS;
    s.vel[2] = (land[2] - u.pos[2]) / TOSS;
  },
  step(w, s) {
    if (s.act === "toss") {
      const k = Math.min(1, s.t / s.dur);
      s.pos[0] += s.vel[0] * STEP;
      s.pos[2] += s.vel[2] * STEP;
      s.pos[1] = PRESENT.from * (1 - k) + PRESENT.high * k * (1 - k);
      if (s.t < s.dur) return;
      s.pos[1] = 0;
      const caught = near(w, s);
      for (const c of caught) {
        calm(w, c);
        setAct(c, "carried");
        c.carriedBy = s.by;
      }
      s.units = caught.map((c) => c.id);
      turnInto(s, "burst", BURST);
      return;
    }
    if (s.t < s.dur) return;
    if (s.act === "bow") {
      s.act = "";
      return;
    }
    const all = s.units!.map((id) => w.byId.get(id)!);
    for (const c of all) {
      c.carriedBy = undefined;
      pushOut(w.ground, c.pos, CROOK_R);
      makeDizzy(w, c);
    }
    s.use.hits = all.length;
    s.vel = at([0, 0, 0]);
    turnInto(s, "bow", BOW);
    if (all.length) landed(w, s);
  },
};
