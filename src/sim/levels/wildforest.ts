import { STEP, type GameState, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const BEDS: readonly V3[] = [[-4.77, 0, 6.9], [5.04, 0, 4.93], [-6.15, 0, 1.07]];
const CALM = 1.22, BRUSH = 1.24, TRIP = 1.28, SPREAD = 2.45, REST = 5.1;
type Part = NonNullable<NonNullable<GameState["idea"]>["parts"]>[number];
const part = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });

function mark(p: Part, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

/** Fresh moss under the leaves spreads if the hero brushes past. Followers touch it themselves. */
const moss: WaveIdea = {
  start(w, wave) {
    const visible = BEDS.slice(0, wave === 1 ? 2 : 3);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: [
      part("guide", visible[0], "off"),
      ...visible.flatMap(p => [part("leaf", p, "ready"), part("moss", p, "ready")]),
    ] };
  },
  step(w) {
    const a = active(w), { x, parts } = w.state.idea!, list = parts!;
    let nearest: Part | undefined, distance = Infinity;
    for (let i = 1; i < list.length; i += 2) {
      const leaf = list[i], p = list[i + 1];
      p.t += STEP;
      const d = flatDist(a.pos, p.pos);
      if (p.act !== "ready" && p.t >= p.dur) {
        mark(p, "ready");
        mark(leaf, "ready");
      }
      if (p.act === "ready") {
        if (d < distance) {
          nearest = p;
          distance = d;
        }
        if (w.state.phaseT < CALM || !isFit(a) || a.act === "squashed" || d > BRUSH) continue;
        mark(p, "live", SPREAD);
        mark(leaf, "safe");
        say(w, { type: "boss", what: "sprout", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "live") continue;
      const foe = units(w).find(u => isAwake(u) && flatDist(u.pos, p.pos) < TRIP);
      if (!foe) continue;
      makeDizzy(w, foe);
      x.caught++;
      mark(p, "off", REST);
      mark(leaf, "used");
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
    const guide = list[0], show = nearest?.act === "ready" && x.caught < 2 && w.state.wave === 1 && w.state.phaseT > 1.45;
    guide.act = show ? "ready" : "off";
    if (show) guide.pos = at(nearest!.pos);
  },
  hint(w) {
    const guide = w.state.idea!.parts![0];
    return guide.act === "ready" && units(w).some(u => u.side === "crook" && u.act === "hunt") ? { hint: "rusty-wave", at: guide.pos } : null;
  },
};

export const wildforest: LevelTable[] = [{ idea: moss, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
