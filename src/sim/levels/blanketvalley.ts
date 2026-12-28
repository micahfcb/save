import type { V3 } from "../../contract.ts";
import { makeSpot, type Spot } from "../bosses/boss.ts";
import { PILE, flatOnWay, go, part, stepPile } from "../bosses/tricky-pillows.ts";
import { makeDizzy } from "../crooks/state.ts";
import { hyp } from "../math.ts";
import { BALL } from "../tuning.ts";
import { active, at, isAwake, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/**
 * Low heaps of pillows lie in the valley. A bad guy who runs into one sticks with his head in it, the feathers fly, and he is dizzy. Heroes fly over them. A flat one becomes fat again with a kick, or by itself after a while.
 * That is the trick of the boss already. `state.idea.parts`: "pile", see bosses/tricky-pillows.ts. `x.caught` counts. Events { type: "boss", what }: caught, puff.
 */
const PLACES: V3[] = [[-4.4, 0, 6], [4.8, 0, 3.8], [-0.8, 0, -2.4], [-8, 0, -1.4], [8.2, 0, -4.2]];
const MANY = [3, 4, 4];
/** Nothing happens on the first look at the place. */
const CALM = 1.2, BACK = 12;
export const HEAP = 1.4;
const spots = PLACES.map((_, i): Spot => ({ ...makeSpot(-2 - i), r: HEAP, pick: true })), some: Spot[] = [];
const tell = (w: World, what: string, pos: V3) => say(w, { type: "boss", what, pos: at(pos), stage: 0 });

const heaps: WaveIdea = {
  start(w, wave) {
    const a = active(w).pos, busy = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]) < 2.5 || units(w).some((u) => u.side === "crook" && hyp(u.pos[0] - p[0], u.pos[2] - p[2]) < HEAP + 0.8);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: PLACES.filter((p) => !busy(p)).slice(0, MANY[wave - 1]).map((p) => part("pile", p, "fat")) };
  },
  step(w) {
    const idea = w.state.idea!;
    for (const p of idea.parts!) {
      stepPile(p);
      if (p.act === "limp" && p.t > BACK) {
        go(p, "puff", PILE.puff);
        tell(w, "puff", p.pos);
      }
      if (p.act !== "fat" || w.state.phaseT < CALM) continue;
      const c = units(w).find((u) => isAwake(u) && hyp(u.pos[0] - p.pos[0], u.pos[2] - p.pos[2]) < HEAP);
      if (!c) continue;
      makeDizzy(w, c);
      idea.x.caught++;
      go(p, "burst", PILE.burst);
      tell(w, "caught", p.pos);
    }
  },
  spots(w) {
    some.length = 0;
    w.state.idea!.parts!.forEach((p, i) => {
      if (p.act !== "limp") return;
      Object.assign(spots[i], { x: p.pos[0], z: p.pos[2] });
      some.push(spots[i]);
    });
    return some;
  },
  ball(w, x, z, tx, tz) {
    const p = flatOnWay(w.state.idea!.parts!, x, z, tx, tz, HEAP + BALL.r);
    if (!p) return null;
    go(p, "puff", PILE.puff);
    tell(w, "puff", p.pos);
    return "pass";
  },
  bomb(w, x, z, r) {
    let on = false;
    for (const p of w.state.idea!.parts!) if (p.act === "limp" && hyp(p.pos[0] - x, p.pos[2] - z) < r + HEAP) {
      go(p, "puff", PILE.puff);
      tell(w, "puff", p.pos);
      on = true;
    }
    return on;
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.5 || !units(w).some((u) => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w).pos, far = (p: V3) => hyp(p[0] - a[0], p[2] - a[2]);
    const p = idea.parts!.filter((q) => q.act === "fat").sort((q, r) => far(q.pos) - far(r.pos))[0];
    return p ? { hint: "heap", at: p.pos } : null;
  },
};

/** A grabber from the start: he runs after the hero, and into the pillows. */
export const blanketvalley: LevelTable[] = [{ idea: heaps, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
