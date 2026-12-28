import { HOVER, STEP, type TrailDot as Part, type V3 } from "../../contract.ts";
import { makeDizzy, makeStuck, tough } from "../crooks/state.ts";
import { pushOut } from "../ground.ts";
import { dirX, dirZ, hyp } from "../math.ts";
import { HERO } from "../tuning.ts";
import { active, at, flatDist, isAwake, say, units } from "../world.ts";
import { crew } from "./crew.ts";
import type { WaveIdea } from "./idea.ts";
import type { LevelTable } from "./index.ts";

const TRACKS: { pos: V3; heading: number }[] = [
  { pos: [-4.9, .06, 5.3], heading: 0 },
  { pos: [4.9, .06, 2.5], heading: .25 },
  { pos: [-1.7, .06, -4], heading: -1.02 },
];
const LENGTH = 4.9, WIDTH = 1.92, HAUL = 6.8;
const part = (id: string, pos: V3, heading: number, act: string, dur = 0): Part => ({ id, pos: at(pos), act, heading, t: 0, dur });

function within(p: Part, x: number, z: number): boolean {
  const dx = x - p.pos[0], dz = z - p.pos[2], fx = dirX(p.heading), fz = dirZ(p.heading);
  return Math.abs(dx * fx + dz * fz) < LENGTH / 2 && Math.abs(dx * fz - dz * fx) < WIDTH / 2;
}
function offset(p: Part, distance: number, y: number): V3 {
  return [p.pos[0] + dirX(p.heading) * distance, y, p.pos[2] + dirZ(p.heading) * distance];
}

/** The warm-up belts wake under a hero's footsteps, then ferry one pursuer at a time. */
const line: WaveIdea = {
  start(w, wave) {
    const parts = TRACKS.slice(0, wave === 1 ? 2 : 3).flatMap(({ pos, heading }) => {
      const belt = part("belt", pos, heading, "idle", LENGTH);
      return [belt, part("foot", offset(belt, -.8, .08), heading, "stamp"), part("bin", offset(belt, LENGTH / 2, 0), heading, "ready")];
    });
    w.state.idea = { x: { caught: w.state.idea?.x.caught ?? 0 }, parts };
  },
  step(w) {
    const idea = w.state.idea!, parts = idea.parts!, hero = active(w);
    const grounded = hero.pos[1] < HOVER + .2 && (hero.act === "idle" || hero.act === "move");
    for (let i = 0; i < parts.length; i += 3) {
      const belt = parts[i], end = parts[i + 2], key = "rider" + i, clock = "time" + i;
      idea.x[clock] = Math.max(0, (idea.x[clock] ?? 0) - STEP);
      if (belt.act === "idle" && idea.x[clock] === 0 && w.state.phaseT > 1.2 &&
          within(belt, hero.pos[0], hero.pos[2]) && hyp(hero.mind.vx, hero.mind.vz) > 1 && grounded) {
        belt.act = "run";
        idea.x[clock] = 5;
        end.act = "ready";
        say(w, { type: "boss", what: "lever", pos: at(belt.pos), stage: 0 });
      }
      if (belt.act === "idle") continue;
      const fx = dirX(belt.heading), fz = dirZ(belt.heading);
      belt.t += STEP * (belt.act === "route" ? HAUL : 2.3);
      if (within(belt, hero.pos[0], hero.pos[2]) && hero.carries === undefined && grounded) {
        hero.pos[0] += fx * 1.18 * STEP;
        hero.pos[2] += fz * 1.18 * STEP;
        pushOut(w.ground, hero.pos, HERO.r);
      }
      if (belt.act === "run") {
        const next = units(w).find((u) => isAwake(u) && within(belt, u.pos[0], u.pos[2]));
        if (next) {
          const distance = (end.pos[0] - next.pos[0]) * fx + (end.pos[2] - next.pos[2]) * fz;
          makeStuck(w, next, 1.3 / tough(w));
          idea.x[key] = next.id;
          idea.x[clock] = Math.max(.18, distance / HAUL);
          belt.act = "route";
        } else if (idea.x[clock] === 0) belt.act = "idle";
        continue;
      }
      const crook = w.byId.get(idea.x[key]);
      if (crook?.act === "stuck") {
        const left = Math.max(0, (end.pos[0] - crook.pos[0]) * fx + (end.pos[2] - crook.pos[2]) * fz);
        const travel = Math.min(left, HAUL * STEP);
        crook.pos[0] += travel * fx;
        crook.pos[2] += travel * fz;
        if (idea.x[clock] > 0) continue;
        makeDizzy(w, crook);
        idea.x.caught++;
        say(w, { type: "boss", what: "caught", pos: at(crook.pos), stage: 0 });
      }
      idea.x[key] = 0;
      idea.x[clock] = 3;
      belt.act = "idle";
      end.act = "reject";
    }
  },
  hint(w) {
    const idea = w.state.idea!;
    if (w.state.wave !== 1 || idea.x.caught > 1 || w.state.phaseT < 2.2) return null;
    const hero = active(w);
    const p = idea.parts!.filter((q) => q.id === "foot").sort((a, b) => flatDist(a.pos, hero.pos) - flatDist(b.pos, hero.pos))[0];
    return p ? { hint: "bella-wave", at: p.pos } : null;
  },
};

export const robotworks: LevelTable[] = [{ idea: line, waves: [
  crew([1, "grabber"], [4, "sneak"], [1, "dasher"]),
  crew([2, "grabber"], [3, "sneak"], [2, "dasher"]),
  crew([2, "grabber"], [2, "shield"], [3, "sneak"], [2, "dasher"]),
], gentle: [
  crew([1, "grabber"], [2, "sneak"]),
  crew([1, "grabber"], [1, "sneak"], [1, "dasher"]),
  crew([1, "grabber"], [1, "shield"], [1, "dasher"]),
] }];
