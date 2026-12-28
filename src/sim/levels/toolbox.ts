import { STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { BOLT_CENTER as CENTER, spannerPoint } from "../bosses/bolt.ts";
import { makeDizzy } from "../crooks/state.ts";
import { clamp, distToLine, hyp, TAU, wrap } from "../math.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const R = 4.55;
const p = (id: string, pos: V3, act: string, dur = 0): Part => ({ id, pos: at(pos), act, t: 0, dur, heading: Math.PI });

/** A walk against the warm-up wrench turns its head and catches nearby crooks. */
const wrench: WaveIdea = {
  start(w, wave) {
    const turn = wave === 1 ? .17 : wave === 2 ? -.44 : .93, dir = wave === 2 ? -1 : 1;
    const parts = [
      p("thread", [CENTER[0], .12, CENTER[2]], "fixed", .98),
      p("spanner", [CENTER[0], .67, CENTER[2]], "ready", R),
      p("grip", spannerPoint(turn, R, .55), "ready", .65),
      ...Array.from({ length: 4 }, (_, i) => {
        const a = i * TAU / 4;
        const mark = p("arrow", spannerPoint(a, R, .06), dir > 0 ? "cw" : "ccw", 1.05);
        mark.heading = Math.PI - a - dir * Math.PI / 2;
        return mark;
      }),
    ];
    w.state.idea = { x: { turn, dir, last: turn, ready: .9, driven: 0, caught: w.state.idea?.x.caught ?? 0 }, parts };
  },
  step(w) {
    const idea = w.state.idea!, [_, spanner, grip] = idea.parts!, x = idea.x, hero = active(w);
    const angle = Math.atan2(hero.pos[0] - CENTER[0], hero.pos[2] - CENTER[2]);
    const delta = clamp(wrap(angle - x.last) * x.dir, 0, .04);
    x.last = angle;
    x.ready = Math.max(0, x.ready - STEP);
    const turning = hero.act === "move" && hero.carries === undefined && flatDist(hero.pos, grip.pos) <= 1.52 &&
      delta > .001 && hyp(hero.mind.vx, hero.mind.vz) >= .65;
    if (turning) {
      if (spanner.act !== "turn") say(w, { type: "boss", what: "grip", pos: at(grip.pos), stage: 0 });
      x.turn += delta * x.dir;
      x.driven += delta;
    } else x.driven = 0;
    spanner.act = turning ? "turn" : "ready";
    grip.act = turning ? "held" : "ready";
    spanner.heading = Math.PI - x.turn;
    grip.pos = spannerPoint(x.turn, R, .55);
    if (!turning || x.driven < .16 || x.ready > 0) return;
    const near = units(w).filter((c) => isAwake(c) &&
      flatDist(c.pos, CENTER) > 1.15 && distToLine(c.pos[0], c.pos[2], CENTER[0], CENTER[2], grip.pos[0], grip.pos[2]) < .86).slice(0, 2);
    if (!near.length) return;
    x.ready = 3.4;
    x.caught += near.length;
    for (const c of near) makeDizzy(w, c);
    say(w, { type: "boss", what: "caught", pos: at(near[0].pos), stage: 0 });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 2.1) return null;
    const grip = idea.parts![2], follow = flatDist(active(w).pos, grip.pos) < 1.45;
    const aim = follow ? spannerPoint(idea.x.turn + idea.x.dir * .30, R, .06) : grip.pos;
    return { hint: "bolt-wave", at: aim };
  },
};

export const toolbox: LevelTable[] = [{ idea: wrench, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
