import { STEP, type GameState, type V3 } from "../../contract.ts";
import { makeDizzy } from "../crooks/state.ts";
import { cast } from "../ground.ts";
import { dirX, dirZ, distToLine, headingOf, hyp } from "../math.ts";
import { active, at, flatDist, isAwake, isFit, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const START: readonly V3[] = [[-5.12, .59, 7.05], [5.24, .59, 5.67], [-6.82, .59, .86]];
const PRACTICE: readonly V3[] = [[-5.12, 0, .78], [5.24, 0, -.67], [-6.82, 0, -5.4]];
const COZY: readonly V3[] = [[-5.46, 0, .36], [5.58, 0, -1.09], [-7.19, 0, -5.82]];
const SPEED = 10.7, CALM = 1.3, TOUCH = 1.31;
type Part = NonNullable<NonNullable<GameState["idea"]>["parts"]>[number];
const make = (id: string, pos: V3, act: string): Part => ({ id, pos: at(pos), heading: 0, act, t: 0, dur: 0 });

function go(p: Part, act: string, dur = 0): void {
  Object.assign(p, { act, t: 0, dur });
}

/** Brush the practice ball to roll it with the approach. The pin and crooks need actual contact. */
const alley: WaveIdea = {
  start(w, wave) {
    const count = wave === 3 ? 3 : 2;
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts: [
      make("guide", START[0], "off"),
      ...START.slice(0, count).flatMap((p, i) => [make("ball", p, "ready"), make("pin", PRACTICE[i], "ready"), make("nest", COZY[i], "ready")]),
    ] };
  },
  step(w) {
    const a = active(w), { x, parts } = w.state.idea!, list = parts!;
    let nearest: Part | undefined, distance = Infinity;
    for (let i = 1; i < list.length; i += 3) {
      const p = list[i], pin = list[i + 1], end = list[i + 2].pos, index = (i - 1) / 3;
      p.t += STEP;
      pin.t += STEP;
      if (pin.act === "fall") {
        const f = Math.min(1, pin.t / pin.dur), from = PRACTICE[index];
        pin.pos = [from[0] + (end[0] - from[0]) * f, 0, from[2] + (end[2] - from[2]) * f];
        if (f >= 1) go(pin, "down");
      }
      if (p.act === "off" && p.t >= p.dur) {
        p.pos = at(START[index]);
        go(p, "ready");
      }
      if (p.act === "ready") {
        const d = flatDist(a.pos, p.pos);
        if (d < distance) {
          nearest = p;
          distance = d;
        }
        if (w.state.phaseT < CALM || !isFit(a) || a.act === "squashed" || d > TOUCH) continue;
        p.heading = hyp(a.mind.vx, a.mind.vz) > 1.1 ? headingOf(a.mind.vx, a.mind.vz) : 0;
        go(p, "roll", 1.48);
        say(w, { type: "boss", what: "roll", pos: at(p.pos), stage: 0 });
      }
      if (p.act !== "roll") continue;
      const [px, , pz] = p.pos, dx = dirX(p.heading), dz = dirZ(p.heading);
      const travel = cast(w.ground, px, pz, dx, dz, STEP * SPEED, .55, "ball");
      p.pos[0] += dx * travel;
      p.pos[2] += dz * travel;
      const hit = (q: V3, r: number) => distToLine(q[0], q[2], px, pz, p.pos[0], p.pos[2]) <= r;
      if (pin.act === "ready" && hit(pin.pos, .91)) {
        pin.heading = headingOf(end[0] - pin.pos[0], end[2] - pin.pos[2]);
        go(pin, "fall", .65);
        say(w, { type: "boss", what: "pin", pos: at(pin.pos), stage: 0 });
      }
      const foe = units(w).find(u => isAwake(u) && hit(u.pos, 1.12));
      if (foe) {
        makeDizzy(w, foe);
        x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(p.pos), stage: 0 });
      }
      if (foe || p.t >= p.dur || travel < SPEED * STEP - .001) go(p, "off", 4.8);
    }
    const marker = list[0], show = nearest?.act === "ready" && x.caught < 2 && w.state.wave === 1 && w.state.phaseT > 1.47;
    marker.act = show ? "ready" : "off";
    if (show) marker.pos = [nearest!.pos[0], 0, nearest!.pos[2]];
  },
  hint(w) {
    const marker = w.state.idea!.parts![0];
    return marker.act === "ready" && units(w).some(u => u.side === "crook" && u.act === "hunt")
      ? { hint: "tenpin-wave", at: marker.pos } : null;
  },
};

export const bowlingalley: LevelTable[] = [{ idea: alley, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
