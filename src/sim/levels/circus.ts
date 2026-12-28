import { STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { BALANCE_CENTER as C, PLATE_RADIUS, balanceSurface } from "../bosses/balance.ts";
import { makeDizzy } from "../crooks/state.ts";
import { approach, clamp, distToLine } from "../math.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const DECK = .45, BALL = .60;
const part = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: 0 });

/** A small practice roll teaches the weight shift and bowls over a nearby crook. */
const practice: WaveIdea = {
  start(w, wave) {
    const side = wave === 2 ? -1 : 1;
    w.state.idea = {
      x: { side, vx: 0, cool: 0, caught: w.state.idea?.x.caught ?? 0 },
      parts: [part("plate", [C[0], DECK, C[2]], "roll", PLATE_RADIUS), part("pivot", [C[0], DECK, C[2]], "ready"),
        part("ball", [C[0] - side * 1.14, DECK + BALL, C[2]], "roll", BALL),
        part("pillow", [C[0] + 7.55 * side, .28, C[2]], "ready", 1.46)],
    };
  },
  step(w) {
    const idea = w.state.idea!, [plate, , ball, pillow] = idea.parts!, hero = active(w);
    const weight = flatDist(hero.pos, C) < PLATE_RADIUS && hero.act !== "turned" && hero.act !== "squashed" ? hero.pos[0] - C[0] : 0;
    plate.t = approach(plate.t, -clamp(.0143 * weight, -.064, .064), .16 * STEP);
    idea.x.cool = Math.max(0, idea.x.cool - STEP);
    const fromX = ball.pos[0];
    idea.x.vx = (idea.x.vx + (-20 * Math.sin(plate.t) - (fromX - C[0]) * .10) * STEP) * .99;
    ball.pos[0] += idea.x.vx * STEP;
    const hitEdge = Math.abs(ball.pos[0] - C[0]) > PLATE_RADIUS - .21;
    if (hitEdge) {
      const side = Math.sign(ball.pos[0] - C[0]);
      ball.pos[0] = C[0] + side * (PLATE_RADIUS - .21);
      idea.x.vx *= -.64;
      if (side === idea.x.side) Object.assign(pillow, { act: "cushion", t: 0 });
    }
    if (pillow.act === "cushion" && (pillow.t += STEP) > .55) pillow.act = "ready";
    ball.pos[1] = balanceSurface(ball.pos[0], ball.pos[2], 0, plate.t, DECK) + BALL;
    ball.t += (ball.pos[0] - fromX) / BALL;
    if (idea.x.cool > 0 || Math.abs(idea.x.vx) < .48) return;
    const hit = units(w).find((c) => isAwake(c) && distToLine(c.pos[0], c.pos[2], fromX, ball.pos[2], ball.pos[0], ball.pos[2]) < 1.08);
    if (!hit) return;
    makeDizzy(w, hit);
    idea.x.cool = 1.1;
    idea.x.caught++;
    say(w, { type: "boss", what: "caught", pos: at(hit.pos), stage: 0 });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 2.2) return null;
    return { hint: "balance-wave", at: [C[0] + 5.7 * idea.x.side, .49, C[2]] };
  },
};

export const circus: LevelTable[] = [{ idea: practice, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
