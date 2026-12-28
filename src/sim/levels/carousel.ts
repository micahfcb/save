import { STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { CAROUSEL_CENTER as CENTER, carouselPoint } from "../bosses/merry.ts";
import { makeDizzy } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, headingOf, TAU, wrap } from "../math.ts";
import { HERO } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const R = 5.95, SPEED = .38, DECK = .12;
const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: 0 });

/** The warm-up carousel lends one brief ride. Its horse can knock one nearby crook dizzy. */
const loop: WaveIdea = {
  start(w) {
    const phase = Math.PI - .91;
    w.state.idea = {
      x: { phase, rider: 0, seat: -1, left: 0, rest: .85, ready: 0, caught: w.state.idea?.x.caught ?? 0 },
      parts: [part("ring0", [CENTER[0], DECK, CENTER[2]], "turn", R),
        ...[0, 1, 2].map((i) => part("saddle0", carouselPoint(phase + i * TAU / 3, R, .58), i === 1 ? "busy" : "empty", .64))],
    };
  },
  step(w) {
    const idea = w.state.idea!, hero = active(w), parts = idea.parts!, x = idea.x;
    x.phase = wrap(x.phase + SPEED * STEP);
    parts[0].heading = x.phase;
    if (x.rest > 0) x.rest -= STEP;
    if (x.rider && x.left > 0) {
      x.left -= STEP;
      const radius = flatDist(hero.pos, CENTER);
      const h = headingOf(hero.pos[0] - CENTER[0], hero.pos[2] - CENTER[2]);
      const outward = dirX(h) * hero.mind.vx + dirZ(h) * hero.mind.vz;
      if (x.rider !== hero.id || hero.carries !== undefined || hero.act === "squashed" || radius > R + .85 || outward > 2.3 || x.left <= 0) {
        x.rider = 0;
        x.seat = -1;
        x.rest = 2.4;
      } else {
        const p = carouselPoint(h + SPEED * STEP, radius, hero.pos[1]);
        hero.pos[0] = p[0];
        hero.pos[2] = p[2];
        pushOut(w.ground, hero.pos, HERO.r);
      }
    }
    for (let i = 0; i < 3; i++) {
      const p = parts[i + 1], h = x.phase + i * TAU / 3;
      p.pos = carouselPoint(h, R, p.pos[1]);
      p.heading = wrap(h + Math.PI / 2);
      p.act = i === 1 ? "busy" : x.seat === i ? "ridden" : "empty";
      if (p.act === "ridden" && x.ready) {
        const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < 1.45);
        if (c) {
          makeDizzy(w, c);
          x.ready = 0;
          x.caught++;
          say(w, { type: "boss", what: "caught", pos: at(c.pos), stage: 0 });
        }
      } else if (p.act === "empty" && !x.rider && x.rest <= 0 && hero.act === "move" &&
                 hero.carries === undefined && flatDist(hero.pos, p.pos) <= 1.19) {
        const toward = hero.mind.vx * -dirX(h) + hero.mind.vz * -dirZ(h);
        if (toward > .65) {
          x.rider = hero.id;
          x.seat = i;
          x.left = 1.45;
          x.ready = 1;
          p.act = "ridden";
          say(w, { type: "boss", what: "board", pos: at(p.pos), stage: 0 });
        }
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || idea.x.rider || w.state.phaseT < 2.2) return null;
    const a = active(w);
    const p = idea.parts!.filter((s) => s.act === "empty").sort((x, y) => flatDist(a.pos, x.pos) - flatDist(a.pos, y.pos))[0];
    return p ? { hint: "merry-wave", at: p.pos } : null;
  },
};

export const carousel: LevelTable[] = [{ idea: loop, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
