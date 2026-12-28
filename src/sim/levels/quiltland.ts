import { STEP, type GameState, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const PLACES: readonly V3[] = [[-4.75, 0, 7], [5.2, 0, 5.0], [-6.4, 0, .55], [7.35, 0, -2.77]];
const MANY = [2, 3, 4], CALM = 1.22, BRUSH = 1.22, TRIP = 1.26, SPREAD = 2.5, REST = 5.3;
type Part = NonNullable<NonNullable<GameState["idea"]>["parts"]>[number];
const make = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });

function mark(p: Part, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

/** The same loose cloth lies in the waves. Walking across it spreads it for a short time. */
const cloth: WaveIdea = {
  start(w, wave) {
    const list = PLACES.slice(0, MANY[wave - 1]);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: [
      make("guide", list[0], "off"),
      ...list.flatMap((p, i) => [make("swatch" + i, p, "ready"), make("fold", [p[0], 0, p[2] - .58], "wrinkle")]),
    ] };
  },
  step(w) {
    const a = active(w), { x, parts } = w.state.idea!, list = parts!;
    let nearest: Part | undefined, distance = Infinity;
    for (let i = 1; i < list.length; i += 2) {
      const p = list[i], fold = list[i + 1];
      p.t += STEP;
      const d = flatDist(a.pos, p.pos);
      if (p.act !== "ready" && p.t >= p.dur) {
        mark(p, "ready");
        mark(fold, "wrinkle");
      }
      if (p.act === "ready") {
        if (d < distance) {
          nearest = p;
          distance = d;
        }
        if (w.state.phaseT < CALM || !isFit(a) || a.act === "squashed" || d > BRUSH) continue;
        mark(p, "pinned", SPREAD);
        mark(fold, "ironed");
        say(w, { type: "boss", what: "spread", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "pinned") continue;
      const foe = units(w).find(u => isAwake(u) && flatDist(u.pos, p.pos) < TRIP);
      if (!foe) continue;
      makeDizzy(w, foe);
      x.caught++;
      mark(p, "off", REST);
      mark(fold, "off");
      say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
    }
    const show = nearest && nearest.act === "ready" && w.state.wave === 1 && x.caught < 2 && w.state.phaseT >= 1.46;
    const guide = list[0];
    guide.act = show ? "ready" : "off";
    if (show) guide.pos = at(nearest!.pos);
  },
  hint(w) {
    const guide = w.state.idea!.parts![0];
    if (guide.act !== "ready" || !units(w).some(u => u.side === "crook" && u.act === "hunt")) return null;
    return { hint: "patch-wave", at: guide.pos };
  },
};

export const quiltland: LevelTable[] = [{ idea: cloth, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
