import { STEP, type GameState, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { headingOf } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const TAPS: readonly V3[] = [[-5.9, 0, 5.1], [5.9, 0, 4.55]];
const CALM = 1.25, RUN = 1.87, COOL = 5.25, TOUCH = 1.32, TRIP = 1.03;
type Part = NonNullable<NonNullable<GameState["idea"]>["parts"]>[number];
const toy = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });

function mark(p: Part, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

const ducks: WaveIdea = {
  start(w, wave) {
    w.state.idea = {
      x: { caught: w.state.idea?.x.caught ?? 0, count: wave === 1 ? 2 : 3 },
      parts: [...TAPS.map(p => toy("tap", p, "ready")), ...TAPS.flatMap(p =>
        Array.from({ length: wave === 1 ? 2 : 3 }, () => toy("duck", p, "off")))],
    };
  },
  step(w) {
    const a = active(w), { x, parts } = w.state.idea!, all = parts!;
    for (let i = 0; i < TAPS.length; i++) {
      const tap = all[i], side = i === 0 ? -1 : 1;
      tap.t += STEP;
      if (tap.act === "open" && tap.t >= RUN) mark(tap, "cool", COOL);
      if (tap.act === "cool" && tap.t >= tap.dur) mark(tap, "ready");
      if (tap.act === "ready" && w.state.phaseT >= CALM && isFit(a) && a.act !== "squashed" && flatDist(a.pos, tap.pos) <= TOUCH) {
        mark(tap, "open", RUN);
        for (let j = 0; j < x.count; j++) mark(all[2 + i * x.count + j], "float");
        say(w, { type: "boss", what: "tap", pos: at(tap.pos), stage: 0 });
      }
      for (let j = 0; j < x.count; j++) {
        const p = all[2 + i * x.count + j];
        if (tap.act !== "open") {
          if (p.act !== "off") mark(p, "off");
          continue;
        }
        p.t += STEP;
        if (p.act !== "float") continue;
        const lane = (j - (x.count - 1) * .5) * .89;
        const f = tap.t / RUN;
        const dx = -side * (3.4 + lane), dz = -6.2 + lane * 1.4;
        p.pos = [tap.pos[0] + dx * f, .12 + .066 * Math.sin(f * 9.2 + j), tap.pos[2] + dz * f];
        p.heading = headingOf(dx, dz);
        const c = units(w).find(u => isAwake(u) && flatDist(u.pos, p.pos) < TRIP);
        if (!c) continue;
        makeDizzy(w, c);
        x.caught++;
        mark(p, "off");
        say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
      }
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught >= 2 || w.state.phaseT < 1.45 || !units(w).some(u => u.side === "crook" && u.act === "hunt")) return null;
    const a = active(w);
    const tap = idea.parts!.filter(p => p.id === "tap" && p.act === "ready").sort((b, c) => flatDist(a.pos, b.pos) - flatDist(a.pos, c.pos))[0];
    return tap ? { hint: "admiral-wave", at: tap.pos } : null;
  },
};

export const ducktub: LevelTable[] = [{ idea: ducks, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
