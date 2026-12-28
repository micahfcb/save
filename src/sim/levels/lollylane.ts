import { STEP, type GameState, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const TURNS: readonly V3[] = [[-4.82, 0, 6.70], [5.18, 0, 4.84], [-6.18, 0, .67]];
const CALM = 1.23, TOUCH = 1.19, TRIP = 1.07, ARM = 2.40, REST = 5.15;
type Part = NonNullable<NonNullable<GameState["idea"]>["parts"]>[number];
const part = (id: string, pos: V3, act: string, heading = 0, dur = 0): Part => ({ id, pos: at(pos), heading, act, t: 0, dur });

function show(parts: readonly Part[], act: string): void {
  for (const p of parts) p.act = act;
}

/** A short sugar turn lights underfoot. A crook has to follow across the lit strips. */
const sugar: WaveIdea = {
  start(w, wave) {
    const chosen = TURNS.slice(0, wave === 1 ? 2 : 3);
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: [
      part("guide", chosen[0], "off"),
      ...chosen.flatMap(([x, , z]) => [
        part("foot", [x, .102, z], "off"),
        part("stripe", [x - .92, .04, z + .38], "fresh", 1.10, 1.27),
        part("stripe", [x, .04, z], "fresh", 1.58, 1.27),
        part("stripe", [x + .92, .04, z + .38], "fresh", 2.01, 1.27),
      ]),
    ] };
  },
  step(w) {
    const a = active(w), { x, parts } = w.state.idea!, list = parts!;
    let nearest: Part | undefined, distance = Infinity;
    for (let i = 1; i < list.length; i += 4) {
      const mark = list[i], row = list.slice(i + 1, i + 4), mode = row[0].act;
      mark.t += STEP;
      if (mode === "lit" && mark.t >= ARM || mode === "off" && mark.t >= REST) {
        mark.act = "off";
        show(row, "fresh");
      }
      if (row[0].act === "fresh") {
        for (const p of row) {
          const d = flatDist(a.pos, p.pos);
          if (d < distance) {
            nearest = p;
            distance = d;
          }
        }
        if (w.state.phaseT < CALM || !isFit(a) || a.act === "squashed" || !row.some(p => flatDist(a.pos, p.pos) < TOUCH)) continue;
        mark.act = "lit";
        mark.t = 0;
        show(row, "lit");
        say(w, { type: "boss", what: "ride", pos: at(mark.pos), stage: 0 });
      }
      if (mark.act !== "lit") continue;
      const foe = units(w).find(u => isAwake(u) && row.some(p => flatDist(u.pos, p.pos) < TRIP));
      if (!foe) continue;
      makeDizzy(w, foe);
      x.caught++;
      mark.act = "off";
      mark.t = 0;
      show(row, "off");
      say(w, { type: "boss", what: "caught", pos: at(foe.pos), stage: 0 });
    }
    const marker = list[0], visible = nearest?.act === "fresh" && x.caught < 2 && w.state.wave === 1 && w.state.phaseT > 1.45;
    marker.act = visible ? "ready" : "off";
    if (visible) marker.pos = at(nearest!.pos);
  },
  hint(w) {
    const guide = w.state.idea!.parts![0];
    return guide.act === "ready" && units(w).some(u => u.side === "crook" && u.act === "hunt") ? { hint: "lolly-wave", at: guide.pos } : null;
  },
};

export const lollylane: LevelTable[] = [{ idea: sugar, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
