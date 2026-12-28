import { STEP, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { dirX, dirZ, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units, type World } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

/** Stop at a small drink order, then bring it close enough for a crook to spill it. */
const PLACES: V3[] = [[-5.1, 0.6, 6.8], [5.25, 0.6, 4.5], [-1.8, 0.6, -3.2],
  [-8, 0.6, -1.4], [8.4, 0.6, -4.6], [0, 0.6, 8.4], [-4.5, 0.6, 1.2]];
const MANY = [3, 4, 5];
const REST = 5.3;

const orders: WaveIdea = {
  start(w: World, wave) {
    const a = active(w);
    const places = PLACES.map((pos, home) => ({ pos, home })).filter(({ pos }) => flatDist(pos, a.pos) > 2.5);
    const x: Record<string, number> = { held: -1, actor: a.id, caught: w.state.idea?.x.caught ?? 0 };
    const parts = places.slice(0, MANY[wave - 1]).map(({ pos, home }, i) => {
      x["home" + i] = home;
      return { id: "treat", pos: at(pos), heading: 0, act: "ready", t: 0, dur: 0 };
    });
    w.state.idea = { x, parts };
  },
  step(w) {
    const idea = w.state.idea!, a = active(w), x = idea.x;
    if (x.held >= 0 && (x.actor !== a.id || !isFit(a) || a.carries !== undefined)) {
      const p = idea.parts![x.held];
      Object.assign(p, { pos: at(PLACES[x["home" + x.held]]), act: "ready", t: 0, dur: 0 });
      x.held = -1;
    }
    x.actor = a.id;
    if (x.held < 0 && w.state.phaseT > 1.2 && w.stick === null && isFit(a) &&
        a.carries === undefined && hyp(a.mind.vx, a.mind.vz) < 0.65) {
      const i = idea.parts!.findIndex((p) => p.act === "ready" && flatDist(a.pos, p.pos) < 1.14);
      if (i >= 0) {
        x.held = i;
        Object.assign(idea.parts![i], { act: "carried", t: 0, dur: 0 });
        say(w, { type: "boss", what: "pickup", pos: at(idea.parts![i].pos), stage: 0 });
      }
    }
    idea.parts!.forEach((p, i) => {
      p.t += STEP;
      const home = PLACES[x["home" + i]];
      if (p.act === "used" && p.t >= p.dur && flatDist(a.pos, home) > 1.55) {
        Object.assign(p, { pos: at(home), act: "ready", t: 0, dur: 0 });
      }
      if (p.act !== "carried") return;
      p.pos = [a.pos[0] + 0.35 * dirX(a.heading), a.pos[1] + 0.22, a.pos[2] + 0.35 * dirZ(a.heading)];
      p.heading = a.heading;
      const c = units(w).find((u) => isAwake(u) && flatDist(u.pos, p.pos) < 1.22);
      if (!c) return;
      makeDizzy(w, c);
      x.held = -1;
      x.caught++;
      Object.assign(p, { pos: [c.pos[0], 0.06, c.pos[2]], act: "used", t: 0, dur: REST });
      say(w, { type: "boss", what: "spill", pos: at(p.pos), stage: 0 });
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    });
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 1.55) return null;
    const a = active(w);
    const choices = idea.x.held >= 0 ? units(w).filter(isAwake) : idea.parts!.filter((p) => p.act === "ready");
    const near = choices.reduce<(typeof choices)[number] | undefined>((p, q) => !p || flatDist(q.pos, a.pos) < flatDist(p.pos, a.pos) ? q : p, undefined);
    return near ? { hint: "shaky-wave", at: near.pos } : null;
  },
};

export const shakebar: LevelTable[] = [{ idea: orders, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
